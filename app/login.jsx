import { auth } from "../firebaseConfig";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import * as Google from "expo-auth-session/providers/google";
import { makeRedirectUri } from "expo-auth-session";
import {
  StyleSheet,
  Text,
  View,
  useColorScheme,
  TouchableOpacity,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Colors } from "../constants/Colors";
import { textStyles } from "../constants/textStyles";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles";
import { useLanguage } from "../i18n/LanguageProvider";
import { useTranslation } from "react-i18next";
import { Link } from "expo-router";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function Login() {
  const router = useRouter();
  const { returnTo, pendingKey } = useLocalSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;
  const googleButtonBorder = theme.googleButton;

  const { lang, setAppLanguage } = useLanguage();
  const { t } = useTranslation();

  /* Email and Password login */
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Fill all required fields");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      //goBackAfterLogin();

    } catch (error) {
      if (error.code === "auth/invalid-email") {
        Alert.alert("Error", "Invalid email address");
        return;
      } else if (error.code === "auth/invalid-credential") {
        Alert.alert("Error", "Invalid email or password");
        return;
      }
      Alert.alert("Error", "Something went wrong, try again later");
    }
  };


  /* Google Login */
  const [request, response, promptAsync] =
    Google.useIdTokenAuthRequest({
      clientId:
        "19562772091-qbvkpvofi8pm92aev4bbvq6uk43sd4k3.apps.googleusercontent.com",
      redirectUri: makeRedirectUri({ useProxy: true }),
    });

  useEffect(() => {
    if (response?.type !== "success") return;

    const handleGoogleLogin = async () => {
      try {
        const { id_token } = response.params;
        const credential = GoogleAuthProvider.credential(id_token);
        await signInWithCredential(auth, credential);
      } catch (err) {
        Alert.alert("Error", "Error signing in with Google");
      }
    };

    handleGoogleLogin();
  }, [response]);

  /* UI */
  return (
    <ThemedView showLogo={true}>
      <ThemedText style={[textStyles.title, { color: theme.title }]}>
        {t("login")}
      </ThemedText>

      <Spacer />

      <ThemedTextView
        label={t("email")}
        placeholder={t("enter_email")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <ThemedTextView
        label={t("password")}
        placeholder={t("enter_password")}
        value={password}
        onChangeText={setPassword}
        type="password"
      />

      {/* Login Button */}
      <ThemedButton style={ButtonStyles.primary} onPress={handleLogin}>
        <Text style={styles.buttonText}>{t("login")}</Text>
      </ThemedButton>

      {/* Language Button */}
      <TouchableOpacity
        onPress={() => setAppLanguage(lang === "en" ? "ar" : "en")}
        style={styles.languageButton}
      >
        <Text style={styles.buttonText}>
          {lang === "en" ? t("switch_ar") : t("switch_en")}
        </Text>
      </TouchableOpacity>

      <Link href="/ForgotPassword" style={styles.link}>
        <ThemedText style={{ color: theme.linktext }}>
          {t("forgot_password")}
        </ThemedText>
      </Link>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.orText}>{t("or")}</Text>
        <View style={styles.divider} />
      </View>

      {/* Google */}
      <TouchableOpacity
        style={[styles.googleButton, { borderColor: googleButtonBorder }]}
        onPress={() => promptAsync()}
      >
        <ThemedText
          style={[styles.googleButtonText, { color: googleButtonBorder }]}
        >
          {t("login_google")}
        </ThemedText>
      </TouchableOpacity>

      {/* Sign up */}
      <View
        style={[
          styles.row,
          { flexDirection: lang === "ar" ? "row-reverse" : "row" },
        ]}
      >
        <ThemedText style={{ color: theme.linktext }}>
          {t("or")}
        </ThemedText>
        <Link href="/sign_up">
          <ThemedText style={{ color: theme.linktext }}>
            {" "}
            {t("create_account")}
          </ThemedText>
        </Link>
      </View>
    </ThemedView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  languageButton: {
    backgroundColor: "#5B7357",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  link: {
    textAlign: "right",
    marginVertical: 15,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 5,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#ccc",
  },
  orText: {
    marginHorizontal: 10,
    color: "#777",
  },
  googleButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 20,
    alignItems: "center",
  },
  googleButtonText: {
    fontSize: 14,
  },
  row: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginTop: 20,
  },
});