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

    const tripRequest = useMemo(() => {
        try {
            return plan ? JSON.parse(plan) : null;
        } catch (e) {
            console.error("❌ Failed to parse plan:", e);
            return null;
        }
    }, [plan]);

    const [finalPlan, setFinalPlan] = useState(null);
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const { locations, isLoading: loadingLocations, fetchLocations } = useLocations();
    const { dayPattern, isLoading: loadingRules, fetchTripTypeRules } = useTripTypeRules();
    const { categories, isLoading: loadingCategories, fetchCategories } = useCategories();







    // ====== helpers: parse Postgres array formats safely ======
    function parsePgTextArray(v) {
        if (!v) return [];
        if (Array.isArray(v)) return v.filter(Boolean).map(String);

        // Sometimes Postgres arrays come as string: "{solo,couples,family}"
        if (typeof v === "string") {
            const s = v.trim();
            if (s.startsWith("{") && s.endsWith("}")) {
                const inner = s.slice(1, -1).trim();
                if (!inner) return [];
                return inner
                    .split(",")
                    .map(x => x.trim())
                    .map(x => x.replace(/^"|"$/g, "")) // remove surrounding quotes if exist
                    .filter(Boolean);
            }

            // Fallback: comma-separated
            if (s.includes(",")) {
                return s.split(",").map(x => x.trim()).filter(Boolean);
            }
            return s ? [s] : [];
        }

        return [];
    }

    // Normalize recommended_for tags to lower-case canonical tags
    function normalizeAudienceTags(v) {
        const arr = parsePgTextArray(v);
        return arr.map(x => String(x).trim().toLowerCase()).filter(Boolean);
    }

    // Normalize closed_days to ['mon','tue',...]
    function normalizeClosedDays(v) {
        const arr = normalizeAudienceTags(v); // reuse lowercasing parser
        const allowed = new Set(["sun", "mon", "tue", "wed", "thu", "fri", "sat"]);
        return arr.filter(d => allowed.has(d));
    }

    const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

    const pad2 = (n) => String(n).padStart(2, "0");
    function hm(hour, minute = 0) {
        return `${pad2(hour)}:${pad2(minute)}`;
    }

    /**
     * Normalize open_hours from DB:
     * - If already in { mon: {open:'HH:MM', close:'HH:MM'}, ... } => return as-is
     * - If Google Places format: { periods: [{open:{day,hour,minute}, close:{day,hour,minute}}, ...] }
     *   => convert to mon/tue.. with open/close strings.
     */
    function normalizeOpenHours(openHoursRaw) {
        if (!openHoursRaw) return null;

        // In case API already returns parsed object.
        const oh = openHoursRaw;

        // If already in engine-friendly shape (mon/tue...)
        const looksEngineLike =
            typeof oh === "object" &&
            oh !== null &&
            Object.keys(oh).some(k => DAY_KEYS.includes(k));

        if (looksEngineLike) {
            // Ensure open/close are strings "HH:MM"
            const out = {};
            for (const k of DAY_KEYS) {
                const rec = oh[k];
                if (!rec) continue;
                const open = rec.open;
                const close = rec.close;
                if (typeof open === "string" && typeof close === "string") {
                    out[k] = { open, close };
                }
            }
            return Object.keys(out).length ? out : null;
        }

        // Google Places shape (periods array)
        if (typeof oh === "object" && oh !== null && Array.isArray(oh.periods)) {
            const out = {}; // { mon: {open:'07:15', close:'19:00'}, ... }

            for (const p of oh.periods) {
                const o = p?.open;
                const c = p?.close;

                if (!o || typeof o.day !== "number" || typeof o.hour !== "number") continue;

                const dayKey = DAY_KEYS[o.day]; // 0=sun ... 6=sat
                const openStr = hm(o.hour, o.minute || 0);

                // Sometimes close can be missing (open 24h or not provided)
                let closeStr = "23:59";
                if (c && typeof c.day === "number" && typeof c.hour === "number") {
                    // If close.day differs (overnight), keep close time only (engine compares within same day anyway)
                    closeStr = hm(c.hour, c.minute || 0);
                }

                // If multiple periods per day, choose earliest open and latest close (simple robust rule)
                if (!out[dayKey]) {
                    out[dayKey] = { open: openStr, close: closeStr };
                } else {
                    const prev = out[dayKey];

                    // compare strings "HH:MM" lexicographically works because padded
                    if (openStr < prev.open) prev.open = openStr;
                    if (closeStr > prev.close) prev.close = closeStr;
                }
            }

            return Object.keys(out).length ? out : null;
        }

        return null;
    }


    const normalizedLocations = useMemo(() => {
        return (locations ?? []).map((p) => {
            const latVal = p.lat ?? p.latitude ?? null;
            const lngVal = p.lng ?? p.longitude ?? null;

            const openHoursNorm = normalizeOpenHours(p.openHours ?? p.open_hours);
            const closedDaysNorm = normalizeClosedDays(p.closedDays ?? p.closed_days);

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

                // ✅ normalized open hours for engine
                openHours: openHoursNorm,

                // ✅ normalize closed days to ['mon','tue',...]
                // If DB has none, we can derive from openHours:
                closedDays:
                    closedDaysNorm.length
                        ? closedDaysNorm
                        : openHoursNorm
                            ? DAY_KEYS.filter(d => !openHoursNorm[d]) // missing hours => closed
                            : [],

                // ✅ IMPORTANT: use DB audience tags
                recommendedFor: normalizeAudienceTags(p.recommendedFor ?? p.recommended_for),

                //tripTypes: p.tripTypes ?? p.trip_types ?? [],
                tripTypes: normalizeAudienceTags(p.tripTypes ?? p.trip_types),
                rating: Number(p.rating ?? 0),
            };
        });
    }, [locations]);

    useEffect(() => {
        console.log("LOCATIONS COUNT:", locations?.length);
        console.log("LOCATIONS NAMES:", (locations || []).map(l => l.name));
        if (!locations?.length) return;
        console.log("TripPlan first raw:", locations[0]);
        console.log("TripPlan first normalized cityId:", normalizedLocations?.[0]?.cityId);
    }, [locations, normalizedLocations]);

    useEffect(() => {
        if (!normalizedLocations?.length) return;
        console.log("normalized recommendedFor:", normalizedLocations[0].recommendedFor);
        console.log("normalized tripTypes:", normalizedLocations[0].tripTypes);
        console.log("normalized openHours:", normalizedLocations[0].openHours);
    }, [normalizedLocations]);




    useEffect(() => {
        console.log("raw locations:", locations?.[0]);
        console.log("normalized:", normalizedLocations?.[0]);
        console.log("dayPattern:", dayPattern);
    }, [locations, normalizedLocations, dayPattern]);

    /* ===============================
       1) Parse payload from CreatePlan
       =============================== */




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
