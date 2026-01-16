import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useLogout } from "../hooks/authentication/useLogout";

export default function ProfileSetting() {
  const { logout } = useLogout();
  const navigation = useNavigation();
  const router = useRouter();

  /* UI-only state */
  const [isDark, setIsDark] = useState(true);
  const [language, setLanguage] = useState("ar");

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Back */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color="#5B654E" />
      </TouchableOpacity>

      {/* Title */}
      <Text style={styles.title}>Profile Setting</Text>

      {/* User Info */}
      <View style={styles.profileCard}>
        <Image
          source={require("../assets/img/avatarImage.jpg")}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>Abdullah Omar</Text>
      </View>

      {/* ⚙️ Settings */}
      <View style={styles.settingsList}>
        {/* Edit Profile */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push("/EditProfile")}
        >
          <Text style={styles.settingText}>Edit Profile</Text>
        </TouchableOpacity>

        {/* Reset Password */}
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push("/ForgotPassword")}
        >
          <Text style={styles.settingText}>Reset Password</Text>
        </TouchableOpacity>

        {/* 🌙 Appearance */}
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingTitle}>Appearance</Text>
            <Text style={styles.settingSub}>
              {isDark ? "Dark Mode" : "Light Mode"}
            </Text>
          </View>

          <Switch
            value={isDark}
            onValueChange={() => setIsDark(!isDark)}
            trackColor={{ false: "#E5E7EB", true: "#5B7357" }}
            thumbColor="#fff"
          />
        </View>

        {/* 🌍 Language */}
        <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
          <View>
            <Text style={styles.settingTitle}>Language</Text>
            <Text style={styles.settingSub}>
              {language === "ar" ? "Arabic" : "English"}
            </Text>
          </View>

          <View style={styles.langGroup}>
            <TouchableOpacity
              style={[
                styles.langButton,
                language === "en" && styles.langActive,
              ]}
              onPress={() => setLanguage("en")}
            >
              <Text
                style={[
                  styles.langText,
                  language === "en" && styles.langTextActive,
                ]}
              >
                EN
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.langButton,
                language === "ar" && styles.langActive,
              ]}
              onPress={() => setLanguage("ar")}
            >
              <Text
                style={[
                  styles.langText,
                  language === "ar" && styles.langTextActive,
                ]}
              >
                AR
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 🚪 Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },
  title: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 60,
  },
  profileCard: {
    flexDirection: "row",
    backgroundColor: "#5B7357",
    borderRadius: 10,
    alignItems: "center",
    padding: 12,
    marginTop: 30,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  profileName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 15,
  },
  settingsList: {
    backgroundColor: "#fff",
    marginTop: 25,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  settingItem: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },

  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  settingSub: {
    fontSize: 13,
    color: "#5B7357",
    marginTop: 2,
  },
  langGroup: {
    flexDirection: "row",
  },
  langButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#F3F4F6",
    marginLeft: 6,
  },
  langActive: {
    backgroundColor: "#5B7357",
  },
  langText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  langTextActive: {
    color: "#fff",
  },

  logoutButton: {
    backgroundColor: "#5B7357",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 40,
    marginBottom: 40,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
