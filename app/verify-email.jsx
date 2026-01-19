import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { auth } from "../firebaseConfig";
import { deleteUser } from "firebase/auth";

import ThemedView from "../components/ThemedView";
import ThemedButton from "../components/ThemedButton";
import { useSignUp } from "../hooks/authentication/useSignUp";
import { useAuth } from "../context/authContext";


export default function VerifyEmail() {
  const router = useRouter();
  const { email, name } = useLocalSearchParams();
  const { signUp } = useSignUp();
  const { setUser } = useAuth();


  const [isVerifying, setIsVerifying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleVerify = async () => {
    setIsVerifying(true);

    try {
      const user = auth.currentUser;

      // No Firebase session → force signup again
      if (!user) {
        alert("Session expired. Please sign up again.");
        router.replace("/sign_up");
        return;
      }

      // Refresh Firebase user data
      await user.reload();

      // Email NOT verified, delete Firebase user
      if (!user.emailVerified) {
        await deleteUser(user);
        alert("Email is not real");
        router.replace("/sign_up");
        return;
      }

      // Email verified, insert user into DB
      const userData = await signUp({
        firebase_uid: user.uid,
        name,
        email,
      });

      setUser({
        userId: userData.user_id,
        role: userData.role,
        name: userData.name,
        email: userData.email,
        theme: userData.theme,
        language: userData.language,
        points: userData.points,
        level: userData.level,
        isBlocked: userData.is_blocked,
        blockedUntil: userData.blocked_until,
      });

      // AuthContext will restore user automatically
      setShowSuccess(true);

      setTimeout(() => {
        router.replace("/home");
      }, 800);

    } catch (err) {
      console.error("Verify email error:", err);
      alert("Something went wrong. Please try again.");
      router.replace("/sign_up");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.card}>

        <View style={styles.iconCircle}>
          <Ionicons name="mail" size={42} color="#fff" />
        </View>

        <Text style={styles.title}>Verify Your Email</Text>

        <Text style={styles.subtitle}>
          We sent a verification link to:
        </Text>

        <View style={styles.emailBadge}>
          <Ionicons name="mail-outline" size={16} color="#555" />
          <Text style={styles.emailText}>{email}</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Please open your inbox and click the verification link to activate
            your account.
          </Text>
        </View>

        {showSuccess && (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={20} color="#2ECC71" />
            <Text style={styles.successText}>
              Email verified successfully!
            </Text>
          </View>
        )}

        <ThemedButton
          onPress={handleVerify}
          disabled={isVerifying || showSuccess}
        >
          {isVerifying ? "Verifying..." : "I Verified My Email"}
        </ThemedButton>

      </View>
    </ThemedView>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },

  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: "center",
  },

  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#5B7357",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
  },

  subtitle: {
    color: "#666",
    marginBottom: 14,
    textAlign: "center",
  },

  emailBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#F3F3F3",
    marginBottom: 20,
  },

  emailText: {
    fontWeight: "600",
    fontSize: 14,
  },

  infoBox: {
    backgroundColor: "#EAF4FF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },

  infoText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },

  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },

  successText: {
    color: "#2ECC71",
    fontWeight: "600",
  },
});
