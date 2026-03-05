import React, { useState, useMemo, useEffect, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
    Platform,
    Alert,
    ActivityIndicator,
    I18nManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ThemedHeaderSecond from "../../components/ThemedHeaderSecond";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedContent from "../../components/ThemedContent";
import { GOOGLE_API_KEY } from "../../config";
import { useCities } from "../../hooks/useCities";
import { useTripTypes } from "../../hooks/useTripTypes";
import { useLocations } from "../../hooks/useLocations";
import { useLocalSearchParams } from "expo-router";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useTranslation } from "react-i18next";
import { useAppTheme } from "../../context/ThemeProvider";


const MIN_DIFF_MS = 30 * 60 * 1000; // 30 minutes in ms // The minimum time interval between the start and end times is (30 minutes).

const todayStartOfDay = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};

const pad = (n) => (n < 10 ? "0" + n : n);
const formatDateKey = (d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; // YYYY-MM-DD
};
const formatDisplayDate = (d) => {
    if (!d) return null;
    //const dt = new Date(d);
    //return dt.toISOString().slice(0, 10);
    return formatDateKey(d);
};
const formatTimeDisplay = (d) => {
    if (!d) return null;
    const dt = new Date(d);
    return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const combineDateWithTime = (dateObj, timeObj) => {
    const d = new Date(dateObj);
    d.setHours(timeObj.getHours(), timeObj.getMinutes(), 0, 0);
    return d;
};

const parseDayKeyToLocalDate = (dayKey) => {
    const [y, m, d] = dayKey.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0); // Local midnight
};


const generateTimeOptions = () => {
    const arr = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let h = 0; h < 24; h++) {
        for (let m of [0, 30]) {
            const d = new Date(today);
            d.setHours(h, m, 0, 0);
            arr.push(d);
        }
    }
    return arr;
};
const timeOptions = generateTimeOptions();

const CreatePlan = () => {
    const router = useRouter();
    const { t } = useTranslation();
    const { lang } = useLanguage();
    const { theme, themeMode } = useAppTheme();

    const isRTL = I18nManager.isRTL || lang === "ar";

    // direction helpers
    const rowDir = isRTL ? "row-reverse" : "row";
    const textAlign = isRTL ? "right" : "left";
    const alignStart = isRTL ? "flex-end" : "flex-start";
    const alignEnd = isRTL ? "flex-start" : "flex-end";

    const [isSubmitting, setIsSubmitting] = useState(false);
    const locationsRef = useRef([]);

    const [audienceTag, setAudienceTag] = useState("");

    const [selectedCity, setSelectedCity] = useState(null);

    // أماكن المدينة اللي بنجيبها من Google Places
    const [cityPlaces, setCityPlaces] = useState([]);
    //const [placesLoading, setPlacesLoading] = useState(false);
    const [placesError, setPlacesError] = useState(null);

    const [extraPlaces, setExtraPlaces] = useState([]); // أماكن جايه من search إضافي


    // Form state , These variables store all the model data.
    const [destination, setDestination] = useState("");
    const [destinationModalVisible, setDestinationModalVisible] = useState(false);
    const [destinationSearch, setDestinationSearch] = useState("");

    const [preferredPlaces, setPreferredPlaces] = useState([]);
    const [placesModalVisible, setPlacesModalVisible] = useState(false);
    const [placesSearch, setPlacesSearch] = useState("");

    const [tripType, setTripType] = useState("");
    const [tripTypeModalVisible, setTripTypeModalVisible] = useState(false);

    const AUDIENCE_TAGS = ["solo", "couples", "friends", "family", "kids", "elderly"];

    // بدل labels hardcoded → i18n keys
    const audienceLabelKey = (tag) => `audience_${tag}`;

    const [audienceTags, setAudienceTags] = useState([]); // array of selected tags

    const toggleAudienceTag = (tag) => {
        setAudienceTags((prev) => {
            if (prev.includes(tag)) return prev.filter((x) => x !== tag);
            return [...prev, tag];
        });
    };

    const AUDIENCE_LABELS = {
        solo: "Solo",
        couples: "Couples",
        friends: "Friends",
        family: "Family",
        kids: "Kids",
        elderly: "Elderly",
    };


    const { editPlan, editLocationsJson } = useLocalSearchParams();

    const editPayload = useMemo(() => {
        try {
            return editPlan ? JSON.parse(editPlan) : null;
        } catch {
            return null;
        }
    }, [editPlan]);


    //const [budgetMin, setBudgetMin] = useState("");
    const [budgetMax, setBudgetMax] = useState("");

    // Dates
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    // Custom modals
    const [calendarModalVisible, setCalendarModalVisible] = useState(false);
    const [calendarTarget, setCalendarTarget] = useState(null); // 'start'|'end'
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const d = new Date();
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    });

    const [timeModalVisible, setTimeModalVisible] = useState(false);
    const [timeTarget, setTimeTarget] = useState(null); // 'tripStartTime','tripEndTime','tripStartDay_YYYY-MM-DD','tripEndDay_YYYY-MM-DD'

    // Trip times single-day defaults
    const [tripStartTime, setTripStartTime] = useState(null);
    const [tripEndTime, setTripEndTime] = useState(null);

    // per-day times
    const [tripDayTimes, setTripDayTimes] = useState({}); // key -> {start:Date|null,end:Date|null}

    const [numPlaces, setNumPlaces] = useState("");
    const [wantHotel, setWantHotel] = useState(null);
    const [hotelNights, setHotelNights] = useState(""); // numeric or derived from selected nights


    //const [placesPerDay, setPlacesPerDay] = useState({}); // يحتوي على الأماكن لكل يوم

    // التعديل في المدخلات:
    const handlePlacesPerDayChange = (day, count) => {
        setPlacesPerDay((prev) => ({ ...prev, [day]: count }));
    };

    const { cities, isLoading: citiesLoading, loadCities } = useCities();
    const { tripTypes = [], isLoading: tripTypesLoading, fetchTripTypes } = useTripTypes();
    const selectedTripTypeObj = (tripTypes ?? []).find(t => t.slug === tripType);

    //const { locations: dbPlaces, isLoading: dbPlacesLoading, fetchLocations } = useLocations();
    const {
        locations: dbPlaces,
        isLoading: dbPlacesLoading,
        error: dbPlacesError,
        fetchLocations,
    } = useLocations();


    const [googlePlacesLoading, setGooglePlacesLoading] = useState(false);


    useEffect(() => {
        loadCities();
        fetchTripTypes();
    }, [loadCities, fetchTripTypes]);

    useEffect(() => {
        console.log("tripTypes:", tripTypes);
    }, [tripTypes]);

    // useEffect(() => {
    //     if (!selectedCity?.id || !tripType) return;
    //     fetchLocations({ cityId: selectedCity.id, tripType, limit: 60 });
    // }, [selectedCity?.id, tripType, fetchLocations]);

    useEffect(() => {
        if (!selectedCity?.id || !tripType) {
            locationsRef.current = [];
            return;
        }

        fetchLocations({ cityId: selectedCity.id, tripType, limit: 200 });
    }, [selectedCity?.id, tripType, fetchLocations]);

    useEffect(() => {
        locationsRef.current = Array.isArray(dbPlaces) ? dbPlaces : [];
    }, [dbPlaces]);


    const filteredDbPlaces = useMemo(() => {
        const q = placesSearch.trim().toLowerCase();
        if (!q) return dbPlaces;
        return dbPlaces.filter(p => (p.name || "").toLowerCase().includes(q));
    }, [dbPlaces, placesSearch]);


    const filteredCities = cities.filter(c =>
        c.name.toLowerCase().includes(destinationSearch.toLowerCase())
    );


    const filteredCityPlaces = cityPlaces.filter((p) =>
        p.name.toLowerCase().includes(placesSearch.toLowerCase())
    );

    const loadPlacesForCity = async (city) => {
        try {
            setGooglePlacesLoading(true);
            setPlacesError(null);
            setCityPlaces([]);

            const { lat, lng } = city;
            const radius = 9000;

            // أول URL (الصفحة الأولى)
            const initialUrl =
                `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
                `?location=${lat},${lng}` +
                `&radius=${radius}` +
                `&type=point_of_interest` +
                `&key=${GOOGLE_API_KEY}`;

            // Helper لجلب صفحة + دمجها + التعامل مع pagination
            const fetchPage = async (url) => {
                const res = await fetch(url);
                const json = await res.json();
                return json;
            };

            let allResults = [];
            const firstPage = await fetchPage(initialUrl);

            if (firstPage.results) {
                allResults = [...allResults, ...firstPage.results];
            }

            if (allResults.length >= 40) {
                allResults = allResults.slice(0, 40);
                setCityPlaces(allResults);
                return;
            }

            if (firstPage.next_page_token) {
                const nextToken = firstPage.next_page_token;

                await new Promise((r) => setTimeout(r, 2000));

                const secondUrl =
                    `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
                    `?pagetoken=${nextToken}` +
                    `&key=${GOOGLE_API_KEY}`;

                const secondPage = await fetchPage(secondUrl);

                if (secondPage.results) {
                    allResults = [...allResults, ...secondPage.results];
                }
            }

            if (allResults.length > 40) {
                allResults = allResults.slice(0, 40);
            }
            setCityPlaces(allResults);
        } catch (e) {
            console.log("Error loading city places", e);
            setPlacesError("Failed to load places for this city");
        } finally {
            setGooglePlacesLoading(false);
        }
    };

    const searchPlaceByNameInCity = async (text, city) => {
        if (!city || !text.trim()) return;
        try {
            setGooglePlacesLoading(true);
            setPlacesError(null);

            const query = `${text} in ${city.name}`;

            const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
                query
            )}&key=${GOOGLE_API_KEY}`;

            const res = await fetch(url);
            const json = await res.json();

            if (json.status !== "OK" && json.status !== "ZERO_RESULTS") {
                console.log("Text search error:", json.status, json.error_message);
                setPlacesError("Error searching in map");
                return;
            }

            const existingIds = new Set(cityPlaces.map((p) => p.place_id));
            const cleaned = (json.results || []).filter(
                (p) => !existingIds.has(p.place_id)
            );

            setExtraPlaces(cleaned);
        } catch (e) {
            console.log("Error searching place in map", e);
            setPlacesError("Error searching in map");
        } finally {
            setGooglePlacesLoading(false);
        }
    };

    React.useEffect(() => {
        if (!placesSearch.trim()) {
            setExtraPlaces([]);
            return;
        }

        const filtered = cityPlaces.filter((p) =>
            p.name.toLowerCase().includes(placesSearch.toLowerCase())
        );

        if (filtered.length === 0 && selectedCity) {
            searchPlaceByNameInCity(placesSearch, selectedCity);
        } else {
            setExtraPlaces([]);
        }
    }, [placesSearch, cityPlaces, selectedCity]);

    const handleSelectDestination = (city) => {
        setDestination(city.name);
        setSelectedCity(city);
        setDestinationModalVisible(false);
        setPreferredPlaces([]);
        setPlacesSearch("");
        setCityPlaces([]);
        setPlacesError(null);
        loadPlacesForCity(city);
    };

    // helpers , Generate a matrix of days or nights between two dates.
    const getDateStringsBetween = (sDate, eDate) => {
        if (!sDate || !eDate) return [];
        const s = new Date(sDate); s.setHours(0, 0, 0, 0);
        const e = new Date(eDate); e.setHours(0, 0, 0, 0);
        if (e.getTime() < s.getTime()) return [];
        const arr = [];
        let cur = new Date(s);
        while (cur <= e) {
            // arr.push(cur.toISOString().slice(0, 10)); // YYYY-MM-DD
            arr.push(formatDateKey(cur));
            cur.setDate(cur.getDate() + 1);
        }
        return arr;
    };

    // Helper: get night keys (nights are between days; if start=20 end=22 -> nights keys: 2025-11-20, 2025-11-21)
    //Generate a matrix of days or nights between two dates.
    const getNightKeysBetween = (sDate, eDate) => {
        if (!sDate || !eDate) return [];
        const s = new Date(sDate); s.setHours(0, 0, 0, 0);
        const e = new Date(eDate); e.setHours(0, 0, 0, 0);
        if (e.getTime() <= s.getTime()) return [];
        const arr = [];
        let cur = new Date(s);
        while (cur < e) { // exclude last day, because night belongs to the day start->next
            // arr.push(cur.toISOString().slice(0, 10));
            arr.push(formatDateKey(cur));
            cur.setDate(cur.getDate() + 1);
        }
        return arr;
    };

    // calendar helpers
    const firstDayOfMonth = (d) => { const x = new Date(d); x.setDate(1); x.setHours(0, 0, 0, 0); return x; };
    const daysInMonth = (d) => { const mm = new Date(d.getFullYear(), d.getMonth() + 1, 0); return mm.getDate(); };
    //const monthLabel = (d) => d.toLocaleString(undefined, { month: "long", year: "numeric" });
    const monthLabel = (d) =>
        d.toLocaleString(lang === "ar" ? "ar" : "en", { month: "long", year: "numeric" });
    const goPrevMonth = () => { const n = new Date(calendarMonth); n.setMonth(n.getMonth() - 1); setCalendarMonth(n); };
    const goNextMonth = () => { const n = new Date(calendarMonth); n.setMonth(n.getMonth() + 1); setCalendarMonth(n); };

    // build calendar grid (Monday first)
    const buildCalendarGrid = (monthDate) => {
        const first = firstDayOfMonth(monthDate);
        const startWeekDay = first.getDay(); // 0=Sun
        const convertWeekday = (wd) => (wd === 0 ? 6 : wd - 1); // Mon=0 ... Sun=6
        const leadingBlanks = convertWeekday(startWeekDay);
        const totalDays = daysInMonth(monthDate);
        const cells = [];
        for (let i = 0; i < leadingBlanks; i++) cells.push(null);
        for (let d = 1; d <= totalDays; d++) cells.push(d);
        while (cells.length % 7 !== 0) cells.push(null);
        const rows = [];
        for (let r = 0; r < cells.length; r += 7) rows.push(cells.slice(r, r + 7));
        return rows;
    };

    // open pickers , Open the date or time selection window.
    const openPicker = (target, mode = "date") => {
        if (mode === "date") {
            setCalendarTarget(target);
            if (target === "start" && startDate) { const m = new Date(startDate); m.setDate(1); setCalendarMonth(m); }
            else if (target === "end" && endDate) { const m = new Date(endDate); m.setDate(1); setCalendarMonth(m); }
            setCalendarModalVisible(true);
        } else {
            setTimeTarget(target);
            setTimeModalVisible(true);
        }
    };

    // Calendar selection , When a day is selected, either startDate or endDate is updated and the daily days are reconstructed.
    const onSelectCalendarDay = (dayNum) => {
        const chosen = new Date(calendarMonth);
        chosen.setDate(dayNum);
        chosen.setHours(0, 0, 0, 0);

        if (calendarTarget === "start") {
            const today = todayStartOfDay();
            if (chosen < today) {
                setStartDate(today);
            } else {
                setStartDate(chosen);
            }
            if (endDate && chosen > endDate) {
                setEndDate(null);
                setWantHotel(null);
                setHotelNights("");
                setTripDayTimes({});
            } else if (endDate) {
                const days = getDateStringsBetween(chosen, endDate);
                setTripDayTimes((prev) => {
                    const next = { ...prev };
                    days.forEach((d) => { if (!next[d]) next[d] = { start: null, end: null }; });
                    return next;
                });
            }
        } else if (calendarTarget === "end") {
            if (startDate && chosen < startDate) {
                setEndDate(startDate);
            } else {
                setEndDate(chosen);
            }
            if (startDate) {
                const s = startDate;
                const e = chosen < startDate ? startDate : chosen;
                const days = getDateStringsBetween(s, e);
                setTripDayTimes((prev) => {
                    const next = { ...prev };
                    days.forEach((d) => { if (!next[d]) next[d] = { start: null, end: null }; });
                    return next;
                });
            }
        }
        setCalendarModalVisible(false);
    };

    // Time selection with enforcement of 30-minute minimum gap
    const onSelectTime = (timeDate) => {
        if (!timeTarget) { setTimeModalVisible(false); return; }
        const applyForSingle = (target, pickedTimeOnly) => {
            if (!startDate) { Alert.alert(t("validation"), t("createplan_missing_start_date_first")); return { ok: false }; }
            const picked = combineDateWithTime(startDate, pickedTimeOnly);

            if (target === "tripStartTime") {
                setTripStartTime(picked);

                if (tripEndTime) {
                    const minEnd = new Date(picked.getTime() + MIN_DIFF_MS);
                    if (tripEndTime.getTime() < minEnd.getTime()) {
                        setTripEndTime(minEnd);
                        Alert.alert(t("createplan_note"), t("createplan_end_adjusted_30m"));
                    }
                }

                setTripDayTimes({});
                return { ok: true };
            }

            if (target === "tripEndTime") {
                if (tripStartTime) {
                    const minEnd = new Date(tripStartTime.getTime() + MIN_DIFF_MS);
                    if (picked.getTime() < minEnd.getTime()) {
                        Alert.alert(t("createplan_invalid_time"), t("createplan_end_must_be_30m"));
                        return { ok: false };
                    }
                }
                setTripEndTime(picked);
                // إذا اخترت global، امسح per-day لتجنب التضارب
                setTripDayTimes({});
                return { ok: true };
            }

            return { ok: true };
        };


        // day-specific
        if (typeof timeTarget === "string" && timeTarget.startsWith("tripStartDay_")) {
            const k = timeTarget.replace("tripStartDay_", "");
            setTripDayTimes((prev) => {
                const next = { ...(prev || {}) };
                const rec = next[k] || { start: null, end: null };
                // set start
                // rec.start = timeDate;
                const baseDay = parseDayKeyToLocalDate(k);
                rec.start = combineDateWithTime(baseDay, timeDate);

                // if end exists and less than start+30 => adjust end
                if (rec.end) {
                    //const minEnd = new Date(timeDate.getTime() + MIN_DIFF_MS);
                    const minEnd = new Date(rec.start.getTime() + MIN_DIFF_MS);

                    if (rec.end.getTime() < minEnd.getTime()) {
                        rec.end = minEnd;
                        Alert.alert(t("createplan_note"), t("createplan_day_end_adjusted", { day: k }));
                    }
                }
                next[k] = rec;
                return next;
            });
            setTripStartTime(null);
            setTripEndTime(null);

        } else if (typeof timeTarget === "string" && timeTarget.startsWith("tripEndDay_")) {
            const k = timeTarget.replace("tripEndDay_", "");
            setTripDayTimes((prev) => {
                const next = { ...(prev || {}) };
                const rec = next[k] || { start: null, end: null };
                // if start exists enforce min diff
                if (rec.start) {
                    const minEnd = new Date(rec.start.getTime() + MIN_DIFF_MS);
                    if (timeDate.getTime() < minEnd.getTime()) {
                        Alert.alert(t("createplan_invalid_time"), t("createplan_day_end_must_30m", { day: k }));
                        setTimeModalVisible(false);
                        return next;
                    }
                }
                // rec.end = timeDate;
                const baseDay = parseDayKeyToLocalDate(k);
                rec.end = combineDateWithTime(baseDay, timeDate);

                next[k] = rec;
                return next;
            });
            // اختياري: إذا دخل per-day، صفّر global
            setTripStartTime(null);
            setTripEndTime(null);
            // اختياري: إذا دخل global، صفّر per-day
            // setTripDayTimes({});

        } else {
            // single-day / busy
            // applyForSingle(timeTarget);
            const res = applyForSingle(timeTarget, timeDate);
            if (!res.ok) { setTimeModalVisible(false); return; }
        }

        setTimeModalVisible(false);
    };

    //Select/deselect favorite places.
    const togglePreferredPlace = (place) => {
        setPreferredPlaces((prev) => {
            // place = { name, placeId }
            const exists = prev.find((p) => p.placeId === place.placeId);
            if (exists) {
                // لو مختار من قبل → نشيله
                return prev.filter((p) => p.placeId !== place.placeId);
            }
            // لو مش موجود → نضيفه
            return [...prev, place];
        });
    };

    const isMultiDay = useMemo(() => {
        if (!startDate || !endDate) return false;
        const s = new Date(startDate); s.setHours(0, 0, 0, 0);
        const e = new Date(endDate); e.setHours(0, 0, 0, 0);
        return e.getTime() > s.getTime();
    }, [startDate, endDate]);


    // Nights selection logic
    const nightKeys = getNightKeysBetween(startDate, endDate);
    const [selectedNightKeys, setSelectedNightKeys] = useState([]);
    // Keep hotelNights in sync with selectedNightKeys
    React.useEffect(() => {
        setHotelNights(selectedNightKeys.length ? String(selectedNightKeys.length) : "");
    }, [selectedNightKeys]);

    //Select/cancel selection of nights for the hotel.
    const toggleNightKey = (k) => {
        setSelectedNightKeys((prev) => {
            if (prev.includes(k)) return prev.filter(x => x !== k);
            return [...prev, k];
        });
    };

    // Submit handler , Verify the data. Build the payload with all the information. payload : (object) It's all the information you've gathered/collected about the trip, organized and ready to send.
    //  Submit the data to the next TripPlan page.
    const hasGlobalTime = () => !!(tripStartTime && tripEndTime);

    const hasCompletePerDayTimes = () => {
        if (!startDate || !endDate) return false;

        const days = getDateStringsBetween(startDate, endDate);
        if (!days.length) return false;

        return days.every((dayKey) => {
            const rec = tripDayTimes?.[dayKey];
            return !!(rec?.start && rec?.end);
        });
    };

    // Time mode helpers
    const hasAnyGlobalTime = () => !!(tripStartTime || tripEndTime);

    const hasAnyPerDayTime = () =>
        Object.values(tripDayTimes || {}).some((v) => v?.start || v?.end);

    // Open time picker with all guards (dates first + exclusive mode)
    const openGlobalTimePicker = (target) => {
        if (!startDate || !endDate) {
            Alert.alert(t("createplan_missing_dates"), t("createplan_select_dates_first"));
            return;
        }

        if (isMultiDay && hasAnyPerDayTime()) {
            Alert.alert(t("createplan_choose_time_mode"), t("createplan_already_per_day"),
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Clear per-day",
                        style: "destructive",
                        onPress: () => {
                            clearPerDayTimes();
                            // optional: after clearing, open the picker automatically
                            setTimeTarget(target);
                            setTimeModalVisible(true);
                        },
                    },
                ]
            );
            return;
        }

        setTimeTarget(target);
        setTimeModalVisible(true);
    };

    const openPerDayTimePicker = (target) => {
        if (!startDate || !endDate) {
            Alert.alert(t("createplan_missing_dates"), t("createplan_select_dates_first"));
            return;
        }

        if (hasAnyGlobalTime()) {
            Alert.alert(t("createplan_choose_time_mode"), t("createplan_already_global"),
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Clear global",
                        style: "destructive",
                        onPress: () => {
                            clearGlobalTimes();
                            setTimeTarget(target);
                            setTimeModalVisible(true);
                        },
                    },
                ]
            );
            return;
        }

        setTimeTarget(target);
        setTimeModalVisible(true);
    };

    const clearPerDayTimes = () => {
        setTripDayTimes({});
    };

    const clearGlobalTimes = () => {
        setTripStartTime(null);
        setTripEndTime(null);
    };

    const validateTimeSelection = () => {
        const globalOk = hasGlobalTime();
        const perDayOk = hasCompletePerDayTimes();

        if (!globalOk && !perDayOk) {
            Alert.alert(t("createplan_missing_trip_time"), t("createplan_pick_time_mode"));
            return false;
        }

        if (globalOk && perDayOk) {
            Alert.alert(t("createplan_choose_time_mode"), t("createplan_not_both"));
            return false;
        }
        return true;
    };

    const onSubmit = async () => {
        if (!startDate) return alert(t("createplan_choose_start_date"));
        if (!endDate) return alert(t("createplan_choose_end_date"));
        if (endDate < startDate) return alert(t("createplan_end_before_start"));
        if (!validateTimeSelection()) return;

        const hasAnyPerDayTime = Object.values(tripDayTimes || {}).some(
            (v) => v?.start && v?.end
        );

        const tripDaysPayload = hasAnyPerDayTime
            ? Object.fromEntries(
                Object.entries(tripDayTimes).map(([k, v]) => [
                    k,
                    {
                        start: v.start ? v.start.toISOString() : null,
                        end: v.end ? v.end.toISOString() : null,
                    },
                ])
            )
            : {};

        if (!audienceTag) {
            Alert.alert(t("createplan_missing_selection"), t("createplan_choose_audience"));
            return;
        }

        if (dbPlacesLoading) {
            Alert.alert(t("createplan_wait_title"), t("createplan_wait_places_loading"));
            return;
        }

        const readyLocations = locationsRef.current || [];
        if (!readyLocations.length) {
            Alert.alert(t("createplan_wait_title"), t("createplan_wait_no_places"));
            return;
        }


        setIsSubmitting(true);

        try {
            const hasAnyPerDayTime = Object.values(tripDayTimes || {}).some(
                (v) => v?.start && v?.end
            );

            const tripDaysPayload = hasAnyPerDayTime
                ? Object.fromEntries(
                    Object.entries(tripDayTimes).map(([k, v]) => [
                        k,
                        {
                            start: v.start ? v.start.toISOString() : null,
                            end: v.end ? v.end.toISOString() : null,
                        },
                    ])
                )
                : {};

            const payload = {
                destinationId: selectedCity?.id,
                destinationName: selectedCity?.name,
                preferredPlaces,
                tripType,
                audienceTag: audienceTag || null,
                budgetMax: budgetMax ? Number(budgetMax) : null,
                startDate: startDate?.toISOString(),
                endDate: endDate?.toISOString(),
                tripStartTime: tripStartTime ? tripStartTime.toISOString() : null,
                tripEndTime: tripEndTime ? tripEndTime.toISOString() : null,
                tripDayTimes: tripDaysPayload,
            };

            console.log("Submitting Plan:\n", JSON.stringify(payload, null, 2));

            router.replace({
                pathname: "/TripPlan",
                params: {
                    plan: JSON.stringify(payload),
                    locationsJson: JSON.stringify(locationsRef.current || []),
                },
            });

        } catch (e) {
            console.log("Submit failed:", e?.message);
            Alert.alert(t("error"), e?.message || "Submit failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Date strings for per-day UI
    const dayKeys = getDateStringsBetween(startDate, endDate);

    // Calendar grid generator (reuse from above)
    const buildGrid = (m) => buildCalendarGrid(m);

    const hydratedRef = useRef(false);

    useEffect(() => {
        if (!editPayload || hydratedRef.current) return;

        hydratedRef.current = true;

        // 1) مدينة الوجهة
        if (editPayload.destinationId && editPayload.destinationName) {
            setDestination(editPayload.destinationName);

            // مهم: لازم selectedCity يحتوي lat/lng عشان loadPlacesForCity وغيره
            // إذا ما عندك lat/lng بالـ payload، خليهم null (مش مشكلة للفورم)
            setSelectedCity({
                id: editPayload.destinationId,
                name: editPayload.destinationName,
                lat: editPayload.lat ?? null,
                lng: editPayload.lng ?? null,
            });
        }

        // 2) Trip Type + Audience + Budget
        setTripType(editPayload.tripType || "");
        setAudienceTag(editPayload.audienceTag || "");
        setBudgetMax(
            editPayload.budgetMax != null ? String(editPayload.budgetMax) : ""
        );

        // 3) Dates
        setStartDate(editPayload.startDate ? new Date(editPayload.startDate) : null);
        setEndDate(editPayload.endDate ? new Date(editPayload.endDate) : null);

        // 4) Global times
        setTripStartTime(editPayload.tripStartTime ? new Date(editPayload.tripStartTime) : null);
        setTripEndTime(editPayload.tripEndTime ? new Date(editPayload.tripEndTime) : null);

        // 5) Per-day times (تحويل ISO -> Date)
        const incomingDayTimes = editPayload.tripDayTimes || {};
        const nextTripDayTimes = {};
        for (const [dayKey, rec] of Object.entries(incomingDayTimes)) {
            nextTripDayTimes[dayKey] = {
                start: rec?.start ? new Date(rec.start) : null,
                end: rec?.end ? new Date(rec.end) : null,
            };
        }
        setTripDayTimes(nextTripDayTimes);

        // 6) Preferred places
        setPreferredPlaces(Array.isArray(editPayload.preferredPlaces) ? editPayload.preferredPlaces : []);

        // 7) باقي الحقول إذا بدك
        setNumPlaces(editPayload.numPlaces != null ? String(editPayload.numPlaces) : "");
        // setWantHotel(editPayload.wantHotel ?? null);

        // // nights
        // setSelectedNightKeys(Array.isArray(editPayload.selectedNights) ? editPayload.selectedNights : []);

        // لو بتحب: رجّع search inputs فاضية
        setDestinationSearch("");
        setPlacesSearch("");
    }, [editPayload]);

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond showProfile={true} profileName={t("createplan_header")} />

            <ThemedContent scrollable={true} style={styles.content}>

                {isSubmitting && (
                    <View style={styles.overlay}>
                        <View style={[styles.overlayCard, { backgroundColor: theme.contentbackground }]}>
                            <ActivityIndicator size="large" color="#5B7357" />
                            <Text style={[styles.overlayTitle, { textAlign, color: theme.title }]}>
                                {t("createplan_preparing_title")}
                            </Text>
                            <Text style={[styles.overlaySub, { textAlign, color: theme.subtitle }]}>
                                {t("createplan_preparing_subtitle")}
                            </Text>
                        </View>
                    </View>
                )}

                {/* add paddingBottom so buttons won't be hidden behind tabs */}
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Destination */}
                    <Text style={[styles.label, { textAlign }]}>{t("createplan_destination")}</Text>

                    <TouchableOpacity
                        style={[
                            styles.dropdown,
                            { borderColor: theme.placeholderBorderColor, backgroundColor: theme.contentbackground },
                        ]}
                        onPress={() => setDestinationModalVisible(true)}
                    >
                        <Text style={{ flex: 1, textAlign, color: theme.label }}>
                            {destination || t("createplan_select_destination")}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={18}
                            color={themeMode === "dark" ? "#fff" : "#5B7357"}
                            style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }}
                        />
                    </TouchableOpacity>

                    <Modal visible={destinationModalVisible} animationType="slide">
                        <View style={{ flex: 1, backgroundColor: theme.contentbackground }}>
                            <View
                                style={[
                                    styles.modalHeader,
                                    { backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
                                ]}
                            >
                                <TextInput
                                    placeholder={t("createplan_search_city")}
                                    value={destinationSearch}
                                    onChangeText={setDestinationSearch}
                                    style={[styles.searchInput,
                                    {
                                        textAlign,
                                        backgroundColor: theme.contentbackground,
                                        borderColor: theme.placeholderBorderColor,
                                        color: theme.label,
                                    }, { textAlign: isRTL ? "right" : "left" }]}
                                    placeholderTextColor={theme.placeholderTextColor}
                                />
                                <TouchableOpacity
                                    onPress={() => setDestinationModalVisible(false)}
                                    style={styles.modalClose}
                                >
                                    <Text style={{ color: theme.label }}>{t("createplan_close")}</Text>
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={{
                                alignItems: isRTL ? "flex-end" : "flex-start",
                            }}>
                                {filteredCities.map((city) => (
                                    <TouchableOpacity
                                        key={city.id}
                                        style={[
                                            styles.modalRow,
                                            {
                                                backgroundColor: theme.contentbackground,
                                                borderColor: theme.placeholderBorderColor,
                                                justifyContent: "flex-start",
                                                alignItems: isRTL ? "flex-end" : "flex-start",
                                                width: "100%",
                                            },
                                        ]}
                                        onPress={() =>
                                            handleSelectDestination({
                                                id: city.id,
                                                name: city.name,
                                                lat: city.center_lat,
                                                lng: city.center_lng,
                                            })
                                        }
                                    >
                                        <Text style={{ textAlign: isRTL ? "right" : "left", width: "100%", color: theme.label }}>
                                            {city.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </Modal>

                    <Text style={[styles.label, { textAlign }]}>{t("createplan_recommended_for")}</Text>

                    <View style={{ marginTop: 6 }}>
                        {AUDIENCE_TAGS.map((tag) => {
                            const selected = audienceTag === tag;

                            return (
                                <TouchableOpacity
                                    key={tag}
                                    style={[styles.modalRow,
                                    { borderColor: theme.placeholderBorderColor, backgroundColor: theme.contentbackground }, { justifyContent: "flex-start", flexDirection: rowDir }]}
                                    onPress={() => setAudienceTag(tag)}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            name={selected ? "radio-button-on" : "radio-button-off"}
                                            size={20}
                                            color="#5B7357"
                                        />
                                        <Text style={{ textAlign, color: theme.label }}>{t(audienceLabelKey(tag))}</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {!!audienceTag && (
                        <TouchableOpacity
                            onPress={() => setAudienceTag("")}
                            style={{ marginTop: 8, alignSelf: "flex-start" }}
                        >
                            <Text style={{ color: "#5B7357", fontWeight: "600", textAlign }}>
                                {t("createplan_clear_selection")}
                            </Text>
                        </TouchableOpacity>
                    )}

                    {/* Budget */}
                    <Text style={[styles.label, { textAlign }]}>{t("createplan_max_budget")}</Text>
                    <TextInput
                        style={[
                            styles.input,
                            {
                                textAlign,
                                backgroundColor: theme.contentbackground,
                                borderColor: theme.placeholderBorderColor,
                                color: theme.label,
                            },
                        ]}
                        placeholderTextColor={theme.placeholderTextColor}
                        placeholder="Max budget"
                        keyboardType="numeric"
                        value={budgetMax}
                        onChangeText={setBudgetMax}
                    />

                    {/* Start & End Date */}
                    <Text style={[styles.label, { textAlign }]}>{t("createplan_start_end_date")}</Text>
                    <View style={{ flexDirection: rowDir, gap: 8 }}>
                        <TouchableOpacity
                            style={[
                                styles.input,
                                {
                                    flex: 1,
                                    justifyContent: "center",
                                    backgroundColor: theme.contentbackground,
                                    borderColor: theme.placeholderBorderColor,
                                },
                            ]}
                            onPress={() => openPicker("start", "date")}
                        >
                            <Text style={{ textAlign, color: theme.label }}>
                                {startDate ? formatDisplayDate(startDate) : t("createplan_select_start")}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.input,
                                {
                                    flex: 1,
                                    justifyContent: "center",
                                    backgroundColor: theme.contentbackground,
                                    borderColor: theme.placeholderBorderColor,
                                },
                            ]}
                            onPress={() => openPicker("end", "date")}
                        >
                            <Text style={{ textAlign, color: theme.label }}>
                                {endDate ? formatDisplayDate(endDate) : t("createplan_select_end")}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {!!hasAnyGlobalTime() && (
                        <TouchableOpacity onPress={clearGlobalTimes} style={{ marginTop: 8, alignSelf: alignStart }}>
                            <Text style={{ color: "#5B7357", fontWeight: "600", textAlign }}>
                                {t("createplan_clear_global_time")}
                            </Text>
                        </TouchableOpacity>
                    )}

                    {/* Trip Time (daily) — single-day defaults */}
                    <Text style={[styles.label, { textAlign }]}>
                        {isMultiDay ? t("createplan_time_multi_day") : t("createplan_trip_time")}
                    </Text>

                    <View style={{ flexDirection: rowDir, gap: 8 }}>
                        <TouchableOpacity
                            style={[
                                styles.input,
                                {
                                    flex: 1,
                                    justifyContent: "center",
                                    backgroundColor: theme.contentbackground,
                                    borderColor: theme.placeholderBorderColor,
                                },
                            ]}
                            onPress={() => openGlobalTimePicker("tripStartTime")}
                        >
                            <Text style={{ textAlign, color: theme.label }}>
                                {tripStartTime ? formatTimeDisplay(tripStartTime) : t("createplan_start_time")}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.input,
                                {
                                    flex: 1,
                                    justifyContent: "center",
                                    backgroundColor: theme.contentbackground,
                                    borderColor: theme.placeholderBorderColor,
                                },
                            ]}
                            onPress={() => openGlobalTimePicker("tripEndTime")}
                        >
                            <Text style={{ textAlign, color: theme.label }}>
                                {tripEndTime ? formatTimeDisplay(tripEndTime) : t("createplan_end_time")}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* If multi-day: show per-day time pickers */}
                    {isMultiDay && (
                        <View style={{ marginTop: 10 }}>
                            <Text style={[styles.label, { textAlign }]}>{t("createplan_customize_per_day")}</Text>

                            {!!hasAnyPerDayTime() && (
                                <TouchableOpacity onPress={clearPerDayTimes} style={{ marginTop: 8, alignSelf: alignStart }}>
                                    <Text style={{ color: "#5B7357", fontWeight: "600", textAlign }}>
                                        {t("createplan_clear_per_day_times")}
                                    </Text>
                                </TouchableOpacity>
                            )}



                            {dayKeys.map((dateKey) => {
                                const dayRecord = tripDayTimes[dateKey] || { start: null, end: null };
                                return (
                                    <View key={dateKey} style={{ marginTop: 8 }}>
                                        <Text style={{ marginBottom: 6, fontWeight: "600", textAlign }}>{dateKey}</Text>

                                        <View style={{ flexDirection: rowDir, gap: 8 }}>
                                            <TouchableOpacity
                                                style={[
                                                    styles.input,
                                                    {
                                                        flex: 1,
                                                        justifyContent: "center",
                                                        backgroundColor: theme.contentbackground,
                                                        borderColor: theme.placeholderBorderColor,
                                                    },
                                                ]}
                                                onPress={() => openPerDayTimePicker(`tripStartDay_${dateKey}`)}
                                            >
                                                <Text style={{ textAlign, color: theme.label }}>
                                                    {dayRecord.start ? formatTimeDisplay(dayRecord.start) : t("createplan_start_time")}
                                                </Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={[
                                                    styles.input,
                                                    {
                                                        flex: 1,
                                                        justifyContent: "center",
                                                        backgroundColor: theme.contentbackground,
                                                        borderColor: theme.placeholderBorderColor,
                                                    },
                                                ]}
                                                onPress={() => openPerDayTimePicker(`tripEndDay_${dateKey}`)}
                                            >
                                                <Text style={{ textAlign, color: theme.label }}>
                                                    {dayRecord.end ? formatTimeDisplay(dayRecord.end) : t("createplan_end_time")}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* Trip Type */}
                    <Text style={[styles.label, { textAlign }]}>{t("createplan_trip_type")}</Text>
                    <TouchableOpacity
                        style={[styles.dropdown, { flexDirection: rowDir, borderColor: theme.placeholderBorderColor, backgroundColor: theme.contentbackground }]}
                        onPress={() => setTripTypeModalVisible(true)}
                    >
                        <Text style={{ flex: 1, textAlign, color: theme.label }}>
                            {selectedTripTypeObj?.name || t("createplan_select_trip_type")}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={18}
                            color={themeMode === "dark" ? "#fff" : "#5B7357"}
                            style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }}
                        />
                    </TouchableOpacity>

                    {/* Preferred Places */}
                    <Text style={[styles.label, { textAlign }]}>{t("createplan_preferred_places_label")}</Text>

                    <TouchableOpacity
                        style={[
                            styles.dropdown,
                            {
                                flexDirection: rowDir,
                                borderColor: theme.placeholderBorderColor,
                                backgroundColor: theme.contentbackground,
                            },
                        ]}
                        onPress={() => {
                            if (!selectedCity) {
                                Alert.alert(t("createplan_note"), t("createplan_select_destination_first"));
                                return;
                            }
                            setPlacesModalVisible(true);
                        }}
                    >
                        <Text style={{ flex: 1, textAlign, color: theme.label }}>
                            {preferredPlaces.length
                                ? preferredPlaces.map((p) => p.name).join(", ")
                                : t("createplan_select_preferred_places")}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={18}
                            color={themeMode === "dark" ? "#fff" : "#5B7357"}
                            style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }}
                        />
                    </TouchableOpacity>


                    {/* Places Modal */}
                    <Modal visible={placesModalVisible} animationType="slide">
                        <View style={{ flex: 1, backgroundColor: theme.contentbackground }}>
                            <View
                                style={[
                                    styles.modalHeader,
                                    { flexDirection: rowDir, backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
                                ]}
                            >
                                <TextInput
                                    placeholder={
                                        destination ? t("createplan_search_places_in_city", { city: destination }) : t("createplan_choose_destination_first")
                                    }
                                    value={placesSearch}
                                    onChangeText={setPlacesSearch}
                                    style={[
                                        styles.searchInput,
                                        {
                                            textAlign, backgroundColor: theme.contentbackground,
                                            borderColor: theme.placeholderBorderColor,
                                            color: theme.label, marginRight: 0, marginLeft: 0
                                        },
                                        isRTL ? { marginLeft: 12 } : { marginRight: 12 },
                                    ]}
                                    placeholderTextColor={theme.placeholderTextColor}
                                    editable={!!selectedCity}
                                />
                                <TouchableOpacity onPress={() => setPlacesModalVisible(false)} style={styles.modalClose}>
                                    <Text style={{ textAlign, color: theme.label }}>{t("createplan_done")}</Text>
                                </TouchableOpacity>
                            </View>

                            {!selectedCity ? (
                                <View style={{ padding: 20 }}>
                                    <Text style={{ textAlign, color: theme.label }}>{t("createplan_select_destination_first")}</Text>
                                </View>
                            ) : !tripType ? (
                                <View style={{ padding: 20 }}>
                                    <Text style={{ textAlign, color: theme.label }}>{t("createplan_select_trip_type_first")}</Text>
                                </View>
                            ) : dbPlacesLoading ? (
                                <View style={{ padding: 20 }}>
                                    <ActivityIndicator size="small" color="#5B7357" />
                                </View>
                            ) : (dbPlacesError || placesError) ? (
                                <View style={{ padding: 20 }}>
                                    <Text style={{ color: "red", textAlign }}>{dbPlacesError || placesError}</Text>
                                </View>
                            ) : (
                                <ScrollView>
                                    {filteredDbPlaces.map((item) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[styles.modalRow,
                                            { borderColor: theme.placeholderBorderColor, backgroundColor: theme.contentbackground }, { flexDirection: rowDir }]}
                                            onPress={() =>
                                                togglePreferredPlace({
                                                    name: item.name,
                                                    placeId: item.googlePlaceId ?? item.google_place_id,
                                                    locationId: item.id,
                                                })
                                            }
                                        >
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ textAlign, color: theme.label }}>{item.name}</Text>
                                                {item.categoryName ? (
                                                    <Text style={{ fontSize: 12, color: theme.subtitle, textAlign }}>
                                                        {item.categoryNameAr || item.categoryName || item.categorySlug || ""}
                                                    </Text>

                                                ) : item.categorySlug ? (
                                                    <Text style={{ fontSize: 12, color: theme.subtitle, textAlign }}>{item.categorySlug}</Text>
                                                ) : null}

                                            </View>

                                            {preferredPlaces.some(
                                                (p) => p.placeId === (item.googlePlaceId ?? item.google_place_id)
                                            ) && <Ionicons name="checkmark" size={18} color="#5B7357" />}
                                        </TouchableOpacity>
                                    ))}

                                    {!filteredDbPlaces.length && (
                                        <View style={{ padding: 20 }}>
                                            <Text style={{ textAlign, color: theme.label }}>{t("createplan_no_locations_found")}</Text>
                                        </View>
                                    )}
                                </ScrollView>
                            )}
                        </View>
                    </Modal>

                    {/* Trip Types Modal */}
                    <Modal visible={tripTypeModalVisible} animationType="slide">
                        <View style={{ flex: 1, backgroundColor: theme.contentbackground }}>
                            <View
                                style={[
                                    styles.modalHeader,
                                    { flexDirection: rowDir, backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
                                ]}
                            >
                                <Text style={{ fontWeight: "600", textAlign, color: theme.title }}>{t("createplan_trip_types_title")}</Text>
                                <TouchableOpacity onPress={() => setTripTypeModalVisible(false)} style={styles.modalClose}>
                                    <Text style={{ textAlign, color: theme.label }}>{t("createplan_close")}</Text>
                                </TouchableOpacity>
                            </View>

                            {tripTypesLoading ? (
                                <View style={{ padding: 20 }}>
                                    <Text style={{ textAlign, color: theme.label }}>{t("createplan_loading")}</Text>
                                </View>
                            ) : (
                                <ScrollView>
                                    {tripTypes.map((item) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[styles.modalRow,
                                            { borderColor: theme.placeholderBorderColor, backgroundColor: theme.contentbackground }, { flexDirection: rowDir }]}
                                            onPress={() => {
                                                const nextSlug = item.slug;
                                                setTripType((prev) => {
                                                    if (prev && prev !== nextSlug) setPreferredPlaces([]);
                                                    return nextSlug;
                                                });
                                                setPlacesSearch("");
                                                setTripTypeModalVisible(false);
                                            }}
                                        >
                                            <Text style={{ textAlign, flex: 1, color: theme.label }}>{item.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}
                        </View>
                    </Modal>

                    {/* Buttons */}
                    <View style={[styles.buttonRow, { flexDirection: rowDir }]}>
                        <TouchableOpacity style={[styles.cancelButton]} onPress={() => router.back()}>
                            <Text style={styles.buttonText}>{t("cancel")}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.submitButton, dbPlacesLoading ? { opacity: 0.6 } : null]}
                            onPress={onSubmit}
                            disabled={dbPlacesLoading}
                        >
                            <Text style={styles.buttonText}>
                                {dbPlacesLoading ? t("createplan_loading_places") : t("submit")}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Calendar Modal */}
                    <Modal visible={calendarModalVisible} animationType="fade" transparent>
                        <TouchableOpacity
                            style={styles.calendarBackdrop}
                            activeOpacity={1}
                            onPress={() => setCalendarModalVisible(false)}
                        />
                        <View style={[styles.calendarContainer, { backgroundColor: theme.contentbackground }]}>
                            <View style={[styles.calendarHeader, { flexDirection: rowDir }]}>
                                {/* swap icons in RTL */}
                                <TouchableOpacity onPress={isRTL ? goNextMonth : goPrevMonth} style={styles.calNavBtn}>
                                    <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={18} />
                                </TouchableOpacity>

                                <Text style={[styles.calendarTitle, { textAlign }]}>{monthLabel(calendarMonth)}</Text>

                                <TouchableOpacity onPress={isRTL ? goPrevMonth : goNextMonth} style={styles.calNavBtn}>
                                    <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={18} />
                                </TouchableOpacity>
                            </View>

                            <View style={[styles.weekRow, { flexDirection: rowDir }]}>
                                {(isRTL ? ["ح", "س", "ج", "خ", "ر", "ث", "ن"] : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]).map(
                                    (w) => (
                                        <Text key={w} style={[styles.weekday, { textAlign, color: theme.subtitle }]}>{w}</Text>
                                    )
                                )}
                            </View>

                            <View>
                                {buildGrid(calendarMonth).map((row, ri) => (
                                    <View key={ri} style={[styles.weekRow, { flexDirection: rowDir }]}>
                                        {row.map((day, ci) => {
                                            if (day === null) return <View key={ci} style={styles.dayCell} />;

                                            const dateObj = new Date(calendarMonth);
                                            dateObj.setDate(day);
                                            const key = formatDateKey(dateObj);

                                            const isStart = startDate && formatDateKey(startDate) === key;
                                            const isEnd = endDate && formatDateKey(endDate) === key;
                                            return (
                                                <TouchableOpacity
                                                    key={ci}
                                                    style={[styles.dayCell, isStart || isEnd ? styles.daySelected : null]}
                                                    onPress={() => onSelectCalendarDay(day)}
                                                >
                                                    <Text
                                                        style={[
                                                            isStart || isEnd ? styles.daySelectedText : [styles.dayText, { color: theme.label }],
                                                            { textAlign },
                                                        ]}
                                                    >
                                                        {day}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                ))}
                            </View>
                        </View>
                    </Modal>

                    {/* Time Modal */}
                    <Modal visible={timeModalVisible} animationType="fade" transparent>
                        <TouchableOpacity
                            style={styles.calendarBackdrop}
                            activeOpacity={1}
                            onPress={() => setTimeModalVisible(false)}
                        />
                        <View style={[styles.timeContainer, { backgroundColor: theme.contentbackground }]}>
                            <Text style={[styles.timeTitle, { textAlign, color: theme.title }]}>
                                {t("createplan_select_time")}
                            </Text>
                            <ScrollView style={styles.timeList}>
                                {timeOptions.map((tt, idx) => (
                                    <TouchableOpacity key={idx} style={[styles.timeRow, { borderColor: theme.placeholderBorderColor }]}
                                        onPress={() => onSelectTime(tt)}>
                                        <Text style={{ textAlign, color: theme.label }}>
                                            {tt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </Modal>

                </ScrollView>
            </ThemedContent>
        </ThemedViewSecond >
    );
};

export default CreatePlan;

const styles = StyleSheet.create({
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#5B7357",
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginTop: 5,
    },
    dropdown: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 12,
        marginTop: 5,
    },
    buttonRow: {
        justifyContent: "space-between",
        marginVertical: 20,
        gap: 16,
    },
    cancelButton: {
        backgroundColor: "#bbb",
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    submitButton: {
        backgroundColor: "#5B7357",
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
    modalHeader: {
        paddingTop: 50,
        paddingHorizontal: 16,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderColor: "#eee",
        alignItems: "center",
        justifyContent: "space-between",
    },
    searchInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 8,
    },
    modalClose: {
        paddingHorizontal: 8,
        paddingVertical: 6,
    },
    modalRow: {
        padding: 16,
        borderBottomWidth: 1,
        borderColor: "#f1f1f1",
        justifyContent: "space-between",
        alignItems: "center",
    },

    overlay: {
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.25)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 999,
    },
    overlayCard: {
        padding: 18,
        borderRadius: 14,
        backgroundColor: "#fff",
        minWidth: 260,
        alignItems: "center",
    },
    overlayTitle: { marginTop: 12, fontSize: 16, fontWeight: "600" },
    overlaySub: { marginTop: 6, fontSize: 13, color: "#666" },

    calendarBackdrop: {
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.35)",
    },
    calendarContainer: {
        marginTop: 120,
        marginHorizontal: 24,
        //backgroundColor: "#fff",
        borderRadius: 12,
        padding: 12,
        elevation: 10,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    calendarHeader: {
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    calendarTitle: {
        fontWeight: "700",
    },
    calNavBtn: {
        padding: 6,
    },
    weekRow: {
        justifyContent: "space-between",
    },
    weekday: {
        width: `${100 / 7}%`,
        color: "#777",
        paddingVertical: 6,
        fontSize: 12,
    },
    dayCell: {
        width: `${100 / 7}%`,
        height: 38,
        justifyContent: "center",
        alignItems: "center",
        padding: 4,
    },
    dayText: { color: "#333" },
    daySelected: {
        backgroundColor: "#5B7357",
        borderRadius: 6,
        width: 32,
        height: 32,
        justifyContent: "center",
        alignItems: "center",
    },
    daySelectedText: { color: "#fff", fontWeight: "700" },

    timeContainer: {
        marginTop: 120,
        marginHorizontal: 24,
        //backgroundColor: "#fff",
        borderRadius: 12,
        padding: 12,
        maxHeight: 380,
        elevation: 10,
    },
    timeTitle: {
        fontWeight: "700",
        marginBottom: 8,
    },
    timeList: { maxHeight: 320 },
    timeRow: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: "#f1f1f1",
        alignItems: "center",
    },
});