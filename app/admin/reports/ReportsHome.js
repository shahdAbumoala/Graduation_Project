import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

/* REPORT SCREENS */
import SurveyRelatedReport from "./SurveyRelatedReports";
import TripRelatedReport from "./TripRelatedReports";
import SystemGrowthReport from "./SystemGrowthReports";
import UsersActivityReport from "./UsersActivityReports";

export default function ReportsHome({ sidebarOpen }) {
  const [reportTab, setReportTab] = useState("Surveys");

  function renderReport() {
    switch (reportTab) {
      case "Trips":
        return <TripRelatedReport />;
      case "Growth":
        return <SystemGrowthReport />;
      case "Activity":
        return <UsersActivityReport />;
      default:
        return <SurveyRelatedReport />;
    }
  }

  if (sidebarOpen) return null;

  return (
    <View style={styles.container}>
      {/* REPORT CONTENT */}
      <View style={styles.content}>
        {renderReport()}
      </View>

      {/* BOTTOM TABS */}
      <View style={styles.bottomNav}>
        <ReportTab
          label="Surveys"
          icon="document"
          active={reportTab === "Surveys"}
          onPress={() => setReportTab("Surveys")}
        />
        <ReportTab
          label="Trips"
          icon="map"
          active={reportTab === "Trips"}
          onPress={() => setReportTab("Trips")}
        />
        <ReportTab
          label="Growth"
          icon="trending-up"
          active={reportTab === "Growth"}
          onPress={() => setReportTab("Growth")}
        />
        <ReportTab
          label="Activity"
          icon="pulse"
          active={reportTab === "Activity"}
          onPress={() => setReportTab("Activity")}
        />
      </View>
    </View>
  );
}

function ReportTab({ icon, label, active, onPress }) {
  return (
    <TouchableOpacity style={styles.tabItem} onPress={onPress}>
      <Ionicons
        name={icon}
        size={22}
        color={active ? "#2563EB" : "#9CA3AF"}
      />
      <Text style={[styles.tabLabel, active && styles.activeTab]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/* ===== STYLES ===== */

const styles = StyleSheet.create({
  container: { flex: 1 },

  content: {
    flex: 1,
    marginTop: 12
  },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 28 : 14,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#fff"
  },
  tabItem: { alignItems: "center" },
  tabLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4
  },
  activeTab: {
    color: "#2563EB",
    fontWeight: "700"
  }
});

