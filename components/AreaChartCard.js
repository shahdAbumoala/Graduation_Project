import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import Svg, { Path, Line, Text as SvgText } from "react-native-svg";

export default function AreaChartCard({ title, data }) {
  if (!data || data.length < 2) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const screenWidth = Dimensions.get("window").width;
  const chartWidth = screenWidth - 32; // responsive
  const chartHeight = 200;
  const padding = 30;

  const values = data.map(d => Number(d.value));
  const max = Math.max(...values);
  const stepX = (chartWidth - padding * 2) / (data.length - 1);

  const linePath = data
    .map((d, i) => {
      const x = padding + i * stepX;
      const y =
        chartHeight -
        padding -
        (values[i] / max) * (chartHeight - padding * 2);
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <Svg width={chartWidth} height={chartHeight}>
        {[0, 1, 2, 3, 4].map(i => (
          <Line
            key={`grid-${i}`}
            x1={padding}
            y1={padding + (i * (chartHeight - padding * 2)) / 4}
            x2={chartWidth - padding}
            y2={padding + (i * (chartHeight - padding * 2)) / 4}
            stroke="#E5E7EB"
            strokeDasharray="4"
          />
        ))}

        <Path
          d={`${linePath} L ${chartWidth - padding} ${
            chartHeight - padding
          } L ${padding} ${chartHeight - padding} Z`}
          fill="#93C5FD"
        />

        <Path
          d={linePath}
          fill="none"
          stroke="#2563EB"
          strokeWidth={2}
        />

        {data.map((d, i) => (
          <SvgText
            key={d.id ?? `label-${i}`}
            x={padding + i * stepX}
            y={chartHeight - 8}
            fontSize="10"
            textAnchor="middle"
          >
            {d.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 20
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    paddingVertical: 20
  }
});
