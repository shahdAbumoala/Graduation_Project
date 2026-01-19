import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  StatusBar,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useProblemTypes } from "../hooks/useProblemTypes";

/* ================= MOCK LOCATIONS (replace later from trip plan) ================= */

const tripLocations = [
  {
    id: "1",
    name: "Yasser Arafat Museum",
    duration: "9:00 – 11:00",
    image:
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914",
  },
  {
    id: "2",
    name: "Al-Manara Square",
    duration: "11:00 – 13:00",
    image:
      "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba",
  },
  {
    id: "3",
    name: "Ramallah Old City",
    duration: "13:00 – 15:00",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  },
];

/* ================= MAIN ================= */

export default function TripSurvey() {
  const router = useRouter();

  /* ===== STATE ===== */
  const [tripCompleted, setTripCompleted] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [locationRatings, setLocationRatings] = useState({});
  const [publishTrip, setPublishTrip] = useState(false);

  /* ===== PROBLEMS FROM DB (ARRAY) ===== */
  const { data: problemOptions, loading, error } = useProblemTypes();

  /* ===== HELPERS ===== */

  const toggleProblem = (id) => {
    setSelectedProblems((prev) =>
      prev.includes(id)
        ? prev.filter((p) => p !== id)
        : [...prev, id]
    );
  };

  const rateLocation = (id, rating) => {
    setLocationRatings((prev) => ({
      ...prev,
      [id]: rating,
    }));
  };

  /* ===== SUBMIT RULE ===== */
  const canSubmit =
    tripCompleted !== null ||
    selectedProblems.length > 0 ||
    Object.keys(locationRatings).length > 0 ||
    publishTrip === true;

  const handleSubmit = () => {
    const surveyData = {
      tripCompleted,
      problems: selectedProblems, // ✅ array of strings
      locationRatings,
      publishTrip,
    };

    console.log("Survey Data:", surveyData);

    // TODO: send to backend
    router.replace("/profile");
  };

  return (
    <View style={styles.container}>
      {/* ===== STATUS BAR ===== */}
      <StatusBar barStyle="light-content" backgroundColor="#5F7F73" />

      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Trip Survey</Text>
      </View>

      {/* ===== CONTENT ===== */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ---- Trip Completion ---- */}
        <Text style={styles.sectionTitle}>
          Did you finish your trip plan?
        </Text>

        <OptionCard
          label="Yes, I completed it"
          active={tripCompleted === true}
          icon="checkmark-circle-outline"
          onPress={() => setTripCompleted(true)}
        />

        <OptionCard
          label="No, I didn't"
          active={tripCompleted === false}
          icon="close-circle-outline"
          onPress={() => setTripCompleted(false)}
        />

        <Divider />

        {/* ---- Problems ---- */}
        <Text style={styles.sectionTitle}>
          Check the faced problems
        </Text>

        {loading && (
          <Text style={styles.loadingText}>
            Loading problems…
          </Text>
        )}

        {error && (
          <Text style={styles.errorText}>
            Failed to load problems
          </Text>
        )}

        {!loading &&
          problemOptions.map((p) => (
            <CheckboxRow
              key={p.id}
              label={p.label}
              checked={selectedProblems.includes(p.id)}
              onPress={() => toggleProblem(p.id)}
            />
          ))}

        <Divider />

        {/* ---- Locations ---- */}
        <Text style={styles.sectionTitle}>
          Rate Your Trip Locations
        </Text>

        {tripLocations.map((loc, index) => (
          <View key={loc.id} style={styles.locationCard}>
            <Image
              source={{ uri: loc.image }}
              style={styles.locationImage}
            />

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {index + 1}
              </Text>
            </View>

            <View style={styles.locationContent}>
              <Text style={styles.locationName}>
                {loc.name}
              </Text>

              <View style={styles.timeRow}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color="#6B7280"
                />
                <Text style={styles.timeText}>
                  {loc.duration}
                </Text>
              </View>

              <View style={styles.rateRow}>
                <Text style={styles.rateLabel}>
                  Rate:
                </Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      onPress={() =>
                        rateLocation(loc.id, star)
                      }
                    >
                      <Ionicons
                        name={
                          (locationRatings[loc.id] || 0) >=
                          star
                            ? "star"
                            : "star-outline"
                        }
                        size={26}
                        color="#D1D5DB"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>
        ))}

        <Divider />

        {/* ---- Trip Visibility ---- */}
        <Text style={styles.sectionTitle}>
          Trip Visibility
        </Text>

        <CheckboxRow
          label="Do you want to publish your trip?"
          checked={publishTrip}
          onPress={() => setPublishTrip(!publishTrip)}
        />

        <View style={{ height: 140 }} />
      </ScrollView>

      {/* ===== FOOTER ===== */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => router.replace("/profile")}
        >
          <Text style={styles.footerText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.submitBtn,
            !canSubmit && styles.disabled,
          ]}
          disabled={!canSubmit}
          onPress={handleSubmit}
        >
          <Text style={styles.submitText}>
            Submit
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= COMPONENTS ================= */

const OptionCard = ({ label, active, icon, onPress }) => (
  <TouchableOpacity
    style={[
      styles.optionCard,
      active && styles.activeCard,
    ]}
    onPress={onPress}
  >
    <Ionicons
      name={icon}
      size={26}
      color={active ? "#5F7F73" : "#9CA3AF"}
    />
    <Text style={styles.optionText}>{label}</Text>
  </TouchableOpacity>
);

const CheckboxRow = ({ label, checked, onPress }) => (
  <TouchableOpacity
    style={[
      styles.checkboxRow,
      checked && styles.activeCard,
    ]}
    onPress={onPress}
  >
    <View
      style={[
        styles.checkbox,
        checked && styles.checkboxChecked,
      ]}
    >
      {checked && (
        <Ionicons
          name="checkmark"
          size={14}
          color="#FFF"
        />
      )}
    </View>
    <Text style={styles.checkboxText}>{label}</Text>
  </TouchableOpacity>
);

const Divider = () => <View style={styles.divider} />;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },

  header: {
    backgroundColor: "#5F7F73",
    paddingTop:
      Platform.OS === "ios" ? 60 : StatusBar.currentHeight,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "700",
  },

  content: { padding: 30 },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  loadingText: { color: "#6B7280" },
  errorText: { color: "#DC2626" },

  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFF",
    marginBottom: 12,
  },
  activeCard: {
    borderColor: "#5F7F73",
    backgroundColor: "#F1F5F3",
  },
  optionText: { fontSize: 16 },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFF",
    marginBottom: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#9CA3AF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#5F7F73",
    borderColor: "#5F7F73",
  },
  checkboxText: { fontSize: 16 },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 20,
  },

  locationCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  locationImage: { width: "100%", height: 140 },

  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#5F7F73",
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFF", fontWeight: "700" },

  locationContent: { padding: 16 },
  locationName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: { color: "#6B7280" },

  rateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  rateLabel: { fontWeight: "600" },
  starsRow: { flexDirection: "row", gap: 4 },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 12,
    padding: 16,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  submitBtn: {
    flex: 1,
    backgroundColor: "#5F7F73",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  footerText: { fontWeight: "600" },
  submitText: { color: "#FFF", fontWeight: "700" },
  disabled: { opacity: 0.5 },
});
