import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

/* ================= MOCK DATA ================= */

const problemOptions = [
  { id: "traffic", label: "Heavy Traffic" },
  { id: "weather", label: "Bad Weather" },
  { id: "closed", label: "Location Closed" },
  { id: "expensive", label: "Too Expensive" },
  { id: "crowded", label: "Too Crowded" },
  { id: "timing", label: "Poor Timing" },
  { id: "transport", label: "Transportation Issues" },
];

const tripLocations = [
  {
    id: "1",
    name: "Yasser Arafat Museum",
    duration: "9:00 – 11:00",
    image: "https://via.placeholder.com/400x200",
  },
  {
    id: "2",
    name: "Al-Manara Square",
    duration: "11:00 – 13:00",
    image: "https://via.placeholder.com/400x200",
  },
  {
    id: "3",
    name: "Ramallah Old City",
    duration: "13:00 – 15:00",
    image: "https://via.placeholder.com/400x200",
  },
];

/* ================= MAIN COMPONENT ================= */

export default function TripSurvey() {
  const router = useRouter();

  const [tripCompleted, setTripCompleted] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [locationRatings, setLocationRatings] = useState({});
  const [publishTrip, setPublishTrip] = useState(false);

  const toggleProblem = (id) => {
    setSelectedProblems((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const rateLocation = (id, rating) => {
    setLocationRatings((prev) => ({ ...prev, [id]: rating }));
  };

  const handleSubmit = () => {
    const surveyData = {
      tripCompleted,
      problems: selectedProblems,
      locationRatings,
      publishTrip,
    };

    console.log("Survey Data:", surveyData);
    router.replace("/profile");
  };

  const handleCancel = () => {
    router.replace("/profile");
  };

  const canSubmit = tripCompleted !== null;

  return (
    <View style={styles.container}>
      {/* ===== Header ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip Survey</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ===== Trip Completion ===== */}
        <Text style={styles.sectionTitle}>Did you finish your trip plan?</Text>

        <OptionButton
          label="Yes, I completed it"
          active={tripCompleted === true}
          icon="checkmark-circle"
          color="#4CAF50"
          onPress={() => setTripCompleted(true)}
        />

        <OptionButton
          label="No, I didn't"
          active={tripCompleted === false}
          icon="close-circle"
          color="#F44336"
          onPress={() => setTripCompleted(false)}
        />

        <Divider />

        {/* ===== Problems ===== */}
        <Text style={styles.sectionTitle}>Check the faced problems</Text>

        {problemOptions.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[
              styles.checkboxRow,
              selectedProblems.includes(p.id) && styles.activeBox,
            ]}
            onPress={() => toggleProblem(p.id)}
          >
            <Ionicons
              name={
                selectedProblems.includes(p.id)
                  ? "checkbox"
                  : "square-outline"
              }
              size={22}
              color="#6B8E7F"
            />
            <Text style={styles.checkboxText}>{p.label}</Text>
          </TouchableOpacity>
        ))}

        <Divider />

        {/* ===== Location Ratings ===== */}
        <Text style={styles.sectionTitle}>Rate Your Trip Locations</Text>

        {tripLocations.map((loc, index) => (
          <View key={loc.id} style={styles.card}>
            <Image source={{ uri: loc.image }} style={styles.image} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{index + 1}</Text>
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{loc.name}</Text>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={16} color="#666" />
                <Text style={styles.timeText}>{loc.duration}</Text>
              </View>

              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => rateLocation(loc.id, star)}
                  >
                    <Ionicons
                      name={
                        (locationRatings[loc.id] || 0) >= star
                          ? "star"
                          : "star-outline"
                      }
                      size={26}
                      color="#FFD700"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ))}

        <Divider />

        {/* ===== Publish Trip ===== */}
        <Text style={styles.sectionTitle}>Trip Visibility</Text>

        <TouchableOpacity
          style={[styles.checkboxRow, publishTrip && styles.activeBox]}
          onPress={() => setPublishTrip(!publishTrip)}
        >
          <Ionicons
            name={publishTrip ? "checkbox" : "square-outline"}
            size={22}
            color="#6B8E7F"
          />
          <Text style={styles.checkboxText}>
            Do you want to publish your trip?
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ===== Footer Buttons ===== */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.footerText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, !canSubmit && styles.disabled]}
          onPress={handleSubmit}
          disabled={!canSubmit}
        >
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= COMPONENTS ================= */

function OptionButton({ label, icon, color, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.optionBtn, active && styles.activeBox]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.optionText}>{label}</Text>
    </TouchableOpacity>
  );
}

const Divider = () => <View style={styles.divider} />;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    backgroundColor: "#6B8E7F",
  },
  headerTitle: { color: "#FFF", fontSize: 18, fontWeight: "700" },

  content: { padding: 16, paddingBottom: 140 },

  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },

  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: "#DDD",
    marginBottom: 10,
    backgroundColor: "#FFF",
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: "#DDD",
    marginBottom: 8,
    backgroundColor: "#FFF",
  },

  activeBox: {
    borderColor: "#6B8E7F",
    backgroundColor: "#EEF4F1",
  },

  checkboxText: { fontSize: 15 },

  divider: { height: 1, backgroundColor: "#DDD", marginVertical: 20 },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 14,
  },
  image: { width: "100%", height: 130 },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#6B8E7F",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFF", fontWeight: "700" },

  cardContent: { padding: 14 },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 6 },

  timeRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  timeText: { color: "#666" },

  starsRow: { flexDirection: "row", gap: 6, marginTop: 10 },

  footer: {
    flexDirection: "row",
    padding: 14,
    gap: 10,
    borderTopWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#FFF",
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#DDD",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  submitBtn: {
    flex: 1,
    backgroundColor: "#6B8E7F",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: { color: "#FFF", fontWeight: "700" },
  footerText: { fontWeight: "700" },
  disabled: { opacity: 0.5 },
});
