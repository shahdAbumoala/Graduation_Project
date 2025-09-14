import React, { useState } from "react";
import {
  StyleSheet, Text, View, useColorScheme,
  TextInput, TouchableOpacity
} from 'react-native'
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import ThemedButton from "../components/ThemedButton";
import { textStyles } from "../constants/textStyles"
import Spacer from "../components/Spacer";
import { useRouter } from "expo-router";
import { Colors } from "../constants/Colors"
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles"
import { useTranslation } from "react-i18next";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

  const { t } = useTranslation();

  const handleSubmit = () => {
    // Here you would validate passwords and update in backend
    router.push("/verification"); // for now, go back to home
  };


  return (
    <ThemedView>
      {/* Title */}
      <ThemedText style={[textStyles.title, { color: theme.title }]}>{t("reset_password_title")}</ThemedText>
      <Spacer />

      {/* Back Arrow */}
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 5 }}>
        <Ionicons name="chevron-back" size={24} color="#729f6a" />
      </TouchableOpacity>


      {/* Subtitle */}
      <ThemedText style={[textStyles.subtitle, { color: theme.description }]}>{t("reset_password_subtitle")}</ThemedText>
      <Spacer />

      {/* Email */}
      <ThemedTextView
        label={t("email")}
        placeholder={t("enter_email")}
        keyboardType="email-address"
      />
      <Spacer />

      {/* Submit Button */}
      <ThemedButton style={[ButtonStyles.primary]}
        onPress={handleSubmit}
      /* onPress={() => router.push("/verification")}*/
      >
        <Text>{t("submit")}</Text>
      </ThemedButton>



    </ThemedView>
  );
};

export default ForgotPassword;