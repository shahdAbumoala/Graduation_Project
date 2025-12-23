import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import PieChartCard from "../../components/PieChartCard";
import { useTripReports } from "../../hooks/reports/useTripReports";

const COLORS = [
  "#4F7CAC",
  "#6FB3A2",
  "#F2B705",
  "#E07A5F",
  "#9D79BC",
  "#F4A261",
  "#84A59D",
  "#B56576"
];

export default function TripRelatedReport() {
  const { data, fetchTripReports } = useTripReports();

  useEffect(() => {
    fetchTripReports();
  }, [fetchTripReports]);

  if (!data) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading trip reports...</Text>
      </View>
    );
  }

  const travelerTypes = data.travelerTypes || {};
  const destinations = data.destinations || {};
  const tripTypes = data.tripTypes || {};

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 30 }}>

      {/* SUMMARY CARD */}
      <View style={styles.statsRow}>
        <SummaryCard
          title="Trip Types"
          value={Object.keys(tripTypes).length}
        />
        <SummaryCard
          title="Destinations"
          value={Object.keys(destinations).length}
        />
        <SummaryCard
          title="Member Types"
          value={Object.keys(travelerTypes).length}
        />
      </View>

      {/* TRAVELER TYPES */}
      {Object.keys(travelerTypes).length > 0 && (
        <PieChartCard
          title="Member Types"
          data={Object.entries(travelerTypes).map(([k, v], i) => ({
            label: k,
            value: Number(v),
            color: COLORS[i % COLORS.length],
            icon: "person"
          }))}
        />
      )}

      {/* DESTINATIONS */}
      {Object.keys(destinations).length > 0 && (
        <PieChartCard
          title="Destinations"
          data={Object.entries(destinations).map(([k, v], i) => ({
            label: k,
            value: Number(v),
            color: COLORS[i % COLORS.length],
            icon: "location"
          }))}
        />
      )}

      {/* TRIP TYPES */}
      {Object.keys(tripTypes).length > 0 && (
        <PieChartCard
          title="Trip Types"
          data={Object.entries(tripTypes).map(([k, v], i) => ({
            label: k,
            value: Number(v),
            color: COLORS[i % COLORS.length],
            icon: "briefcase"
          }))}
        />
      )}
    </ScrollView>
  );
}

function SummaryCard({ title, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statTitle} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

// styles
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    paddingHorizontal: 16
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center"
  },
  statTitle: {
    color: "#6B7280",
    marginBottom: 6,
    fontSize: 13,
    textAlign: "center"
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800"
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F7FB"
  },
  loadingText: {
    color: "#6B7280",
    fontSize: 16
  }
});
