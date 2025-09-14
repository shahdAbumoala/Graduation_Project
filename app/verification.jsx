import React, { useState } from "react";
import {
  StyleSheet, Text, View, useColorScheme,
  TextInput, TouchableOpacity
} from 'react-native'
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import ThemedButton from "../components/ThemedButton";
import Spacer from "../components/Spacer";
import { useRouter } from "expo-router";
import { textStyles } from "../constants/textStyles"
import { Colors } from "../constants/Colors"
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles"
import { useTranslation } from "react-i18next";

const verification = () => {
  const [verificationCode, setVerificationCode] = useState("");
  const router = useRouter();

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

  const { t } = useTranslation();

  const handleSubmit = () => {
    // Here you would validate passwords and update in backend
    router.push("/new_password"); // for now, go back to home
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
      <ThemedText style={[textStyles.subtitle, { color: theme.description }]}>{t("verification_subtitle")}</ThemedText>
      <Spacer />

      {/* Verification Code */}
      <ThemedTextView
        label={t("verification_code")}
        placeholder={t("enter_verification_code")}
        keyboardType="number-pad"
      />
      <Spacer />

      {/* Submit Button */}
      <ThemedButton style={[ButtonStyles.primary]}
        onPress={handleSubmit}
      /*onPress={() => router.push("/new_password")}*/
      >
        <Text>{t("submit")}</Text>
      </ThemedButton>



      {/* Verification Code Input */}
      {/*<TextInput
        style={{
          padding: 12,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: "#ddd",
          marginBottom: 40,
          fontSize: 16,
          backgroundColor: "#ffffff",
        }}
        placeholder="Enter verification code"
        value={verificationCode}
        onChangeText={setVerificationCode}
        keyboardType="number-pad"
      />*/}

    </ThemedView>
  );
};

export default verification;