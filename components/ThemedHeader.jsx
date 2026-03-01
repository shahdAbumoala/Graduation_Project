import React from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useLanguage } from "../i18n/LanguageProvider";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import ThemedText from "./ThemedText";
import ThemedTextView from "./ThemedTextView";

export default function ThemedHeader({
  showLogo = true,
  showProfile = false,
  profileName = "Guest",
  profileEmail = "",
  profileImage,
  headerText = "",
  showAuthLinks = false,
  onLoginPress = null,
  onSignupPress = null,
  customIcon = null,
  onIconPress = null,
  iconPosition = "right",
  showSearch = false,
}) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;
  const router = useRouter();
  const { lang } = useLanguage();
  const { t } = useTranslation();

  const handleLogin = () => {
    if (onLoginPress) return onLoginPress();
    router.push("/login");
  };

  const handleSignup = () => {
    if (onSignupPress) return onSignupPress();
    router.push("/sign_up");
  };

  return (
    <View style={[styles.header, { backgroundColor: theme.background }]}>

      {/* AUTH LINKS (GUEST ONLY) */}
      {showAuthLinks && (
        <View
          style={[
            styles.authContainer,
            lang === "ar" ? { left: 20 } : { right: 20 },
          ]}
        >
          <TouchableOpacity onPress={handleLogin}>
            <ThemedText style={styles.authText}>
              {t("login") || "Login"}
            </ThemedText>
          </TouchableOpacity>

          <ThemedText style={{ color: "#fff", marginHorizontal: 6 }}>/</ThemedText>

          <TouchableOpacity onPress={handleSignup}>
            <ThemedText style={styles.authText}>
              {t("signup_title") || "Sign up"}
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* CUSTOM ICON */}
      {customIcon && (
        <TouchableOpacity
          onPress={onIconPress}
          style={[
            styles.customIconContainer,
            iconPosition === "left" ? { left: 20 } : { right: 20 },
          ]}
        >
          {customIcon}
        </TouchableOpacity>
      )}

      {/* PROFILE (REGISTERED USER) */}
      {showProfile ? (
        <View
          style={[
            styles.profileRow,
            lang === "ar" && { flexDirection: "row-reverse" },
          ]}
        >
          <Image
            source={
              profileImage
                ? profileImage
                : require("../assets/img/avatarImage.jpg")
            }
            style={styles.profileImage}
          />

          <View
            style={[
              styles.profileTextWrapper,
              lang === "ar"
                ? { marginLeft: 0, marginRight: 14, alignItems: "flex-end" }
                : { marginLeft: 14, marginRight: 0, alignItems: "flex-start" },
            ]}
          >
            <ThemedText
              style={[styles.profileEmail, { textAlign: lang === "ar" ? "right" : "left" }]}
              numberOfLines={1}
            >
              {profileEmail}
            </ThemedText>
            <ThemedText
              style={[styles.profileName, { textAlign: lang === "ar" ? "right" : "left" }]}
              numberOfLines={1}
            >
              {profileName}
            </ThemedText>
          </View>
        </View>
      ) : (
        <>
          {/* LOGO */}
          {showLogo && (
            <Image
              source={require("../assets/img/logoo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          )}

          {/* HEADER TEXT */}
          {headerText !== "" && (
            <ThemedText style={styles.headerText}>
              {headerText}
            </ThemedText>
          )}
        </>
      )}

      {/* SEARCH BAR */}
      {showSearch && (
        <View style={styles.searchWrapper}>
          <ThemedTextView
            type="search"
            placeholder={t("search_placeholder") || "Search..."}
          />
        </View>
      )}
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  header: {
    height: 130,
    justifyContent: "center",
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginBottom: -20,
    zIndex: 2,
    elevation: 2,
  },

  /* PROFILE */
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    flexShrink: 0,
  },
  profileTextWrapper: {
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
  },
  profileEmail: {
    fontSize: 15,
    color: "#E5E7EB",
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginTop: 2,
  },

  /* LOGO */
  logo: {
    width: 130,
    height: 130,
    alignSelf: "center",
  },

  headerText: {
    fontSize: 22,
    color: "#fff",
    marginTop: 6,
    textAlign: "center",
  },

  /* AUTH */
  authContainer: {
    position: "absolute",
    top: 12,
    flexDirection: "row",
    alignItems: "center",
    zIndex: 10,
  },
  authText: {
    fontSize: 13,
    textDecorationLine: "underline",
    color: "#fff",
  },

  /* SEARCH */
  searchWrapper: {
    width: "100%",
    marginTop: 14,
  },

  customIconContainer: {
    position: "absolute",
    top: 12,
    padding: 8,
    zIndex: 10,
  },
});