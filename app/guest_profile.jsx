import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useLanguage } from "../i18n/LanguageProvider";
import { useTranslation } from "react-i18next";
import { useAppTheme } from "../context/ThemeProvider";

export default function GuestProfile() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { t } = useTranslation();
  const isRtl = lang === "ar";
  const { theme } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.contentbackground }]}>

      {/* Avatar */}
      <View style={styles.avatar}>
        <Ionicons name="person-outline" size={42} color="#fff" />
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: theme.title }]}>{t("guest_welcome")}</Text>

      {/* Subtitle */}
      <Text style={[styles.subtitle, { color: theme.subtitle }]}>{t("guest_subtitle")}</Text>


      {/* Features */}
      <View
        style={[
          styles.featureCard,
          {
            flexDirection: isRtl ? "row-reverse" : "row",
            backgroundColor: theme.contentbackground,
            borderColor: theme.placeholderBorderColor,
          },
        ]}
      >
        <Ionicons name="heart-outline" size={22} color={theme.accent} />
        <Text
          style={[
            styles.featureText,
            { color: theme.label, marginLeft: isRtl ? 0 : 12, marginRight: isRtl ? 12 : 0 },
          ]}
        >{t("guest_feature_save_plans")}</Text>
      </View>

      <View
        style={[
          styles.featureCard,
          {
            flexDirection: isRtl ? "row-reverse" : "row",
            backgroundColor: theme.contentbackground,
            borderColor: theme.placeholderBorderColor,
          },
        ]}
      >
        <Ionicons name="heart-outline" size={22} color="#5B7357" />
        <Text
          style={[
            styles.featureText,
            { color: theme.label, marginLeft: isRtl ? 0 : 12, marginRight: isRtl ? 12 : 0 },
          ]}
        >{t("guest_feature_save_favorites")}</Text>
      </View>

      <View
        style={[
          styles.featureCard,
          {
            flexDirection: isRtl ? "row-reverse" : "row",
            backgroundColor: theme.contentbackground,
            borderColor: theme.placeholderBorderColor,
          },
        ]}
      >
        <Ionicons name="heart-outline" size={22} color="#5B7357" />
        <Text
          style={[
            styles.featureText,
            { color: theme.label, marginLeft: isRtl ? 0 : 12, marginRight: isRtl ? 12 : 0 },
          ]}
        >{t("guest_feature_rate_publish")}</Text>
      </View>

      {/* Sign Up */}
      <TouchableOpacity
        style={styles.signupButton}
        onPress={() => router.push("/sign_up")}
      >
        <Text style={styles.signupText}>{t("signup_title")}</Text>
      </TouchableOpacity>

      {/* Login */}
      <TouchableOpacity
        style={[
          styles.loginButton,
          { backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
        ]}
        onPress={() => router.push("/login")}
      >
        <Text style={[styles.loginText, { color: theme.label }]}>{t("login")}</Text>
      </TouchableOpacity>

    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "flex-start",
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#5B7357",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 90,
    marginBottom: 5
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 8
  },

  subtitle: {
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20
  },

  featureCard: {
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    width: "100%",
    marginBottom: 12,
    borderWidth: 1,
  },

  featureText: {
    fontSize: 16,
    fontWeight: "600"
  },

  signupButton: {
    backgroundColor: "#4F6F46",
    borderRadius: 14,
    paddingVertical: 16,
    width: "100%",
    marginTop: 60,
    alignItems: "center"
  },

  signupText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700"
  },

  loginButton: {
    borderRadius: 14,
    paddingVertical: 16,
    width: "100%",
    marginTop: 12,
    alignItems: "center",
    borderWidth: 1,
    //borderColor: "#ff",
    //backgroundColor: "#fff"
  },

  loginText: {
    fontSize: 16,
    fontWeight: "600"
  }
});
