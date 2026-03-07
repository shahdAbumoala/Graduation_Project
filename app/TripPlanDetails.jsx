import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";

import { API_URL } from "../constants/api";
import { useAuth } from "../context/authContext";
import { useAppTheme } from "../context/ThemeProvider";
import { useRef } from "react";

const DEFAULT_IMG = Image.resolveAssetSource(require("../assets/img/no-image.png")).uri;

function safeHttps(url) {
  if (!url) return null;
  return url.startsWith("http://") ? url.replace("http://", "https://") : url;
}

const getPlaceImageUri = (p) => {
  if (p?.photo_source === "admin" && p?.photo_url) return safeHttps(p.photo_url);
  if (p?.photo_reference) {
    return `${API_URL}/photos?ref=${encodeURIComponent(p.photo_reference)}&maxWidth=800`;
  }
  return DEFAULT_IMG;
};

async function readJsonOrThrow(res) {
  const text = await res.text();
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Server returned non-JSON (${res.status}). ${text.slice(0, 120)}`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`JSON parse failed (${res.status}): ${text.slice(0, 120)}`);
  }

  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}

function parseMaybeJson(v) {
  if (!v) return null;
  if (typeof v === "object") return v;
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return null;
    }
  }
  return null;
}

// ✅ If backend ever fails to return tripRequest, build a “good enough” one
function buildFallbackTripRequest(plan, days) {
  // Try parse: "Ramallah - nature" OR "Ramallah - Nature" OR "Ramallah - cultural/historical"
  const title = String(plan?.title || "").trim();
  let destinationName = "";
  let tripType = "";

  if (title.includes("-")) {
    const [left, right] = title.split("-").map((s) => s.trim());
    destinationName = left || "";
    tripType = right || "";
  }

  // Use first/last day as dates
  const dayKeys = (Array.isArray(days) ? days : [])
    .map((d) => String(d?.day_key || "").slice(0, 10))
    .filter(Boolean)
    .sort();

  const startDate = dayKeys[0] || "";
  const endDate = dayKeys[dayKeys.length - 1] || startDate;

  return {
    destinationName: destinationName || "Destination",
    tripType: tripType || "cultural/historical",
    // PackingTips uses tripStartTime/tripEndTime for fallback range,
    // but since we pass selectedDay, this is mostly just a backup:
    tripStartTime: startDate ? `${startDate}T10:00:00` : null,
    tripEndTime: endDate ? `${endDate}T17:00:00` : null,
  };
}

export default function TripPlanDetails() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { planId, restoreDayIndex } = useLocalSearchParams();
  const { user, loading: authLoading } = useAuth();

  const listRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  useEffect(() => {
  listRef.current?.scrollToOffset({ offset: 0, animated: false });
}, [activeDayIndex]);

  // ✅ store tripRequest separately (don’t assume it lives in plan)
  const [tripRequestState, setTripRequestState] = useState(null);

  const fetchPlan = useCallback(async () => {
    if (!planId) {
      setLoading(false);
      return;
    }

    if (!user?.userId && !user?.firebase_uid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/trip-plans/${planId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "user-id": String(user?.userId || ""),
          "firebase-uid": String(user?.firebase_uid || ""),
        },
      });

      const data = await readJsonOrThrow(res);

      const fetchedPlan = data.plan || null;
      const fetchedDays = Array.isArray(data.days) ? data.days : [];

      // ✅ tripRequest can be in MANY places depending on backend
      const rawTripReq =
        data.tripRequest ??
        data.trip_request ??
        fetchedPlan?.tripRequest ??
        fetchedPlan?.trip_request ??
        fetchedPlan?.trip_request_json ??
        null;

      const parsedTripReq = parseMaybeJson(rawTripReq);

      setPlan(fetchedPlan);
      setDays(fetchedDays);
      setActiveDayIndex(0);

      // ✅ If missing, build fallback so packing tips ALWAYS works
      setTripRequestState(parsedTripReq || buildFallbackTripRequest(fetchedPlan, fetchedDays));
    } catch (e) {
      Alert.alert("Error", e.message);
      setPlan(null);
      setDays([]);
      setTripRequestState(null);
    } finally {
      setLoading(false);
    }
  }, [planId, user?.userId, user?.firebase_uid]);

  useEffect(() => {
    if (authLoading) return;
    fetchPlan();
  }, [authLoading, fetchPlan]);

  useEffect(() => {
    if (restoreDayIndex == null) return;
    const idx = Number(restoreDayIndex);
    if (!Number.isFinite(idx)) return;
    if (!days?.length) return;

    const clamped = Math.max(0, Math.min(idx, days.length - 1));
    setActiveDayIndex(clamped);
  }, [restoreDayIndex, days?.length]);

  const activeDay = days?.[activeDayIndex];

  const headerTitle = useMemo(() => plan?.title || "Trip Plan", [plan]);

  const planParamForPacking = useMemo(() => {
    if (!tripRequestState) return "";
    try {
      return JSON.stringify(tripRequestState);
    } catch {
      return "";
    }
  }, [tripRequestState]);

  const renderPlace = ({ item }) => {
    const imageUrl = getPlaceImageUri(item);

    return (
      <View style={styles.placeRow}>
        <View style={styles.leftCol}>
          <Text style={[styles.timeText, { color: theme.label }]}>{String(item.start_time || "").slice(0, 5)}</Text>
          <View style={styles.circle}>
            <Text style={styles.circleText}>{item.position}</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            router.push({
              pathname: "/DetailsPage",
              params: { locationId: item.location_id, returnTo: "/TripPlanDetails", planId: String(planId || "") },
            })
          }
          style={[
            styles.card,
            { backgroundColor: theme.uiBackground },
          ]}
        >
          <Image source={{ uri: imageUrl }} style={styles.image} onError={() => {}} />
          <View style={styles.cardBody}>
            <Text style={[styles.placeName, { color: theme.title }]}>{item.name}</Text>
            <Text style={[styles.durationText, { color: theme.label }]}>
              {String(item.start_time || "").slice(0, 5)} – {String(item.end_time || "").slice(0, 5)}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (authLoading || loading) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond showProfile={true} profileName="Trip Plan" />
        <View style={{ padding: 20 }}>
          <ActivityIndicator />
          <Text style={{ marginTop: 10 }}>Loading plan…</Text>
        </View>
      </ThemedViewSecond>
    );
  }

  if (!plan) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond showProfile={true} profileName="Trip Plan" />
        <View style={{ padding: 20 }}>
          <Text>Plan not found.</Text>

          <TouchableOpacity
            onPress={fetchPlan}
            style={{ marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: "#4A6741" }}
          >
            <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </ThemedViewSecond>
    );
  }

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeaderSecond showProfile={true} profileName={headerTitle} />

      <ThemedContent scrollable={false}>
        <View
          style={[
            styles.container,
            { backgroundColor: theme.contentbackground },
          ]}
        >
          {/* Days row + Map + Packing */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 12 }}
            contentContainerStyle={styles.daysRow}

          >
            {days.map((d, i) => (
              <TouchableOpacity
                key={d.day_id}
                onPress={() => setActiveDayIndex(i)}
                style={[
                  styles.dayBox,
                  {
                    backgroundColor:
                      i === activeDayIndex ? theme.accent : theme.uiBackground,
                  },
                ]}
              >
                <Text style={[styles.dayLabel, { color: theme.label }]}>
                  Day {i + 1}
                </Text>

                <Text style={[styles.dayDate, { color: theme.label }]}>
                  {String(d.day_key).slice(0, 10)}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => {
                if (!activeDay) return;
                router.push({
                  pathname: "/TripMap",
                  params: {
                    day: String(activeDay.day_key),
                    placesJson: JSON.stringify(
                      (activeDay.places || []).map((p) => ({
                        id: p.location_id,
                        name: p.name,
                        lat: p.lat,
                        lng: p.lng,
                      }))
                    ),
                    polylineStr: activeDay.polyline
                      ? encodeURIComponent(activeDay.polyline)
                      : "",
                    distance: String(activeDay.distance_text || ""),
                    duration: String(activeDay.duration_text || ""),
                  },
                });
              }}
              style={{ marginLeft: 6, padding: 6 }}
            >
              <Ionicons name="map-outline" size={20} color={theme.accent} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                const selectedDay = String(activeDay?.day_key || "").slice(0, 10);
                router.replace({
                  pathname: "/PackingTips",
                  params: {
                    plan: planParamForPacking,
                    selectedDay,
                    dayIndex: String(activeDayIndex),
                    locationsJson: "",
                    returnTo: "/TripPlanDetails",
                    planId: String(planId || ""),
                  },
                });
              }}
              style={{ padding: 6 }}
            >
              <Ionicons name="bag-outline" size={20} color={theme.accent} />
            </TouchableOpacity>
          </ScrollView>

          {/* Places list */}
          <FlatList
            ref={listRef}
            contentContainerStyle={{ paddingTop: 4 }}
            data={activeDay?.places || []}
            keyExtractor={(p) => `${p.day_id}-${p.position}-${p.location_id}`}
            renderItem={renderPlace}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<Text style={{ color: "#6B7280" }}>No places found.</Text>}
          />
        </View>
      </ThemedContent>
    </ThemedViewSecond>
  );
}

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
    //alignItems: "center",
    marginBottom: 12,
  },
  dayBox: {
    backgroundColor: "#E5E5E5",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    alignItems: "center",
    alignSelf: "flex-start",
  },
  dayActive: { backgroundColor: "#4A6741" },
  dayLabel: { fontWeight: "600", color: "#fff", fontSize: 13 },
  dayDate: { color: "#fff", fontSize: 11 },

  placeRow: {
    flexDirection: "row",
    marginBottom: 18,
    alignItems: "flex-start",
  },
  leftCol: { width: 60, alignItems: "center" },
  timeText: { fontSize: 12, color: "#666", marginBottom: 6 },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#4A6741",
    justifyContent: "center",
    alignItems: "center",
  },
  circleText: { color: "#fff", fontWeight: "700", fontSize: 12 },

  card: {
    flex: 1,
    backgroundColor: "#F9F9F9",
    borderRadius: 14,
    overflow: "hidden",
  },
  image: { width: "100%", height: 120 },
  cardBody: { padding: 10 },
  placeName: { fontSize: 16, fontWeight: "700", color: "#333" },
  durationText: { marginTop: 4, fontSize: 12, color: "#777" },
});