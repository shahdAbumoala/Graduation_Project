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

const getTripImage = (item) => {
  if (!item) return null;

  if (item.photo) {
    return `${API_URL}/photos?ref=${item.photo}&maxWidth=800`;
  }

  if (item.photo_url) return item.photo_url;

  if (item.photo_reference) {
    return `${API_URL}/photos?ref=${item.photo_reference}&maxWidth=800`;
  }

  return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";
};

/* ================= MAIN ================= */

export default function Home() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const { data: trips = [], loading } = usePublishedTripPlans();
  const { rateTripPlan } = useRateTripPlan();

  const {
    data: todayTrip,
    loading: todayLoading,
  } = useTodayTripPlan(user?.userId);

  const [userRatings, setUserRatings] = useState({});
  const [globalRatings, setGlobalRatings] = useState({});
  const [ratingLoading, setRatingLoading] = useState(null);

  /* INIT RATINGS */
  useEffect(() => {
    const userMap = {};
    const globalMap = {};

    trips.forEach((t) => {
      if (t.user_rating) userMap[t.plan_id] = t.user_rating;
      if (t.rating) globalMap[t.plan_id] = Number(t.rating);
    });

    setUserRatings(userMap);
    setGlobalRatings(globalMap);
  }, [trips]);

  /* RATE */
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

          {/* ===== TODAY TRIP ===== */}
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
                <Text style={styles.todayTitle}>
                  {todayTrip.city_id}
                </Text>

                <Text style={styles.todayMeta}>
                  {todayTrip.trip_type_slug}
                </Text>

                <Text style={styles.todayMeta}>
                  {formatDate(todayTrip.dates.start_date)} →{" "}
                  {formatDate(todayTrip.dates.end_date)}
                </Text>

                <Text style={styles.todayDays}>
                  {todayTrip.progress.total_days} Days
                </Text>

                <TouchableOpacity style={styles.itineraryBtn}>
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
            const userRating = userRatings[item.plan_id] || 0;
            const rating =
              globalRatings[item.plan_id] ??
              Number(item.rating ?? 0);

            return (
              <View key={item.plan_id} style={styles.card}>
                <Image
                  source={{ uri: getTripImage(item) }}
                  style={styles.image}
                />

                <View style={styles.body}>
                  {/* TITLE + RATING */}
                  <View style={styles.titleRow}>
                    <Text style={styles.title} numberOfLines={1}>
                      {item.title}
                    </Text>

                    <Text style={styles.ratingText}>
                      {rating.toFixed(1)} ⭐
                    </Text>
                  </View>

                  {/* TYPE + DAYS */}
                  <View style={styles.middleRow}>
                    <Text style={styles.cityType}>
                      {item.city_id} • {item.trip_type_slug}
                    </Text>
                  </View>

                  <View style={styles.daysRow}>
                      

                      <View style={styles.viewsRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color="#6B7280"
                      />
                      <Text style={styles.daysText}>
                        {item.total_days} Days
                      </Text>
                    </View>
                      <View style={styles.viewsRow}>
                      <Ionicons
                        name="eye-outline"
                        size={14}
                        color="#6B7280"
                      />
                      <Text style={styles.viewsText}>
                        {item.number_of_seens}
                      </Text>
                    </View>
                    </View> 
                  {/* STARS */}
                  <View style={styles.bottomRow}>

                    {!!user && (
                      <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <TouchableOpacity
                            key={star}
                            disabled={
                              ratingLoading === item.plan_id
                            }
                            onPress={() =>
                              handleRate(item.plan_id, star)
                            }
                          >
                            <Ionicons
                              name={
                                star <= userRating
                                  ? "star"
                                  : "star-outline"
                              }
                              size={20}
                              color="#FACC15"
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
          <Spacer />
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
    marginTop: 20
  },

  /* TODAY */
  todayCard: {
    backgroundColor: "#F1F5F3",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#5F7F73",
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
  todayTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  todayMeta: {
    marginTop: 4,
    color: "#374151",
  },
  todayDays: {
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

  /* PUBLISHED */
  card: {
    backgroundColor: "#FFF",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E3E6EA",
    marginBottom: 14,
  },
  image: {
    width: "100%",
    height: 130,
  },
  body: {
    padding: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "700",
  },
  middleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  cityType: {
    fontSize: 13,
    color: "#666",
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  daysText: {
    marginLeft: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    alignItems: "center",
  },
  viewsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewsText: {
    marginLeft: 4,
    fontSize: 12,
    color: "#6B7280",
  },
  starsRow: {
    flexDirection: "row",
  },
});
