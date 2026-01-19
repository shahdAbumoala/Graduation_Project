import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import AreaChartCard from "../../../components/AreaChartCard";
import { useUsersActivity } from "../../../hooks/reports/useUsersActivity";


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

export default function UsersActivityReport() {
  const { activityData, fetchUsersActivity } = useUsersActivity();

  useEffect(() => {
    fetchUsersActivity();
  }, [fetchUsersActivity]);

  const safeData = activityData.map(item => ({
    label: item.label,
    value: Number(item.value)
  }));

  const dataWithChange = withMonthlyChange(safeData);
  const reversedData = [...dataWithChange].reverse();

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 30 }}>

      {/* CHART */}
      {safeData.length === 0 && (
        <Text style={styles.loadingText}>Loading activity data...</Text>
      )}

      {safeData.length > 1 && (
        <AreaChartCard
          title="Monthly Active Users"
          data={safeData}
        />
      )}

      {/* MONTHLY LIST */}
      {safeData.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 12 Months</Text>

          {reversedData.map(item => (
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
      )}
    </ScrollView>
  );
}

// styles
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    paddingHorizontal: 16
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
  },
  loadingText: {
    textAlign: "center",
    color: "#6B7280",
    marginVertical: 16
  }
});