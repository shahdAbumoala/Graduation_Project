import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

function getCoordinatesForPercent(percent) {
  const x = Math.cos(2 * Math.PI * percent);
  const y = Math.sin(2 * Math.PI * percent);
  return [x, y];
}

function PieSlice({ startPercent, endPercent, color }) {
  const [startX, startY] = getCoordinatesForPercent(startPercent);
  const [endX, endY] = getCoordinatesForPercent(endPercent);
  const largeArcFlag = endPercent - startPercent > 0.5 ? 1 : 0;

  const pathData = `
    M 0 0
    L ${startX} ${startY}
    A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}
    Z
  `;

  return <Path d={pathData} fill={color} />;
}

export default function PieChartCard({ title, data }) {
  const total = data.reduce((s, i) => s + i.value, 0);
  let cumulative = 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <Svg width={200} height={200} viewBox="-1 -1 2 2">
        <G rotation="-90">
          {data.map((item, i) => {
            const start = cumulative / total;
            const end = (cumulative + item.value) / total;
            cumulative += item.value;

            return (
              <PieSlice
                key={i}
                startPercent={start}
                endPercent={end}
                color={item.color}
              />
            );
          })}
        </G>
      </Svg>

      {data.map(item => {
        const pct = ((item.value / total) * 100).toFixed(1);
        return (
          <View key={item.label} style={styles.legendRow}>
            <View style={styles.legendLeft}>
              <Ionicons name={item.icon} size={20} color={item.color} />
              <Text>{item.label}</Text>
            </View>
            <Text>{item.value} ({pct}%)</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16
  },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8
  },
  legendLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  }
});