import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import PieChartCard from "../../../components/PieChartCard";
import { useSurveyReports } from "../../../hooks/reports/useSurveyReports";

export default function SurveyRelatedReport() {
  // Note: Lines from 8 to 12 give us the needed data
  const { data, fetchSurveyReports } = useSurveyReports();
  // fetch data
  useEffect(() => {
    fetchSurveyReports();
  }, []);



  // data not loaded yet
  if (!data) return null;

  // get the top section values
  const totalProblems = Object.values(data.problems).reduce((a, b) => a + b, 0);
  const answeredPercentage = (data.answered.yes / (data.answered.yes + data.answered.no)) * 100;
  const completedPercentage = (data.finished.yes / (data.finished.yes + data.finished.no)) * 100;

  return (
    <ScrollView style={styles.page}>
      {/* SUMMARY CARD */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Surveys</Text>
          <Text style={styles.statValue}>
            {answeredPercentage.toFixed(1)}%
          </Text>
          <Text style={[styles.statLabel, { color: "#14B86A" }]}>
            Answered
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Trips</Text>
          <Text style={styles.statValue}>
            {completedPercentage.toFixed(1)}%
          </Text>
          <Text style={[styles.statLabel, { color: "#2563EB" }]}>
            Completed
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Issues</Text>
          <Text style={styles.statValue}>{totalProblems}</Text>
          <Text style={[styles.statLabel, { color: "#F97316" }]}>
            Posted
          </Text>
        </View>
      </View>

      {/* PIE CHARTS */}
      <PieChartCard
        title="Survey Responses"
        data={[
          {
            label: "Answered",
            value: data.answered.yes,
            color: "#14B86A",
            icon: "checkmark-circle"
          },
          {
            label: "Not Answered",
            value: data.answered.no,
            color: "#EF4444",
            icon: "close-circle"
          }
        ]}
      />

      <PieChartCard
        title="Trip Completion"
        data={[
          {
            label: "Completed",
            value: data.finished.yes,
            color: "#14B86A",
            icon: "checkmark-circle"
          },
          {
            label: "Not Completed",
            value: data.finished.no,
            color: "#EF4444",
            icon: "close-circle"
          }
        ]}
      />

      {/* PROBLEMS LIST */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reported Problems</Text>

        {Object.entries(data.problems).map(([k, v]) => (
          <View key={k} style={styles.row}>
            <Text>{k}</Text>
            <Text>{((v / totalProblems) * 100).toFixed(1)}%</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// styles
const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F6F7FB"
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24
  },

  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },

  statTitle: {
    color: "#6B7280",
    marginBottom: 12
  },

  statValue: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 6
  },

  statLabel: {
    fontWeight: "700"
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8
  }
});