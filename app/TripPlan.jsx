// import React, { useState } from "react";

// import {
//     StyleSheet,
//     Text,
//     TextInput,
//     TouchableOpacity,
//     useColorScheme,
//     View,
//     Dimensions,
//     FlatList,
//     Image, ScrollView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { Colors } from "../constants/Colors";
// import { useRouter } from "expo-router";
// import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
// import ThemedViewSecond from "../components/ThemedViewSecond";
// import ThemedContent from "../components/ThemedContent";


// const tripData = [
//     {
//         id: "1",
//         time: "9:00 AM",
//         name: "Khamees Restaurant",
//         distance: "0.8 km",
//         duration: "9:00AM–10:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//     },
//     {
//         id: "2",
//         time: "9:30 AM",
//         name: "Alistiqal Park",
//         distance: "3.0 km",
//         duration: "9:30AM–11:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//     },
//     {
//         id: "3",
//         time: "11:15 AM",
//         name: "Al Ersal City Mall",
//         distance: "2.0 km",
//         duration: "11:15AM–2:00PM",
//         image: require("../assets/img/ramallah.jpg"),
//     },
//     {
//         id: "1",
//         time: "9:00 AM",
//         name: "Khamees Restaurant",
//         distance: "0.8 km",
//         duration: "9:00AM–10:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//     },
//     {
//         id: "2",
//         time: "9:30 AM",
//         name: "Alistiqal Park",
//         distance: "3.0 km",
//         duration: "9:30AM–11:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//     },
// ];


// const TripPlan = () => {

//     const renderItem = ({ item, index }) => (
//         <View style={styles.itemRow}>
//             {/* العمود الأيسر - الـ Timeline */}
//             <View style={styles.timelineColumn}>
//                 {/* الوقت */}
//                 <Text style={styles.timeText}>{item.time}</Text>

//                 {/* الخط العمودي */}
//                 {index !== tripData.length - 1 && <View style={styles.verticalLine} />}

//                 {/* الدائرة المرقمة */}
//                 <View style={styles.circle}>
//                     <Text style={styles.circleText}>{index + 1}</Text>
//                 </View>
//             </View>

//             {/* العمود الأيمن - تفاصيل المكان */}
//             <View style={styles.card}>
//                 <Image
//                     source={
//                         typeof item.image === "string"
//                             ? { uri: item.image }
//                             : item.image
//                     }
//                     style={styles.image}
//                 />

//                 <View style={styles.info}>
//                     <Text style={styles.title}>{item.name}</Text>
//                     <View style={styles.details}>
//                         <Ionicons name="location-outline" size={14} color="#777" />
//                         <Text style={styles.detailText}>{item.distance}</Text>
//                         <Ionicons name="time-outline" size={14} color="#777" style={{ marginLeft: 8 }} />
//                         <Text style={styles.detailText}>{item.duration}</Text>
//                     </View>
//                 </View>

//                 {/* زر التعديل */}
//                 <TouchableOpacity style={styles.editBtn}>
//                     <Ionicons name="pencil" size={18} color="#4A6741" />
//                 </TouchableOpacity>
//             </View>
//         </View>
//     );


//     return (
//         <ThemedViewSecond style={{ flex: 1 }}>
//             <ThemedHeaderSecond showProfile={true} profileName="Fill Trip Form" />

//             <ThemedContent scrollable={false} style={styles.content}>


//                 <View style={styles.container}>
//                     <FlatList
//                         data={tripData}
//                         renderItem={renderItem}
//                         keyExtractor={(item) => item.id}
//                         showsVerticalScrollIndicator={false}
//                     />
//                 </View>

//             </ThemedContent >
//         </ThemedViewSecond >
//     )
// }

// export default TripPlan

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: "#fff",
//         borderTopLeftRadius: 25,
//         borderTopRightRadius: 25,
//         padding: 15,
//     },
//     itemContainer: {
//         marginBottom: 20,
//     },
//     timeContainer: {
//         marginBottom: 6,
//     },
//     timeText: {
//         fontSize: 14,
//         color: "#666",
//     },
//     card: {
//         backgroundColor: "#F9F9F9",
//         borderRadius: 15,
//         shadowColor: "#000",
//         shadowOpacity: 0.05,
//         shadowRadius: 4,
//         shadowOffset: { width: 0, height: 2 },
//         elevation: 2,
//         overflow: "hidden",
//     },
//     image: {
//         width: "100%",
//         height: 120,
//         borderTopLeftRadius: 15,
//         borderTopRightRadius: 15,
//     },
//     info: {
//         padding: 10,
//     },
//     title: {
//         fontSize: 16,
//         fontWeight: "bold",
//         color: "#333",
//         marginBottom: 4,
//     },
//     details: {
//         flexDirection: "row",
//         alignItems: "center",
//     },
//     detailText: {
//         fontSize: 12,
//         color: "#777",
//         marginLeft: 4,
//     },
//     editBtn: {
//         position: "absolute",
//         top: 10,
//         right: 10,
//         backgroundColor: "#fff",
//         padding: 6,
//         borderRadius: 10,
//         elevation: 3,
//     },
//     itemRow: {
//         flexDirection: "row",
//         alignItems: "flex-start",
//         marginBottom: 30,
//     },

//     timelineColumn: {
//         width: 60,
//         alignItems: "center",
//         position: "relative",
//     },

//     verticalLine: {
//         position: "absolute",
//         top: 25,
//         left: "50%",
//         height: "100%",
//         width: 2,
//         backgroundColor: "#ccc",
//         zIndex: -1,
//     },

//     circle: {
//         width: 26,
//         height: 26,
//         borderRadius: 13,
//         backgroundColor: "#4A6741",
//         alignItems: "center",
//         justifyContent: "center",
//         marginTop: 8,
//     },

//     circleText: {
//         color: "#fff",
//         fontWeight: "bold",
//         fontSize: 12,
//     },

//     timeText: {
//         fontSize: 13,
//         color: "#555",
//         marginBottom: 4,
//     },

//     card: {
//         flex: 1,
//         backgroundColor: "#F9F9F9",
//         borderRadius: 15,
//         shadowColor: "#000",
//         shadowOpacity: 0.05,
//         shadowRadius: 4,
//         shadowOffset: { width: 0, height: 2 },
//         elevation: 2,
//         overflow: "hidden",
//     },

// });


////////******* true one static */


// import React from "react";
// import {
//     StyleSheet,
//     Text,
//     TouchableOpacity,
//     View,
//     FlatList,
//     Image,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
// import ThemedViewSecond from "../components/ThemedViewSecond";
// import ThemedContent from "../components/ThemedContent";

// const tripData = [
//     {
//         id: "1",
//         time: "9:00 AM",
//         name: "Khamees Restaurant",
//         distance: "0.8 km",
//         duration: "9:00AM – 10:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//         transport: "bicycle",
//     },
//     {
//         id: "2",
//         time: "9:30 AM",
//         name: "Al Istiqlal Park",
//         distance: "3.0 km",
//         duration: "9:30AM – 11:00AM",
//         image: require("../assets/img/ramallah.jpg"),
//         transport: "car",
//     },
//     {
//         id: "3",
//         time: "11:15 AM",
//         name: "Al Ersal City Mall",
//         distance: "2.0 km",
//         duration: "11:15AM – 2:00PM",
//         image: require("../assets/img/ramallah.jpg"),
//         transport: "bicycle",
//     },
// ];

// const TripPlan = () => {
//     const renderItem = ({ item, index }) => (
//         <View style={styles.row}>
//             {/* العمود الأيسر */}
//             <View style={styles.leftCol}>
//                 <Text style={styles.time}>{item.time}</Text>

//                 {/* الدائرة المرقمة */}
//                 <View style={styles.circle}>
//                     <Text style={styles.circleText}>{index + 1}</Text>
//                 </View>

//                 {/* الخط العمودي */}
//                 {index < tripData.length - 1 && <View style={styles.line} />}

//                 {/* أيقونة المواصلات والمسافة */}
//                 {index < tripData.length - 1 && (
//                     <View style={styles.transportBlock}>
//                         <Ionicons
//                             name={
//                                 item.transport === "bicycle"
//                                     ? "bicycle-outline"
//                                     : "car-outline"
//                             }
//                             size={18}
//                             color="#4A6741"
//                         />
//                         <Text style={styles.distance}>{item.distance}</Text>
//                     </View>
//                 )}
//             </View>

//             {/* الكارد الأيمن */}
//             <View style={styles.card}>
//                 <Image
//                     source={
//                         typeof item.image === "string" ? { uri: item.image } : item.image
//                     }
//                     style={styles.image}
//                 />
//                 <View style={styles.cardBody}>
//                     <Text style={styles.place}>{item.name}</Text>
//                     <View style={styles.details}>
//                         <Ionicons name="time-outline" size={14} color="#777" />
//                         <Text style={styles.duration}>{item.duration}</Text>
//                     </View>
//                 </View>

//                 {/* زر التعديل */}
//                 <TouchableOpacity style={styles.edit}>
//                     <Ionicons name="pencil" size={18} color="#4A6741" />
//                 </TouchableOpacity>
//             </View>
//         </View>
//     );

//     return (
//         <ThemedViewSecond style={{ flex: 1 }}>
//             <ThemedHeaderSecond showProfile={true} profileName="Trip Plan" />

//             <ThemedContent scrollable={false}>
//                 <View style={styles.container}>
//                     {/* ====== الترويسة (الأيام) ====== */}
//                     <View style={styles.daysRow}>
//                         <View style={[styles.dayBox, styles.dayActive]}>
//                             <Text style={styles.dayLabel}>Day 01</Text>
//                             <Text style={styles.dayDate}>15 June 2025</Text>
//                         </View>
//                         <View style={styles.dayBox}>
//                             <Text style={styles.dayLabel}>Day 02</Text>
//                             <Text style={styles.dayDate}>16 June 2025</Text>
//                         </View>
//                         <View style={styles.dayBox}>
//                             <Text style={styles.dayLabel}>Day 03</Text>
//                             <Text style={styles.dayDate}>17 June 2025</Text>
//                         </View>
//                         <Ionicons
//                             name="map-outline"
//                             size={20}
//                             color="#4A6741"
//                             style={{ marginLeft: 5 }}
//                         />
//                     </View>

//                     {/* ====== عناوين الأعمدة ====== */}
//                     <View style={styles.headers}>
//                         <Text style={styles.headerText}>Time</Text>
//                         <Text style={styles.headerText}>Locations</Text>
//                     </View>

//                     {/* ====== القائمة ====== */}
//                     <FlatList
//                         data={tripData}
//                         renderItem={renderItem}
//                         keyExtractor={(i) => i.id}
//                         showsVerticalScrollIndicator={false}
//                     />
//                 </View>
//             </ThemedContent>
//         </ThemedViewSecond>
//     );
// };

// export default TripPlan;

// /* ---------- STYLES ---------- */
// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: "#fff",
//         borderTopLeftRadius: 25,
//         borderTopRightRadius: 25,
//         padding: 15,
//     },

//     /* ترويسة الأيام */
//     daysRow: {
//         flexDirection: "row",
//         alignItems: "center",
//         marginBottom: 12,
//     },
//     dayBox: {
//         backgroundColor: "#E5E5E5",
//         borderRadius: 10,
//         paddingVertical: 6,
//         paddingHorizontal: 10,
//         marginRight: 8,
//         alignItems: "center",
//     },
//     dayActive: {
//         backgroundColor: "#4A6741",
//     },
//     dayLabel: {
//         fontWeight: "600",
//         color: "#fff",
//         fontSize: 13,
//     },
//     dayDate: {
//         color: "#fff",
//         fontSize: 11,
//     },

//     /* عناوين الأعمدة */
//     headers: {
//         flexDirection: "row",
//         justifyContent: "space-between",
//         marginBottom: 5,
//         paddingHorizontal: 5,
//     },
//     headerText: {
//         fontSize: 13,
//         color: "#555",
//         fontWeight: "600",
//     },

//     /* عناصر القائمة */
//     row: {
//         flexDirection: "row",
//         alignItems: "flex-start",
//         marginBottom: 25,
//     },
//     leftCol: {
//         width: 70,
//         alignItems: "center",
//     },
//     time: {
//         fontSize: 12,
//         color: "#666",
//         marginBottom: 4,
//     },
//     circle: {
//         width: 26,
//         height: 26,
//         borderRadius: 13,
//         backgroundColor: "#4A6741",
//         alignItems: "center",
//         justifyContent: "center",
//     },
//     circleText: {
//         color: "#fff",
//         fontWeight: "bold",
//         fontSize: 12,
//     },
//     line: {
//         position: "absolute",
//         top: 45,
//         left: "50%",
//         width: 2,
//         height: "85%",
//         backgroundColor: "#ccc",
//     },
//     transportBlock: {
//         alignItems: "center",
//         marginTop: 6,
//     },
//     distance: {
//         fontSize: 11,
//         color: "#666",
//         marginTop: 2,
//     },

//     /* الكارد */
//     card: {
//         flex: 1,
//         backgroundColor: "#F9F9F9",
//         borderRadius: 15,
//         shadowColor: "#000",
//         shadowOpacity: 0.05,
//         shadowRadius: 4,
//         shadowOffset: { width: 0, height: 2 },
//         elevation: 2,
//         overflow: "hidden",
//     },
//     image: {
//         width: "100%",
//         height: 120,
//     },
//     cardBody: {
//         padding: 10,
//     },
//     place: {
//         fontSize: 16,
//         fontWeight: "700",
//         color: "#333",
//         marginBottom: 4,
//     },
//     details: {
//         flexDirection: "row",
//         alignItems: "center",
//     },
//     duration: {
//         fontSize: 12,
//         color: "#777",
//         marginLeft: 4,
//     },
//     edit: {
//         position: "absolute",
//         top: 10,
//         right: 10,
//         backgroundColor: "#fff",
//         padding: 6,
//         borderRadius: 10,
//         elevation: 3,
//     },
// });



//////////****** tesssst */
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
import { LOCATIONS } from "./(dashboard)/data/locations";

const TripPlan = () => {
    const { plan } = useLocalSearchParams();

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

    /* ===============================
       2) Run Trip Engine
       =============================== */
    const engineResult = useMemo(() => {
        if (!tripRequest) return null;
        return runTripEngine(tripRequest, LOCATIONS);
    }, [tripRequest]);

    /* ===============================
       3) Debug logs (Terminal output)
       =============================== */
    useEffect(() => {
        if (!engineResult) return;

        console.log("========== 🚀 Trip Engine Result ==========");
        console.log("🟢 Trip Request:", tripRequest);
        console.log("🟡 Filtered Locations:", engineResult.allCandidates);
        console.log("🔵 Scored Locations:", engineResult.scoredCandidates);
        console.log("⭐ Selected Locations:", engineResult.selected);
        console.log("==========================================");
    }, [engineResult]);

    /* ===============================
       4) Extract trip days
       =============================== */
    const days = useMemo(() => {
        if (!engineResult) return [];
        const map = {};
        engineResult.selected.forEach((loc) => {
            loc.suitableDays?.forEach((d) => {
                map[d] = true;
            });
        });
        return Object.keys(map);
    }, [engineResult]);

    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const activeDay = days[activeDayIndex];

    /* ===============================
       5) Build day schedule for UI
       =============================== */
    const dayLocations = useMemo(() => {
        if (!engineResult || !activeDay) return [];

        const list = engineResult.selected
            .filter((loc) => loc.suitableDays?.includes(activeDay))
            .map((loc, index) => {
                const startHour = 9 + index * 2;

                return {
                    id: loc.id,
                    time: `${startHour}:00`,
                    name: loc.name,
                    duration: `${startHour}:00 – ${startHour + loc.estimatedTime}:00`,
                    image: require("../assets/img/ramallah.jpg"), // placeholder
                    transport: "car",
                    distance: "—",
                };
            });

        console.log(`📅 Schedule for ${activeDay}:`, list);
        return list;
    }, [engineResult, activeDay]);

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

    if (!tripRequest || !engineResult) {
        return (
            <View style={{ padding: 20 }}>
                <Text>Loading trip plan...</Text>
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
                        <Ionicons
                            name="map-outline"
                            size={20}
                            color="#4A6741"
                            style={{ marginLeft: 5 }}
                        />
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
