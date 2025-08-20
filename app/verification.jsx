import React, { useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import ThemedButton from "../components/ThemedButton";
import Spacer from "../components/Spacer";
import { useRouter } from "expo-router";

const verification = () => {
  const [verificationCode, setVerificationCode] = useState("");
  const router = useRouter();

  const handleSubmit = () => {
    // go to the enter new password page
    router.push("/new_password");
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
        Enter the verification code sent to your email.
      </ThemedText>

      {/* Verification Code Label */}
      <ThemedText style={{fontWeight: "bold", color: "#777777"}}>
        Verification Code
      </ThemedText>

    {/* Verification Code Input */}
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
        placeholder="Enter verification code"
        value={verificationCode}
        onChangeText={setVerificationCode}
        keyboardType="number-pad"
    />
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

export default verification;