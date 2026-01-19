import React, { useState, useMemo, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal, // Browse pop-up windows (select date, time, basketball).
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useRouter } from "expo-router";
import ThemedHeaderSecond from "../../components/ThemedHeaderSecond";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedContent from "../../components/ThemedContent";
import { GOOGLE_API_KEY } from "../../config";
import { useCities } from "../../hooks/useCities";
import { useTripTypes } from "../../hooks/useTripTypes";
import { useLocations } from "../../hooks/useLocations";




/**
 * createPlan.jsx — updated with:
 * - calendar modal + time modal (list)
 * - enforce minimum 30-min gap between start and end (single-day & per-day)
 * - per-day trip times retained
 * - nights selection UI for hotel nights (choose which nights)
 * - paddingBottom fix so buttons aren't hidden by tabs
 */

// const citiesMap = {
//     "Nablus": ["Old City", "Mount Gerizim", "Balata Market", "Sabastiya"],
//     "Jerusalem": ["Old City", "Al-Aqsa", "Mount of Olives", "Mahane Yehuda"],
//     "Ramallah": ["Arafat Mausoleum", "Al-Manara", "Cultural Center", "Taybeh"],
//     "Hebron": ["Ibrahimi Mosque", "Old Market", "Tel Rumeida"],
//     "Bethlehem": ["Church of Nativity", "Milk Grotto", "Manger Square"],
// };


// مدن رئيسية في فلسطين + إحداثياتها (تقديرية، إنت حرة تعدلي/تزودي)
const DESTINATION_CITIES = [
    { id: "ramallah", name: "Ramallah", lat: 31.9038, lng: 35.2034 },
    { id: "nablus", name: "Nablus", lat: 32.2211, lng: 35.2544 },
    { id: "jerusalem", name: "Jerusalem", lat: 31.7683, lng: 35.2137 },
    { id: "hebron", name: "Hebron", lat: 31.5326, lng: 35.0998 },
    { id: "bethlehem", name: "Bethlehem", lat: 31.7054, lng: 35.2024 },
];



const AUDIENCE_TAGS = ["solo", "couples", "friends", "family", "kids", "elderly"];

const AUDIENCE_LABELS = {
    solo: "Solo",
    couples: "Couples",
    friends: "Friends",
    family: "Family",
    kids: "Kids",
    elderly: "Elderly",
};



const TRIP_TYPES = ["Historical", "Entertainment", "Nature", "Religious", "Adventure"];
const TRANSPORT_TYPES = ["Private car", "Public vehicle (Ford)", "Taxi", "Bicycle", "Walking"];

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
    const [isSubmitting, setIsSubmitting] = useState(false);


    const [audienceTag, setAudienceTag] = useState("");

    // المدينة المختارة (object من DESTINATION_CITIES)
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

    const [transportType, setTransportType] = useState("");
    const [transportModalVisible, setTransportModalVisible] = useState(false);

    // const [members, setMembers] = useState({
    //     children: 0,
    //     teens: 0,
    //     adults: 0,
    //     elders: 0,
    // });

    // //Increase/decrease in the number of members.
    // const adjustMembers = (type, change) => {
    //     setMembers((prev) => ({
    //         ...prev,
    //         [type]: Math.max(0, prev[type] + change),
    //     }));
    // };

    const AUDIENCE_TAGS = ["solo", "couples", "friends", "family", "kids", "elderly"];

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


    const [placesPerDay, setPlacesPerDay] = useState({}); // يحتوي على الأماكن لكل يوم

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



    useEffect(() => {
        if (!selectedCity?.id || !tripType) return;
        fetchLocations({ cityId: selectedCity.id, tripType, limit: 60 });
    }, [selectedCity?.id, tripType, fetchLocations]);

    const filteredDbPlaces = useMemo(() => {
        const q = placesSearch.trim().toLowerCase();
        if (!q) return dbPlaces;
        return dbPlaces.filter(p => (p.name || "").toLowerCase().includes(q));
    }, [dbPlaces, placesSearch]);



    // // إظهار عدد الأماكن المسموح به لكل يوم في حال كانت الرحلة متعددة الأيام:
    // if (isMultiDay) {
    //     return (
    //         <View>
    //             {dayKeys.map((dateKey) => (
    //                 <View key={dateKey} style={{ marginTop: 8 }}>
    //                     <Text style={{ marginBottom: 6, fontWeight: "600" }}>{dateKey}</Text>
    //                     <View style={{ flexDirection: "row", gap: 8 }}>
    //                         {/* تحديد الأماكن لكل يوم */}
    //                         <TextInput
    //                             style={styles.input}
    //                             keyboardType="numeric"
    //                             placeholder={`Places for ${dateKey}`}
    //                             value={placesPerDay[dateKey] || ""}
    //                             onChangeText={(text) => handlePlacesPerDayChange(dateKey, text)}
    //                         />
    //                         {/* تحديد ساعات الازدحام لكل يوم */}
    //                         <TextInput
    //                             style={styles.input}
    //                             keyboardType="numeric"
    //                             placeholder={`Busy hours for ${dateKey}`}
    //                             value={busyHoursPerDay[dateKey] ? `${busyHoursPerDay[dateKey].start} - ${busyHoursPerDay[dateKey].end}` : ""}
    //                             onChangeText={(text) => handleBusyHoursPerDayChange(dateKey, ...text.split("-"))}
    //                         />
    //                     </View>
    //                 </View>
    //             ))}
    //         </View>
    //     );
    // }


    // const cities = useMemo(() => Object.keys(citiesMap), []);
    // const availablePlaces = useMemo(() => (destination ? citiesMap[destination] || [] : []), [destination]);

    // const filteredCities = cities.filter((c) => c.toLowerCase().includes(destinationSearch.toLowerCase()));
    // const filteredPlaces = availablePlaces.filter((p) => p.toLowerCase().includes(placesSearch.toLowerCase()));

    // // فلترة المدن حسب البحث
    // const filteredCities = DESTINATION_CITIES.filter((c) =>
    //     c.name.toLowerCase().includes(destinationSearch.toLowerCase())
    // );
    const filteredCities = cities.filter(c =>
        c.name.toLowerCase().includes(destinationSearch.toLowerCase())
    );

    // فلترة الأماكن اللي جبناها من Google حسب البحث
    const filteredCityPlaces = cityPlaces.filter((p) =>
        p.name.toLowerCase().includes(placesSearch.toLowerCase())
    );

    // الأماكن اللي رح نعرضها = نتايج الفلتر + الأماكن الإضافية من الماب
    //const visiblePlaces = [...filteredCityPlaces, ...extraPlaces];


    // تحميل الأماكن من Google Places للمدينة المختارة
    // const loadPlacesForCity = async (city) => {
    //     try {
    //         setPlacesLoading(true);
    //         setPlacesError(null);
    //         setCityPlaces([]);
    //         setExtraPlaces([]);

    //         const { lat, lng } = city;
    //         const radius = 8000; // 8 كم حول مركز المدينة (عدليها لو حابة)

    //         // أنواع الأماكن اللي مهتمة فيها
    //         // const types = [
    //         //     "tourist_attraction",
    //         //     "museum",
    //         //     "park",
    //         //     "restaurant",
    //         //     "cafe",
    //         //     "shopping_mall",
    //         //     "lodging",
    //         //     "mosque",
    //         //     "church",
    //         //     "zoo",
    //         // ];
    //         // //const type = point_of_interest;


    //         // let all = [];

    //         // for (let type of types) {
    //         //     const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${type}&key=${GOOGLE_API_KEY}`;
    //         //     const res = await fetch(url);
    //         //     const json = await res.json();
    //         //     if (json.results) {
    //         //         all = all.concat(json.results);
    //         //     }
    //         // }

    //         // إزالة التكرار حسب place_id
    //         // const uniqueMap = {};
    //         // all.forEach((p) => {
    //         //     if (!uniqueMap[p.place_id]) {
    //         //         uniqueMap[p.place_id] = p;
    //         //     }
    //         // });

    //         const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=point_of_interest&key=${GOOGLE_API_KEY}`;

    //         const res = await fetch(url);
    //         const json = await res.json();

    //         if (json.status !== "OK" && json.status !== "ZERO_RESULTS") {
    //             console.log("Places nearbysearch error", json.status, json.error_message);
    //             setPlacesError("Failed to load places for this city");
    //             return;
    //         }

    //         // لو حابة برضو نشيل التكرار (احتياط)
    //         const uniqueMap = {};
    //         (json.results || []).forEach((p) => {
    //             if (!uniqueMap[p.place_id]) {
    //                 uniqueMap[p.place_id] = p;
    //             }
    //         });



    //         const uniqueList = Object.values(uniqueMap);
    //         setCityPlaces(uniqueList);
    //     } catch (e) {
    //         console.log("Error loading city places", e);
    //         setPlacesError("Failed to load places for this city");
    //     } finally {
    //         setPlacesLoading(false);
    //     }
    // };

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

            // ======= الصفحة 1 =======
            const firstPage = await fetchPage(initialUrl);

            if (firstPage.results) {
                allResults = [...allResults, ...firstPage.results];
            }

            // لو جبنا 40 → وقف
            if (allResults.length >= 40) {
                allResults = allResults.slice(0, 40);
                setCityPlaces(allResults);
                return;
            }

            // ======= الصفحة 2 (لو موجود next_page_token) =======
            if (firstPage.next_page_token) {
                const nextToken = firstPage.next_page_token;

                // جوجل بتحكي: لازم تنتظر 2 ثانية قبل استخدام التوكن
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

            // لو صاروا أكثر من 40 → قصّهم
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

            // شيل التكرار: ما نعيد اللي موجود أصلاً في cityPlaces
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
            // لو المستخدم مسح البحث -> رجّعي الزيادة فاضية
            setExtraPlaces([]);
            return;
        }

        const filtered = cityPlaces.filter((p) =>
            p.name.toLowerCase().includes(placesSearch.toLowerCase())
        );

        // لو مافي أماكن مطابقة في الليست الأساسية -> دوّر في الماب
        if (filtered.length === 0 && selectedCity) {
            searchPlaceByNameInCity(placesSearch, selectedCity);
        } else {
            // في نتائج من الليست -> ما في داعي ندوّر في الماب
            setExtraPlaces([]);
        }
    }, [placesSearch, cityPlaces, selectedCity]);



    const handleSelectDestination = (city) => {
        setDestination(city.name); // يظهر بالـ UI + يروح مع الـ payload
        setSelectedCity(city);     // نخزّن lat/lng جوّا

        setDestinationModalVisible(false);

        // نفضّي الأشياء اللي تعتمد على المدينة السابقة
        setPreferredPlaces([]);
        setPlacesSearch("");
        setCityPlaces([]);
        setPlacesError(null);

        // نجيب الأماكن من Google للمدينة الجديدة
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
    const monthLabel = (d) => d.toLocaleString(undefined, { month: "long", year: "numeric" });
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

        // const applyForSingle = (start, endSetter) => {
        //     // when selecting start, ensure end >= start+30min; adjust
        //     if (start === "tripStartTime") {
        //         // const chosenStart = timeDate;
        //         // setTripStartTime(chosenStart);
        //         if (!startDate) { Alert.alert("Missing date", "Please select start date first."); setTimeModalVisible(false); return; }
        //         const chosenStart = combineDateWithTime(startDate, timeDate);
        //         setTripStartTime(chosenStart);

        //         if (tripEndTime) {
        //             const minEnd = new Date(chosenStart.getTime() + MIN_DIFF_MS);
        //             if (tripEndTime.getTime() < minEnd.getTime()) {
        //                 // auto-adjust end
        //                 setTripEndTime(minEnd);
        //                 Alert.alert("Note", "Trip end adjusted to be at least 30 minutes after start.");
        //             }
        //         }
        //     } else if (start === "tripEndTime") {
        //         // when picking end, ensure end >= tripStartTime + 30min
        //         if (tripStartTime) {
        //             const minEnd = new Date(tripStartTime.getTime() + MIN_DIFF_MS);
        //             if (timeDate.getTime() < minEnd.getTime()) {
        //                 Alert.alert("Invalid time", "End time must be at least 30 minutes after start time.");
        //                 setTimeModalVisible(false);
        //                 return;
        //             }
        //         }
        //         //setTripEndTime(timeDate);
        //         if (!startDate) { Alert.alert("Missing date", "Please select start date first."); setTimeModalVisible(false); return; }
        //         const chosenEnd = combineDateWithTime(startDate, timeDate);
        //         setTripEndTime(chosenEnd);

        //     }
        // };

        const applyForSingle = (target, pickedTimeOnly) => {
            if (!startDate) { Alert.alert("Missing date", "Select start date first."); return { ok: false }; }

            const picked = combineDateWithTime(startDate, pickedTimeOnly);

            if (target === "tripStartTime") {
                setTripStartTime(picked);

                if (tripEndTime) {
                    const minEnd = new Date(picked.getTime() + MIN_DIFF_MS);
                    if (tripEndTime.getTime() < minEnd.getTime()) {
                        setTripEndTime(minEnd);
                        Alert.alert("Note", "Trip end adjusted to be at least 30 minutes after start.");
                    }
                }

                // إذا اخترت global، امسح per-day لتجنب التضارب
                setTripDayTimes({});
                return { ok: true };
            }

            if (target === "tripEndTime") {
                if (tripStartTime) {
                    const minEnd = new Date(tripStartTime.getTime() + MIN_DIFF_MS);
                    if (picked.getTime() < minEnd.getTime()) {
                        Alert.alert("Invalid time", "End time must be at least 30 minutes after start time.");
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
                        Alert.alert("Note", `End for ${k} adjusted to be at least 30 minutes after start.`);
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
                        Alert.alert("Invalid time", `End must be at least 30 minutes after start for ${k}.`);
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

    const validateTimeSelection = () => {
        const globalOk = hasGlobalTime();
        const perDayOk = hasCompletePerDayTimes();

        // لازم واحدة منهم تكون صحيحة
        if (!globalOk && !perDayOk) {
            Alert.alert(
                "Missing trip time",
                "Please select either:\n• Global daily time (start & end), OR\n• Time for each day."
            );
            return false;
        }

        // (اختياري لكن أنصح به) منع الاثنين معاً حتى لا يصير تضارب
        if (globalOk && perDayOk) {
            Alert.alert(
                "Choose one time mode",
                "Please use either global time OR per-day times, not both."
            );
            return false;
        }

        return true;
    };

    const onSubmit = async () => {
        if (!destination) { alert("Please choose a destination city."); return; }
        if (!startDate) { alert("Please choose a start date."); return; }
        if (!endDate) { alert("Please choose an end date."); return; }
        if (endDate < startDate) { alert("End date cannot be before start date."); return; }
        if (!validateTimeSelection()) return;



        // Build tripDayTimes payload as ISO strings
        // const tripDaysPayload = {};
        // Object.keys(tripDayTimes).forEach((k) => {
        //     tripDaysPayload[k] = {
        //         start: tripDayTimes[k].start ? tripDayTimes[k].start.toISOString() : null,
        //         end: tripDayTimes[k].end ? tripDayTimes[k].end.toISOString() : null,
        //     };
        // });

        const hasAnyPerDayTime = Object.values(tripDayTimes || {}).some(
            (v) => v?.start && v?.end
        );

        // إذا المستخدم ما حط أوقات لكل يوم، لا تبعتي tripDayTimes (خليه {})
        // عشان الـ engine يستخدم tripStartTime/tripEndTime كـ default لكل الأيام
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
            Alert.alert("Missing selection", "Please choose who the trip is recommended for.");
            return;
        }

        setIsSubmitting(true);




        // const payload = {
        //     //destination,
        //     destinationId: selectedCity?.id,
        //     destinationName: selectedCity?.name,
        //     preferredPlaces,  // array of { name, placeId } like {name: "Ibrahimi Mosque", placeId: "abc123" },
        //     tripType,
        //     transportType,
        //     // members,
        //     audienceTag: audienceTag || null,
        //     //budgetMin: budgetMin || null,
        //     // budgetMax: budgetMax || null,
        //     budgetMax: budgetMax ? Number(budgetMax) : null,
        //     startDate: startDate?.toISOString(),
        //     endDate: endDate?.toISOString(),
        //     tripStartTime: tripStartTime ? tripStartTime.toISOString() : null,
        //     tripEndTime: tripEndTime ? tripEndTime.toISOString() : null,
        //     tripDayTimes: tripDaysPayload,
        //     numPlaces: numPlaces ? Number(numPlaces) : null,
        //     wantHotel,
        //     hotelNights: hotelNights ? Number(hotelNights) : null,
        //     selectedNights: selectedNightKeys, // which nights user chose
        //     placesPerDay, // no of locations in day
        // };

        // // console.log("Submitting Plan:", payload);
        // console.log("Submitting Plan:\n", JSON.stringify(payload, null, 2));

        // router.push({
        //     pathname: "/TripPlan",
        //     params: { plan: JSON.stringify(payload) },
        // });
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
                transportType,
                audienceTag: audienceTag || null,
                budgetMax: budgetMax ? Number(budgetMax) : null,
                startDate: startDate?.toISOString(),
                endDate: endDate?.toISOString(),
                tripStartTime: tripStartTime ? tripStartTime.toISOString() : null,
                tripEndTime: tripEndTime ? tripEndTime.toISOString() : null,
                tripDayTimes: tripDaysPayload,
                numPlaces: numPlaces ? Number(numPlaces) : null,
                wantHotel,
                hotelNights: hotelNights ? Number(hotelNights) : null,
                selectedNights: selectedNightKeys,
                placesPerDay,
            };

            console.log("Submitting Plan:\n", JSON.stringify(payload, null, 2));

            router.push({
                pathname: "/TripPlan",
                params: { plan: JSON.stringify(payload) },
            });
        } finally {
            // مهم: لا تطفيه مباشرة لأنه ممكن يختفي قبل ما تنتقل الصفحة
            // خلي TripPlan يطفي loading تبعها. هون نخليه true لحد ما تتغير الشاشة.
            // لكن لو بتحبي تطفيه بعد 500ms:
            // setTimeout(() => setIsSubmitting(false), 500);
        }
    };

    // Date strings for per-day UI
    const dayKeys = getDateStringsBetween(startDate, endDate);

    // Calendar grid generator (reuse from above)
    const buildGrid = (m) => buildCalendarGrid(m);

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond showProfile={true} profileName="Fill Trip Form" />

            <ThemedContent scrollable={true} style={styles.content}>
                {isSubmitting && (
                    <View
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: "rgba(0,0,0,0.25)",
                            justifyContent: "center",
                            alignItems: "center",
                            zIndex: 999,
                        }}
                    >
                        <View
                            style={{
                                padding: 18,
                                borderRadius: 14,
                                backgroundColor: "#fff",
                                minWidth: 260,
                                alignItems: "center",
                            }}
                        >
                            <ActivityIndicator size="large" color="#5B7357" />
                            <Text style={{ marginTop: 12, fontSize: 16, fontWeight: "600" }}>
                                جاري تجهيز البلان...
                            </Text>
                            <Text style={{ marginTop: 6, fontSize: 13, color: "#666", textAlign: "center" }}>
                                قد يستغرق الأمر بضع ثوانٍ
                            </Text>
                        </View>
                    </View>
                )}

                {/* add paddingBottom so buttons won't be hidden behind tabs */}
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Destination */}
                    <Text style={styles.label}>Destination</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setDestinationModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{destination || "Select destination city"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    {/*<Modal visible={destinationModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <TextInput
                                placeholder="Search city..."
                                value={destinationSearch}
                                onChangeText={setDestinationSearch}
                                style={styles.searchInput}
                            />
                            <TouchableOpacity onPress={() => setDestinationModalVisible(false)} style={styles.modalClose}>
                                <Text>Done</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {filteredCities.map((item) => (
                                <TouchableOpacity
                                    key={item}
                                    style={styles.modalRow}
                                    onPress={() => {
                                        setDestination(item);
                                        setDestinationModalVisible(false);
                                        setPreferredPlaces([]);
                                        setPlacesSearch("");
                                    }}
                                >
                                    <Text>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </Modal> */}

                    {/* <Modal visible={destinationModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <TextInput
                                placeholder="Search city..."
                                value={destinationSearch}
                                onChangeText={setDestinationSearch}
                                style={styles.searchInput}
                            />
                            <TouchableOpacity onPress={searchDestination} style={styles.modalClose}>
                                <Text>Search</Text>
                            </TouchableOpacity>
                        </View>

                        {destinationLoading && (
                            <View style={{ padding: 20 }}>
                                <ActivityIndicator size="small" color="#5B7357" />
                            </View>
                        )}

                        {destinationError && (
                            <View style={{ padding: 20 }}>
                                <Text style={{ color: "red" }}>{destinationError}</Text>
                            </View>
                        )}

                        {!destinationLoading && !destinationError && (
                            <View style={{ padding: 20 }}>
                                <Text>Type a city name and press Search.</Text>
                            </View>
                        )}
                    </Modal> */}

                    <Modal visible={destinationModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <TextInput
                                placeholder="Search city..."
                                value={destinationSearch}
                                onChangeText={setDestinationSearch}
                                style={styles.searchInput}
                            />
                            <TouchableOpacity
                                onPress={() => setDestinationModalVisible(false)}
                                style={styles.modalClose}
                            >
                                <Text>Close</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            {filteredCities.map((city) => (
                                <TouchableOpacity
                                    key={city.id}
                                    style={styles.modalRow}
                                    onPress={() => handleSelectDestination({
                                        id: city.id,
                                        name: city.name,
                                        lat: city.center_lat,
                                        lng: city.center_lng
                                    })}

                                >
                                    <Text>{city.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </Modal>



                    {/* Members */}
                    {/* <Text style={styles.label}>Trip Members:</Text>
                    {[
                        ["Children", "children", "(1-12)"],
                        ["Teenagers", "teens", "(13-19)"],
                        ["Adults", "adults", "(20-49)"],
                        ["Elder", "elders", "(50-99)"],
                    ].map(([label, key, range]) => (
                        <View key={key} style={styles.memberRow}>
                            <View>
                                <Text style={styles.memberLabel}>{label}</Text>
                                <Text style={styles.ageRange}>{range}</Text>
                            </View>

                            <View style={styles.counterContainer}>
                                <TouchableOpacity style={styles.counterButton} onPress={() => adjustMembers(key, -1)}>
                                    <Ionicons name="remove" size={16} color="#fff" />
                                </TouchableOpacity>

                                <Text style={styles.memberCount}>{members[key]}</Text>

                                <TouchableOpacity style={styles.counterButton} onPress={() => adjustMembers(key, 1)}>
                                    <Ionicons name="add" size={16} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))} */}
                    <Text style={styles.label}>Recommended For (choose one)</Text>

                    <View style={{ marginTop: 6 }}>
                        {AUDIENCE_TAGS.map((tag) => {
                            const selected = audienceTag === tag;

                            return (
                                <TouchableOpacity
                                    key={tag}
                                    style={[styles.modalRow, { justifyContent: "flex-start" }]}
                                    onPress={() => setAudienceTag(tag)}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            name={selected ? "radio-button-on" : "radio-button-off"}
                                            size={20}
                                            color="#5B7357"
                                        />
                                        <Text>{AUDIENCE_LABELS[tag]}</Text>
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
                            <Text style={{ color: "#5B7357", fontWeight: "600" }}>Clear selection</Text>
                        </TouchableOpacity>
                    )}



                    {/* Budget
                    <Text style={styles.label}>Budget Limits (min - max)</Text>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            placeholder="Min"
                            keyboardType="numeric"
                            value={budgetMin}
                            onChangeText={setBudgetMin}
                        />
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            placeholder="Max"
                            keyboardType="numeric"
                            value={budgetMax}
                            onChangeText={setBudgetMax}
                        />
                    </View> */}

                    {/* Budget */}
                    <Text style={styles.label}>Max Budget for the whole trip</Text>
                    <TextInput
                        style={[styles.input]}
                        placeholder="Max budget"
                        keyboardType="numeric"
                        value={budgetMax}
                        onChangeText={setBudgetMax}
                    />


                    {/* Start & End Date */}
                    <Text style={styles.label}>Start & End Date</Text>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity
                            style={[styles.input, { flex: 1, justifyContent: "center" }]}
                            onPress={() => openPicker("start", "date")}
                        >
                            <Text>{startDate ? formatDisplayDate(startDate) : "Select start"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.input, { flex: 1, justifyContent: "center" }]}
                            onPress={() => openPicker("end", "date")}
                        >
                            <Text>{endDate ? formatDisplayDate(endDate) : "Select end"}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Trip Time (daily) — single-day defaults */}
                    <Text style={styles.label}>Trip time (daily) — choose either overall daily time for all days or set time per day, not both</Text>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity
                            style={[styles.input, { flex: 1, justifyContent: "center" }]}
                            onPress={() => { setTimeTarget("tripStartTime"); setTimeModalVisible(true); }}
                        >
                            <Text>{tripStartTime ? formatTimeDisplay(tripStartTime) : "Start time"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.input, { flex: 1, justifyContent: "center" }]}
                            onPress={() => { setTimeTarget("tripEndTime"); setTimeModalVisible(true); }}
                        >
                            <Text>{tripEndTime ? formatTimeDisplay(tripEndTime) : "End time"}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* If multi-day: show per-day time pickers */}
                    {isMultiDay && (
                        <View style={{ marginTop: 10 }}>
                            <Text style={styles.label}>Trip time per day (set each day)</Text>
                            {dayKeys.map((dateKey) => {
                                const dayRecord = tripDayTimes[dateKey] || { start: null, end: null };
                                return (
                                    <View key={dateKey} style={{ marginTop: 8 }}>
                                        <Text style={{ marginBottom: 6, fontWeight: "600" }}>{dateKey}</Text>
                                        <View style={{ flexDirection: "row", gap: 8 }}>
                                            <TouchableOpacity
                                                style={[styles.input, { flex: 1, justifyContent: "center" }]}
                                                onPress={() => { setTimeTarget(`tripStartDay_${dateKey}`); setTimeModalVisible(true); }}
                                            >
                                                <Text>{dayRecord.start ? formatTimeDisplay(dayRecord.start) : "Start time"}</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={[styles.input, { flex: 1, justifyContent: "center" }]}
                                                onPress={() => { setTimeTarget(`tripEndDay_${dateKey}`); setTimeModalVisible(true); }}
                                            >
                                                <Text>{dayRecord.end ? formatTimeDisplay(dayRecord.end) : "End time"}</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            })}

                            {/* Nights selection for hotel
                            <View style={{ marginTop: 12 }}>
                                <Text style={styles.label}>Select nights (for hotel)</Text>
                                {nightKeys.length === 0 ? (
                                    <Text style={{ color: "#666", marginTop: 6 }}>No nights (single day)</Text>
                                ) : (
                                    <View style={{ marginTop: 6 }}>
                                        {nightKeys.map((nk) => (
                                            <TouchableOpacity
                                                key={nk}
                                                style={[styles.modalRow, { justifyContent: "flex-start" }]}
                                                onPress={() => toggleNightKey(nk)}
                                            >
                                                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                                    <Ionicons name={selectedNightKeys.includes(nk) ? "checkmark-circle" : "ellipse-outline"} size={20} color="#5B7357" />
                                                    <Text>{nk}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View> */}
                        </View>
                    )}

                    {/* Preferred Places */}
                    {/* <Text style={styles.label}>Preferred Places</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setPlacesModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{preferredPlaces.length ? preferredPlaces.join(", ") : "Select preferred places"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity> */}

                    <Text style={styles.label}>Preferred Places</Text>
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => {
                            if (!selectedCity) {
                                Alert.alert("Note", "Please select a destination first.");
                                return;
                            }
                            setPlacesModalVisible(true);
                        }}
                    >
                        <Text style={{ flex: 1 }}>
                            {preferredPlaces.length
                                ? preferredPlaces.map((p) => p.name).join(", ")
                                : "Select preferred places"}
                        </Text>

                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>


                    <Modal visible={placesModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <TextInput
                                placeholder={
                                    destination
                                        ? `Search places in ${destination}...`
                                        : "Choose a destination first"
                                }
                                value={placesSearch}
                                onChangeText={setPlacesSearch}
                                style={styles.searchInput}
                                editable={!!selectedCity}
                            />
                            <TouchableOpacity
                                onPress={() => setPlacesModalVisible(false)}
                                style={styles.modalClose}
                            >
                                <Text>Done</Text>
                            </TouchableOpacity>
                        </View>

                        {!selectedCity ? (
                            <View style={{ padding: 20 }}>
                                <Text>Please select a destination first.</Text>
                            </View>
                        ) : !tripType ? (
                            <View style={{ padding: 20 }}>
                                <Text>Please select trip type first.</Text>
                            </View>
                        ) : dbPlacesLoading ? (
                            <View style={{ padding: 20 }}>
                                <ActivityIndicator size="small" color="#5B7357" />
                            </View>
                        ) : (dbPlacesError || placesError) ? (
                            <View style={{ padding: 20 }}>
                                <Text style={{ color: "red" }}>{dbPlacesError || placesError}</Text>
                            </View>
                        ) : (
                            <ScrollView>
                                {filteredDbPlaces.map((item) => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.modalRow}
                                        onPress={() =>
                                            togglePreferredPlace({
                                                name: item.name,
                                                // IMPORTANT: نخزن google_place_id عشان يطابق scoreLocations
                                                placeId: item.googlePlaceId ?? item.google_place_id
                                                ,
                                                // اختياري: نخزن id كمان
                                                locationId: item.id,
                                            })
                                        }
                                    >
                                        <View style={{ flex: 1 }}>
                                            <Text>{item.name}</Text>
                                            {item.categoryName ? (
                                                // <Text style={{ fontSize: 12, color: "#666" }}>{item.categoryName}</Text>
                                                <Text style={{ fontSize: 12, color: "#666" }}>
                                                    {item.categoryNameAr || item.categoryName || item.categorySlug || ""}
                                                </Text>

                                            ) : item.categorySlug ? (
                                                <Text style={{ fontSize: 12, color: "#666" }}>{item.categorySlug}</Text>
                                            ) : null}

                                        </View>

                                        {preferredPlaces.some((p) => p.placeId === (item.googlePlaceId ?? item.google_place_id)) && (
                                            <Ionicons name="checkmark" size={18} color="#5B7357" />
                                        )}

                                    </TouchableOpacity>
                                ))}

                                {!filteredDbPlaces.length && (
                                    <View style={{ padding: 20 }}>
                                        <Text>No locations found for this city/trip type.</Text>
                                    </View>
                                )}
                            </ScrollView>
                        )}

                    </Modal>


                    {/* Trip Type */}
                    <Text style={styles.label}>Trip Type</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setTripTypeModalVisible(true)}>
                        {/* <Text style={{ flex: 1 }}>{tripType || "Select trip type"}</Text> */}


                        <Text style={{ flex: 1 }}>
                            {selectedTripTypeObj?.name || "Select trip type"}
                        </Text>

                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    {/* <Modal visible={tripTypeModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <Text style={{ fontWeight: "600" }}>Trip Types</Text>
                            <TouchableOpacity onPress={() => setTripTypeModalVisible(false)} style={styles.modalClose}><Text>Close</Text></TouchableOpacity>
                        </View>
                        <ScrollView>
                            {TRIP_TYPES.map((item) => (
                                <TouchableOpacity key={item} style={styles.modalRow} onPress={() => { setTripType(item); setTripTypeModalVisible(false); }}>
                                    <Text>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </Modal> */}
                    <Modal visible={tripTypeModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <Text style={{ fontWeight: "600" }}>Trip Types</Text>
                            <TouchableOpacity onPress={() => setTripTypeModalVisible(false)} style={styles.modalClose}>
                                <Text>Close</Text>
                            </TouchableOpacity>
                        </View>

                        {tripTypesLoading ? (
                            <View style={{ padding: 20 }}>
                                <Text>Loading...</Text>
                            </View>
                        ) : (
                            <ScrollView>
                                {tripTypes.map((item) => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.modalRow}
                                        onPress={() => {
                                            setTripType(item.slug);
                                            setPreferredPlaces([]);
                                            setPlacesSearch("");

                                            setTripTypeModalVisible(false);
                                        }}
                                    >
                                        <Text>{item.name}</Text>
                                        {/* لو بدك عربي: <Text>{item.name_ar}</Text> */}
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </Modal>


                    {/* Transport Type */}
                    <Text style={styles.label}>Transportation (inside destination city)</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setTransportModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{transportType || "Select transport type"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    <Modal visible={transportModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <Text style={{ fontWeight: "600" }}>Transport Types</Text>
                            <TouchableOpacity onPress={() => setTransportModalVisible(false)} style={styles.modalClose}><Text>Close</Text></TouchableOpacity>
                        </View>
                        <ScrollView>
                            {TRANSPORT_TYPES.map((item) => (
                                <TouchableOpacity key={item} style={styles.modalRow} onPress={() => { setTransportType(item); setTransportModalVisible(false); }}>
                                    <Text>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </Modal>

                    {/* Number of places */}
                    <Text style={styles.label}>Number of places to visit (optional)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 5"
                        keyboardType="numeric"
                        value={numPlaces}
                        onChangeText={setNumPlaces}
                    />

                    {/* Places per day (ONLY if multi-day) */}
                    {isMultiDay && (
                        <View style={{ marginTop: 10 }}>
                            <Text style={styles.label}>Places per day (optional)</Text>

                            {dayKeys.map((dateKey) => (
                                <View key={dateKey} style={{ marginTop: 8 }}>
                                    <Text style={{ marginBottom: 6, fontWeight: "600" }}>{dateKey}</Text>

                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        placeholder={`Places for ${dateKey} (leave empty = auto)`}
                                        value={placesPerDay?.[dateKey] ?? ""}
                                        onChangeText={(text) => handlePlacesPerDayChange(dateKey, text)}
                                    />
                                </View>
                            ))}
                        </View>
                    )}




                    {/* Hotel question */}
                    {isMultiDay && (
                        <>
                            <Text style={styles.label}>Will you need a hotel?</Text>
                            <View style={styles.radioRow}>
                                <TouchableOpacity style={styles.radioOption} onPress={() => setWantHotel(true)}>
                                    <Ionicons name={wantHotel === true ? "radio-button-on" : "radio-button-off"} size={18} color="#5B7357" />
                                    <Text style={styles.radioText}>Yes</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.radioOption} onPress={() => setWantHotel(false)}>
                                    <Ionicons name={wantHotel === false ? "radio-button-on" : "radio-button-off"} size={18} color="#5B7357" />
                                    <Text style={styles.radioText}>No</Text>
                                </TouchableOpacity>
                            </View>

                            {/* {wantHotel === true && (
                                <>
                                    <Text style={styles.label}>Number of nights (selected)</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Number of nights"
                                        keyboardType="numeric"
                                        value={hotelNights}
                                        onChangeText={setHotelNights}
                                    />
                                </>
                            )} */}
                            {wantHotel && nightKeys.length > 0 && (
                                <>
                                    <Text style={styles.label}>Select nights (for hotel)</Text>
                                    <View style={{ marginTop: 6 }}>
                                        {nightKeys.map((nk) => (
                                            <TouchableOpacity
                                                key={nk}
                                                style={[styles.modalRow, { justifyContent: "flex-start" }]}
                                                onPress={() => toggleNightKey(nk)}
                                            >
                                                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                                    <Ionicons name={selectedNightKeys.includes(nk) ? "checkmark-circle" : "ellipse-outline"} size={20} color="#5B7357" />
                                                    <Text>{nk}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </>
                            )}
                        </>
                    )}


                    {/* Buttons */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                            <Text style={styles.buttonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.submitButton} onPress={onSubmit}>
                            <Text style={styles.buttonText}>Submit</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Calendar Modal */}
                    <Modal visible={calendarModalVisible} animationType="fade" transparent>
                        <TouchableOpacity style={styles.calendarBackdrop} activeOpacity={1} onPress={() => setCalendarModalVisible(false)} />
                        <View style={styles.calendarContainer}>
                            <View style={styles.calendarHeader}>
                                <TouchableOpacity onPress={goPrevMonth} style={styles.calNavBtn}><Ionicons name="chevron-back" size={18} /></TouchableOpacity>
                                <Text style={styles.calendarTitle}>{monthLabel(calendarMonth)}</Text>
                                <TouchableOpacity onPress={goNextMonth} style={styles.calNavBtn}><Ionicons name="chevron-forward" size={18} /></TouchableOpacity>
                            </View>

                            <View style={styles.weekRow}>
                                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((w) => (
                                    <Text key={w} style={styles.weekday}>{w}</Text>
                                ))}
                            </View>

                            <View>
                                {buildGrid(calendarMonth).map((row, ri) => (
                                    <View key={ri} style={styles.weekRow}>
                                        {row.map((day, ci) => {
                                            if (day === null) return <View key={ci} style={styles.dayCell} />;
                                            const dateObj = new Date(calendarMonth); dateObj.setDate(day);
                                            const key = formatDateKey(dateObj);
                                            const isStart = startDate && formatDateKey(startDate) === key;
                                            const isEnd = endDate && formatDateKey(endDate) === key;
                                            return (
                                                <TouchableOpacity key={ci} style={[styles.dayCell, (isStart || isEnd) ? styles.daySelected : null]} onPress={() => onSelectCalendarDay(day)}>
                                                    <Text style={(isStart || isEnd) ? styles.daySelectedText : styles.dayText}>{day}</Text>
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
                        <TouchableOpacity style={styles.calendarBackdrop} activeOpacity={1} onPress={() => setTimeModalVisible(false)} />
                        <View style={styles.timeContainer}>
                            <Text style={styles.timeTitle}>Select time</Text>
                            <ScrollView style={styles.timeList}>
                                {timeOptions.map((t, idx) => (
                                    <TouchableOpacity key={idx} style={styles.timeRow} onPress={() => onSelectTime(t)}>
                                        <Text>{t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </Modal>

                </ScrollView>
            </ThemedContent>
        </ThemedViewSecond>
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
    radioRow: {
        flexDirection: "row",
        gap: 15,
        marginTop: 5,
    },
    radioOption: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    radioText: {
        color: "#333",
        fontSize: 14,
    },
    // memberRow: {
    //     flexDirection: "row",
    //     justifyContent: "space-between",
    //     alignItems: "center",
    //     marginVertical: 6,
    // },
    // memberLabel: {
    //     fontSize: 14,
    //     color: "#333",
    // },
    ageRange: {
        fontSize: 11,
        color: "#666",
    },
    counterContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    counterButton: {
        backgroundColor: "#5B7357",
        borderRadius: 20,
        width: 28,
        height: 28,
        justifyContent: "center",
        alignItems: "center",
    },
    // memberCount: {
    //     fontSize: 14,
    //     color: "#333",
    //     width: 24,
    //     textAlign: "center",
    // },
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
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 20,
    },
    cancelButton: {
        backgroundColor: "#bbb",
        flex: 1,
        marginRight: 8,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    submitButton: {
        backgroundColor: "#5B7357",
        flex: 1,
        marginLeft: 8,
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
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    searchInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 8,
        marginRight: 12,
    },
    modalClose: {
        paddingHorizontal: 8,
        paddingVertical: 6,
    },
    modalRow: {
        padding: 16,
        borderBottomWidth: 1,
        borderColor: "#f1f1f1",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    /****** Calendar styles ******/
    calendarBackdrop: {
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.35)",
    },
    calendarContainer: {
        marginTop: 120,
        marginHorizontal: 24,
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 12,
        elevation: 10,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    calendarHeader: {
        flexDirection: "row",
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
        flexDirection: "row",
        justifyContent: "space-between",
    },
    weekday: {
        width: `${100 / 7}%`,
        textAlign: "center",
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
    dayText: {
        color: "#333",
    },
    daySelected: {
        backgroundColor: "#5B7357",
        borderRadius: 6,
        width: 32,
        height: 32,
        justifyContent: "center",
        alignItems: "center",
    },
    daySelectedText: {
        color: "#fff",
        fontWeight: "700",
    },

    /****** Time modal styles ******/
    timeContainer: {
        marginTop: 120,
        marginHorizontal: 24,
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 12,
        maxHeight: 380,
        elevation: 10,
    },
    timeTitle: {
        fontWeight: "700",
        marginBottom: 8,
        textAlign: "center",
    },
    timeList: {
        maxHeight: 320,
    },
    timeRow: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: "#f1f1f1",
        alignItems: "center",
    },
});

