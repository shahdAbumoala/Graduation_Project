import React, { useMemo, useState, useEffect } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    FlatList,
    Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";

import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";

import { runTripEngine } from "./tripEngine";
//import { LOCATIONS } from "./(dashboard)/data/locations";
import { optimizeDayRoute } from "./googleDirections";
import { useLocations } from "../hooks/useLocations";

import { GOOGLE_API_KEY } from "../config";
import { useRouter } from "expo-router";
import { useTripTypeRules } from "../hooks/useTripTypeRules";
import { useCategories } from "../hooks/useCategories";




const TripPlan = () => {
    const router = useRouter();

    const { plan } = useLocalSearchParams();

    const [finalPlan, setFinalPlan] = useState(null);
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const { locations, isLoading: loadingLocations, fetchLocations } = useLocations();
    const { dayPattern, isLoading: loadingRules, fetchTripTypeRules } = useTripTypeRules();
    const { categories, isLoading: loadingCategories, fetchCategories } = useCategories();



    useEffect(() => {
        console.log("LOCATIONS COUNT:", locations?.length);
        console.log("LOCATIONS NAMES:", (locations || []).map(l => l.name));
    }, [locations]);



    const normalizedLocations = useMemo(() => {
        return (locations ?? []).map((p) => {
            const latVal = p.lat ?? p.latitude ?? null;
            const lngVal = p.lng ?? p.longitude ?? null;

            return {
                id: p.id,
                name: p.name ?? "",

                cityId: p.cityId ?? p.city_id ?? null,
                googlePlaceId: p.googlePlaceId ?? p.google_place_id ?? null,

                categoryId: p.categoryId ?? p.category_id ?? null,
                categorySlug: p.categorySlug ?? p.category_slug ?? null,
                categoryName: p.categoryName ?? p.category_name ?? null,
                categoryNameAr: p.categoryNameAr ?? p.category_name_ar ?? null,

                lat: latVal != null ? Number(latVal) : null,
                lng: lngVal != null ? Number(lngVal) : null,

                estimatedTime: Number(p.estimatedTime ?? p.estimated_time ?? 0),
                maxCost: Number(p.maxCost ?? p.max_cost ?? 0),

                openHours: p.openHours ?? p.open_hours ?? null,
                closedDays: p.closedDays ?? p.closed_days ?? [],
                recommendedFor: p.recommendedFor ?? p.recommended_for ?? [],
                tripTypes: p.tripTypes ?? p.trip_types ?? [],

                rating: Number(p.rating ?? 0),
            };
        });
    }, [locations]);


    useEffect(() => {
        console.log("raw locations:", locations?.[0]);
        console.log("normalized:", normalizedLocations?.[0]);
        console.log("dayPattern:", dayPattern);
    }, [locations, normalizedLocations, dayPattern]);

    /* ===============================
       1) Parse payload from CreatePlan
       =============================== */
    const tripRequest = useMemo(() => {
        try {
            return plan ? JSON.parse(plan) : null;
        } catch (e) {
            console.error("❌ Failed to parse plan:", e);
            return null;
        }
    }, [plan]);



    useEffect(() => {
        if (!tripRequest?.destinationId || !tripRequest?.tripType) return;

        fetchLocations?.({
            cityId: tripRequest.destinationId,
            tripType: tripRequest.tripType,
            limit: 200,
        });
    }, [tripRequest?.destinationId, tripRequest?.tripType, fetchLocations]);


    useEffect(() => {
        if (!tripRequest?.tripType) return;
        fetchTripTypeRules(tripRequest.tripType);
    }, [tripRequest?.tripType, fetchTripTypeRules]);

    useEffect(() => {
        fetchCategories?.();
    }, [fetchCategories]);

    const dayPatternIds = useMemo(() => {
        const list = Array.isArray(categories) ? categories : [];
        const slugToId = new Map(list.map(c => [c.slug, c.id]));

        const dp = Array.isArray(dayPattern) ? dayPattern : [];
        return dp.map(rule => ({
            ...rule,
            categories: (rule.categories || [])
                .map(v => {
                    const s = String(v || "").trim();
                    const lower = s.toLowerCase();
                    // إذا كانت أصلاً id (uuid) ما تكسريها:
                    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
                    return slugToId.get(lower) || null;
                })
                .filter(Boolean),
        }));
    }, [dayPattern, categories]);




    /* ===============================
       2) Run Trip Engine
       =============================== */


    // const engineResult = useMemo(() => {
    //     if (!tripRequest) return null;
    //     if (loadingLocations || loadingRules) return null;
    //     if (!normalizedLocations.length) return null;

    //     return runTripEngine(tripRequest, normalizedLocations, dayPattern);
    // }, [tripRequest, normalizedLocations, loadingLocations, loadingRules, dayPattern]);
    const engineResult = useMemo(() => {
        if (!tripRequest) return null;
        if (loadingLocations || loadingRules || loadingCategories) return null;
        if (!normalizedLocations.length) return null;

        return runTripEngine(tripRequest, normalizedLocations, dayPatternIds);
    }, [tripRequest, normalizedLocations, loadingLocations, loadingRules, loadingCategories, dayPatternIds]);



    /* ===============================
       3) Debug logs (Terminal output)
       =============================== */
    useEffect(() => {
        if (!engineResult) return;

        console.log("========== 🚀 Trip Engine Result ==========");
        console.log("🟢 Trip Request:", tripRequest);
        console.log("🟡 Filtered Locations:", engineResult.allCandidates);
        console.log("🔵 Scored Locations:", engineResult.scoredCandidates);
        console.log("📅 Daily Plan:", engineResult.dailyPlan);

        console.log("==========================================");
    }, [engineResult]);

    useEffect(() => {
        if (!engineResult?.dailyPlan) return;

        let isMounted = true; // 👈 guard

        async function applyRouting() {
            try {
                setLoadingRoutes(true);

                const planCopy = JSON.parse(
                    JSON.stringify(engineResult.dailyPlan)
                );

                for (const day of Object.keys(planCopy)) {
                    const placesAll = planCopy[day].places || [];
                    const places = placesAll.filter(p => p?.lat != null && p?.lng != null);

                    if (places.length < 2) {
                        // اتركيها بدون polyline لكن خلي الأماكن كما هي للعرض
                        continue;
                    }

                    const result = await optimizeDayRoute(places, GOOGLE_API_KEY);


                    if (!isMounted) return; // ⛔ stop if unmounted

                    planCopy[day].places = result.orderedPlaces;
                    planCopy[day].polyline = result.polyline;
                    planCopy[day].distance = result.distance;
                    planCopy[day].duration = result.duration;
                }

                if (isMounted) {
                    setFinalPlan(planCopy);
                    setLoadingRoutes(false);
                }
            } catch (err) {
                if (isMounted) {
                    console.error("❌ Routing failed:", err);
                    setLoadingRoutes(false);
                }
            }
        }

        applyRouting();

        // 🧹 cleanup
        return () => {
            isMounted = false;
        };
    }, [engineResult]);



    /* ===============================
       4) Extract trip days
       =============================== */
    // const days = useMemo(() => {
    //     if (!engineResult) return [];
    //     const map = {};
    //     engineResult.selected.forEach((loc) => {
    //         loc.suitableDays?.forEach((d) => {
    //             map[d] = true;
    //         });
    //     });
    //     return Object.keys(map);
    // }, [engineResult]);

    const days = useMemo(() => {
        if (!finalPlan) return [];
        return Object.keys(finalPlan).sort();
    }, [finalPlan]);


    const activeDay = days[activeDayIndex];

    /* ===============================
       5) Build day schedule for UI
       =============================== */
    // const dayLocations = useMemo(() => {
    //     if (!engineResult || !activeDay) return [];

    //     const list = engineResult.selected
    //         .filter((loc) => loc.suitableDays?.includes(activeDay))
    //         .map((loc, index) => {
    //             const startHour = 9 + index * 2;

    //             return {
    //                 id: loc.id,
    //                 time: `${startHour}:00`,
    //                 name: loc.name,
    //                 duration: `${startHour}:00 – ${startHour + loc.estimatedTime}:00`,
    //                 image: require("../assets/img/ramallah.jpg"), // placeholder
    //                 transport: "car",
    //                 distance: "—",
    //             };
    //         });

    //     console.log(`📅 Schedule for ${activeDay}:`, list);
    //     return list;
    // }, [engineResult, activeDay]);

    const dayLocations = useMemo(() => {
        if (!finalPlan || !activeDay) return [];

        const places = finalPlan[activeDay]?.places || [];

        return places.map((loc, index) => {
            const startHour = 9 + index * 2;

            return {
                id: loc.id,
                time: `${startHour}:00`,
                name: loc.name,
                duration: `${startHour}:00 – ${startHour + loc.estimatedTime}:00`,
                image: require("../assets/img/ramallah.jpg"),
                transport: "car",
                distance: "—",
            };
        });
    }, [finalPlan, activeDay]);



    /* ===============================
       6) UI render helpers
       =============================== */
    const renderItem = ({ item, index }) => (
        <View style={styles.row}>
            {/* Left column */}
            <View style={styles.leftCol}>
                <Text style={styles.time}>{item.time}</Text>

                <View style={styles.circle}>
                    <Text style={styles.circleText}>{index + 1}</Text>
                </View>

                {index < dayLocations.length - 1 && <View style={styles.line} />}

                {index < dayLocations.length - 1 && (
                    <View style={styles.transportBlock}>
                        <Ionicons
                            name={
                                item.transport === "bicycle"
                                    ? "bicycle-outline"
                                    : "car-outline"
                            }
                            size={18}
                            color="#4A6741"
                        />
                        <Text style={styles.distance}>{item.distance}</Text>
                    </View>
                )}
            </View>

            {/* Card */}
            <View style={styles.card}>
                <Image source={item.image} style={styles.image} />
                <View style={styles.cardBody}>
                    <Text style={styles.place}>{item.name}</Text>
                    <View style={styles.details}>
                        <Ionicons name="time-outline" size={14} color="#777" />
                        <Text style={styles.duration}>{item.duration}</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.edit}>
                    <Ionicons name="pencil" size={18} color="#4A6741" />
                </TouchableOpacity>
            </View>
        </View>
    );



    // ===============================
    // ⏳ Loading state (before UI)
    // ===============================
    if (!tripRequest || loadingLocations || loadingRules || loadingCategories || !engineResult || loadingRoutes || !finalPlan) {
        return (
            <View style={{ padding: 20 }}>
                <Text>Calculating best routes...</Text>
            </View>
        );
    }




    /* ===============================
       7) UI
       =============================== */
    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond showProfile={true} profileName="Trip Plan" />

            <ThemedContent scrollable={false}>
                <View style={styles.container}>
                    {/* ===== Days Header ===== */}
                    <View style={styles.daysRow}>
                        {days.map((day, i) => (
                            <TouchableOpacity
                                key={day}
                                onPress={() => setActiveDayIndex(i)}
                                style={[
                                    styles.dayBox,
                                    i === activeDayIndex && styles.dayActive,
                                ]}
                            >
                                <Text style={styles.dayLabel}>Day {i + 1}</Text>
                                <Text style={styles.dayDate}>{day}</Text>
                            </TouchableOpacity>
                        ))}
                        {/* <Ionicons
                            name="map-outline"
                            size={20}
                            color="#4A6741"
                            style={{ marginLeft: 5 }}
                        /> */}

                        <TouchableOpacity
                            onPress={() => {
                                const dayData = finalPlan?.[activeDay];
                                if (!dayData) return;

                                router.push({
                                    pathname: "/TripMap",
                                    params: {
                                        day: activeDay,
                                        placesJson: JSON.stringify(dayData.places || []),
                                        polylineStr: dayData.polyline ? encodeURIComponent(dayData.polyline) : "",
                                        distance: String(dayData.distance || 0),
                                        duration: String(dayData.duration || 0),
                                    },
                                });
                            }}
                            style={{ marginLeft: 5, padding: 6 }}
                        >
                            <Ionicons name="map-outline" size={20} color="#4A6741" />
                        </TouchableOpacity>

                        {/* <TouchableOpacity
                            onPress={() => {
                                const dayKey = activeDay;
                                const planForDay = finalPlan?.[dayKey];

                                router.push({
                                    pathname: "/TripMap",
                                    params: {
                                        day: dayKey,
                                        planForDay: JSON.stringify(planForDay),
                                    },
                                });
                            }}
                        >
                            <Ionicons
                                name="map-outline"
                                size={20}
                                color="#4A6741"
                                style={{ marginLeft: 5 }}
                            />
                        </TouchableOpacity> */}


                    </View>

                    {/* ===== Column headers ===== */}
                    <View style={styles.headers}>
                        <Text style={styles.headerText}>Time</Text>
                        <Text style={styles.headerText}>Locations</Text>
                    </View>

                    {/* ===== Schedule ===== */}
                    <FlatList
                        data={dayLocations}
                        renderItem={renderItem}
                        keyExtractor={(i) => i.id}
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            </ThemedContent>
        </ThemedViewSecond>
    );
};





export default TripPlan;

/* ===============================
   Styles (unchanged from your file)
   =============================== */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 15,
    },
    daysRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    dayBox: {
        backgroundColor: "#E5E5E5",
        borderRadius: 10,
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginRight: 8,
        alignItems: "center",
    },
    dayActive: {
        backgroundColor: "#4A6741",
    },
    dayLabel: {
        fontWeight: "600",
        color: "#fff",
        fontSize: 13,
    },
    dayDate: {
        color: "#fff",
        fontSize: 11,
    },
    headers: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 5,
        paddingHorizontal: 5,
    },
    headerText: {
        fontSize: 13,
        color: "#555",
        fontWeight: "600",
    },
    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 25,
    },
    leftCol: {
        width: 70,
        alignItems: "center",
    },
    time: {
        fontSize: 12,
        color: "#666",
        marginBottom: 4,
    },
    circle: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: "#4A6741",
        alignItems: "center",
        justifyContent: "center",
    },
    circleText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 12,
    },
    line: {
        position: "absolute",
        top: 45,
        left: "50%",
        width: 2,
        height: "85%",
        backgroundColor: "#ccc",
    },
    transportBlock: {
        alignItems: "center",
        marginTop: 6,
    },
    distance: {
        fontSize: 11,
        color: "#666",
        marginTop: 2,
    },
    card: {
        flex: 1,
        backgroundColor: "#F9F9F9",
        borderRadius: 15,
        elevation: 2,
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: 120,
    },
    cardBody: {
        padding: 10,
    },
    place: {
        fontSize: 16,
        fontWeight: "700",
        color: "#333",
        marginBottom: 4,
    },
    details: {
        flexDirection: "row",
        alignItems: "center",
    },
    duration: {
        fontSize: 12,
        color: "#777",
        marginLeft: 4,
    },
    edit: {
        position: "absolute",
        top: 10,
        right: 10,
        backgroundColor: "#fff",
        padding: 6,
        borderRadius: 10,
        elevation: 3,
    },
});
