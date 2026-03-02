import React, { useEffect, useState, useCallback, useMemo } from "react";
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
import { useIncrementTripPlanSeens } from "../hooks/home/useIncrementTripPlanSeens";

/* ================= CONSTANTS ================= */

const DEFAULT_IMAGE = Image.resolveAssetSource(
  require("../assets/img/no-image.png")
).uri;

/* ================= HELPERS ================= */

const formatDateOnly = (value) =>
  value ? String(value).slice(0, 10) : "";

const safeHttps = (url) =>
  url?.startsWith("http://")
    ? url.replace("http://", "https://")
    : url;

const getPlaceImageUri = (place) => {
  if (place?.photo_source === "admin" && place?.photo_url)
    return safeHttps(place.photo_url);

  if (place?.photo_reference)
    return `${API_URL}/photos?ref=${encodeURIComponent(
      place.photo_reference
    )}&maxWidth=800`;

  return DEFAULT_IMAGE;
};

const parseJsonResponse = async (res) => {
  const text = await res.text();

  try {
    const data = JSON.parse(text);
    if (!res.ok)
      throw new Error(data?.message || "Request failed");
    return data;
  } catch {
    throw new Error("Invalid server response");
  }
};

/* ================= MAIN ================= */

export default function TripPlanDetails() {
  const router = useRouter();
  const { planId } = useLocalSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { incrementSeens } = useIncrementTripPlanSeens();

  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  /* ================= INCREMENT VIEWS ================= */

  useEffect(() => {
    if (!planId || authLoading) return;
    incrementSeens(planId);
  }, [planId, authLoading]);

  /* ================= FETCH PLAN ================= */

  const fetchPlan = useCallback(async () => {
    if (!planId) return;
    if (!user?.userId && !user?.firebase_uid) return;

    try {
      setLoading(true);

      const res = await fetch(
        `${API_URL}/trip-plans/${planId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "user-id": String(user?.userId || ""),
            "firebase-uid": String(
              user?.firebase_uid || ""
            ),
          },
        }
      );

      const data = await parseJsonResponse(res);

      setPlan(data.plan || null);
      setDays(Array.isArray(data.days) ? data.days : []);
      setActiveDayIndex(0);
    } catch (error) {
      Alert.alert("Error", error.message);
      setPlan(null);
      setDays([]);
    } finally {
      setLoading(false);
    }
  }, [planId, user?.userId, user?.firebase_uid]);

  useEffect(() => {
    if (!authLoading) fetchPlan();
  }, [authLoading, fetchPlan]);

  /* ================= DERIVED ================= */

  const activeDay = days?.[activeDayIndex];

  const headerTitle = useMemo(
    () => plan?.title || "Trip Plan",
    [plan]
  );

  /* ================= RENDER PLACE ================= */

  const renderPlace = ({ item }) => {
    const imageUrl = getPlaceImageUri(item);

    return (
      <View style={styles.placeRow}>
        {/* LEFT TIME COLUMN */}
        <View style={styles.leftCol}>
          <Text style={styles.timeText}>
            {item.start_time?.slice(0, 5)}
          </Text>

          <View style={styles.circle}>
            <Text style={styles.circleText}>
              {item.position}
            </Text>
          </View>
        </View>

        {/* PLACE CARD */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: "/DetailsPage",
              params: {
                locationId: item.location_id,
                returnTo: "/TripPlanDetails",
              },
            })
          }
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
          />

          <View style={styles.cardBody}>
            <Text style={styles.placeName}>
              {item.name}
            </Text>

            <Text style={styles.durationText}>
              {item.start_time?.slice(0, 5)} –{" "}
              {item.end_time?.slice(0, 5)}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  /* ================= LOADING ================= */

  if (authLoading || loading) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond
          showProfile
          profileName="Trip Plan"
        />
        <View style={styles.centered}>
          <ActivityIndicator />
          <Text style={{ marginTop: 10 }}>
            Loading plan…
          </Text>
        </View>
      </ThemedViewSecond>
    );
  }

  if (!plan) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond
          showProfile
          profileName="Trip Plan"
        />
        <View style={styles.centered}>
          <Text>Plan not found.</Text>
        </View>
      </ThemedViewSecond>
    );
  }

  /* ================= MAIN UI ================= */

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeaderSecond
        showProfile
        profileName={headerTitle}
      />

      <ThemedContent scrollable={false}>
        <View style={styles.container}>
          {/* ===== DAYS SELECTOR ===== */}
          <View style={styles.daysRow}>
            {days.map((day, index) => (
              <TouchableOpacity
                key={day.day_id}
                onPress={() =>
                  setActiveDayIndex(index)
                }
                style={[
                  styles.dayBox,
                  index === activeDayIndex &&
                    styles.dayActive,
                ]}
              >
                <Text style={styles.dayLabel}>
                  Day {index + 1}
                </Text>
                <Text style={styles.dayDate}>
                  {formatDateOnly(day.day_key)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ===== PLACES ===== */}
          <FlatList
            data={activeDay?.places || []}
            keyExtractor={(item) =>
              `${item.day_id}-${item.position}-${item.location_id}`
            }
            renderItem={renderPlace}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </ThemedContent>
    </ThemedViewSecond>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 15,
  },

  centered: {
    padding: 20,
    alignItems: "center",
  },

  daysRow: {
    flexDirection: "row",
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

  placeRow: {
    flexDirection: "row",
    marginBottom: 18,
  },

  leftCol: {
    width: 60,
    alignItems: "center",
  },

  timeText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
  },

  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#4A6741",
    justifyContent: "center",
    alignItems: "center",
  },

  circleText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },

  card: {
    flex: 1,
    backgroundColor: "#F9F9F9",
    borderRadius: 14,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: 120,
  },

  cardBody: {
    padding: 10,
  },

  placeName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },

  durationText: {
    marginTop: 4,
    fontSize: 12,
    color: "#777",
  },
});