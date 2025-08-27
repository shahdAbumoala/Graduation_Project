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

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light


  return (
    <ThemedView>
      {/* Title */}
      <ThemedText style={[textStyles.title, { color: theme.title }]}>Reset Your Password</ThemedText>
      <Spacer />

      {/* Back Arrow */}
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 5 }}>
        <Ionicons name="chevron-back" size={24} color="#729f6a" />
      </TouchableOpacity>


      <ThemedText style={[textStyles.subtitle, { color: theme.description }]}>Don't worry! Please enter the email address associated to your account.</ThemedText>
      <Spacer />

      {/* Email */}
      <ThemedTextView
        label="Email"
        placeholder="Enter your email"
        keyboardType="email-address"
      />
      <Spacer />

      {/* Submit Button */}
      <ThemedButton style={[ButtonStyles.primary]}
        onPress={() => router.push("/verification")}>
        <Text>Submit</Text>
      </ThemedButton>



    </ThemedView>
  );
};

export default ForgotPassword;