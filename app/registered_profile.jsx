import React, { useCallback } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../context/authContext";
import { usePendingSurveys } from "../hooks/surveys/needed_data/usePendingSurveys";
import { useSavedLocations } from "../hooks/useSavedLocations";
import { useSavedTripPlans } from "../hooks/useSavedTripPlans";
import { useConfirmedTripPlans } from "../hooks/useConfirmedTripPlans";
import { useToggleSaveTripPlan } from "../hooks/home/useToggleSaveTripPlan";
import { useToggleConfirmTripPlan } from "../hooks/home/useToggleConfirmTripPlan";
import { GOOGLE_API_KEY } from "../config";
import { API_URL } from "../constants/api";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../i18n/LanguageProvider";
import { useAppTheme } from "../context/ThemeProvider";
import { useSavedLocation } from "../hooks/useSavedLocation";

/* ================= HELPERS ================= */

const buildGooglePhotoUrl = (photoRef, maxWidth = 400) => {
  if (!photoRef) return null;

  if (photoRef.startsWith("places/")) {
    return `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=${maxWidth}&key=${GOOGLE_API_KEY}`;
  }

  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${encodeURIComponent(
    photoRef
  )}&key=${GOOGLE_API_KEY}`;
};

const getLocationImageUri = (loc) => {
  if (loc?.photo_source === "admin" && loc?.photo_url) {
    return loc.photo_url.startsWith("http://")
      ? loc.photo_url.replace("http://", "https://")
      : loc.photo_url;
  }

  if (loc?.photo_source === "google" && loc?.photo_reference) {
    return buildGooglePhotoUrl(loc.photo_reference, 400);
  }

  return null;
};

const getPlanCoverUri = (plan) => {
  if (plan?.cover_photo_url) return plan.cover_photo_url;

  if (plan?.cover_photo_reference) {
    return `${API_URL}/photos?ref=${encodeURIComponent(
      plan.cover_photo_reference
    )}&maxWidth=800`;
  }

  return null;
};

/* ================= CARD ================= */

function HorizontalCard({ item, onPress, showSave, onSavePress, theme, iconName = "bookmark", iconColor = "#fff", }) {
  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
        <View style={styles.card}>
          <Image source={{ uri: item.image }} style={styles.cardImage} />

          {showSave && (
            <TouchableOpacity
              style={styles.saveButton}
              onPress={(e) => {
                e.stopPropagation();
                onSavePress?.();
              }}
            >
              <Ionicons name={iconName} size={16} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>

      <Text style={[styles.cardText, { color: theme.label }]}>{item.name}</Text>
    </View>
  );
}

function SavedLocationCard({ item, theme, router, firebaseUid, onAfterToggle }) {
  const { saved, toggling, toggleSaved } = useSavedLocation(item.id, firebaseUid);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() =>
        router.push({
          pathname: "/DetailsPage",
          params: { locationId: item.id, returnTo: "/(dashboard)/profile" },
        })
      }
    >
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.cardImage} />
          ) : (
            <Image source={require("../assets/img/no-image.png")} style={styles.cardImage} />
          )}

          {/* ✅ Clickable bookmark (works like DetailsPage) */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={async (e) => {
              e.stopPropagation();

              const result = await toggleSaved();

              if (!result.ok && result.status === 401) return; // DetailsPage already alerts
              if (!result.ok) return; // DetailsPage already alerts

              // ✅ remove card immediately if unsaved
              if (result.saved === false) {
                onAfterToggle?.();
              }
            }}
            disabled={toggling}
          >
            <Ionicons
              name="bookmark"
              size={16}
              color="#7bba68" // ✅ green when saved
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.cardText, { color: theme.label }]}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ================= MAIN ================= */

export default function Profile() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const isRtl = lang === "ar";
  const { theme } = useAppTheme();

  const firebaseUid = user?.firebase_uid;

  const {
    data: savedTripPlansData,
    loading: loadingSavedTripPlans,
    refetch: refetchSavedPlans,
  } = useSavedTripPlans(firebaseUid);

  const {
    data: confirmedPlans,
    loading: loadingConfirmed,
    refetch: refetchConfirmedPlans,
  } = useConfirmedTripPlans(firebaseUid);

  const {
  data: savedLocationsData,
  loading: loadingSavedLocations,
  } = useSavedLocations(firebaseUid);

  const [savedLocations, setSavedLocations] = React.useState([]);

  React.useEffect(() => {
    setSavedLocations(savedLocationsData);
  }, [savedLocationsData]);

  const {
    data: pendingSurveys,
    loading: loadingSurveys,
  } = usePendingSurveys(user?.userId);

  const { toggleSave } = useToggleSaveTripPlan();
  const { toggleConfirm } = useToggleConfirmTripPlan();

  /* Refresh when screen focused */
  useFocusEffect(
    useCallback(() => {
      refetchSavedPlans();
      refetchConfirmedPlans();
    }, [refetchSavedPlans, refetchConfirmedPlans])
  );

  if (loading) return null;

  if (!user) {
    router.replace("/login");
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.contentbackground }]}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {t("profile_title")}
        </Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push("/ProfileSetting")}
        >
          <Ionicons name="menu" size={26} color={theme.iconColorpro} />
        </TouchableOpacity>
      </View>

      {/* PROFILE INFO */}
      <View style={styles.profileSection}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: theme.uiBackground, borderColor: theme.contentbackground },
          ]}
        >
          {user?.profile_image ? (
            <Image
              source={{ uri: user.profile_image }}
              style={styles.avatarImage}
            />
          ) : (
            <Ionicons name="person" size={42} color={theme.iconColor} />
          )}
        </View>

        <Text style={[styles.userName, { color: theme.title }]}>{user.name}</Text>
        <Text style={[styles.userEmail, { color: theme.subtitle }]}>{user.email}</Text>
      </View>

      {/* CONTENT */}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* CONFIRMED TRIPS */}
        <Section title={t("confirmed_trip_plans")} isRtl={isRtl} theme={theme}>
          {loadingConfirmed ? (
            <ActivityIndicator />
          ) : (
            <FlatList
              horizontal
              data={confirmedPlans.map((p) => ({
                id: p.id,
                name: p.title || "Trip Plan",
                image:
                  getPlanCoverUri(p) ||
                  "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400",
              }))}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <HorizontalCard
                  item={item}
                  theme={theme}
                  showSave
                  iconName="trash-outline" // ✅ trash icon
                  iconColor="#fff"      // keep white on dark circle (looks clean)
                  onSavePress={async () => {
                    Alert.alert(
                      t("delete_trip_plan_title") || "Delete trip plan?",
                      t("delete_trip_plan_body") || "This trip plan will be deleted permanently. Are you sure?",
                      [
                        { text: t("cancel") || "Cancel", style: "cancel" },
                        {
                          text: t("delete") || "Delete",
                          style: "destructive",
                          onPress: async () => {
                            await toggleConfirm(item.id);       // ✅ same hook, but now it's “delete”
                            await refetchConfirmedPlans();
                          },
                        },
                      ]
                    );
                  }}
                  onPress={() =>
                    router.push({
                      pathname: "/TripPlanDetails",
                      params: {
                        planId: item.id,
                        returnTo: "/(dashboard)/profile",
                      },
                    })
                  }
                />
              )}
              showsHorizontalScrollIndicator={false}
            />
          )}
        </Section>

        {/* SAVED TRIPS */}
        <Section title={t("saved_trip_plans")} isRtl={isRtl} theme={theme}>
          {loadingSavedTripPlans ? (
            <ActivityIndicator />
          ) : (
            <FlatList
              horizontal
              data={savedTripPlansData.map((p) => ({
                id: p.id,
                name: p.title || "Trip Plan",
                image:
                  getPlanCoverUri(p) ||
                  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400",
              }))}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <HorizontalCard
                  item={item}
                  theme={theme}
                  showSave
                  iconName="bookmark"
                  iconColor="#7bba68" // ✅ green bookmark
                  onSavePress={async () => {
                    await toggleSave(item.id);
                    await refetchSavedPlans();
                  }}
                  onPress={() =>
                    router.push({
                      pathname: "/TripPlanDetails",
                      params: {
                        planId: item.id,
                        returnTo: "/(dashboard)/profile",
                      },
                    })
                  }
                />
              )}
              showsHorizontalScrollIndicator={false}
            />
          )}
        </Section>

        {/* SAVED LOCATIONS (UNCHANGED) */}
        {/* SAVED LOCATIONS */}
        <Section title={t("saved_locations")} isRtl={isRtl} theme={theme}>
          {loadingSavedLocations ? (
            <ActivityIndicator />
          ) : (
            <FlatList
              horizontal
              data={savedLocations.map((loc) => ({
                id: loc.location_id,
                name: loc.name,
                image: getLocationImageUri(loc),
              }))}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <SavedLocationCard
                  item={item}
                  theme={theme}
                  router={router}
                  firebaseUid={firebaseUid}
                  onAfterToggle={() => {
                  setSavedLocations((prev) =>
                    prev.filter((l) => l.location_id !== item.id)
                  );
                }}
                />
              )}
              //showsHorizontalScrollIndicator={false}
            />
          )}
        </Section>

        {/* PENDING SURVEYS (UNCHANGED) */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { textAlign: isRtl ? "right" : "left", color: theme.title },
            ]}
          >
            {t("pending_surveys")}
          </Text>

          {loadingSurveys && <ActivityIndicator />}

          {!loadingSurveys &&
            pendingSurveys.map((survey) => (
              <TouchableOpacity
                key={survey.id}
                style={[
                  styles.surveyCard,
                  {
                    backgroundColor: theme.contentbackground,
                    borderColor: theme.accent ?? "#5B7357",
                  },
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/survey",
                    params: {
                      planId: survey.id,
                      cityID: survey.city_id,
                      tripType: survey.trip_type_slug,
                    },
                  })
                }
              >
                <Text style={[styles.surveyTitle, { color: theme.label }]}>{survey.name}</Text>
                <Text style={[styles.surveySubtitle, { color: theme.accent ?? "#5B7357" }]}>
                  {t("complete_your_survey")}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      </ScrollView>
    </View>
  );
}

/* ================= SECTION ================= */

function Section({ title, children, isRtl, theme }) {
  return (
    <View style={styles.section}>
      <Text
        style={[
          styles.sectionTitle,
          { textAlign: isRtl ? "right" : "left", color: theme.title },
        ]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //backgroundColor: "#fff" 
  },

  header: {
    height: 160,
    backgroundColor: "#5B7357",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  menuButton: {
    position: "absolute",
    top: 50,
    right: 20,
  },

  profileSection: {
    alignItems: "center",
    marginTop: -50,
    marginBottom: 20,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E5E7EB",
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },

  userName: { fontSize: 20, fontWeight: "700" },
  userEmail: {
    fontSize: 14,
    // color: "#6B7280" 
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
    marginTop: 15,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },

  cardWrapper: { marginRight: 14, width: 110 },

  card: {
    width: 110,
    height: 110,
    borderRadius: 18,
    overflow: "hidden",
  },

  cardImage: { width: "100%", height: "100%" },

  cardText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
  },

  saveButton: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },

  surveyCard: {
    // backgroundColor: "#F0F5F3",
    borderWidth: 1,
    // borderColor: "#5B7357",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },

  surveyTitle: { fontWeight: "600", fontSize: 14 },

  surveySubtitle: {
    fontSize: 12,
    //color: "#5B7357",
    marginTop: 4,
  },
});