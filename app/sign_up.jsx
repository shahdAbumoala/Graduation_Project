// Note: After sign up → go to verify-email ONLY
import { auth } from "../firebaseConfig";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";

import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Alert,
} from "react-native";

import { Colors } from "../constants/Colors";
import { ButtonStyles } from "../constants/ButtonStyles";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import { textStyles } from "../constants/textStyles";
import ThemedTextView from "../components/ThemedTextView";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../i18n/LanguageProvider";
import { Link, useRouter } from "expo-router";

/* ================= PASSWORD RULES ================= */
const isStrongPassword = (password) => {
  if (password.length < 8) return false;
  return (
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

export default function SignUp() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;

  const { lang } = useLanguage();
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");
  const [passwordStrong, setPasswordStrong] = useState(false);
  const [indicatorColor, setIndicatorColor] = useState("idle");

  /* ================= INDICATOR COLORS ================= */
  const colors = {
    idle: "#E0E0E0",
    weak: "red",
    strong: "#2ECC71",
  };

  /* ================= PASSWORD STRENGTH CHECK ================= */
  useEffect(() => {
    if (!password) {
      setIndicatorColor("idle");
      setPasswordStrong(false);
      return;
    }

    if (isStrongPassword(password)) {
      setIndicatorColor("strong");
      setPasswordStrong(true);
    } else {
      setIndicatorColor("weak");
      setPasswordStrong(false);
    }
  }, [password]);

  /* ================= SIGN UP HANDLER ================= */
  const handleSignUp = async () => {
    if (!name || !email || !password || !confirmedPassword) {
      Alert.alert("Error", "Fill all required fields");
      return;
    }

    if (!passwordStrong) {
      Alert.alert(
        "Weak password",
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }

    if (password !== confirmedPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await sendEmailVerification(credential.user);

      // ✅ Go ONLY to verify-email
      router.replace({
        pathname: "/verify-email",
        params: { name, email },
      });

    } catch (error) {
      switch (error.code) {
        case "auth/email-already-in-use":
          Alert.alert("Error", "Email already in use");
          break;
        case "auth/invalid-email":
          Alert.alert("Error", "Invalid email address");
          break;
        case "auth/weak-password":
          Alert.alert("Weak password", "Password must be at least 6 characters");
          break;
        default:
          Alert.alert("Error", "Something went wrong. Try again.");
          console.log("Signup error:", error);
      }
    }
  };

  /* ================= UI ================= */
  return (
    <ThemedView>

      <ThemedText style={[textStyles.title, { color: theme.title }]}>
        {t("signup_title")}
      </ThemedText>

      <ThemedText style={[textStyles.subtitle, { color: theme.subtitle }]}>
        {t("signup_subtitle")}
      </ThemedText>

      <Spacer />

      {/* Name */}
      <ThemedTextView
        label={t("name")}
        placeholder={t("enter_name")}
        value={name}
        onChangeText={setName}
      />

      {/* Email */}
      <ThemedTextView
        label={t("email")}
        placeholder={t("enter_email")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      {/* Password */}
      <View style={styles.passwordRow}>
        <View style={styles.inputWrapper}>
          <ThemedTextView
            label={t("password")}
            placeholder={t("enter_password")}
            value={password}
            onChangeText={setPassword}
            type="password"
          />
        </View>

        <View style={styles.indicatorWrapper}>
          <View
            style={[
              styles.circle,
              { borderColor: colors[indicatorColor] },
            ]}
          />
        </View>
      </View>

      {/* Confirm Password */}
      <ThemedTextView
        placeholder={t("enter_password_again")}
        value={confirmedPassword}
        onChangeText={setConfirmedPassword}
        type="confirmPassword"
      />

      {/* Create Account */}
      <ThemedButton style={ButtonStyles.primary} onPress={handleSignUp}>
        <Text>{t("create_account")}</Text>
      </ThemedButton>

      {/* Login */}
      <View
        style={[
          styles.row,
          { flexDirection: lang === "ar" ? "row-reverse" : "row" },
        ]}
      >
        <ThemedText style={{ color: theme.linktext }}>
          {t("already_have_account")}
        </ThemedText>
        <Link href="/login">
          <ThemedText style={{ color: theme.title }}>
            {" "} {t("login")}
          </ThemedText>
        </Link>
      </View>

    </ThemedView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputWrapper: {
    flex: 1,
  },
  indicatorWrapper: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
  },
  row: {
    width: "100%",
    marginTop: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});