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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";

import { API_URL } from "../constants/api";
import { useAuth } from "../context/authContext";

const DEFAULT_IMG = Image.resolveAssetSource(require("../assets/img/no-image.png")).uri;

function safeHttps(url) {
  if (!url) return null;
  return url.startsWith("http://") ? url.replace("http://", "https://") : url;
}

/**
 * Uses:
 * - admin photo_url if present
 * - else google photo_reference via backend /api/photos?ref=...
 * - else fallback image
 */
const getPlaceImageUri = (p) => {
  if (p?.photo_source === "admin" && p?.photo_url) return safeHttps(p.photo_url);

  if (p?.photo_reference) {
    return `${API_URL}/photos?ref=${encodeURIComponent(p.photo_reference)}&maxWidth=800`;
  }

  return DEFAULT_IMG;
};

async function readJsonOrThrow(res) {
  const text = await res.text();

  // Helpful debug if backend returned HTML error page
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Server returned non-JSON (${res.status}). ` +
        `${text.slice(0, 120)}`
    );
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

const router = useRouter();

function goBackToProfile() {
  router.replace("/(dashboard)/profile");
}

function buildPackingPlanParam(plan, days) {
  const title = String(plan?.title || "").trim();

  let destinationName = "Destination";
  let tripType = "cultural/historical";

  // If your title is like: "Ramallah - cultural/historical"
  if (title.includes(" - ")) {
    const parts = title.split(" - ");
    destinationName = parts[0]?.trim() || destinationName;
    tripType = parts.slice(1).join(" - ").trim() || tripType; // safer if title has more dashes
  } else if (title) {
    destinationName = title;
  }

  const firstDay = Array.isArray(days) && days.length ? days[0] : null;
  const lastDay = Array.isArray(days) && days.length ? days[days.length - 1] : null;

  const dateOnly = (v) => {
  if (!v) return null;
  const s = String(v);
  // works for "2026-03-04" and "2026-03-04T00:00:00.000Z"
  return s.includes("T") ? s.slice(0, 10) : s;
};

  const firstDate = dateOnly(firstDay?.day_key);
  const lastDate  = dateOnly(lastDay?.day_key) || firstDate;

  const firstPlace = firstDay?.places?.[0];
  const lastPlace = lastDay?.places?.[lastDay?.places?.length - 1];

  const firstTime = firstPlace?.start_time ? String(firstPlace.start_time).slice(0, 5) : "10:00";
  const lastTime = lastPlace?.end_time ? String(lastPlace.end_time).slice(0, 5) : "17:00";

  const tripStartTime = firstDate ? `${firstDate}T${firstTime}:00` : null;
  const tripEndTime = lastDate ? `${lastDate}T${lastTime}:00` : null;

  return JSON.stringify({
    destinationName,
    tripType,
    tripStartTime,
    tripEndTime,
  });
}


export default function TripPlanDetails() {
  const router = useRouter();
  const { planId } = useLocalSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  // If you want extra smoothness you can keep previous content while refreshing:
  const fetchPlan = useCallback(async () => {
    if (!planId) return;
    if (!user?.userId && !user?.firebase_uid) return;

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

      // Expected shape:
      // { plan: {...}, days: [{day_id, day_key, polyline, distance_text, duration_text, places:[...]}] }
      setPlan(data.plan || null);
      setDays(Array.isArray(data.days) ? data.days : []);
      setActiveDayIndex(0);
    } catch (e) {
      Alert.alert("Error", e.message);
      setPlan(null);
      setDays([]);
    } finally {
      setLoading(false);
    }
  }, [planId, user?.userId, user?.firebase_uid]);

  useEffect(() => {
    if (authLoading) return;
    fetchPlan();
  }, [authLoading, fetchPlan]);

  const activeDay = days?.[activeDayIndex];

  const headerTitle = useMemo(() => {
    return plan?.title || "Trip Plan";
  }, [plan]);

  /**
   * Delete confirmed OR unsave saved.
   * Uses the endpoints we already agreed on:
   * - DELETE /api/confirmed-trip-plans/:id
   * - PATCH  /api/saved-trip-plans/:id/unsave
   */
  const handlePlanAction = useCallback(() => {
    if (!plan?.id) return;

    const isConfirmed = !!plan.confirmed;
    const isSaved = !!plan.saved;

    if (!isConfirmed && !isSaved) return;

    const actionText = isConfirmed ? "Delete" : "Unsave";
    const url = isConfirmed
      ? `${API_URL}/confirmed-trip-plans/${plan.id}`
      : `${API_URL}/saved-trip-plans/${plan.id}/unsave`;

    const method = isConfirmed ? "DELETE" : "PATCH";

    Alert.alert(
      `${actionText} plan?`,
      isConfirmed
        ? "This will remove the plan permanently."
        : "This will remove the plan from Saved Trip Plans.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: actionText,
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(url, {
                method,
                headers: {
                  "Content-Type": "application/json",
                  "user-id": String(user?.userId || ""),
                  "firebase-uid": String(user?.firebase_uid || ""),
                },
              });

              const data = await readJsonOrThrow(res);
              Alert.alert("Done ✅", data?.message || "Done ✅");
              router.replace("/(dashboard)/profile");
            } catch (e) {
              Alert.alert("Error", e.message);
            }
          },
        },
      ]
    );
  }, [plan?.id, plan?.confirmed, plan?.saved, user?.userId, user?.firebase_uid, router]);

  const renderPlace = ({ item }) => {
    const imageUrl = getPlaceImageUri(item);

    return (
      <View style={styles.placeRow}>
        <View style={styles.leftCol}>
          <Text style={styles.timeText}>
            {String(item.start_time || "").slice(0, 5)}
          </Text>
          <View style={styles.circle}>
            <Text style={styles.circleText}>{item.position}</Text>
          </View>
        </View>

        {/* Make the card tappable -> DetailsPage */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            router.push({
              pathname: "/DetailsPage",
              params: { locationId: item.location_id, returnTo: "/TripPlanDetails" },
            })
          }
          style={styles.card}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            onError={() => {}}
          />
          <View style={styles.cardBody}>
            <Text style={styles.placeName}>{item.name}</Text>
            <Text style={styles.durationText}>
              {String(item.start_time || "").slice(0, 5)} –{" "}
              {String(item.end_time || "").slice(0, 5)}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (authLoading || loading) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond showProfile={true} profileName="Trip Plan"   onBackPress={goBackToProfile} />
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
            <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      </ThemedViewSecond>
    );
  }

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeaderSecond showProfile={true} profileName={headerTitle} />

      <ThemedContent scrollable={false}>
        <View style={styles.container}>
          {/* Action button */}
          <TouchableOpacity
            onPress={handlePlanAction}
            style={[
              styles.planActionBtn,
              plan?.confirmed ? styles.deleteBtn : styles.unsaveBtn,
            ]}
          >
            <Text style={styles.planActionText}>
              {plan?.confirmed ? "Delete plan" : "Unsave plan"}
            </Text>
          </TouchableOpacity>

          {/* Days row + Map */}
          <View style={styles.daysRow}>
            {days.map((d, i) => (
              <TouchableOpacity
                key={d.day_id}
                onPress={() => setActiveDayIndex(i)}
                style={[styles.dayBox, i === activeDayIndex && styles.dayActive]}
              >
                <Text style={styles.dayLabel}>Day {i + 1}</Text>
                <Text style={styles.dayDate}>{String(d.day_key)}</Text>
              </TouchableOpacity>
            ))}

            <View style={{ flexDirection: "row", marginLeft: 6 }}>
            {/* Map icon (same behavior) */}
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
                    polylineStr: activeDay.polyline ? encodeURIComponent(activeDay.polyline) : "",
                    distance: String(activeDay.distance_text || ""),
                    duration: String(activeDay.duration_text || ""),
                  },
                });
              }}
              style={{ padding: 6 }}
            >
              <Ionicons name="map-outline" size={20} color="#4A6741" />
            </TouchableOpacity>

            {/* Packing tips icon (new) */}
            <TouchableOpacity
              onPress={() => {
                const packingPlanParam = buildPackingPlanParam(plan, days);

                router.push({
                  pathname: "/PackingTips",
                  params: {
                    plan: packingPlanParam,
                  },
                });
              }}
              style={{ padding: 6 }}
            >
              <Ionicons name="bag-outline" size={20} color="#4A6741" />
            </TouchableOpacity>
          </View>
          </View>

          {/* Places list */}
          <FlatList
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

  planActionBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  planActionText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  deleteBtn: { backgroundColor: "#B91C1C" },
  unsaveBtn: { backgroundColor: "#4A6741" },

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
