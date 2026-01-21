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

  /* REAL pending surveys from backend */
  const {
    data: pendingSurveys,
    loading: loadingSurveys,
  } = usePendingSurveys(user?.userId);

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
        <Text style={styles.headerTitle}>User Profile</Text>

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
          <Ionicons name="person" size={42} color="#9CA3AF" />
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
        <Section title="Confirmed Trip Plans">
          <FlatList
            horizontal
            data={confirmedTripPlans}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HorizontalCard item={item} />}
            showsHorizontalScrollIndicator={false}
          />
        </Section>

        {/* Saved Trips */}
        <Section title="Saved Trip Plans">
          <FlatList
            horizontal
            data={savedTripPlans}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HorizontalCard item={item} />}
            showsHorizontalScrollIndicator={false}
          />
        </Section>

        {/* Saved Locations */}
        <Section title="Saved Locations">
          <FlatList
            horizontal
            data={savedPlaces}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HorizontalCard item={item} />}
            showsHorizontalScrollIndicator={false}
          />
        </Section>

        {/* ================= Pending Surveys ================= */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Surveys</Text>

          {loadingSurveys && (
            <Text style={{ color: "#6B7280" }}>
              Loading pending surveys...
            </Text>
          )}

          {!loadingSurveys && pendingSurveys.length === 0 && (
            <Text style={{ color: "#6B7280" }}>
              No pending surveys 🎉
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
                  Complete your survey
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      </ScrollView>
    </View>
  );
}

/* ================= SECTION ================= */

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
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
});