import React, { useMemo, useState, useEffect } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    FlatList,
    Image,
    Modal,
    TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";
import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";
import { runTripEngine } from "./tripEngine";
import { optimizeDayRoute } from "./googleDirections";
import { useLocations } from "../hooks/useLocations";
import { GOOGLE_API_KEY } from "../config";
import { useRouter, useNavigation } from "expo-router";
import { useTripTypeRules } from "../hooks/useTripTypeRules";
import { useCategories } from "../hooks/useCategories";
import { useAuth } from "../context/authContext";
import { scheduleTripReminder, computeTripStartDateTime } from "../utils/notifications";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../i18n/LanguageProvider";
import { I18nManager } from "react-native";
import { useAppTheme } from "../context/ThemeProvider";

const TripPlan = () => {
    const router = useRouter();
    const { user, loading } = useAuth();
    const { t } = useTranslation();
    const { lang } = useLanguage();
    const isRTL = I18nManager.isRTL;
    const { i18n } = useTranslation();
    const isArabic = String(i18n.language || "").toLowerCase().startsWith("ar");
    const { theme, themeMode } = useAppTheme();

    const [isConfirmed, setIsConfirmed] = useState(false);

    const { plan, locationsJson, pendingKey, returnTo, restoreDayIndex } = useLocalSearchParams();
    console.log("TripPlan params:", { hasPlan: !!plan, pendingKey, returnTo });

    const [tripRequestState, setTripRequestState] = useState(null);

    const tripRequest = useMemo(() => {
        if (plan) {
            try {
                return plan ? JSON.parse(plan) : null;
            } catch (e) {
                console.error("❌ Failed to parse plan:", e);
                // return null;
            }
        }
        return tripRequestState;
    }, [plan, tripRequestState]);


    const passedLocations = useMemo(() => {
        try {
            return locationsJson ? JSON.parse(locationsJson) : null;
        } catch {
            return null;
        }
    }, [locationsJson]);

    const [finalPlan, setFinalPlan] = useState(null);
    const [loadingRoutes, setLoadingRoutes] = useState(false);
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const [savingPlan, setSavingPlan] = useState(false);
    const [favoritesAlertShown, setFavoritesAlertShown] = useState(false);

    const { locations, isLoading: loadingLocations, fetchLocations, setLocationsDirect } = useLocations();
    const { dayPattern, isLoading: loadingRules, fetchTripTypeRules } = useTripTypeRules();
    const { categories, isLoading: loadingCategories, fetchCategories } = useCategories();

    const [weatherByDay, setWeatherByDay] = useState({});

    const classifyWeatherKind = (code) => {
        const c = Number(code);
        if (!Number.isFinite(c)) return "good";

        // Storm in Open-Meteo codes
        if (c >= 95 && c <= 99) return "storm";

        // Rain-ish (drizzle/rain/showers)
        if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return "rain";

        // Snow treated like storm-ish? (اختياري)
        if (c >= 71 && c <= 86) return "storm";

        return "good";
    };


    useEffect(() => {
        if (!tripRequest?.startDate || !tripRequest?.endDate) return;
        if (!cityCenter?.lat || !cityCenter?.lng) return;

        const start = String(tripRequest.startDate).slice(0, 10);
        const end = String(tripRequest.endDate).slice(0, 10);

        let cancelled = false;

        (async () => {
            try {
                const url =
                    `https://api.open-meteo.com/v1/forecast` +
                    `?latitude=${cityCenter.lat}` +
                    `&longitude=${cityCenter.lng}` +
                    `&daily=weathercode` +
                    `&timezone=auto` +
                    `&start_date=${start}` +
                    `&end_date=${end}`;

                const res = await fetch(url);
                const json = await res.json();

                const times = json?.daily?.time || [];
                const codes = json?.daily?.weathercode || [];

                const map = {};
                for (let i = 0; i < times.length; i++) {
                    const dayKey = times[i];
                    const code = codes[i];
                    map[dayKey] = { code, kind: classifyWeatherKind(code) };
                }

                if (!cancelled) setWeatherByDay(map);
            } catch (e) {
                console.log("Weather fetch failed:", e?.message);
                if (!cancelled) setWeatherByDay({});
            }
        })();

        return () => { cancelled = true; };
    }, [tripRequest?.startDate, tripRequest?.endDate, cityCenter?.lat, cityCenter?.lng]);


    // Persist edits (AsyncStorage)
    const EDIT_KEY = useMemo(() => {
        if (!tripRequest) return null;
        const d = tripRequest?.destinationId || "dest";
        const t = tripRequest?.tripType || "type";
        const s = tripRequest?.tripStartTime ? String(tripRequest.tripStartTime).slice(0, 10) : "date";
        return `tripplan_edit_${d}_${t}_${s}`;
    }, [tripRequest]);

    const ALERT_SHOWN_KEY = useMemo(() => {
        if (!EDIT_KEY) return null;
        return `${EDIT_KEY}_preferred_alert_shown`;
    }, [EDIT_KEY]);

    const PENDING_PLAN_KEY = useMemo(() => {
        if (!EDIT_KEY) return null;
        return `${EDIT_KEY}_pending_login_plan`;
    }, [EDIT_KEY]);

    const [restoredFromStorage, setRestoredFromStorage] = useState(false);

    const POST_LOGIN_REDIRECT_KEY = "post_login_redirect";

    const navigation = useNavigation();
    const goHome = () => router.replace("/(dashboard)/home");

    const safeGoBack = () => {
        if (navigation?.canGoBack?.()) {
            router.back();
        } else {
            // pick the screen you want as fallback
            // router.replace({
            //     pathname: returnTo || "/(dashboard)/home",
            //     params: pendingKey ? { pendingKey } : {},
            // });
            router.replace(returnTo || "/(dashboard)/home");
        }
    };

    useEffect(() => {
        //if (!pendingKey) return;
        const key = pendingKey ? String(pendingKey) : null;
        if (!key) return;

        (async () => {
            try {
                //const saved = await AsyncStorage.getItem(String(pendingKey));
                const saved = await AsyncStorage.getItem(key);
                if (!saved) return;

                const parsed = JSON.parse(saved);

                if (parsed?.tripRequest) {
                    setTripRequestState(parsed.tripRequest);
                }

                if (parsed?.locationsJson) {
                    try {
                        const locs = JSON.parse(parsed.locationsJson);
                        if (Array.isArray(locs) && locs.length) {
                            setLocationsDirect(locs);
                        }
                    } catch { }
                }

                if (parsed?.finalPlan) {
                    setFinalPlan(parsed.finalPlan);
                    setLoadingRoutes(false);
                    setRestoredFromStorage(true);

                    if (EDIT_KEY) {
                        await AsyncStorage.setItem(EDIT_KEY, JSON.stringify(parsed.finalPlan));
                    }
                }

                await AsyncStorage.removeItem(key);
            } catch (e) {
                console.log("Failed to restore pending plan:", e?.message);
            }
            console.log("Pending restore key:", key);
            const saved = await AsyncStorage.getItem(key);
            console.log("Pending restore saved length:", saved?.length || 0);
        })();

    }, [pendingKey, EDIT_KEY, setLocationsDirect]);

    // Restore saved edited plan (if exists)
    useEffect(() => {
        if (!EDIT_KEY) return;

        (async () => {
            try {
                const saved = await AsyncStorage.getItem(EDIT_KEY);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed && typeof parsed === "object") {
                        setFinalPlan(parsed);
                        setLoadingRoutes(false);
                        setRestoredFromStorage(true);
                    }
                }
            } catch (e) {
                console.log("Failed to restore edited plan:", e?.message);
            }
        })();
    }, [EDIT_KEY]);

    // Edit modal state
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editSearch, setEditSearch] = useState("");
    const [editContext, setEditContext] = useState(null);
    // editContext = { dayKey, placeIndex, currentPlace }

    // ====== helpers: parse Postgres array formats safely ======
    function parsePgTextArray(v) {
        if (!v) return [];
        if (Array.isArray(v)) return v.filter(Boolean).map(String);

        if (typeof v === "string") {
            const s = v.trim();
            if (s.startsWith("{") && s.endsWith("}")) {
                const inner = s.slice(1, -1).trim();
                if (!inner) return [];
                return inner
                    .split(",")
                    .map((x) => x.trim())
                    .map((x) => x.replace(/^"|"$/g, ""))
                    .filter(Boolean);
            }

            if (s.includes(",")) {
                return s.split(",").map((x) => x.trim()).filter(Boolean);
            }
            return s ? [s] : [];
        }

        return [];
    }

    function normalizeAudienceTags(v) {
        const arr = parsePgTextArray(v);
        return arr.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
    }

    function normalizeClosedDays(v) {
        const arr = normalizeAudienceTags(v);
        const allowed = new Set(["sun", "mon", "tue", "wed", "thu", "fri", "sat"]);
        return arr.filter((d) => allowed.has(d));
    }

    const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

    const pad2 = (n) => String(n).padStart(2, "0");
    function hm(hour, minute = 0) {
        return `${pad2(hour)}:${pad2(minute)}`;
    }

    function normalizeOpenHours(openHoursRaw) {
        if (!openHoursRaw) return null;

        const oh = openHoursRaw;

        const looksEngineLike =
            typeof oh === "object" &&
            oh !== null &&
            Object.keys(oh).some((k) => DAY_KEYS.includes(k));

        if (looksEngineLike) {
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

        if (typeof oh === "object" && oh !== null && Array.isArray(oh.periods)) {
            const out = {};

            for (const p of oh.periods) {
                const o = p?.open;
                const c = p?.close;

                if (!o || typeof o.day !== "number" || typeof o.hour !== "number") continue;

                const dayKey = DAY_KEYS[o.day];
                const openStr = hm(o.hour, o.minute || 0);

                let closeStr = "23:59";
                if (c && typeof c.day === "number" && typeof c.hour === "number") {
                    closeStr = hm(c.hour, c.minute || 0);
                }

                if (!out[dayKey]) {
                    out[dayKey] = { open: openStr, close: closeStr };
                } else {
                    const prev = out[dayKey];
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

                closedDays:
                    closedDaysNorm.length
                        ? closedDaysNorm
                        : openHoursNorm
                            ? DAY_KEYS.filter((d) => !openHoursNorm[d])
                            : [],

                recommendedFor: normalizeAudienceTags(p.recommendedFor ?? p.recommended_for),
                tripTypes: normalizeAudienceTags(p.tripTypes ?? p.trip_types),
                rating: Number(p.rating ?? 0),

                coverPhotoUrl: p.coverPhotoUrl ?? p.cover_photo_url ?? null,
                coverPhotoReference: p.coverPhotoReference ?? p.cover_photo_reference ?? null,
            };
        });
    }, [locations]);

    const cityCenter = useMemo(() => {
        const pts = (normalizedLocations || []).filter(p => p?.lat != null && p?.lng != null);
        if (!pts.length) return null;

        const sum = pts.reduce((acc, p) => {
            acc.lat += Number(p.lat);
            acc.lng += Number(p.lng);
            return acc;
        }, { lat: 0, lng: 0 });

        return { lat: sum.lat / pts.length, lng: sum.lng / pts.length };
    }, [normalizedLocations]);

    useEffect(() => {
        if (!tripRequest?.destinationId || !tripRequest?.tripType) return;

        if (restoredFromStorage) return;

        if (Array.isArray(locations) && locations.length) return;

        if (Array.isArray(passedLocations) && passedLocations.length) {
            setLocationsDirect(passedLocations);
            return;
        }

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
        const slugToId = new Map(list.map((c) => [String(c.slug || "").toLowerCase(), c.id]));

        const dp = Array.isArray(dayPattern) ? dayPattern : [];
        return dp.map((rule) => ({
            ...rule,
            categories: (rule.categories || [])
                .map((v) => {
                    const s = String(v || "").trim();
                    const lower = s.toLowerCase();
                    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
                    return slugToId.get(lower) || null;
                })
                .filter(Boolean),
        }));
    }, [dayPattern, categories]);

    const engineResult = useMemo(() => {
        if (!tripRequest) return null;
        if (loadingLocations || loadingRules || loadingCategories) return null;
        if (!normalizedLocations.length) return null;

        const hasWeather = Object.keys(weatherByDay || {}).length > 0;
        // if (!hasWeather) return null;

        return runTripEngine(tripRequest, normalizedLocations, dayPatternIds, weatherByDay || {}, categories);
    }, [
        tripRequest,
        normalizedLocations,
        loadingLocations,
        loadingRules,
        loadingCategories,
        dayPatternIds,
        weatherByDay,
        categories,
    ]);

    const favoriteReasonText = (f) => {
        const name = f?.name || t("tripplan_place");
        const code = f?.code;

        switch (code) {
            case "NOT_FOUND":
                return `• ${name}: ${t("tripplan_fav_reason_not_found")}`;
            case "WRONG_CITY":
                return `• ${name}: ${t("tripplan_fav_reason_wrong_city")}`;
            case "WRONG_TRIPTYPE":
                return `• ${name}: ${t("tripplan_fav_reason_wrong_triptype")}`;
            case "CLOSED_ON_TRIP_DAYS":
                return `• ${name}: ${t("tripplan_fav_reason_closed_days")}`;
            case "NO_SUITABLE_TIME":
                return `• ${name}: ${t("tripplan_fav_reason_no_suitable_time")}`;
            case "OVER_BUDGET":
                return `• ${name}: ${t("tripplan_fav_reason_over_budget")}`;
            case "MISSING_ESTIMATED_TIME":
                return `• ${name}: ${t("tripplan_fav_reason_missing_estimated")}`;
            case "NO_REMAINING_TIME":
                return `• ${name}: ${t("tripplan_fav_reason_no_remaining_time")}`;
            case "WEATHER_UNSUITABLE":
                return `• ${name}: ${t("tripplan_fav_reason_weather")}`;
            default:
                return `• ${name}: ${t("tripplan_fav_reason_generic")}`;
        }
    };

    useEffect(() => {
        if (!ALERT_SHOWN_KEY) return;

        (async () => {
            try {
                const v = await AsyncStorage.getItem(ALERT_SHOWN_KEY);
                if (v === "1") {
                    setFavoritesAlertShown(true); // already shown before
                }
            } catch (e) {
                // ignore
            }
        })();
    }, [ALERT_SHOWN_KEY]);

    // Favorite warnings
    useEffect(() => {
        if (!engineResult || favoritesAlertShown) return;
        if (!ALERT_SHOWN_KEY) return;

        //const failed = engineResult.favoritePlacementReport?.failed || [];
        const failed = engineResult.preferredDiagnostics?.failed || [];
        if (failed.length) {
            Alert.alert(
                t("tripplan_favorites_failed_title"),
                failed.map(favoriteReasonText).join("\n")
            );
            setFavoritesAlertShown(true);
        }
        AsyncStorage.setItem(ALERT_SHOWN_KEY, "1").catch(() => { });
    }, [engineResult, favoritesAlertShown, ALERT_SHOWN_KEY]);


    // Build routes initially ONLY if we did not restore an edited plan
    useEffect(() => {
        if (restoredFromStorage) return;
        if (!engineResult?.dailyPlan) return;

        let isMounted = true;

        async function applyRouting() {
            try {
                setLoadingRoutes(true);

                const planCopy = JSON.parse(JSON.stringify(engineResult.dailyPlan));

                for (const day of Object.keys(planCopy)) {
                    const placesAll = planCopy[day].places || [];
                    const places = placesAll.filter((p) => p?.lat != null && p?.lng != null);

                    if (places.length < 2) {
                        planCopy[day].polyline = planCopy[day].polyline || "";
                        planCopy[day].legDurationsMin = [];
                        continue;
                    }

                    const result = await optimizeDayRoute(places, GOOGLE_API_KEY);

                    if (!isMounted) return;

                    planCopy[day].places = result.orderedPlaces;
                    planCopy[day].polyline = result.polyline || "";
                    planCopy[day].distance = result.distance;
                    planCopy[day].duration = result.duration;
                    planCopy[day].legDurationsMin = result.legDurationsMin || [];
                    planCopy[day].legDistancesMeters = result.legDistancesMeters || [];
                    planCopy[day].modeUsed = result.modeUsed || null;
                    planCopy[day].durationIsEstimated = !!result.durationIsEstimated;
                }

                if (isMounted) {
                    setFinalPlan(planCopy);
                    setLoadingRoutes(false);

                    // Save initial plan as baseline edited state
                    if (EDIT_KEY) {
                        await AsyncStorage.setItem(EDIT_KEY, JSON.stringify(planCopy));
                    }
                }
            } catch (err) {
                if (isMounted) {
                    console.error("❌ Routing failed:", err);
                    setLoadingRoutes(false);
                }
            }
        }

        applyRouting();
        return () => {
            isMounted = false;
        };
    }, [engineResult, restoredFromStorage, EDIT_KEY]);

    const days = useMemo(() => {
        if (!finalPlan) return [];
        return Object.keys(finalPlan).sort();
    }, [finalPlan]);

    const activeDay = days[activeDayIndex];

    useEffect(() => {
        if (restoreDayIndex == null) return;
        const idx = Number(restoreDayIndex);
        if (!Number.isFinite(idx)) return;

        // Wait until days exist (finalPlan loaded)
        if (!days?.length) return;

        const clamped = Math.max(0, Math.min(idx, days.length - 1));
        setActiveDayIndex(clamped);
    }, [restoreDayIndex, days?.length]);

    // ===============================
    // Day schedule UI helpers
    // ===============================
    function toMinutes(h, m) {
        return h * 60 + m;
    }
    function minutesToHHMM(total) {
        const h = Math.floor(total / 60);
        const m = total % 60;
        const pad = (n) => String(n).padStart(2, "0");
        return `${pad(h)}:${pad(m)}`;
    }

    function getLocalHM(isoString) {
        const d = new Date(isoString);
        return { h: d.getHours(), m: d.getMinutes() };
    }

    const DEFAULT_IMG = Image.resolveAssetSource(require("../assets/img/ramallah.jpg")).uri;

    const formatLegDistance = (meters) => {
        const m = Number(meters || 0);
        if (!m || m <= 0) return "—";

        if (m >= 1000) {
            const val = (m / 1000).toFixed(1);
            return isArabic ? `${val} كم` : `${val} km`;
        }

        const val = Math.round(m);
        return isArabic ? `${val} م` : `${val} m`;
    };

    const dayLocations = useMemo(() => {
        if (!finalPlan || !activeDay) return [];

        const places = finalPlan[activeDay]?.places || [];

        const { h: startH, m: startM } = tripRequest?.tripStartTime
            ? getLocalHM(tripRequest.tripStartTime)
            : { h: 10, m: 0 };

        const { h: endH, m: endM } = tripRequest?.tripEndTime
            ? getLocalHM(tripRequest.tripEndTime)
            : { h: 17, m: 0 };

        let cursor = toMinutes(startH, startM);
        const endLimit = toMinutes(endH, endM);

        const travelBuffer = 15;

        const legDistances = finalPlan?.[activeDay]?.legDistancesMeters || [];

        return places.map((loc, idx) => {
            const estMin = Number(loc.estimatedTime) || 60;
            const startStr = minutesToHHMM(cursor);

            const finish = cursor + estMin;
            const finishStr = minutesToHHMM(finish);

            const exceeds = finish > endLimit;

            cursor = finish + travelBuffer;

            const imageUrl =
                loc.coverPhotoUrl
                    ? loc.coverPhotoUrl
                    : loc.coverPhotoReference
                        ? `https://wallet-api-l77z.onrender.com/api/photos?ref=${encodeURIComponent(
                            loc.coverPhotoReference
                        )}&maxWidth=800`
                        : DEFAULT_IMG;

            const meters = Number(legDistances[idx] || 0);
            const distanceText = formatLegDistance(legDistances[idx]);

            return {
                id: loc.id,
                time: startStr,
                name: loc.name,
                duration: `${startStr} – ${finishStr}`,
                imageUrl,
                transport: "car",
                distance: distanceText,
                exceedsTimeWindow: exceeds,
            };
        });
    }, [finalPlan, activeDay, tripRequest]);

    // ===============================
    // Availability + Cost filter helpers (edit modal)
    // ===============================
    const parseHHMMToMinutes = (s) => {
        if (!s || typeof s !== "string" || !s.includes(":")) return null;
        const [hh, mm] = s.split(":").map((x) => Number(x));
        if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
        return hh * 60 + mm;
    };

    const getWeekdayKeyFromDayString = (dayStr) => {
        const s = String(dayStr || "");
        const dateOnly = s.includes("T") ? s.slice(0, 10) : s;
        const d = new Date(dateOnly);
        const jsDay = d.getDay(); // 0=sun..6=sat
        return DAY_KEYS[jsDay] || null;
    };

    const getTripWindowMinutes = () => {
        const { h: startH, m: startM } = tripRequest?.tripStartTime
            ? getLocalHM(tripRequest.tripStartTime)
            : { h: 10, m: 0 };

        const { h: endH, m: endM } = tripRequest?.tripEndTime
            ? getLocalHM(tripRequest.tripEndTime)
            : { h: 17, m: 0 };

        return { startMin: toMinutes(startH, startM), endMin: toMinutes(endH, endM) };
    };

    const isOpenInTripWindow = (place, dayKeyStr) => {
        // If we don't have hours, don't block
        if (!place?.openHours) return true;

        const weekdayKey = getWeekdayKeyFromDayString(dayKeyStr);
        if (!weekdayKey) return true;

        if (Array.isArray(place.closedDays) && place.closedDays.includes(weekdayKey)) return false;

        const rec = place.openHours?.[weekdayKey];
        if (!rec?.open || !rec?.close) return false;

        const openMin = parseHHMMToMinutes(rec.open);
        const closeMin = parseHHMMToMinutes(rec.close);
        if (openMin == null || closeMin == null) return true;

        const { startMin, endMin } = getTripWindowMinutes();
        return openMin <= endMin && closeMin >= startMin;
    };

    const isSimilarCost = (candidate, current) => {
        const c = Number(candidate?.maxCost || 0);
        const cur = Number(current?.maxCost || 0);

        // If current has no cost info, don't block
        if (!cur || cur <= 0) return true;

        const tol = Math.max(10, cur * 0.25); // ± max(10, 25%)
        return Math.abs(c - cur) <= tol;
    };

    // ===============================
    // Edit modal logic
    // ===============================
    const openEditModal = (placeIndex) => {
        const dayKey = activeDay;
        const dayData = finalPlan?.[dayKey];
        const currentPlace = dayData?.places?.[placeIndex];
        if (!dayKey || !currentPlace) return;

        setEditContext({ dayKey, placeIndex, currentPlace });
        setEditSearch("");
        setEditModalVisible(true);
    };

    const editCandidates = useMemo(() => {
        if (!editContext || !normalizedLocations?.length || !finalPlan) return [];

        const { dayKey, currentPlace } = editContext;
        const dayData = finalPlan?.[dayKey];
        const usedIds = new Set((dayData?.places || []).map((p) => p.id));

        const query = editSearch.trim().toLowerCase();
        const currentCategoryId = currentPlace?.categoryId ?? null;

        const tripType = String(tripRequest?.tripType || "").toLowerCase();

        return normalizedLocations
            .filter((p) => {
                // Same category
                if (currentCategoryId && p.categoryId !== currentCategoryId) return false;

                // Similar cost range
                if (!isSimilarCost(p, currentPlace)) return false;

                // Avoid duplicates in the same day (except replacing current)
                if (usedIds.has(p.id) && p.id !== currentPlace.id) return false;

                // TripType matching (if tagged)
                if (tripType && Array.isArray(p.tripTypes) && p.tripTypes.length) {
                    if (!p.tripTypes.includes(tripType)) return false;
                }

                // Avoid closed days / outside opening hours for that day
                if (!isOpenInTripWindow(p, dayKey)) return false;

                // Search by name
                if (query) return String(p.name || "").toLowerCase().includes(query);

                return true;
            })
            .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    }, [editContext, normalizedLocations, finalPlan, editSearch, tripRequest?.tripType]);

    const replacePlaceInPlan = async (newPlace) => {
        if (!editContext) return;

        const { dayKey, placeIndex } = editContext;
        const dayData = finalPlan?.[dayKey];
        if (!dayData) return;

        try {
            const newPlan = JSON.parse(JSON.stringify(finalPlan));

            newPlan[dayKey].places[placeIndex] = newPlace;

            // Re-optimize only this day
            const placesAll = newPlan[dayKey].places || [];
            const placesForRoute = placesAll.filter((p) => p?.lat != null && p?.lng != null);

            if (placesForRoute.length >= 2) {
                const result = await optimizeDayRoute(placesForRoute, GOOGLE_API_KEY);
                newPlan[dayKey].places = result.orderedPlaces;
                newPlan[dayKey].polyline = result.polyline || "";
                newPlan[dayKey].distance = result.distance;
                newPlan[dayKey].duration = result.duration;
                newPlan[dayKey].legDurationsMin = result.legDurationsMin || [];
                newPlan[dayKey].legDistancesMeters = result.legDistancesMeters || [];
                newPlan[dayKey].modeUsed = result.modeUsed || null;
                newPlan[dayKey].durationIsEstimated = !!result.durationIsEstimated;
            } else {
                newPlan[dayKey].polyline = "";
                newPlan[dayKey].legDurationsMin = [];
                newPlan[dayKey].legDistancesMeters = [];
            }

            setFinalPlan(newPlan);

            // ✅ Persist the edit so it stays after navigating away & back
            if (EDIT_KEY) {
                await AsyncStorage.setItem(EDIT_KEY, JSON.stringify(newPlan));
            }

            setEditModalVisible(false);
            setEditContext(null);
        } catch (e) {
            console.error("Replace place failed:", e);
            Alert.alert("Error", "Could not update this day. Please try again.");
        }
    };

    // ===============================
    // Render item (tappable card + pencil)
    // ===============================
    const renderItem = ({ item, index }) => (
        <View style={styles.row}>
            <View style={styles.leftCol}>
                <Text style={[styles.time, { color: theme.subtitle }]}>{item.time}</Text>

                <View style={[styles.circle, { backgroundColor: theme.accent }]}>
                    <Text style={styles.circleText}>{index + 1}</Text>
                </View>

                {index < dayLocations.length - 1 && <View style={[styles.line, { backgroundColor: theme.placeholderBorderColor }]} />}

                {index < dayLocations.length - 1 && (
                    <View style={styles.transportBlock}>
                        <Ionicons name="car-outline" size={18} color={theme.iconColor || theme.accent} />
                        <Text style={[styles.distance, { color: theme.subtitle }]}>{item.distance}</Text>
                    </View>
                )}
            </View>

            {/* Card (tappable -> DetailsPage) */}
            <TouchableOpacity
                activeOpacity={0.92}
                onPress={() => {
                    router.push({
                        pathname: "/DetailsPage",
                        params: {
                            locationId: item.id,
                            returnTo: "/TripPlan",
                        },
                    });
                }}
                style={[
                    styles.card,
                    { backgroundColor: theme.uiBackground },
                ]}
            >
                <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    onError={() => console.log("Image failed:", item.imageUrl)}
                />

                <View style={styles.cardBody}>
                    <Text style={[styles.place, { textAlign: isRTL ? "right" : "left", color: theme.title }]}>
                        {item.name}
                    </Text>

                    <View style={[styles.details, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                        <Ionicons name="time-outline" size={14} color={theme.iconColor} />
                        <Text style={[styles.duration, { color: theme.subtitle }, isRTL ? { marginRight: 4 } : { marginLeft: 4 }]}>
                            {item.duration}
                        </Text>
                    </View>
                </View>

                {/* Pencil (edit) */}
                <TouchableOpacity

                    onPress={() => openEditModal(index)}
                    style={[styles.edit, { backgroundColor: theme.contentbackground }, isRTL ? { left: 10 } : { right: 10 }]}
                >
                    <Ionicons name="pencil" size={18} color={theme.iconColor || theme.accent} />

                </TouchableOpacity>
            </TouchableOpacity>
        </View>
    );

    const mustWaitForEngine = !restoredFromStorage && (loadingLocations || loadingRules || loadingCategories || loadingRoutes);

    if (!tripRequest || mustWaitForEngine || !finalPlan) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: theme.contentbackground,
                    padding: 20,
                }}
            >
                <ActivityIndicator size="small" color={theme.accent} style={{ marginBottom: 12 }} />
                <Text
                    style={{
                        color: theme.title,
                        fontSize: 16,
                        fontWeight: "700",
                        textAlign: "center",
                    }}
                >
                    {t("tripplan_loading")}
                </Text>
            </View>
        );
    }

    async function onConfirmPlan({ goHomeAfter = false } = {}) {
        try {
            setSavingPlan(true);

            const user_id = user?.userId;
            const firebase_uid = user?.firebase_uid;

            if (!user_id || !firebase_uid) {
                Alert.alert(
                    t("tripplan_login_first_title"),
                    t("tripplan_login_first_body"),
                    [
                        { text: t("cancel"), style: "cancel" },
                        {
                            text: t("login_now"),
                            onPress: async () => {
                                try {
                                    if (!PENDING_PLAN_KEY) {
                                        Alert.alert(t("error"), t("tripplan_pending_save_failed"));
                                        return;
                                    }

                                    await AsyncStorage.setItem(
                                        PENDING_PLAN_KEY,
                                        JSON.stringify({
                                            tripRequest,
                                            finalPlan,
                                            locationsJson: JSON.stringify(normalizedLocations || []),
                                            createdAt: Date.now(),
                                        })
                                    );

                                    await AsyncStorage.setItem(
                                        POST_LOGIN_REDIRECT_KEY,
                                        JSON.stringify({
                                            pathname: "/TripPlan",
                                            params: { pendingKey: PENDING_PLAN_KEY || "" },
                                        })
                                    );

                                    router.push({
                                        pathname: "/login",
                                        params: { pendingKey: PENDING_PLAN_KEY },
                                    });
                                } catch (e) {
                                    console.log("Failed to save pending plan:", e?.message);
                                    Alert.alert(t("error"), t("tripplan_pending_save_failed"));
                                }
                            },
                        },
                    ]
                );
                return;
            }

            if (loading) {
                alert(t("tripplan_account_loading"));
                return;
            }

            const res = await fetch(
                "https://wallet-api-l77z.onrender.com/api/confirmed-trip-plans",
                {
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
                }
            );

            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                throw new Error("Server returned non-JSON: " + text.slice(0, 80));
            }

            if (!res.ok) throw new Error(data?.message || "Failed to confirm plan");

            setIsConfirmed(true);

            if (EDIT_KEY) await AsyncStorage.removeItem(EDIT_KEY);
            if (ALERT_SHOWN_KEY) await AsyncStorage.removeItem(ALERT_SHOWN_KEY);

            // ✅ First success message
            Alert.alert(
                t("tripplan_confirmed_success_title") || "Trip confirmed!",
                t("tripplan_confirmed_success"),
                [
                    {
                        text: "OK",
                        onPress: () => {
                            // Ask about reminder
                            Alert.alert(
                                t("tripplan_reminder_title"),
                                t("tripplan_reminder_question"),
                                [
                                    {
                                        text: t("no_thanks"),
                                        style: "cancel",
                                        onPress: () => {
                                            goHome();
                                        },
                                    },
                                    {
                                        text: t("yes"),
                                        onPress: async () => {
                                            const tripId =
                                                data?.id || data?.saved_trip_plan_id || "trip";

                                            const tripStart =
                                                computeTripStartDateTime(tripRequest);

                                            const notifId = await scheduleTripReminder({
                                                tripId,
                                                destinationName: tripRequest?.destinationName,
                                                tripStartDateTime: tripStart,
                                            });

                                            if (!notifId) {
                                                Alert.alert(
                                                    t("tripplan_reminder_failed_title"),
                                                    "",
                                                    [{ text: "OK", onPress: goHome }]
                                                );
                                            } else {
                                                Alert.alert(
                                                    t("done"),
                                                    t("tripplan_reminder_scheduled"),
                                                    [{ text: "OK", onPress: goHome }]
                                                );
                                            }
                                        },
                                    },
                                ]
                            );
                        },
                    },
                ]
            );

            return true;

        } catch (e) {
            alert(e.message);
            return false;
        } finally {
            setSavingPlan(false);
        }
    }


    // async function onConfirmPlan({ goHomeAfter = false } = {}) {
    //     try {
    //         setSavingPlan(true);

    //         const user_id = user?.userId;
    //         const firebase_uid = user?.firebase_uid;

    //         // alert(t("tripplan_login_first"));
    //         // return;
    //         if (!user_id || !firebase_uid) {
    //             Alert.alert(
    //                 t("tripplan_login_first_title"),
    //                 t("tripplan_login_first_body"),
    //                 [
    //                     { text: t("cancel"), style: "cancel" },
    //                     {
    //                         text: t("login_now"),
    //                         onPress: async () => {
    //                             try {
    //                                 if (!PENDING_PLAN_KEY) {
    //                                     Alert.alert(t("error"), t("tripplan_pending_save_failed"));
    //                                     return;
    //                                 }
    //                                 // await AsyncStorage.setItem(
    //                                 //     PENDING_PLAN_KEY,
    //                                 //     JSON.stringify({
    //                                 //         tripRequest,
    //                                 //         finalPlan,
    //                                 //         createdAt: Date.now(),
    //                                 //     })
    //                                 // );
    //                                 await AsyncStorage.setItem(
    //                                     PENDING_PLAN_KEY,
    //                                     JSON.stringify({
    //                                         tripRequest,
    //                                         finalPlan,
    //                                         locationsJson: JSON.stringify(normalizedLocations || []),
    //                                         createdAt: Date.now(),
    //                                     })
    //                                 );

    //                                 await AsyncStorage.setItem(
    //                                     POST_LOGIN_REDIRECT_KEY,
    //                                     JSON.stringify({
    //                                         pathname: "/TripPlan",
    //                                         params: { pendingKey: PENDING_PLAN_KEY || "" },
    //                                     })
    //                                 );

    //                                 router.push({
    //                                     pathname: "/login",
    //                                     params: { pendingKey: PENDING_PLAN_KEY },
    //                                 });
    //                             } catch (e) {
    //                                 console.log("Failed to save pending plan:", e?.message);
    //                                 Alert.alert(t("error"), t("tripplan_pending_save_failed"));
    //                             }
    //                         },
    //                     },
    //                 ]
    //             );
    //             return;
    //         }


    //         if (loading) {
    //             alert(t("tripplan_account_loading"));
    //             return;
    //         }

    //         const res = await fetch("https://wallet-api-l77z.onrender.com/api/confirmed-trip-plans", {
    //             method: "POST",
    //             headers: {
    //                 "Content-Type": "application/json",
    //                 "user-id": String(user_id),
    //                 "firebase-uid": String(firebase_uid),
    //             },
    //             body: JSON.stringify({
    //                 title: `${tripRequest?.destinationName || tripRequest?.destinationId} - ${tripRequest?.tripType}`,
    //                 answeredSurvey: false,
    //                 published: false,
    //                 tripRequest,
    //                 finalPlan,
    //             }),
    //         });

    //         const text = await res.text();
    //         let data;
    //         try {
    //             data = JSON.parse(text);
    //         } catch {
    //             throw new Error("Server returned non-JSON: " + text.slice(0, 80));
    //         }

    //         if (!res.ok) throw new Error(data?.message || "Failed to confirm plan");

    //         setIsConfirmed(true);

    //         if (EDIT_KEY) await AsyncStorage.removeItem(EDIT_KEY);
    //         if (ALERT_SHOWN_KEY) {
    //             await AsyncStorage.removeItem(ALERT_SHOWN_KEY);
    //         }

    //        Alert.alert(
    //         t("tripplan_reminder_title"),
    //         t("tripplan_reminder_question"),
    //         [
    //             {
    //             text: t("no_thanks"),
    //             style: "cancel",
    //             onPress: () => {
    //                 Alert.alert(t("done"), t("tripplan_confirmed_success"), [
    //                 { text: "OK", onPress: goHome },
    //                 ]);
    //             },
    //             },
    //             {
    //             text: t("yes"),
    //             onPress: async () => {
    //                 const tripId = data?.id || data?.saved_trip_plan_id || "trip";
    //                 const tripStart = computeTripStartDateTime(tripRequest);

    //                 const notifId = await scheduleTripReminder({
    //                 tripId,
    //                 destinationName: tripRequest?.destinationName,
    //                 tripStartDateTime: tripStart,
    //                 });

    //                 if (!notifId) {
    //                 Alert.alert(
    //                     t("tripplan_reminder_failed_title"),
    //                     "",
    //                     [{ text: "OK", onPress: goHome }]
    //                 );
    //                 } else {
    //                 Alert.alert(
    //                     t("done"),
    //                     t("tripplan_reminder_scheduled"),
    //                     [{ text: "OK", onPress: goHome }]
    //                 );
    //                 }
    //             },
    //             },
    //         ]
    //         );

    //         alert(t("tripplan_confirmed_success"));
    //         goHome();
    //         return true;
    //     } catch (e) {
    //         alert(e.message);
    //         return false;
    //     } finally {
    //         setSavingPlan(false);
    //     }
    // }

    const handleHeaderBack = () => {
        // const goHome = () => router.replace("/home");

        if (savingPlan) return;

        if (isConfirmed) {
            goHome();
            return;
        }

        Alert.alert(
            t("tripplan_confirm_leave_title"),
            t("tripplan_confirm_leave_body"),
            [
                { text: t("no"), style: "cancel", onPress: goHome },
                {
                    text: t("yes"),
                    onPress: async () => {
                        await onConfirmPlan({ goHomeAfter: true });
                    },
                },
            ]
        );
    };

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond
                showProfile={true}
                profileName={t("tripplan_title")}
                onBack={handleHeaderBack}
            />

            <ThemedContent scrollable={false}>
                <View style={[styles.container, { backgroundColor: theme.contentbackground }]} >
                    {/* ===== Days Header ===== */}
                    <View style={[styles.daysRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                        {/* {days.map((day, i) => (
                            <TouchableOpacity
                                key={day}
                                onPress={() => setActiveDayIndex(i)}
                                style={[styles.dayBox, { backgroundColor: active ? theme.accent : theme.uiBackground }, i === activeDayIndex && styles.dayActive]}
                            >
                                <Text style={[styles.dayLabel, { color: active ? "#fff" : theme.label }]}>{t("tripplan_day", { count: i + 1 })}</Text>
                                <Text style={[styles.dayDate, { color: active ? "#fff" : theme.subtitle }]}>{day}</Text>
                            </TouchableOpacity>
                        ))} */}
                        {days.map((day, i) => {
                            const active = i === activeDayIndex;

                            return (
                                <TouchableOpacity
                                    key={day}
                                    onPress={() => setActiveDayIndex(i)}
                                    style={[
                                        styles.dayBox,
                                        { backgroundColor: active ? theme.accent : theme.uiBackground },
                                    ]}
                                >
                                    <Text style={[styles.dayLabel, { color: active ? "#fff" : theme.label }]}>
                                        {t("tripplan_day", { count: i + 1 })}
                                    </Text>

                                    <Text style={[styles.dayDate, { color: active ? "#fff" : theme.subtitle }]}>
                                        {day}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}

                        {/* Map icon (uses current edited finalPlan) */}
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
                                        modeUsed: String(dayData.modeUsed || ""),
                                    },
                                });
                            }}
                            style={{ marginLeft: 5, padding: 6 }}
                        >
                            <Ionicons name="map-outline" size={20} color={theme.iconColor || theme.accent} />
                        </TouchableOpacity>

                        {/* Packing tips icon (same exact behavior you already used) */}
                        <TouchableOpacity
                            onPress={() => {
                                const planParam = plan ? plan : JSON.stringify(tripRequest);

                                router.push({
                                    pathname: "/PackingTips",
                                    params: {
                                        plan: planParam,
                                        selectedDay: activeDay,          // ✅ per-day weather
                                        dayIndex: String(activeDayIndex),// ✅ restore same day on back
                                        locationsJson: locationsJson || "",
                                        returnTo: "/TripPlan",
                                    },
                                });
                            }}
                            style={{ padding: 6 }}
                        >
                            <Ionicons name="bag-outline" size={20} color={theme.iconColor || theme.accent} />
                        </TouchableOpacity>
                    </View>

                    {/* ===== Column headers ===== */}
                    <View style={styles.headers}>
                        <Text style={[styles.headerText, { color: theme.subtitle, textAlign: isRTL ? "right" : "left" }]}>{t("tripplan_time")}</Text>
                        <Text style={[styles.headerText, { color: theme.subtitle, textAlign: isRTL ? "left" : "right" }]}>{t("tripplan_locations")}</Text>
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
                            // Optional: if you want edits to reset when editing form, uncomment next lines:
                            // if (EDIT_KEY) AsyncStorage.removeItem(EDIT_KEY);

                            router.push({
                                pathname: "/createPlan",
                                params: {
                                    editPlan: plan,
                                    editLocationsJson: locationsJson || "",
                                },
                            });
                        }}
                        style={{
                            backgroundColor: theme.uiBackground,
                            paddingVertical: 12,
                            borderRadius: 12,
                            marginTop: 12,
                        }}
                    >
                        <Text style={{ color: theme.label, textAlign: "center", fontWeight: "700", }}>
                            {t("tripplan_edit_form")}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onConfirmPlan}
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
                            {savingPlan ? t("tripplan_confirming") : t("tripplan_confirm")}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* ==========================
            Edit Modal
        ========================== */}
                <Modal
                    visible={editModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setEditModalVisible(false)}
                >
                    <View style={styles.modalBackdrop}>
                        <View style={[styles.modalSheet, { backgroundColor: theme.contentbackground }]}>
                            <View style={[styles.modalHeader, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
                                <Text style={[styles.modalTitle, { color: theme.title, textAlign: isRTL ? "right" : "left" }]}>{t("tripplan_choose_replacement")}</Text>
                                <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                    <Ionicons name="close" size={22} color={theme.iconColor} />
                                </TouchableOpacity>
                            </View>

                            <View style={[styles.modalSearchRow, { backgroundColor: theme.uiBackground }]}>
                                <Ionicons name="search-outline" size={18} color={theme.iconColor} />
                                <TextInput
                                    value={editSearch}
                                    onChangeText={setEditSearch}
                                    placeholder={t("tripplan_search_places")}
                                    placeholderTextColor={theme.placeholderTextColor}
                                    style={[styles.modalSearchInput, { color: theme.label, textAlign: isRTL ? "right" : "left" }]}
                                />
                            </View>

                            <FlatList
                                data={editCandidates}
                                keyExtractor={(p) => String(p.id)}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={
                                    <Text style={{ color: "#777", padding: 14 }}>
                                        {t("tripplan_no_similar_places")}
                                    </Text>
                                }
                                renderItem={({ item }) => {
                                    const imageUrl =
                                        item.coverPhotoUrl
                                            ? item.coverPhotoUrl
                                            : item.coverPhotoReference
                                                ? `https://wallet-api-l77z.onrender.com/api/photos?ref=${encodeURIComponent(
                                                    item.coverPhotoReference
                                                )}&maxWidth=800`
                                                : DEFAULT_IMG;

                                    return (
                                        <TouchableOpacity
                                            activeOpacity={0.9}
                                            onPress={() => replacePlaceInPlan(item)}
                                            style={[styles.modalItem, { backgroundColor: theme.uiBackground }]}
                                        >
                                            <Image source={{ uri: imageUrl }} style={styles.modalItemImage} />
                                            <View style={{ flex: 1 }}>

                                                <Text style={[styles.modalItemTitle, { color: theme.title }]}>{item.name}</Text>
                                                <Text style={[styles.modalItemSub, { color: theme.subtitle }]}>
                                                    {item.categoryName || item.categorySlug || t("tripplan_place")} • t("tripplan_cost"){" "}

                                                    {Number(item.maxCost || 0)} • ⭐{" "}
                                                    {item.rating ? Number(item.rating).toFixed(1) : "—"}
                                                </Text>
                                            </View>
                                            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={18} color={theme.iconColor} />
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        </View>
                    </View>
                </Modal>
            </ThemedContent>
        </ThemedViewSecond>
    );
};

export default TripPlan;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor: "#fff",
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
        // backgroundColor: "#E5E5E5",
        borderRadius: 10,
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginRight: 8,
        alignItems: "center",
    },
    dayActive: {
        //  backgroundColor: "#4A6741",
    },
    dayLabel: {
        fontWeight: "600",
        // color: "#fff",
        fontSize: 13,
    },
    dayDate: {
        // color: "#fff",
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
        //color: "#555",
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
        //  color: "#666",
        marginBottom: 4,
    },
    circle: {
        width: 26,
        height: 26,
        borderRadius: 13,
        // backgroundColor: "#4A6741",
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
        // backgroundColor: "#ccc",
    },
    transportBlock: {
        alignItems: "center",
        marginTop: 6,
    },
    distance: {
        fontSize: 11,
        // color: "#666",
        marginTop: 2,
    },
    card: {
        flex: 1,
        // backgroundColor: "#F9F9F9",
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
        //  color: "#333",
        marginBottom: 4,
    },
    details: {
        flexDirection: "row",
        alignItems: "center",
    },
    duration: {
        fontSize: 12,
        //   color: "#777",
    },
    edit: {
        position: "absolute",
        top: 10,
        //   backgroundColor: "#fff",
        padding: 6,
        borderRadius: 10,
        elevation: 3,
    },

    // ===== Modal styles =====
    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "flex-end",
    },
    modalSheet: {
        //  backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 14,
        maxHeight: "75%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: "800",
        //  color: "#333",
    },
    modalSearchRow: {
        flexDirection: "row",
        alignItems: "center",
        //  backgroundColor: "#F3F3F3",
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 8,
        marginBottom: 10,
        gap: 8,
    },
    modalSearchInput: {
        flex: 1,
        fontSize: 14,
        //     color: "#333",
    },
    modalItem: {
        flexDirection: "row",
        alignItems: "center",
        //    backgroundColor: "#F9F9F9",
        borderRadius: 14,
        padding: 10,
        marginBottom: 10,
        gap: 10,
    },
    modalItemImage: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: "#ddd",
    },
    modalItemTitle: {
        fontSize: 14,
        fontWeight: "800",
        //  color: "#333",
    },
    modalItemSub: {
        marginTop: 2,
        fontSize: 12,
        //   color: "#777",
        fontWeight: "600",
    },
});
