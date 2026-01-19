import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/authContext";
import { useLogout } from "../../hooks/authentication/useLogout";

/* PAGES */
import ReportsHome from "./reports/ReportsHome";
import SystemSettings from "./system_setting";
import BadUsers from "./get_rid_of_bad_users";

export default function AdminHome() {
  const { user } = useAuth();
  const { logout } = useLogout();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState("reports"); 
  // reports | settings | badUsers

  function getTitle() {
    if (page === "settings") return "Manage System Settings";
    if (page === "badUsers") return "Get Rid of Bad Users";
    return "System Reports";
  }

  function renderPage() {
    if (page === "settings") return <SystemSettings />;
    if (page === "badUsers") return <BadUsers />;
    return <ReportsHome sidebarOpen={sidebarOpen} />;
  }

  return (
    <View style={styles.container}>
      {/* ===== HEADER ===== */}
      <SafeAreaView style={styles.safeHeader}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setSidebarOpen(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu" size={26} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{getTitle()}</Text>
        </View>
      </SafeAreaView>

      {/* ===== BODY ===== */}
      <View style={styles.body}>
        {!sidebarOpen && (
          <View style={styles.content}>{renderPage()}</View>
        )}

        {sidebarOpen && (
          <View style={styles.sidebarOverlay}>
            <View style={styles.sidebar}>

              {/* ===== MENU ===== */}
              <View>
                <SidebarItem
                  icon="stats-chart"
                  label="View Reports"
                  onPress={() => {
                    setPage("reports");
                    setSidebarOpen(false);
                  }}
                />
                <SidebarItem
                  icon="settings"
                  label="Manage System Settings"
                  onPress={() => {
                    setPage("settings");
                    setSidebarOpen(false);
                  }}
                />
                <SidebarItem
                  icon="ban"
                  label="Get Rid of Bad Users"
                  onPress={() => {
                    setPage("badUsers");
                    setSidebarOpen(false);
                  }}
                />
              </View>

              {/* ===== FOOTER ===== */}
              <View>
                {/* ADMIN INFO */}
                <View style={styles.sidebarFooter}>
                  <Ionicons
                    name="person-circle-outline"
                    size={28}
                    color="#6B7280"
                  />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.adminName}>
                      {user?.name || "Admin"}
                    </Text>
                    <Text style={styles.adminEmail}>
                      {user?.email}
                    </Text>
                  </View>
                </View>

                {/* 🚪 LOGOUT */}
                <TouchableOpacity
                  style={styles.logoutButton}
                  onPress={logout}
                >
                  <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
              </View>

            </View>

            {/* close overlay */}
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setSidebarOpen(false)}
            />
          </View>
        )}
      </View>
    </View>
  );
}

function SidebarItem({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.sidebarItem} onPress={onPress}>
      <Ionicons name={icon} size={20} />
      <Text style={styles.sidebarText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7FB" },

  safeHeader: { backgroundColor: "#fff" },
  header: {
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB"
  },
  menuBtn: { position: "absolute", left: 16 },
  headerTitle: { fontSize: 18, fontWeight: "800" },

  body: { flex: 1 },
  content: { flex: 1 },

  sidebarOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#00000010"
  },

  sidebar: {
    width: 260,
    backgroundColor: "#fff",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
    paddingTop: 20,
    paddingBottom: 20,
    justifyContent: "space-between"
  },

  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16
  },
  sidebarText: { marginLeft: 12, fontWeight: "600" },

  sidebarFooter: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    padding: 16,
    flexDirection: "row",
    alignItems: "center"
  },

  adminName: { fontWeight: "700", fontSize: 14 },
  adminEmail: { fontSize: 12, color: "#6B7280" },

  /* LOGOUT */
  logoutButton: {
    backgroundColor: "#5B7357",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 10
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600"
  }
});
