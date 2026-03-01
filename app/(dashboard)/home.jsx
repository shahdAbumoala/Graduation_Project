import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import Spacer from "../../components/Spacer";

import { useAuth } from "../../context/authContext";
import { usePublishedTripPlans } from "../../hooks/home/usePublishedTripPlans";
import { useRateTripPlan } from "../../hooks/home/useRateTripPlan";
import { useTodayTripPlan } from "../../hooks/home/useTodayTripPlan";

import { API_URL } from "../../constants/api";

/* ================= HELPERS ================= */

const formatDate = (date) => date?.split("T")[0];

const getTripImage = (trip) => {
  const firstItem = trip?.days?.[0]?.items?.[0];

  if (!firstItem) {
    return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";
  }

  if (firstItem.photo_url) return firstItem.photo_url;

  if (firstItem.photo_reference) {
    return `${API_URL}/photos?ref=${firstItem.photo_reference}&maxWidth=800`;
  }

  return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";
};

/* ================= MAIN ================= */

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data: trips = [], loading } = usePublishedTripPlans();
  const { rateTripPlan } = useRateTripPlan();
  const { data: todayTrip, loading: todayLoading } =
    useTodayTripPlan(user?.userId);

  const [userRatings, setUserRatings] = useState({});
  const [globalRatings, setGlobalRatings] = useState({});
  const [ratingLoading, setRatingLoading] = useState(null);
  const [savedPlans, setSavedPlans] = useState({});

  useEffect(() => {
    const userMap = {};
    const globalMap = {};

    trips.forEach((t) => {
      userMap[t.id] = t.user_rating;
      globalMap[t.id] = Number(t.rating || 0);
    });

    setUserRatings(userMap);
    setGlobalRatings(globalMap);
  }, [trips]);

  const handleRate = async (planId, rating) => {
    try {
      setRatingLoading(planId);
      const res = await rateTripPlan(planId, rating);

      setUserRatings((p) => ({ ...p, [planId]: rating }));
      setGlobalRatings((p) => ({
        ...p,
        [planId]: Number(res.rating),
      }));
    } finally {
      setRatingLoading(null);
    }
  };

  const toggleSave = (planId) => {
    setSavedPlans((prev) => ({
      ...prev,
      [planId]: !prev[planId],
    }));
  };

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeader
        showProfile={!!user}
        profileName={user?.name}
        profileEmail={user?.email}
        profileImage={
          user?.profile_image
            ? { uri: user.profile_image }
            : require("../../assets/img/avatarImage.jpg")
        }
        showAuthLinks={!user}
        showSearch={false}
      />

      <ThemedContent
        scrollable
        style={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <Spacer />

          {/* ================= TODAY TRIP ================= */}
          {!todayLoading && todayTrip && (
            <View style={styles.todayCard}>
              <Image
                source={{ uri: getTripImage(todayTrip) }}
                style={styles.todayImage}
              />

              <View style={styles.todayBadge}>
                <Text style={styles.todayBadgeText}>Today</Text>
              </View>

              <View style={styles.todayBody}>
                <Text style={styles.title}>{todayTrip.title}</Text>

                <Text style={styles.metaText}>
                  {todayTrip.city_id} | {todayTrip.trip_type_slug} |{" "}
                  {todayTrip.audience_tag}
                </Text>

                <Text style={styles.metaText}>
                  Budget = ${todayTrip.budget_max}
                </Text>

                <Text style={styles.metaText}>
                  {formatDate(todayTrip.start_date)} →{" "}
                  {formatDate(todayTrip.end_date)}
                </Text>

                <Text style={styles.daysText}>
                  {todayTrip.total_days} Days
                </Text>

                <TouchableOpacity
                  style={styles.itineraryBtn}
                  onPress={() =>
                    router.push({
                      pathname: "/TripPlanDetails",
                      params: { planId: todayTrip.id },
                    })
                  }
                >
                  <Text style={styles.itineraryBtnText}>
                    View Itinerary
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Spacer />

          <Text style={styles.sectionTitle}>
            Pre Made Trip Plans
          </Text>

          <Spacer />

          {loading && <ActivityIndicator size="large" />}

          {trips.map((item) => {
            const userRating = userRatings[item.id] || 0;
            const rating =
              globalRatings[item.id] ??
              Number(item.rating ?? 0);

            const isSaved = savedPlans[item.id];

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() =>
                  router.push({
                    pathname: "/TripPlanDetails",
                    params: { planId: item.id },
                  })
                }
              >
                <Image
                  source={{ uri: getTripImage(item) }}
                  style={styles.image}
                />

                <View style={styles.body}>
                  {/* TITLE + SAVE */}
                  <View style={styles.titleRow}>
                    <Text style={styles.title}>
                      {item.title}
                    </Text>

                    {!!user && (
                      <TouchableOpacity
                        onPress={() => toggleSave(item.id)}
                        style={styles.saveInlineBtn}
                      >
                        <Ionicons
                          name={
                            isSaved
                              ? "bookmark"
                              : "bookmark-outline"
                          }
                          size={20}
                          color={
                            isSaved
                              ? "#5B7357"
                              : "#6B7280"
                          }
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={styles.metaText}>
                    {item.city_id} | {item.trip_type_slug} |{" "}
                    {item.audience_tag}
                  </Text>

                  <Text style={styles.metaText}>
                    Budget = ${item.budget_max}
                  </Text>

                  {/* RATING + STARS + VIEWS */}
                  <View style={styles.ratingRow}>
                    <View style={styles.ratingLeft}>
                      <Ionicons
                        name="star"
                        size={16}
                        color="#FACC15"
                      />
                      <Text style={styles.ratingText}>
                        {rating.toFixed(1)}
                      </Text>
                      <Text style={styles.totalRatingText}>
                        ({item.total_ratings})
                      </Text>

                      {!!user && (
                        <View style={styles.inlineStars}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity
                              key={star}
                              disabled={
                                ratingLoading === item.id
                              }
                              onPress={() =>
                                handleRate(item.id, star)
                              }
                            >
                              <Ionicons
                                name={
                                  star <= userRating
                                    ? "star"
                                    : "star-outline"
                                }
                                size={18}
                                color="#FACC15"
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>

                    <View style={styles.viewsRow}>
                      <Ionicons
                        name="eye-outline"
                        size={15}
                        color="#9CA3AF"
                      />
                      <Text style={styles.viewsText}>
                        {item.number_of_seens}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          <Spacer />
          <Spacer />
        </ScrollView>
      </ThemedContent>
    </ThemedViewSecond>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 20,
  },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  image: {
    width: "100%",
    height: 160,
  },

  body: {
    padding: 14,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },

  saveInlineBtn: {
    padding: 6,
  },

  metaText: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },

  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },

  ratingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  ratingText: {
    marginLeft: 4,
    fontWeight: "700",
  },

  totalRatingText: {
    marginLeft: 4,
    color: "#9CA3AF",
  },

  inlineStars: {
    flexDirection: "row",
    marginLeft: 8,
  },

  viewsRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  viewsText: {
    marginLeft: 4,
    fontSize: 13,
    color: "#9CA3AF",
  },

  todayCard: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#5F7F73",
    marginBottom: 20,
  },

  todayImage: {
    width: "100%",
    height: 170,
  },

  todayBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#5B7357",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
  },

  todayBadgeText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 12,
  },

  todayBody: {
    padding: 16,
  },

  daysText: {
    marginTop: 6,
    fontWeight: "700",
    color: "#047857",
  },

  itineraryBtn: {
    marginTop: 14,
    backgroundColor: "#5B7357",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },

  itineraryBtnText: {
    color: "#FFF",
    fontWeight: "700",
  },
});