import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  StatusBar,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  Alert, // ✅ ADDED
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";

import { useProblemTypes } from "../hooks/surveys/needed_data/useProblemTypes";
import { useSurveyLocations } from "../hooks/surveys/needed_data/useSurveyLocations";

import { useUpdateLocationsRating } from "../hooks/surveys/useUpdateLocationsRating";
import { usePublishTripPlan } from "../hooks/surveys/usePublishTripPlan";
import { useUpdateAnsweredSurveys } from "../hooks/surveys/useUpdateAnsweredSurveys";
import { useUpdateFinishedTrips } from "../hooks/surveys/useUpdateFinishedTrips";
import { useUpdateProblemsInReports } from "../hooks/surveys/useUpdateProblemsInReports";
import { useMarkSurveyAsAnswered } from "../hooks/surveys/useMarkSurveyAsAnswered";
import { useComputeTripRating } from "../hooks/surveys/useComputeTripRating";

import { useAuth } from "../context/authContext";
import { API_URL } from "../constants/api";

/* ================= MAIN ================= */

export default function TripSurvey() {
  const router = useRouter();
  const { planId, cityID, tripType } = useLocalSearchParams();
  const { user } = useAuth();

  /* STATE */
  const [tripCompleted, setTripCompleted] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [locationRatings, setLocationRatings] = useState({});
  const [publishTrip, setPublishTrip] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const [titleError, setTitleError] = useState(false);
  const [activeDayId, setActiveDayId] = useState(null);

  /* DATA */
  const { data: problemOptions = [] } = useProblemTypes();
  const { data: days = [], loading } = useSurveyLocations(planId);

  /* ACTION HOOKS */
  const { updateLocationsRating } = useUpdateLocationsRating();
  const { publishTripPlan } = usePublishTripPlan();
  const { updateAnsweredSurveys } = useUpdateAnsweredSurveys();
  const { updateFinishedTrips } = useUpdateFinishedTrips();
  const { updateProblemsInReports } = useUpdateProblemsInReports();
  const { markSurveyAsAnswered } = useMarkSurveyAsAnswered();
  const { computeTripRating } = useComputeTripRating();

  /* DEFAULT TITLE */
  useEffect(() => {
    if (publishTrip && !tripTitle) {
      setTripTitle(`${cityID}_${tripType} trip plan`);
    }
  }, [publishTrip]);

  /* AUTO SELECT FIRST DAY */
  useEffect(() => {
    if (days.length > 0 && !activeDayId) {
      setActiveDayId(days[0].day_id);
    }
  }, [days]);

  /* HELPERS */
  const toggleProblem = (id) => {
    setSelectedProblems((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const rateLocation = (id, rating) => {
    setLocationRatings((prev) => ({ ...prev, [id]: rating }));
  };

  const canSubmit =
    tripCompleted !== null ||
    selectedProblems.length > 0 ||
    Object.keys(locationRatings).length > 0 ||
    publishTrip;

  const getLocationImage = (loc) => {
    if (loc.photo_url) return loc.photo_url;
    if (loc.photo_reference) {
      return `${API_URL}/photos?ref=${loc.photo_reference}&maxWidth=800`;
    }
    return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    // ✅ EARLY VALIDATION (prevents computeTripRating error)
    if (publishTrip && !tripTitle.trim()) {
      setTitleError(true);
      Alert.alert(
        "Title Required",
        "Please enter a title for the trip before publishing."
      );
      return;
    }

    try {
      if (Object.keys(locationRatings).length > 0) {
        await updateLocationsRating(locationRatings);
      }

      await updateAnsweredSurveys();

      if (tripCompleted !== null) {
        await updateFinishedTrips(tripCompleted);
      }

      if (selectedProblems.length > 0) {
        await updateProblemsInReports(selectedProblems);
      }

      await computeTripRating({
        plan_id: planId,
        user_id: user.userId,
        locationRatings,
        selectedProblems,
      });

      await markSurveyAsAnswered(planId);

      if (publishTrip) {
        await publishTripPlan(planId, tripTitle.trim());
      }

      router.replace("/(dashboard)/profile");
    } catch (err) {
      Alert.alert(
        "Submission Failed",
        "Something went wrong while submitting the survey. Please try again."
      );
    }
  };

  const activeDay = days.find((d) => d.day_id === activeDayId);

  /* ================= UI ================= */

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={20}
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#5B7357" />

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <Text style={styles.headerTitle}>Trip Survey</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Trip Completed */}
          <Text style={styles.sectionTitle}>Did you finish your trip plan?</Text>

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

          {/* Problems */}
          <Text style={styles.sectionTitle}>Check the faced problems</Text>

          {problemOptions.map((p) => (
            <CheckboxRow
              key={p.id}
              label={p.label}
              checked={selectedProblems.includes(p.id)}
              onPress={() => toggleProblem(p.id)}
            />
          ))}

          <Divider />

          {/* Locations */}
          <Text style={styles.sectionTitle}>Rate Your Trip Locations</Text>

          {!loading && days.length > 0 && (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysRow}>
                {days.map((day, index) => (
                  <TouchableOpacity
                    key={day.day_id}
                    style={[
                      styles.dayButton,
                      activeDayId === day.day_id && styles.dayButtonActive,
                    ]}
                    onPress={() => setActiveDayId(day.day_id)}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        activeDayId === day.day_id && styles.dayTextActive,
                      ]}
                    >
                      Day {index + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {activeDay?.locations.map((loc, index) => (
                <View key={loc.location_id} style={styles.locationCard}>
                  <Image source={{ uri: getLocationImage(loc) }} style={styles.locationImage} />

                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{index + 1}</Text>
                  </View>

                  <View style={styles.locationContent}>
                    <Text style={styles.locationName}>{loc.name}</Text>

                    <View style={styles.rateRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity
                          key={star}
                          onPress={() => rateLocation(loc.location_id, star)}
                        >
                          <Ionicons
                            name={
                              (locationRatings[loc.location_id] || 0) >= star
                                ? "star"
                                : "star-outline"
                            }
                            size={26}
                            color={
                              (locationRatings[loc.location_id] || 0) >= star
                                ? "#FACC15"
                                : "#D1D5DB"
                            }
                          />
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}

          <Divider />

          {/* Publish */}
          <Text style={styles.sectionTitle}>Trip Visibility</Text>

          <CheckboxRow
            label="Do you want to publish your trip?"
            checked={publishTrip}
            onPress={() => setPublishTrip(!publishTrip)}
          />

          {publishTrip && (
            <>
              <Text style={styles.sectionTitle}>Enter a trip title</Text>
              <TextInput
                value={tripTitle}
                onChangeText={(t) => {
                  setTripTitle(t);
                  setTitleError(false);
                }}
                placeholder="Enter a trip title"
                style={[styles.input, titleError && { borderColor: "#DC2626" }]}
              />
            </>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => router.replace("/(dashboard)/profile")}
            >
              <Text style={styles.footerText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitBtn, !canSubmit && styles.disabled]}
              disabled={!canSubmit}
              onPress={handleSubmit}
            >
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

/* ================= COMPONENTS ================= */

const OptionCard = ({ label, active, icon, onPress }) => (
  <TouchableOpacity
    style={[styles.optionCard, active && styles.activeCard]}
    onPress={onPress}
  >
    <Ionicons name={icon} size={26} color={active ? "#5F7F73" : "#9CA3AF"} />
    <Text style={styles.optionText}>{label}</Text>
  </TouchableOpacity>
);

const CheckboxRow = ({ label, checked, onPress }) => (
  <TouchableOpacity
    style={[styles.checkboxRow, checked && styles.activeCard]}
    onPress={onPress}
  >
    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
      {checked && <Ionicons name="checkmark" size={14} color="#FFF" />}
    </View>
    <Text style={styles.checkboxText}>{label}</Text>
  </TouchableOpacity>
);

const Divider = () => <View style={styles.divider} />;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },

  header: {
    backgroundColor: "#5B7357",
    paddingTop: Platform.OS === "ios" ? 30 : StatusBar.currentHeight,
    height: Platform.OS === "ios" ? 110 : 100,
  },
  headerInner: { flex: 1, justifyContent: "center", alignItems: "center" },
  headerTitle: { color: "#FFF", fontSize: 24, fontWeight: "700" },

  content: { padding: 30, flexGrow: 1 },

  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },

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
  activeCard: { borderColor: "#5F7F73", backgroundColor: "#F1F5F3" },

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
  checkboxChecked: { backgroundColor: "#5F7F73", borderColor: "#5F7F73" },

  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 24 },

  daysRow: { flexDirection: "row", marginBottom: 20 },

  dayButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
    marginRight: 10,
  },
  dayButtonActive: { backgroundColor: "#5B7357" },
  dayText: { fontWeight: "700", color: "#374151" },
  dayTextActive: { color: "#FFF" },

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
    backgroundColor: "#5B7357",
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFF", fontWeight: "700" },

  locationContent: { padding: 16 },
  locationName: { fontSize: 16, fontWeight: "700", marginBottom: 6 },

  rateRow: { flexDirection: "row", gap: 6 },

  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#FFF",
    fontSize: 16,
    marginBottom: 12,
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 30,
    marginBottom: 30,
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
    backgroundColor: "#5B7357",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  submitText: { color: "#FFF", fontWeight: "700" },
  footerText: { fontWeight: "600" },

  disabled: { opacity: 0.5 },
});
