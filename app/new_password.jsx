import React, { useState } from "react";
import {
  StyleSheet, Text, View, useColorScheme,
  TextInput, TouchableOpacity
} from 'react-native'
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import { useRouter } from "expo-router";
import { textStyles } from "../constants/textStyles"
import { Colors } from "../constants/Colors"
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles"

const NewPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

  {/*const handleSubmit = () => {
    // Here you would validate passwords and update in backend
    router.push("/"); // for now, go back to home
  };*/}

  return (
    <ThemedView>

      {/* Title */}
      <ThemedText style={[textStyles.title, { color: theme.title }]}>Reset Your Password</ThemedText>
      <Spacer />

      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 20, marginTop: 5 }}
      >
        <Ionicons name="chevron-back" size={24} color="#729f6a" />
      </TouchableOpacity>

      {/* Description */}
      <ThemedText style={[textStyles.subtitle, { color: theme.description }]}> Enter your new password please.</ThemedText>
      <Spacer />

      {/* Password */}
      <ThemedTextView
        label="Password"
        placeholder="Enter your password"
        type="password"
      />

      {/* Confirm Password */}
      <ThemedTextView
        placeholder="Enter your password again"
        type="confirmPassword"
      />

      {/* Reset Password Button */}
      <ThemedButton style={[ButtonStyles.primary]}
        onPress={() => router.push("/new_password")}>
        <Text>Reset Password</Text>
      </ThemedButton>















      {/* Confirm Password Field */}
      {/*<View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter your password again"
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholderTextColor="#999"
        />
        <TouchableOpacity
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          style={styles.icon}
        >
          <Ionicons
            name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
            size={20}
            color="#777"
          />
        </TouchableOpacity>
      </View>*/}


    </ThemedView>
  );
};

export default NewPassword;


