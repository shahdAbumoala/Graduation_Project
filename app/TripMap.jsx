import React, { useEffect, useMemo, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import polyline from "@mapbox/polyline";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { I18nManager } from "react-native";

export default function TripMap() {
    const router = useRouter();
    const { t } = useTranslation();
    const isRTL = I18nManager.isRTL;
    const mapRef = useRef(null);

    const { day, placesJson, polylineStr, distance, duration, modeUsed } = useLocalSearchParams();

    const places = useMemo(() => {
        try {
            return placesJson ? JSON.parse(placesJson) : [];
        } catch {
            return [];
        }
    }, [placesJson]);

    const coords = useMemo(() => {
        // 1) لو polyline موجود من Google → نفكّه لنقاط
        if (polylineStr) {
            try {
                const decoded = polyline.decode(decodeURIComponent(polylineStr));
                return decoded.map(([lat, lng]) => ({ latitude: lat, longitude: lng }));
            } catch (e) {
                console.log("❌ Polyline decode failed:", e);
            }
        }


        // 2) fallback: خط مستقيم بين الأماكن لو polyline فاضي
        // return places
        //     .filter(p => p?.lat && p?.lng)
        //     .map(p => ({ latitude: p.lat, longitude: p.lng }));
        return places
            .filter(p => Number.isFinite(Number(p?.lat)) && Number.isFinite(Number(p?.lng)))
            .map(p => ({ latitude: Number(p.lat), longitude: Number(p.lng) }));
    }, [polylineStr, places]);

    useEffect(() => {
        if (!mapRef.current || coords.length < 2) return;

        mapRef.current.fitToCoordinates(coords, {
            edgePadding: { top: 90, right: 50, bottom: 90, left: 50 },
            animated: true,
        });
    }, [coords]);

    const initialRegion = useMemo(() => {
        const first = coords[0] || { latitude: 31.903, longitude: 35.204 };
        return {
            latitude: first.latitude,
            longitude: first.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
        };
    }, [coords]);

    const km = distance ? (Number(distance) / 1000).toFixed(1) : null;
    const min = duration ? Math.round(Number(duration) / 60) : null;

    const startPlace = places[0];
    const endPlace = places[places.length - 1];


    return (
        <View style={{ flex: 1 }}>
            {/* Top bar */}
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={{ fontSize: 18 }}>{isRTL ? "→" : "←"}</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { textAlign: isRTL ? "right" : "left" }]}>
                        🗺️ {t("tripmap_route_for", { day })}
                    </Text>

                    <Text style={[styles.sub, { textAlign: isRTL ? "right" : "left" }]}>
                        {t("tripmap_places_count", { count: places.length })}
                        {km && min ? ` • 🚗 ${t("tripmap_minutes", { count: min })} • ${t("tripmap_km", { count: km })}` : ""}
                    </Text>
                </View>
            </View>

            {modeUsed === "estimated" && (
                <Text style={[styles.sub, { color: "red" }]}>
                    Route unavailable, showing straight-line estimate
                </Text>
            )}

            <MapView ref={mapRef} style={{ flex: 1 }} initialRegion={initialRegion}>

                {/* Markers */}
                {places.map((p, idx) => {
                    const isStart = idx === 0;
                    const isEnd = idx === places.length - 1;

                    return (
                        <Marker
                            key={p.id || String(idx)}
                            coordinate={{ latitude: p.lat, longitude: p.lng }}
                            pinColor={isStart ? "green" : isEnd ? "red" : undefined}
                            title={`${idx + 1}. ${p.name}`}
                            description={isStart ? "Start" : isEnd ? "End" : `Stop ${idx + 1}`}
                        />
                    );
                })}


                {/* Polyline */}
                {coords.length >= 2 && (
                    <Polyline coordinates={coords} strokeWidth={5} />
                )}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    topBar: {
        paddingTop: 45,
        paddingBottom: 12,
        paddingHorizontal: 12,
        backgroundColor: "white",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "#F2F2F2",
        alignItems: "center",
        justifyContent: "center",
    },
    title: { fontSize: 16, fontWeight: "700" },
    sub: { fontSize: 12, color: "#666", marginTop: 2 },
});

// import React, { useEffect, useMemo, useRef } from "react";
// import { View, Text, StyleSheet } from "react-native";
// import MapView, { Marker, Polyline } from "react-native-maps";
// import { useLocalSearchParams } from "expo-router";

// // ✅ Decode Google encoded polyline to coordinates
// function decodePolyline(encoded) {
//     if (!encoded) return [];
//     let index = 0, lat = 0, lng = 0;
//     const coordinates = [];

//     while (index < encoded.length) {
//         let b, shift = 0, result = 0;
//         do {
//             b = encoded.charCodeAt(index++) - 63;
//             result |= (b & 0x1f) << shift;
//             shift += 5;
//         } while (b >= 0x20);
//         const dlat = (result & 1) ? ~(result >> 1) : (result >> 1);
//         lat += dlat;

//         shift = 0; result = 0;
//         do {
//             b = encoded.charCodeAt(index++) - 63;
//             result |= (b & 0x1f) << shift;
//             shift += 5;
//         } while (b >= 0x20);
//         const dlng = (result & 1) ? ~(result >> 1) : (result >> 1);
//         lng += dlng;

//         coordinates.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
//     }

//     return coordinates;
// }

// export default function TripMap() {
//     const { day, planForDay } = useLocalSearchParams();
//     const mapRef = useRef(null);

//     // planForDay جاي JSON string
//     const parsed = useMemo(() => {
//         try {
//             return planForDay ? JSON.parse(planForDay) : null;
//         } catch {
//             return null;
//         }
//     }, [planForDay]);

//     const places = parsed?.places || [];
//     const polylineStr = parsed?.polyline || null;

//     const polyCoords = useMemo(() => decodePolyline(polylineStr), [polylineStr]);

//     // ✅ fit map to route/markers
//     useEffect(() => {
//         const coordsToFit = polyCoords.length
//             ? polyCoords
//             : places.map(p => ({ latitude: p.lat, longitude: p.lng }));

//         if (mapRef.current && coordsToFit.length) {
//             mapRef.current.fitToCoordinates(coordsToFit, {
//                 edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
//                 animated: true,
//             });
//         }
//     }, [polyCoords, places]);

//     if (!places.length) {
//         return (
//             <View style={styles.center}>
//                 <Text>No places for this day.</Text>
//             </View>
//         );
//     }

//     const start = places[0];
//     const end = places[places.length - 1];

//     return (
//         <View style={styles.container}>
//             <MapView
//                 ref={mapRef}
//                 style={StyleSheet.absoluteFillObject}
//                 initialRegion={{
//                     latitude: start.lat,
//                     longitude: start.lng,
//                     latitudeDelta: 0.05,
//                     longitudeDelta: 0.05,
//                 }}
//             >
//                 {/* ✅ Polyline route */}
//                 {polyCoords.length > 0 && (
//                     <Polyline coordinates={polyCoords} strokeWidth={5} />
//                 )}

//                 {/* ✅ Start Marker */}
//                 <Marker
//                     coordinate={{ latitude: start.lat, longitude: start.lng }}
//                     title={`Start: ${start.name}`}
//                     description={day ? `Day: ${day}` : ""}
//                     pinColor="green"
//                 />

//                 {/* ✅ End Marker */}
//                 <Marker
//                     coordinate={{ latitude: end.lat, longitude: end.lng }}
//                     title={`End: ${end.name}`}
//                     pinColor="red"
//                 />

//                 {/* ✅ All places markers with names */}
//                 {places.map((p, idx) => (
//                     <Marker
//                         key={p.id || `${p.name}-${idx}`}
//                         coordinate={{ latitude: p.lat, longitude: p.lng }}
//                         title={`${idx + 1}. ${p.name}`}
//                         description={p.category ? `Category: ${p.category}` : ""}
//                     />
//                 ))}
//             </MapView>
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: { flex: 1 },
//     center: { flex: 1, alignItems: "center", justifyContent: "center" },
// });
