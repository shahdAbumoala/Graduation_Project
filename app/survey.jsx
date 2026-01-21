import React, { useState, useEffect } from "react";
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

export default function TripSurvey() {
  const router = useRouter();
  const { planId, cityID, tripType } = useLocalSearchParams();

  /* ===== STATE ===== */
  const [tripCompleted, setTripCompleted] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [locationRatings, setLocationRatings] = useState({});
  const [publishTrip, setPublishTrip] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const [titleError, setTitleError] = useState(false);

  /* ===== HOOKS ===== */
  const { data: problemOptions } = useProblemTypes();
  const { data: locations, loading: locationsLoading } =
    useSurveyLocations(planId);

  const { updateLocationsRating, loading: ratingLoading } =
    useUpdateLocationsRating();
  const { publishTripPlan, loading: publishLoading } =
    usePublishTripPlan();

  const { updateAnsweredSurveys } = useUpdateAnsweredSurveys();
  const { updateFinishedTrips } = useUpdateFinishedTrips();
  const { updateProblemsInReports } = useUpdateProblemsInReports();
  const { markSurveyAsAnswered } = useMarkSurveyAsAnswered();

  /* ===== DEFAULT TITLE ===== */
  useEffect(() => {
    if (publishTrip && tripTitle === "") {
      setTripTitle(`${cityID}_${tripType} trip plan`);
    }
  }, [publishTrip, cityID, tripType]);

  /* ===== HELPERS ===== */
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

  /* ===== SUBMIT ===== */
  const handleSubmit = async () => {
    // 1️⃣ Update location ratings
    if (Object.keys(locationRatings).length > 0) {
      await updateLocationsRating(locationRatings);
    }

    // 2️⃣ Update reports answered surveys
    await updateAnsweredSurveys();

    // 3️⃣ Update reports finished trips
    if (tripCompleted !== null) {
      await updateFinishedTrips(tripCompleted);
    }

    // 4️⃣ Update reports problems
    if (selectedProblems.length > 0) {
      await updateProblemsInReports(selectedProblems);
    }

    // 5️⃣ Mark survey as answered
    await markSurveyAsAnswered(planId);

    // 6️⃣ Publish trip
    if (publishTrip) {
      if (!tripTitle.trim()) {
        setTitleError(true);
        return;
      }
      await publishTripPlan(planId, tripTitle);
    }

    router.replace("/registered_profile");
  };


  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#5F7F73" />

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Trip Survey</Text>
        </View>

        {/* CONTENT */}
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Trip Completion */}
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

          {!locationsLoading &&
            locations.map((loc, index) => (
              <View key={loc.location_id} style={styles.locationCard}>
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
                  }}
                  style={styles.locationImage}
                />

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{index + 1}</Text>
                </View>

                <View style={styles.locationContent}>
                  <Text style={styles.locationName}>{loc.name}</Text>

                  <View style={styles.rateRow}>
                    <Text style={styles.rateLabel}>Rate:</Text>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity
                          key={star}
                          onPress={() =>
                            rateLocation(loc.location_id, star)
                          }
                        >
                          <Ionicons
                            name={
                              (locationRatings[loc.location_id] || 0) >= star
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
                style={[
                  styles.input,
                  titleError && { borderColor: "#DC2626" },
                ]}
              />
            </>
          )}

          {/* FOOTER INSIDE SCROLL */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => router.replace("/registered_profile")}
            >
              <Text style={styles.footerText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!canSubmit ||
                  ratingLoading ||
                  publishLoading) &&
                  styles.disabled,
              ]}
              disabled={!canSubmit || ratingLoading || publishLoading}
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
    style={[styles.checkboxRow, checked && styles.activeCard]}
    onPress={onPress}
  >
    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
      {checked && (
        <Ionicons name="checkmark" size={14} color="#FFF" />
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
    paddingTop: Platform.OS === "ios" ? 60 : StatusBar.currentHeight,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  headerTitle: { color: "#FFF", fontSize: 24, fontWeight: "700" },

  content: { padding: 30, paddingBottom: 20 },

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

  divider: { height: 1, backgroundColor: "#c8cdd7", marginVertical: 25 },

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

  rateRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  rateLabel: { fontWeight: "600" },
  starsRow: { flexDirection: "row", gap: 4 },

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
    marginTop: 40,
    marginBottom: 25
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
  footerText: { fontWeight: "600" },
  submitText: { color: "#FFF", fontWeight: "700" },
  disabled: { opacity: 0.5 },
});
