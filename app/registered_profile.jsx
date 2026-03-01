import React from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../context/authContext";
import { usePendingSurveys } from "../hooks/surveys/needed_data/usePendingSurveys";
import { ActivityIndicator } from "react-native";
import { useSavedLocations } from "../hooks/useSavedLocations";
import { useSavedTripPlans } from "../hooks/useSavedTripPlans";
import { GOOGLE_API_KEY } from "../config";
import { useConfirmedTripPlans } from "../hooks/useConfirmedTripPlans";
import { API_URL } from "../constants/api";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../i18n/LanguageProvider";


/* ================= REALISTIC MOCK DATA ================= */

const confirmedTripPlans = [
  {
    id: "1",
    name: "Ramallah City Tour",
    image:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400",
  },
  {
    id: "2",
    name: "Jenin Historical Trip",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
  },
  {
    id: "3",
    name: "Tulkarm Nature Walk",
    image:
      "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400",
  },
];

const savedTripPlans = [
  {
    id: "4",
    name: "Jericho Adventure",
    image:
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400",
  },
  {
    id: "5",
    name: "Nablus Old City",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400",
  },
];

const savedPlaces = [
  {
    id: "6",
    name: "Marania Restaurant",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400",
  },
  {
    id: "7",
    name: "Mukhmas",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400",
  },
  {
    id: "8",
    name: "Royal Suites Hotel",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400",
  },
];

/* helper to build the image (like the DetailsPage) */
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
  // 1) direct URL from DB (admin uploaded)
  if (plan?.cover_photo_url) return plan.cover_photo_url;

  // 2) photo reference (google/admin stored in DB) -> use YOUR backend /api/photos
  if (plan?.cover_photo_reference) {
    return `${API_URL}/photos?ref=${encodeURIComponent(
      plan.cover_photo_reference
    )}&maxWidth=800`;
  }

  return null;
};



/* ================= CARD ================= */

function HorizontalCard({ item }) {
  return (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      </View>
      <Text style={styles.cardText}>{item.name}</Text>
    </View>
  );
}

/* ================= MAIN ================= */

export default function Profile() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const { t } = useTranslation();
  const { lang } = useLanguage();
  const isRtl = lang === "ar";

  /* REAL pending surveys from backend */
  const {
    data: pendingSurveys,
    loading: loadingSurveys,
  } = usePendingSurveys(user?.userId);

  /* Gets Saved Locations from backend */
  const firebaseUid = user?.firebase_uid;
  const { data: savedLocations, loading: loadingSavedLocations } =
    useSavedLocations(firebaseUid);

  const { data: savedTripPlansData, loading: loadingSavedTripPlans } =
    useSavedTripPlans(firebaseUid);

  /* Gets Confirmed Plans from backend */
  const { data: confirmedPlans, loading: loadingConfirmed } =
    useConfirmedTripPlans(firebaseUid);




  /* Guards */
  if (loading) return null;

  if (!user) {
    router.replace("/login");
    return null;
  }

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("profile_title")}</Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push("/ProfileSetting")}
        >
          <Ionicons name="menu" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ================= PROFILE INFO ================= */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          {user?.profile_image ? (
            <Image source={{ uri: user.profile_image }} style={styles.avatarImage} />
          ) : (
            <Ionicons name="person" size={42} color="#9CA3AF" />
          )}
        </View>


        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
      </View>

      {/* ================= CONTENT ================= */}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Confirmed Trips */}
        <Section title={t("confirmed_trip_plans")} isRtl={isRtl}>
          {loadingConfirmed ? (
            <View style={{ paddingVertical: 10 }}>
              <ActivityIndicator />
            </View>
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
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: "/TripPlanDetails", // opens details screen 
                      params: { planId: item.id, returnTo: "/(dashboard)/profile" },
                    })
                  }
                >
                  <HorizontalCard item={item} />
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              ListEmptyComponent={
                <Text
                  style={{
                    color: "#6B7280",
                    textAlign: isRtl ? "right" : "left",
                  }}
                >
                  {t("no_confirmed_trip_plans")}
                </Text>
              }
            />
          )}
        </Section>

        {/* Saved Trips */}
        <Section title={t("saved_trip_plans")} isRtl={isRtl}>
          {loadingSavedTripPlans ? (
            <View style={{ paddingVertical: 10 }}>
              <ActivityIndicator />
            </View>
          ) : (
            <FlatList
              horizontal
              data={savedTripPlansData.map((p) => ({
                id: p.id,                   // UUID
                name: p.title || "Trip Plan",
                // keep same card design: just show a nice fallback image for now
                image:
                  getPlanCoverUri(p) ||
                  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400",
              }))}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: "/TripPlanDetails", // opens trip plan details screen 
                      params: { planId: item.id, returnTo: "/(dashboard)/profile" },
                    })
                  }
                >
                  <HorizontalCard item={item} />
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              ListEmptyComponent={
                <Text
                  style={{
                    color: "#6B7280",
                    textAlign: isRtl ? "right" : "left",
                  }}
                >
                  {t("no_saved_trip_plans")}
                </Text>
              }
            />
          )}
        </Section>


        {/* Saved Locations */}
        <Section title={t("saved_locations")} isRtl={isRtl}>
          {loadingSavedLocations ? (
            <View style={{ paddingVertical: 10 }}>
              <ActivityIndicator />
            </View>
          ) : (
            <FlatList
              horizontal
              data={savedLocations.map((loc) => ({
                id: loc.location_id,               // UUID
                name: loc.name,
                image: getLocationImageUri(loc),   // uri or null
              }))}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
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
                        <Image
                          source={require("../assets/img/no-image.png")}
                          style={styles.cardImage}
                        />
                      )}
                    </View>
                    <Text style={styles.cardText}>{item.name}</Text>
                  </View>
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
              ListEmptyComponent={
                <Text
                  style={{
                    color: "#6B7280",
                    textAlign: isRtl ? "right" : "left",
                  }}
                >
                  {t("no_saved_locations")}
                </Text>
              }
            />
          )}
        </Section>


        {/* ================= Pending Surveys ================= */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { textAlign: isRtl ? "right" : "left" },
            ]}
          >
            {t("pending_surveys")}
          </Text>

          {loadingSurveys && (
            <Text style={{ color: "#6B7280", textAlign: isRtl ? "right" : "left" }}>
              {t("loading_pending_surveys")}
            </Text>
          )}

          {!loadingSurveys && pendingSurveys.length === 0 && (
            <Text style={{ color: "#6B7280", textAlign: isRtl ? "right" : "left" }}>
              {t("no_pending_surveys")}
            </Text>
          )}

          {!loadingSurveys &&
            pendingSurveys.map((survey) => (
              <TouchableOpacity
                key={survey.id}
                style={styles.surveyCard}
                onPress={() =>
                  router.push({
                    pathname: "/survey",
                    params: { planId: survey.id, cityID: survey.city_id, tripType: survey.trip_type_slug },
                  })
                }
              >
                <Text style={styles.surveyTitle}>{survey.name}</Text>
                <Text style={styles.surveySubtitle}>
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

function Section({ title, children, isRtl }) {
  return (
    <View style={styles.section}>
      <Text
        style={[
          styles.sectionTitle,
          { textAlign: isRtl ? "right" : "left" },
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
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    height: 160,
    backgroundColor: "#5B7357",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  menuButton: { position: "absolute", top: 50, right: 20 },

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
  userName: { fontSize: 20, fontWeight: "700" },
  userEmail: { fontSize: 14, color: "#6B7280" },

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
  cardText: { fontSize: 12, textAlign: "center", marginTop: 6 },

  surveyCard: {
    backgroundColor: "#F0F5F3",
    borderWidth: 1,
    borderColor: "#5B7357",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  surveyTitle: { fontWeight: "600", fontSize: 14 },
  surveySubtitle: {
    fontSize: 12,
    color: "#5B7357",
    marginTop: 4,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },

});