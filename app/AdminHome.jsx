import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from "react-native";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedHeader from "../components/ThemedHeader";
import ThemedContent from "../components/ThemedContent";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import { Colors } from "../constants/Colors";
import { textStyles } from "../constants/textStyles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function AdminHome() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;
  const router = useRouter();

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      {/* ---------------- HEADER ---------------- */}
      <ThemedHeader
        showProfile={false}
        showSearch={false}
        showLogo = {true}
        headerText="Admin Home"
        profileName="Admin Home"
        customIcon={
          <Ionicons name="settings-outline" size={24} color="#fff" />
        }
        onIconPress={() => router.push("/ProfileSetting")}
        iconPosition="right"
      />

      {/* ---------------- CONTENT ---------------- */}
      <ThemedContent scrollable={true}>

        <Spacer size={10} />

        <ThemedText style={[textStyles.title, { color: theme.homeTitle, textAlign: "center" }]}>
          Welcome Abdallah
        </ThemedText>

        <Spacer size={6} />

        <ThemedText
          style={[
            textStyles.subtitle,
            {
              color: theme.label,
              textAlign: "center",
              marginHorizontal: 20,
            },
          ]}
        >
          Choose what you would like to do:
        </ThemedText>

        <Spacer size={25} />

        {/* ---------------- BUTTONS ---------------- */}

        {/* View Reports */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.card }]}
          onPress={() => router.push("/ViewReports")}
        >
          <ThemedText style={[textStyles.subtitle, { color: theme.homeTitle }]}>
            View Reports
          </ThemedText>
        </TouchableOpacity>

        {/* Block Users */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.card }]}
          onPress={() => router.push("/BlockUsers")}
        >
          <ThemedText style={[textStyles.subtitle, { color: theme.homeTitle }]}>
            Block Bad Registered Users
          </ThemedText>
        </TouchableOpacity>

        {/* Manage System Settings */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.card }]}
          onPress={() => router.push("/ManageSystemSettings")}
        >
          <ThemedText style={[textStyles.subtitle, { color: theme.homeTitle }]}>
            Manage System Settings
          </ThemedText>
        </TouchableOpacity>

        <Spacer size={20} />

      </ThemedContent>
    </ThemedViewSecond>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    width: "85%",
    alignSelf: "center",
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: "#4F6F46",
    alignItems: "center",
  },
});
