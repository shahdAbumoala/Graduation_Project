import React, { useState, useMemo } from "react";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useRouter } from "expo-router";
import ThemedHeaderSecond from "../../components/ThemedHeaderSecond";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedContent from "../../components/ThemedContent";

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
    const dt = new Date(d);
    return dt.toISOString().slice(0, 10);
};
const formatTimeDisplay = (d) => {
    if (!d) return null;
    const dt = new Date(d);
    return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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

    const [members, setMembers] = useState({
        children: 0,
        teens: 0,
        adults: 0,
        elders: 0,
    });

    //Increase/decrease in the number of members.
    const adjustMembers = (type, change) => {
        setMembers((prev) => ({
            ...prev,
            [type]: Math.max(0, prev[type] + change),
        }));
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
    const [timeTarget, setTimeTarget] = useState(null); // 'tripStartTime','tripEndTime','busyStart','busyEnd','tripStartDay_YYYY-MM-DD','tripEndDay_YYYY-MM-DD'

    // Trip times single-day defaults
    const [tripStartTime, setTripStartTime] = useState(null);
    const [tripEndTime, setTripEndTime] = useState(null);

    // per-day times
    const [tripDayTimes, setTripDayTimes] = useState({}); // key -> {start:Date|null,end:Date|null}

    const [numPlaces, setNumPlaces] = useState("");
    const [wantHotel, setWantHotel] = useState(null);
    const [hotelNights, setHotelNights] = useState(""); // numeric or derived from selected nights

    const [busyStartTime, setBusyStartTime] = useState(null);
    const [busyEndTime, setBusyEndTime] = useState(null);

    // const cities = useMemo(() => Object.keys(citiesMap), []);
    // const availablePlaces = useMemo(() => (destination ? citiesMap[destination] || [] : []), [destination]);

    // const filteredCities = cities.filter((c) => c.toLowerCase().includes(destinationSearch.toLowerCase()));
    // const filteredPlaces = availablePlaces.filter((p) => p.toLowerCase().includes(placesSearch.toLowerCase()));

    // Destination search results from Google Places
    const [destinationResults, setDestinationResults] = useState([]);
    // معلومات زيادة عن المدينة (place_id, lat, lng ..)
    const [destinationDetails, setDestinationDetails] = useState(null);

    // Places (inside destination city) results
    const [placesResults, setPlacesResults] = useState([]);


    // helpers , Generate a matrix of days or nights between two dates.
    const getDateStringsBetween = (sDate, eDate) => {
        if (!sDate || !eDate) return [];
        const s = new Date(sDate); s.setHours(0, 0, 0, 0);
        const e = new Date(eDate); e.setHours(0, 0, 0, 0);
        if (e.getTime() < s.getTime()) return [];
        const arr = [];
        let cur = new Date(s);
        while (cur <= e) {
            arr.push(cur.toISOString().slice(0, 10)); // YYYY-MM-DD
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
            arr.push(cur.toISOString().slice(0, 10));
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

        const applyForSingle = (start, endSetter) => {
            // when selecting start, ensure end >= start+30min; adjust
            if (start === "tripStartTime") {
                const chosenStart = timeDate;
                setTripStartTime(chosenStart);
                if (tripEndTime) {
                    const minEnd = new Date(chosenStart.getTime() + MIN_DIFF_MS);
                    if (tripEndTime.getTime() < minEnd.getTime()) {
                        // auto-adjust end
                        setTripEndTime(minEnd);
                        Alert.alert("Note", "Trip end adjusted to be at least 30 minutes after start.");
                    }
                }
            } else if (start === "tripEndTime") {
                // when picking end, ensure end >= tripStartTime + 30min
                if (tripStartTime) {
                    const minEnd = new Date(tripStartTime.getTime() + MIN_DIFF_MS);
                    if (timeDate.getTime() < minEnd.getTime()) {
                        Alert.alert("Invalid time", "End time must be at least 30 minutes after start time.");
                        setTimeModalVisible(false);
                        return;
                    }
                }
                setTripEndTime(timeDate);
            } else if (start === "busyStart") {
                setBusyStartTime(timeDate);
                if (busyEndTime) {
                    const minEnd = new Date(timeDate.getTime() + MIN_DIFF_MS);
                    if (busyEndTime.getTime() < minEnd.getTime()) {
                        setBusyEndTime(minEnd);
                        Alert.alert("Note", "Busy end adjusted to be at least 30 minutes after busy start.");
                    }
                }
            } else if (start === "busyEnd") {
                if (busyStartTime) {
                    const minEnd = new Date(busyStartTime.getTime() + MIN_DIFF_MS);
                    if (timeDate.getTime() < minEnd.getTime()) {
                        Alert.alert("Invalid time", "Busy end must be at least 30 minutes after busy start.");
                        setTimeModalVisible(false);
                        return;
                    }
                }
                setBusyEndTime(timeDate);
            }
        };

        // day-specific
        if (typeof timeTarget === "string" && timeTarget.startsWith("tripStartDay_")) {
            const k = timeTarget.replace("tripStartDay_", "");
            setTripDayTimes((prev) => {
                const next = { ...(prev || {}) };
                const rec = next[k] || { start: null, end: null };
                // set start
                rec.start = timeDate;
                // if end exists and less than start+30 => adjust end
                if (rec.end) {
                    const minEnd = new Date(timeDate.getTime() + MIN_DIFF_MS);
                    if (rec.end.getTime() < minEnd.getTime()) {
                        rec.end = minEnd;
                        Alert.alert("Note", `End for ${k} adjusted to be at least 30 minutes after start.`);
                    }
                }
                next[k] = rec;
                return next;
            });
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
                rec.end = timeDate;
                next[k] = rec;
                return next;
            });
        } else {
            // single-day / busy
            applyForSingle(timeTarget);
        }

        setTimeModalVisible(false);
    };

    //Select/deselect favorite places.
    const togglePreferredPlace = (place) => {
        setPreferredPlaces((prev) => {
            if (prev.includes(place)) return prev.filter((p) => p !== place);
            return [...prev, place];
        });
    };

    const isMultiDay = () => {
        if (!startDate || !endDate) return false;
        const s = new Date(startDate); s.setHours(0, 0, 0, 0);
        const e = new Date(endDate); e.setHours(0, 0, 0, 0);
        return e.getTime() > s.getTime();
    };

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
    const onSubmit = () => {
        if (!destination) { alert("Please choose a destination city."); return; }
        if (!startDate) { alert("Please choose a start date."); return; }
        if (!endDate) { alert("Please choose an end date."); return; }
        if (endDate < startDate) { alert("End date cannot be before start date."); return; }

        // if (budgetMin && budgetMax && Number(budgetMax) <= Number(budgetMin)) {
        //     alert("Maximum budget must be greater than minimum budget.");
        //     return;
        // }

        // Build tripDayTimes payload as ISO strings
        const tripDaysPayload = {};
        Object.keys(tripDayTimes).forEach((k) => {
            tripDaysPayload[k] = {
                start: tripDayTimes[k].start ? tripDayTimes[k].start.toISOString() : null,
                end: tripDayTimes[k].end ? tripDayTimes[k].end.toISOString() : null,
            };
        });

        const payload = {
            destination,
            preferredPlaces,
            tripType,
            transportType,
            members,
            //budgetMin: budgetMin || null,
            // budgetMax: budgetMax || null,
            budgetMax: budgetMax ? Number(budgetMax) : null,
            startDate: startDate?.toISOString(),
            endDate: endDate?.toISOString(),
            tripStartTime: tripStartTime ? tripStartTime.toISOString() : null,
            tripEndTime: tripEndTime ? tripEndTime.toISOString() : null,
            tripDayTimes: tripDaysPayload,
            numPlaces: numPlaces ? Number(numPlaces) : null,
            wantHotel,
            hotelNights: hotelNights ? Number(hotelNights) : null,
            selectedNights: selectedNightKeys, // which nights user chose
            busyStartTime: busyStartTime ? busyStartTime.toISOString() : null,
            busyEndTime: busyEndTime ? busyEndTime.toISOString() : null,
        };

        console.log("Submitting Plan:", payload);
        router.push({
            pathname: "/TripPlan",
            params: { plan: JSON.stringify(payload) },
        });
    };

    // Date strings for per-day UI
    const dayKeys = getDateStringsBetween(startDate, endDate);

    // Calendar grid generator (reuse from above)
    const buildGrid = (m) => buildCalendarGrid(m);

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeaderSecond showProfile={true} profileName="Fill Trip Form" />

            <ThemedContent scrollable={true} style={styles.content}>
                {/* add paddingBottom so buttons won't be hidden behind tabs */}
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Destination */}
                    <Text style={styles.label}>Destination</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setDestinationModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{destination || "Select destination city"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    <Modal visible={destinationModalVisible} animationType="slide">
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
                    </Modal>

                    {/* Members */}
                    <Text style={styles.label}>Trip Members:</Text>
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
                    ))}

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
                    {isMultiDay() && (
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
                    <Text style={styles.label}>Preferred Places</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setPlacesModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{preferredPlaces.length ? preferredPlaces.join(", ") : "Select preferred places"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    <Modal visible={placesModalVisible} animationType="slide">
                        <View style={styles.modalHeader}>
                            <TextInput
                                placeholder={destination ? `Search places in ${destination}...` : "Choose a destination first"}
                                value={placesSearch}
                                onChangeText={setPlacesSearch}
                                style={styles.searchInput}
                                editable={!!destination}
                            />
                            <TouchableOpacity onPress={() => setPlacesModalVisible(false)} style={styles.modalClose}>
                                <Text>Done</Text>
                            </TouchableOpacity>
                        </View>

                        {!destination ? (
                            <View style={{ padding: 20 }}><Text>Please select a destination to pick places.</Text></View>
                        ) : (
                            <ScrollView>
                                {filteredPlaces.map((item) => (
                                    <TouchableOpacity key={item} style={styles.modalRow} onPress={() => togglePreferredPlace(item)}>
                                        <Text>{item}</Text>
                                        {preferredPlaces.includes(item) && <Ionicons name="checkmark" size={18} color="#5B7357" />}
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </Modal>

                    {/* Trip Type */}
                    <Text style={styles.label}>Trip Type</Text>
                    <TouchableOpacity style={styles.dropdown} onPress={() => setTripTypeModalVisible(true)}>
                        <Text style={{ flex: 1 }}>{tripType || "Select trip type"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#5B7357" />
                    </TouchableOpacity>

                    <Modal visible={tripTypeModalVisible} animationType="slide">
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

                    {/* Hotel question */}
                    {isMultiDay() && (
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

                    {/* Busy hours */}
                    <Text style={styles.label}>Busy hours in the day (optional)</Text>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity style={[styles.input, { flex: 1, justifyContent: "center" }]} onPress={() => { setTimeTarget("busyStart"); setTimeModalVisible(true); }}>
                            <Text>{busyStartTime ? formatTimeDisplay(busyStartTime) : "From"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.input, { flex: 1, justifyContent: "center" }]} onPress={() => { setTimeTarget("busyEnd"); setTimeModalVisible(true); }}>
                            <Text>{busyEndTime ? formatTimeDisplay(busyEndTime) : "To"}</Text>
                        </TouchableOpacity>
                    </View>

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
    memberRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: 6,
    },
    memberLabel: {
        fontSize: 14,
        color: "#333",
    },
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
    memberCount: {
        fontSize: 14,
        color: "#333",
        width: 24,
        textAlign: "center",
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

