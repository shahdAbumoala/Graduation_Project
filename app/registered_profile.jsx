import React from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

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

const pendingSurveys = [
  { id: "9", name: "Ramallah City Tour" },
  { id: "10", name: "Jenin Historical Trip" },
];

/* ================= CARD COMPONENT ================= */

function HorizontalCard({ item }) {
  const [saved, setSaved] = React.useState(true);

  return (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <Image source={{ uri: item.image }} style={styles.cardImage} />

        <TouchableOpacity
          style={styles.bookmark}
          onPress={() => setSaved(!saved)}
        >
          <Ionicons
            name={saved ? "bookmark" : "bookmark-outline"}
            size={18}
            color="#5B7357"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.cardText}>{item.name}</Text>
    </View>
  );
}

/* ================= MAIN SCREEN ================= */

export default function Profile() {
  const router = useRouter();
  const colorScheme = useColorScheme();

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Profile</Text>

        {/* SETTINGS BUTTON */}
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

        <Text style={styles.userName}>Abdallah Omar</Text>
        <Text style={styles.userEmail}>abdallahomar@gmail.com</Text>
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

        {/* Saved Places */}
        <Section title="Saved Places">
          <FlatList
            horizontal
            data={savedPlaces}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HorizontalCard item={item} />}
            showsHorizontalScrollIndicator={false}
          />
        </Section>

        {/* Pending Surveys */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Surveys</Text>

          {pendingSurveys.map((survey) => (
            <TouchableOpacity
              key={survey.id}
              style={styles.surveyCard}
              onPress={() => router.push("/survey")}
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

/* ================= REUSABLE SECTION ================= */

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
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  /* Header */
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

  /* Profile */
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
  userName: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 12,
  },
  userEmail: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },

  /* Sections */
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },

  /* Cards */
  cardWrapper: {
    marginRight: 14,
    width: 110,
  },
  card: {
    width: 110,
    height: 110,
    borderRadius: 18,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  bookmark: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 4,
    borderRadius: 6,
  },
  cardText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
  },

  /* Surveys */
  surveyCard: {
    backgroundColor: "#F0F5F3",
    borderWidth: 1,
    borderColor: "#5B7357",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  surveyTitle: {
    fontWeight: "600",
    fontSize: 14,
  },
  surveySubtitle: {
    fontSize: 12,
    color: "#5B7357",
    marginTop: 4,
  },
});
