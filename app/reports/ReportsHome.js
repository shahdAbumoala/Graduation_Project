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
import UsersLevelsReport from "./UsersLevelsReports";
import SystemGrowthReport from "./SystemGrowthReports";
import UsersActivityReport from "./UsersActivityReports";


/* PLACEHOLDER SCREENS */
function ManageSettings() {
  return <Text style={styles.placeholder}>Manage System Settings</Text>;
}
function BadUsers() {
  return <Text style={styles.placeholder}>Get Rid of Bad Users</Text>;
}

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [section, setSection] = useState("Reports");
  const [reportTab, setReportTab] = useState("Surveys");

  function getTitle() {
    if (section === "Settings") return "Manage System Settings";
    if (section === "BadUsers") return "Get Rid of Bad Users";
    return `System Reports – ${reportTab}`;
  }

  function renderContent() {
    if (section === "Settings") return <ManageSettings />;
    if (section === "BadUsers") return <BadUsers />;

    switch (reportTab) {
      case "Trips":
        return <TripRelatedReport />;
      case "Levels":
        return <UsersLevelsReport />;
      case "Growth":
        return <SystemGrowthReport />;
      case "Activity":
        return <UsersActivityReport />;
      default:
        return <SurveyRelatedReport />;
    }
  }

  return (
    <View style={styles.container}>
      {/* ===== SAFE HEADER ONLY ===== */}
      <SafeAreaView style={styles.safeHeader}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setSidebarOpen(!sidebarOpen)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu" size={26} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>{getTitle()}</Text>
        </View>
      </SafeAreaView>

      {/* ===== BODY ===== */}
      <View style={styles.body}>
        {/* ===== SIDEBAR ===== */}
        {sidebarOpen && (
          <View style={styles.sidebar}>
            <SidebarItem
              icon="settings"
              label="Manage System Settings"
              onPress={() => {
                setSection("Settings");
                setSidebarOpen(false);
              }}
            />
            <SidebarItem
              icon="ban"
              label="Get Rid of Bad Users"
              onPress={() => {
                setSection("BadUsers");
                setSidebarOpen(false);
              }}
            />
            <SidebarItem
              icon="stats-chart"
              label="View Reports"
              onPress={() => {
                setSection("Reports");
                setSidebarOpen(false);
              }}
            />
          </View>
        )}

        {/* ===== CONTENT ===== */}
        <View style={styles.content}>{renderContent()}</View>
      </View>

      {/* ===== BOTTOM MENU (NO SAFE AREA) ===== */}
      {section === "Reports" && (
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
            label="Levels"
            icon="trophy"
            active={reportTab === "Levels"}
            onPress={() => setReportTab("Levels")}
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
      )}
    </View>
  );
}

/* ===== SMALL COMPONENTS ===== */

function SidebarItem({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.sidebarItem} onPress={onPress}>
      <Ionicons name={icon} size={20} />
      <Text style={styles.sidebarText}>{label}</Text>
    </TouchableOpacity>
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
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB"
  },

  /* HEADER */
  safeHeader: {
    backgroundColor: "#fff"
  },
  header: {
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#fff"
  },
  menuBtn: {
    position: "absolute",
    left: 16
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800"
  },

  /* BODY */
  body: {
    flex: 1,
    flexDirection: "row"
  },

  sidebar: {
    width: 240,
    backgroundColor: "#fff",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
    paddingTop: 20
  },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16
  },
  sidebarText: {
    marginLeft: 12,
    fontWeight: "600"
  },

  content: {
    flex: 1,
    marginTop: 12 // space between header and report
  },

  /* BOTTOM NAV */
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 28 : 14,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#fff"
  },
  tabItem: {
    alignItems: "center"
  },
  tabLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4
  },
  activeTab: {
    color: "#2563EB",
    fontWeight: "700"
  },

  placeholder: {
    padding: 20,
    fontSize: 18,
    fontWeight: "700"
  }
});
