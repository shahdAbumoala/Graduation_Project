import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function TripSurveyScreen() {
  const [completed, setCompleted] = useState(null); // "yes" | "no"
  const [selectedProblems, setSelectedProblems] = useState([]);

  // later comes from system_settings.problem_types
  const problems = ["Heavy Traffic", "Bad Weather"];

  const toggleProblem = (problem) => {
    setSelectedProblems((prev) =>
      prev.includes(problem)
        ? prev.filter(p => p !== problem)
        : [...prev, problem]
    );
  };

  return (
    <ScrollView style={styles.container}>
      
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Trip Survey</Text>
      </View>

      {/* ===== QUESTION 1 ===== */}
      <Text style={styles.question}>Did you complete your trip plan?</Text>

      <SurveyOption
        label="Yes, I completed it"
        icon="checkmark-circle"
        color="#16A34A"
        active={completed === "yes"}
        onPress={() => setCompleted("yes")}
      />

      <SurveyOption
        label="No, I didn't"
        icon="close-circle"
        color="#EF4444"
        active={completed === "no"}
        onPress={() => setCompleted("no")}
      />

      {/* ===== QUESTION 2 (ONLY IF NOT COMPLETED) ===== */}
      {completed === "no" && (
        <>
          <Text style={styles.question}>What problems did you face?</Text>

          {problems.map(problem => (
            <CheckboxItem
              key={problem}
              label={problem}
              checked={selectedProblems.includes(problem)}
              onPress={() => toggleProblem(problem)}
            />
          ))}
        </>
      )}

      {/* ===== SUBMIT ===== */}
      <TouchableOpacity style={styles.submitBtn}>
        <Text style={styles.submitText}>Submit Survey</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

function SurveyOption({ label, icon, color, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.optionCard,
        active && { borderColor: color, backgroundColor: `${color}10` }
      ]}
    >
      <Ionicons name={icon} size={28} color={color} />
      <Text style={styles.optionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function CheckboxItem({ label, checked, onPress }) {
  return (
    <TouchableOpacity
      style={[
        styles.checkboxCard,
        checked && styles.checkboxActive
      ]}
      onPress={onPress}
    >
      <Ionicons
        name={checked ? "checkbox" : "square-outline"}
        size={22}
        color={checked ? "#2563EB" : "#6B7280"}
      />
      <Text style={styles.checkboxText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB"
  },

  header: {
    backgroundColor: "#1D4ED8",
    padding: 18
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800"
  },

  question: {
    fontSize: 18,
    fontWeight: "700",
    margin: 16
  },

  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  optionText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "600"
  },

  checkboxCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  checkboxActive: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF"
  },
  checkboxText: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "500"
  },

  submitBtn: {
    backgroundColor: "#16A34A",
    margin: 20,
    padding: 16,
    borderRadius: 14,
    alignItems: "center"
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800"
  }
});