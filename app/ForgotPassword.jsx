import React, { useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import ThemedButton from "../components/ThemedButton";
import Spacer from "../components/Spacer";
import { useRouter } from "expo-router";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleSubmit = () => {
    // go to the verification code page
    router.push("/verification");
  };

  return (
    <ThemedView>
      {/* Title */}
      <ThemedText
        title={true}
        style={{
          fontSize: 22,
          fontWeight: "bold",
          color: "#729f6a",
          marginBottom: 40,
          marginTop: 10,
        }}
      >
        Reset Your Password
      </ThemedText>

      {/* Back Arrow */}
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 5 }}>
        <Ionicons name="chevron-back" size={24} color="#729f6a" />
      </TouchableOpacity>

      {/* Description */}
      <ThemedText style={{ marginBottom: 50, color: "#716969ff" }}>
        Don't worry! Please enter the email address associated to your account.
      </ThemedText>

      {/* Email Label */}
      <ThemedText style={{fontWeight: "bold", color: "#777777"}}>
        Email
      </ThemedText>

      {/* Email Input */}
      <TextInput
        style={{
          padding: 12,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: "#ddd",
          marginBottom: 40,
          fontSize: 16,
          backgroundColor: "#ffffff",
        }}
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {/* Submit Button */}
      <ThemedButton
        onPress={handleSubmit}
        style={{
          backgroundColor: "#5b7357"
        }}
        textStyle={{ color: "#ffffff" }}
      >
        Submit
      </ThemedButton>
    </ThemedView>
  );
};

export default ForgotPassword;