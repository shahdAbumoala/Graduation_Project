import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AreaChartCard from "../../components/AreaChartCard";
import { useSystemGrowth } from "../../hooks/reports/useSystemGrowth";


function withMonthlyChange(data) {
  return data.map((item, index) => {
    if (index === 0) return { ...item, change: null };
    const prev = data[index - 1].value;
    return {
      ...item,
      change: ((item.value - prev) / prev) * 100
    };
  });
}

export default function SystemGrowthReport() {
  const {
    growthData,
    totalUsers,
    lastYearUsers,
    lastMonthUsers,
    loading,
    fetchSystemGrowth
  } = useSystemGrowth();

  useEffect(() => {
    fetchSystemGrowth();
  }, [fetchSystemGrowth]);

  const dataWithChange = withMonthlyChange(growthData);
  const reversedData = [...dataWithChange].reverse();

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 30 }}>

      {/* TOP METRICS */}
      <View style={styles.statsRow}>
        <SummaryCard
          title="Total Users"
          value={totalUsers}
          icon="people"
          color="#2563EB"
        />
        <SummaryCard
          title="Last Month"
          value={lastMonthUsers}
          icon="person-add"
          color="#16A34A"
        />
        <SummaryCard
          title="Last Year"
          value={lastYearUsers}
          icon="person-add"
          color="#9333EA"
        />
      </View>

      {/* CHART */}
      <AreaChartCard
        title="Monthly User Registrations"
        data={growthData}
        loading={loading}
      />

      {/* MONTHLY LIST */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Last 12 Months</Text>

        {loading && (
          <Text style={{ color: "#6B7280", textAlign: "center" }}>
            Loading data...
          </Text>
        )}

        {!loading &&
          reversedData.map(item => (
            <View key={item.label} style={styles.row}>
              <Text style={styles.month}>{item.label}</Text>

              <View style={styles.right}>
                <Text style={styles.users}>{item.value} users</Text>

                {item.change !== null && (
                  <Text
                    style={[
                      styles.change,
                      item.change >= 0 ? styles.up : styles.down
                    ]}
                  >
                    {item.change >= 0 ? "+" : ""}
                    {item.change.toFixed(1)}%
                  </Text>
                )}
              </View>
            </View>
          ))}
      </View>
    </ScrollView>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={26} color={color} />
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>
        {value?.toLocaleString()}
      </Text>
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
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  statTitle: {
    marginTop: 8,
    color: "#6B7280"
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 6
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9"
  },
  month: {
    fontWeight: "600"
  },
  right: {
    alignItems: "flex-end"
  },
  users: {
    fontWeight: "700"
  },
  change: {
    marginTop: 2,
    fontSize: 13
  },
  up: {
    color: "#16A34A"
  },
  down: {
    color: "#DC2626"
  }
});