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
import { ActivityIndicator } from "react-native";
import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";

import { runTripEngine } from "./tripEngine";;
import { optimizeDayRoute } from "./googleDirections";
import { useLocations } from "../hooks/useLocations";

import { GOOGLE_API_KEY } from "../config";
import { useRouter } from "expo-router";
import { useTripTypeRules } from "../hooks/useTripTypeRules";
import { useCategories } from "../hooks/useCategories";
import { useAuth } from "../context/authContext";

import { scheduleTripReminder, computeTripStartDateTime } from "../utils/notifications";
import { Alert } from "react-native";



const TripPlan = () => {
    const router = useRouter();
    const { user, setUser, loading } = useAuth();

    const [isConfirmed, setIsConfirmed] = useState(false);

    //const { plan } = useLocalSearchParams();
    const { plan, locationsJson } = useLocalSearchParams();

    const tripRequest = useMemo(() => {
        try {
            return plan ? JSON.parse(plan) : null;
        } catch (e) {
            console.error("❌ Failed to parse plan:", e);
            return null;
        }
    }, [plan]);

    const passedLocations = useMemo(() => {
        try {
            return locationsJson ? JSON.parse(locationsJson) : null;
        } catch {
            return null;
        }
    }, [locationsJson]);


    const [finalPlan, setFinalPlan] = useState(null);
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const [savingPlan, setSavingPlan] = useState(false);
    const [favoritesAlertShown, setFavoritesAlertShown] = useState(false);
    //const { locations, isLoading: loadingLocations, fetchLocations } = useLocations();
    const { locations, isLoading: loadingLocations, fetchLocations, setLocationsDirect } = useLocations();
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

                openHours: openHoursNorm,

                //  normalize closed days to ['mon','tue',...]
                // If DB has none, we can derive from openHours:
                closedDays:
                    closedDaysNorm.length
                        ? closedDaysNorm
                        : openHoursNorm
                            ? DAY_KEYS.filter(d => !openHoursNorm[d]) // missing hours => closed
                            : [],

                //  IMPORTANT: use DB audience tags
                recommendedFor: normalizeAudienceTags(p.recommendedFor ?? p.recommended_for),

                //tripTypes: p.tripTypes ?? p.trip_types ?? [],
                tripTypes: normalizeAudienceTags(p.tripTypes ?? p.trip_types),
                rating: Number(p.rating ?? 0),

                coverPhotoUrl: p.coverPhotoUrl ?? p.cover_photo_url ?? null,
                coverPhotoReference: p.coverPhotoReference ?? p.cover_photo_reference ?? null,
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

    // 1) Parse payload from CreatePlan
    // useEffect(() => {
    //     if (!tripRequest?.destinationId || !tripRequest?.tripType) return;

    //     fetchLocations?.({
    //         cityId: tripRequest.destinationId,
    //         tripType: tripRequest.tripType,
    //         limit: 200,
    //     });
    // }, [tripRequest?.destinationId, tripRequest?.tripType, fetchLocations]);
    useEffect(() => {
        if (!tripRequest?.destinationId || !tripRequest?.tripType) return;

        //  إذا وصلتنا locations من CreatePlan، استخدميها
        if (Array.isArray(passedLocations) && passedLocations.length) {
            setLocationsDirect(passedLocations);
            return;
        }

        //  fallback فقط إذا ما وصل شيء
        fetchLocations?.({
            cityId: tripRequest.destinationId,
            tripType: tripRequest.tripType,
            limit: 200,
        });
    }, [tripRequest?.destinationId, tripRequest?.tripType, fetchLocations, passedLocations, setLocationsDirect]);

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


    // 2) Run Trip Engine
    const engineResult = useMemo(() => {
        if (!tripRequest) return null;
        if (loadingLocations || loadingRules || loadingCategories) return null;
        if (!normalizedLocations.length) return null;

        console.log("TripRequest preferredPlaces:", tripRequest?.preferredPlaces);
        console.log("First preferred:", tripRequest?.preferredPlaces?.[0]);


        return runTripEngine(tripRequest, normalizedLocations, dayPatternIds);
    }, [tripRequest, normalizedLocations, loadingLocations, loadingRules, loadingCategories, dayPatternIds]);


    //3) Debug logs (Terminal output)
    useEffect(() => {
        if (!engineResult || favoritesAlertShown) return;

        console.log("========== 🚀 Trip Engine Result ==========");
        console.log("🟢 Trip Request:", tripRequest);
        // console.log("🟡 Filtered Locations:", engineResult.allCandidates);
        //console.log("🔵 Scored Locations:", engineResult.scoredCandidates);
        console.log("📅 Daily Plan:", engineResult.dailyPlan);
        console.log("✅ Favorites placement report:", engineResult.favoritePlacementReport);
        console.log("==========================================");

        // ✅ هنا بالزبط ضيفي هذا الجزء:
        const failed = engineResult.favoritePlacementReport?.failed || [];
        if (failed.length) {
            console.log("❗ Favorites failed:", failed);

            Alert.alert(
                "Some favorites couldn’t be added",
                failed.map(f => `• ${f.name}: ${f.reason}`).join("\n")
            );
            setFavoritesAlertShown(true);
        }
    }, [engineResult, tripRequest]);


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
                        planCopy[day].polyline = planCopy[day].polyline || "";
                        planCopy[day].legDurationsMin = [];
                        continue;
                    }

                    const result = await optimizeDayRoute(places, GOOGLE_API_KEY);


                    if (!isMounted) return; //  stop if unmounted

                    planCopy[day].places = result.orderedPlaces;
                    planCopy[day].polyline = result.polyline || "";
                    planCopy[day].distance = result.distance;
                    planCopy[day].duration = result.duration;
                    planCopy[day].legDurationsMin = result.legDurationsMin || [];
                    planCopy[day].polyline = result.polyline || "";
                    planCopy[day].legDurationsMin = result.legDurationsMin || [];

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


    const days = useMemo(() => {
        if (!finalPlan) return [];
        return Object.keys(finalPlan).sort();
    }, [finalPlan]);


    const activeDay = days[activeDayIndex];

    useEffect(() => {
        if (!finalPlan) return;

        const dayKey = Object.keys(finalPlan).sort()[0];
        const firstPlace = finalPlan?.[dayKey]?.places?.[0];

        console.log("FIRST DAY KEY:", dayKey);
        console.log("FIRST PLACE IN DAY:", firstPlace);
        console.log("FIRST PLACE KEYS:", firstPlace ? Object.keys(firstPlace) : null);
    }, [finalPlan]);

    /* ===============================
       5) Build day schedule for UI
       =============================== */


    function toMinutes(h, m) {
        return h * 60 + m;
    }
    function minutesToHHMM(total) {
        const h = Math.floor(total / 60);
        const m = total % 60;
        const pad = (n) => String(n).padStart(2, "0");
        return `${pad(h)}:${pad(m)}`;
    }

    // يحول ISO إلى وقت محلي (حسب جهاز المستخدم)
    function getLocalHM(isoString) {
        const d = new Date(isoString);
        return { h: d.getHours(), m: d.getMinutes() };
    }


    const DEFAULT_IMG = Image.resolveAssetSource(require("../assets/img/ramallah.jpg")).uri;

    const dayLocations = useMemo(() => {
        if (!finalPlan || !activeDay) return [];

        const places = finalPlan[activeDay]?.places || [];

        // ناخذ وقت البداية والنهاية من tripRequest (وبشكل محلي)
        const { h: startH, m: startM } = tripRequest?.tripStartTime
            ? getLocalHM(tripRequest.tripStartTime)
            : { h: 10, m: 0 }; // fallback

        const { h: endH, m: endM } = tripRequest?.tripEndTime
            ? getLocalHM(tripRequest.tripEndTime)
            : { h: 17, m: 0 }; // fallback

        let cursor = toMinutes(startH, startM);
        const endLimit = toMinutes(endH, endM);

        const travelBuffer = 15; // دقائق انتقال تقديرية بين الأماكن

        return places.map((loc) => {
            const estMin = Number(loc.estimatedTime) || 60; // estimatedTime بالدقائق
            const startStr = minutesToHHMM(cursor);

            const finish = cursor + estMin;
            const finishStr = minutesToHHMM(finish);

            const exceeds = finish > endLimit;

            // جهزي المؤشر للمكان التالي
            cursor = finish + travelBuffer;

            const imageUrl =
                loc.coverPhotoUrl
                    ? loc.coverPhotoUrl
                    : loc.coverPhotoReference
                        ? `https://wallet-api-l77z.onrender.com/api/photos?ref=${encodeURIComponent(
                            loc.coverPhotoReference
                        )}&maxWidth=800`
                        : DEFAULT_IMG;

            return {
                id: loc.id,
                time: startStr,
                name: loc.name,
                duration: `${startStr} – ${finishStr}`,
                imageUrl,
                transport: "car",
                distance: "—",
                exceedsTimeWindow: exceeds, // اختياري للاستعراض/التلوين
            };
        });
    }, [finalPlan, activeDay, tripRequest]);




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
                            name={item.transport === "bicycle" ? "bicycle-outline" : "car-outline"}
                            size={18}
                            color="#4A6741"
                        />
                        <Text style={styles.distance}>{item.distance}</Text>
                    </View>
                )}
            </View>

            {/* Card */}
            {/* Card (tappable -> DetailsPage) */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                    // IMPORTANT: pass the locationId your DetailsPage expects
                    router.push({
                        pathname: "/DetailsPage",
                        params: {
                            locationId: item.id,          // <-- this matches your dayLocations id
                            returnTo: "/TripPlan",        // optional (DetailsPage will just router.back anyway)
                        },
                    });
                }}
                style={styles.card}
            >
                <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    onError={() => console.log("Image failed:", item.imageUrl)}
                />

                <View style={styles.cardBody}>
                    <Text style={styles.place}>{item.name}</Text>

                    <View style={styles.details}>
                        <Ionicons name="time-outline" size={14} color="#777" />
                        <Text style={styles.duration}>{item.duration}</Text>
                    </View>
                </View>

                {/* Keep pencil button - stop it from triggering card click */}
                <TouchableOpacity
                    style={styles.edit}
                    onPress={(e) => {
                        e?.stopPropagation?.();
                        // edit behavior here
                    }}
                >
                    <Ionicons name="pencil" size={18} color="#4A6741" />
                </TouchableOpacity>
            </TouchableOpacity>
        </View>
    );


    if (!tripRequest || loadingLocations || loadingRules || loadingCategories || !engineResult || loadingRoutes || !finalPlan) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#fff",
                    padding: 20,
                }}
            >
                <ActivityIndicator size="small" color="#5B7357" style={{ marginBottom: 12 }} />

                <Text
                    style={{
                        color: "#5B7357",
                        fontSize: 16,
                        fontWeight: "700",
                        textAlign: "center",
                    }}
                >
                    Please wait, the trip plan is loading.
                </Text>
            </View>
        );
    }
    const goHome = () => {
        router.replace("/home"); // أو pathname حسب عندك
    };

    async function onConfirmPlan({ goHomeAfter = false } = {}) {
        try {
            setSavingPlan(true);
            const user_id = user?.userId;            // DB user_id
            const firebase_uid = user?.firebase_uid; // Firebase uid

            console.log("AUTH user object:", user);
            console.log("user_id:", user_id);
            console.log("firebase_uid:", firebase_uid);

            if (!user_id || !firebase_uid) {
                alert("You need to login first.");
                return;
            }

            console.log("AUTH user object:", user);
            console.log("user_id to send:", user_id);
            console.log("firebase_uid to send:", firebase_uid);


            if (loading) {
                alert("Loading your account... try again in a moment.");
                return;
            }

            if (!user_id) {
                alert("You need to login first.");
                return;
            }

            const res = await fetch("https://wallet-api-l77z.onrender.com/api/confirmed-trip-plans", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "user-id": String(user_id),
                    "firebase-uid": String(firebase_uid),
                },
                body: JSON.stringify({
                    title: `${tripRequest?.destinationName || tripRequest?.destinationId} - ${tripRequest?.tripType}`,
                    answeredSurvey: false,
                    published: false,
                    tripRequest,
                    finalPlan,
                }),
            });

            console.log("STATUS:", res.status);
            console.log("URL:", res.url);
            console.log("CONTENT-TYPE:", res.headers.get("content-type"));


            const text = await res.text();
            let data;

            try {
                data = JSON.parse(text);
            } catch {
                throw new Error("Server returned non-JSON: " + text.slice(0, 80));
            }

            //const data = await res.json();
            if (!res.ok) throw new Error(data?.message || "Failed to confirm plan");
            setIsConfirmed(true);

            // 2) Ask user if they want reminders (GOOD UX)
            Alert.alert(
                "Reminder",
                "Do you want a notification 1 day before your trip?",
                [
                    { text: "No thanks", style: "cancel" },
                    {
                        text: "Yes",
                        onPress: async () => {
                            // tripId from backend if available, else fallback:
                            const tripId = data?.id || data?.saved_trip_plan_id || "trip";

                            const tripStart = computeTripStartDateTime(tripRequest);

                            const notifId = await scheduleTripReminder({
                                tripId,
                                destinationName: tripRequest?.destinationName,
                                tripStartDateTime: tripStart,
                            });

                            if (!notifId) {
                                Alert.alert(
                                    "Couldn’t schedule reminder",
                                    "Notifications are disabled or the reminder time is already in the past."
                                );
                            } else {
                                Alert.alert("Done ✅", "Reminder scheduled for 1 day before your trip.");
                            }
                        },
                    },
                ]
            );

            alert("Plan confirmed successfully!");
            if (goHomeAfter) goHome();
        } catch (e) {
            alert(e.message);
        } finally {
            setSavingPlan(false);
        }
    }

    const handleHeaderBack = () => {
        const goHome = () => router.replace("/home");

        if (savingPlan) return;

        if (isConfirmed) {
            goHome();
            return;
        }

        Alert.alert(
            "Confirm trip?",
            "You haven't confirmed this trip yet. Do you want to confirm it now?",
            [
                { text: "No", style: "cancel", onPress: goHome },
                {
                    text: "Yes",
                    onPress: async () => {
                        await onConfirmPlan({ goHomeAfter: true });
                    },
                },
            ]
        );
    };

    //UI
    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond showProfile={true} profileName="Trip Plan" onBack={handleHeaderBack} />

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


                        <View style={{ flexDirection: "row", marginLeft: 5 }}>
                            {/* Map icon */}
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
                                style={{ padding: 6 }}
                            >
                                <Ionicons name="map-outline" size={20} color="#4A6741" />
                            </TouchableOpacity>

                            {/* Packing tips icon */}
                            <TouchableOpacity
                                onPress={() => {
                                    router.push({
                                        pathname: "/PackingTips",
                                        params: {
                                            plan: plan, // pass same string param you already have
                                        },
                                    });
                                }}
                                style={{ padding: 6 }}
                            >
                                <Ionicons name="bag-outline" size={20} color="#4A6741" />
                            </TouchableOpacity>
                        </View>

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

                    <TouchableOpacity
                        onPress={() => {
                            router.push({
                                // عدّل المسار حسب مكان createPlan عندك في expo-router
                                // مثال: "/createPlan" أو "/(dashboard)/createPlan"
                                pathname: "/createPlan",
                                params: {
                                    editPlan: plan,                 // نفس string اللي وصل TripPlan
                                    editLocationsJson: locationsJson || "", // اختياري
                                },
                            });
                        }}
                        style={{
                            backgroundColor: "#E5E5E5",
                            paddingVertical: 12,
                            borderRadius: 12,
                            marginTop: 12,
                        }}
                    >
                        <Text style={{ textAlign: "center", fontWeight: "700", color: "#333" }}>
                            Edit Form
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        // onPress={onConfirmPlan}
                        onPress={() => onConfirmPlan({ goHomeAfter: false })}
                        disabled={savingPlan}
                        style={{
                            backgroundColor: "#4A6741",
                            paddingVertical: 14,
                            borderRadius: 12,
                            marginTop: 12,
                            opacity: savingPlan ? 0.7 : 1,
                        }}
                    >
                        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
                            {savingPlan ? "Confirming..." : "Confirm this plan"}
                        </Text>
                    </TouchableOpacity>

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
