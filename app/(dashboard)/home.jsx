import React, { useState, useEffect, useCallback } from "react";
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
import { useRouter, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import Spacer from "../../components/Spacer";
import { useAuth } from "../../context/authContext";
import { usePublishedTripPlans } from "../../hooks/home/usePublishedTripPlans";
import { useRateTripPlan } from "../../hooks/home/useRateTripPlan";
import { useTodayTripPlan } from "../../hooks/home/useTodayTripPlan";
import { useToggleSaveTripPlan } from "../../hooks/home/useToggleSaveTripPlan";
import { useLanguage } from "../../i18n/LanguageProvider";
import { API_URL } from "../../constants/api";
import { useAppTheme } from "../../context/ThemeProvider";

/* ================= HELPERS ================= */

const formatDate = (date) => date?.split("T")[0];

const getTripImage = (trip) => {
  const firstItem = trip?.days?.[0]?.items?.[0];

  if (!firstItem)
    return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";

  if (firstItem.photo_url) return firstItem.photo_url;

  if (firstItem.photo_reference)
    return `${API_URL}/photos?ref=${firstItem.photo_reference}&maxWidth=800`;

  return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";
};

/* ================= MAIN ================= */

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const isRTL = lang === "ar";
  const { theme } = useAppTheme();

  const { data: trips = [], loading, refetch } =
    usePublishedTripPlans();

  const { data: todayTrip, loading: todayLoading } =
    useTodayTripPlan(user?.userId);

  const { rateTripPlan } = useRateTripPlan();
  const { toggleSave: toggleSaveAPI } = useToggleSaveTripPlan();

  const [ratings, setRatings] = useState({});
  const [ratingLoading, setRatingLoading] = useState(null);
  const [savedPlans, setSavedPlans] = useState({});

  /* ================= REFRESH ON RETURN ================= */

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  /* ================= INIT RATINGS ================= */

  useEffect(() => {
    const ratingMap = {};
    const savedMap = {};

    trips.forEach((trip) => {
      ratingMap[trip.id] = {
        rating: Number(trip.rating || 0),
        total: Number(trip.total_ratings || 0),
        userRating: trip.user_rating || 0,
      };

      savedMap[trip.id] = trip.saved || false; // <-- important
    });

    setRatings(ratingMap);
    setSavedPlans(savedMap);
  }, [trips]);

  /* ================= RATE ================= */

  const handleRate = async (planId, value) => {
    try {
      setRatingLoading(planId);

      const res = await rateTripPlan(planId, value);

      setRatings((prev) => ({
        ...prev,
        [planId]: {
          rating: Number(res.rating),
          total: Number(res.total_ratings),
          userRating: value,
        },
      }));
    } finally {
      setRatingLoading(null);
    }
  };

  /* ================= NAVIGATION ================= */

  const openPlan = (planId) => {
    router.push({
      pathname: "/TripPlanDetails",
      params: { planId },
    });
  };

  const handleToggleSave = async (planId) => {
    try {
      const newValue = await toggleSaveAPI(planId);

      setSavedPlans((prev) => ({
        ...prev,
        [planId]: newValue,
      }));
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  /* ================= RENDER ================= */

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

          {/* ================= TODAY ================= */}

          {!todayLoading && todayTrip && (
            <View style={[styles.todayCard, { borderColor: theme.accent ?? "#5B7357" }]}>
              <Image
                source={{ uri: getTripImage(todayTrip) }}
                style={styles.todayImage}
              />

              <View
                style={[
                  styles.todayBadge,
                  isRTL ? { left: 12 } : { right: 12 },
                  { backgroundColor: theme.accent ?? "#5B7357" },
                ]}
              >
                <Text style={styles.todayBadgeText}>
                  {t("home_today")}
                </Text>
              </View>

              <View style={[styles.todayBody, { backgroundColor: theme.contentbackground }]}>
                <Text style={[styles.title, { textAlign: isRTL ? "right" : "left", color: theme.title }]}>
                  {todayTrip.title}
                </Text>

                <Text style={[styles.metaText, { color: theme.subtitle }]}>
                  {todayTrip.city_id} |{" "}
                  {todayTrip.trip_type_slug} |{" "}
                  {todayTrip.audience_tag}
                </Text>

                <Text style={[styles.metaText, { color: theme.subtitle }]}>
                  {t("home_budget")} ${todayTrip.budget_max}
                </Text>

                <Text style={[styles.metaText, { color: theme.subtitle }]}>
                  {formatDate(todayTrip.start_date)} →{" "}
                  {formatDate(todayTrip.end_date)}
                </Text>

                <Text style={[styles.daysText, { color: theme.accent ?? "#5B7357" }]}>
                  {todayTrip.total_days} {t("common_days")}
                </Text>

                <TouchableOpacity
                  style={[styles.itineraryBtn, { backgroundColor: theme.accent ?? "#5B7357" }]}
                  onPress={() => openPlan(todayTrip.id)}
                >
                  <Text style={styles.itineraryBtnText}>
                    {t("home_view_itinerary")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Spacer />

          <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left", color: theme.title }]}>
            {t("home_pre_made_trip_plans")}
          </Text>

          <Spacer />

          {loading && <ActivityIndicator size="large" />}

          {trips.map((trip) => {
            const state = ratings[trip.id] || {};
            const rating = state.rating || 0;
            const total = state.total || 0;
            const userRating = state.userRating || 0;
            const isSaved = savedPlans[trip.id];

            return (
              <TouchableOpacity
                key={trip.id}
                style={[
                  styles.card,
                  { backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
                ]}
                activeOpacity={0.9}
                onPress={() => openPlan(trip.id)}
              >
                <Image
                  source={{ uri: getTripImage(trip) }}
                  style={styles.image}
                />

                <View style={styles.body}>
                  {/* TITLE + SAVE */}
                  <View
                    style={[
                      styles.titleRow,
                      {
                        flexDirection: isRTL
                          ? "row-reverse"
                          : "row",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.title,
                        { textAlign: isRTL ? "right" : "left", color: theme.title },
                      ]}
                      numberOfLines={1}
                    >
                      {trip.title}
                    </Text>

                    {!!user && (
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation();
                          handleToggleSave(trip.id);
                        }}
                      >
                        <Ionicons
                          name={
                            isSaved
                              ? "bookmark"
                              : "bookmark-outline"
                          }
                          size={20}
                          color={isSaved ? (theme.accent ?? "#5B7357") : theme.subtitle}
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={[styles.metaText, { color: theme.subtitle }]}>
                    {trip.city_id} |{" "}
                    {trip.trip_type_slug} |{" "}
                    {trip.audience_tag}
                  </Text>

                  <Text style={[styles.metaText, { color: theme.subtitle }]}>
                    {t("home_budget")} ${trip.budget_max}
                  </Text>

                  {/* RATING + VIEWS */}
                  <View style={styles.ratingRow}>
                    <View style={styles.ratingLeft}>
                      <Ionicons
                        name="star"
                        size={16}
                        color="#FACC15"
                      />
                      <Text style={[styles.ratingText, { color: theme.label }]}>
                        {rating.toFixed(1)}
                      </Text>
                      <Text style={[styles.totalRatingText, { color: theme.subtitle }]}>
                        ({total})
                      </Text>

                      {!!user && (
                        <View style={styles.inlineStars}>
                          {[1, 2, 3, 4, 5].map(
                            (star) => (
                              <TouchableOpacity
                                key={star}
                                disabled={
                                  ratingLoading ===
                                  trip.id
                                }
                                onPress={() =>
                                  handleRate(
                                    trip.id,
                                    star
                                  )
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
                            )
                          )}
                        </View>
                      )}
                    </View>

                    <View style={styles.viewsRow}>
                      <Ionicons name="eye-outline" size={15} color={theme.subtitle} />
                      <Text style={[styles.viewsText, { color: theme.subtitle }]}>
                        {trip.number_of_seens}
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
    // backgroundColor: "#FFF",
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
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  metaText: {
    fontSize: 13,
    // color: "#6B7280",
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
    //color: "#047857",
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