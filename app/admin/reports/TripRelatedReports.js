import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import PieChartCard from "../../../components/PieChartCard";
import { useTripReports } from "../../../hooks/reports/useTripReports";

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

  // ✅ CORRECT SHAPES
  const travelerTypes = data.travelerTypes || {};
  const destinations = data.destinations || [];
  const tripTypes = data.tripTypes || [];

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 30 }}>

      {/* SUMMARY CARD */}
      <View style={styles.statsRow}>
        <SummaryCard
          title="Trip Types"
          value={tripTypes.length}
        />
        <SummaryCard
          title="Destinations"
          value={destinations.length}
        />
        <SummaryCard
          title="Member Types"
          value={Object.keys(travelerTypes).length}
        />
      </View>

      {/* TRAVELER TYPES (OBJECT → entries) */}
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

      {/* DESTINATIONS (ARRAY → map) */}
      {destinations.length > 0 && (
        <PieChartCard
          title="Destinations"
          data={destinations.map((d, i) => ({
            label: d.label,
            value: Number(d.value),
            color: COLORS[i % COLORS.length],
            icon: "location"
          }))}
        />
      )}

      {/* TRIP TYPES (ARRAY → map) */}
      {tripTypes.length > 0 && (
        <PieChartCard
          title="Trip Types"
          data={tripTypes.map((t, i) => ({
            label: t.label,
            value: Number(t.value),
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

// styles (UNCHANGED)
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

