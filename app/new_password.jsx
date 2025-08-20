import React, { useState } from "react";
import { TextInput, TouchableOpacity, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import ThemedButton from "../components/ThemedButton";
import { useRouter } from "expo-router";

const NewPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();

  const handleSubmit = () => {
    // Here you would validate passwords and update in backend
    router.push("/"); // for now, go back to home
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
          marginBottom: 20,
          marginTop: 10,
        }}
      >
        Reset Your Password
      </ThemedText>

      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 20, marginTop: 5 }}
      >
        <Ionicons name="chevron-back" size={24} color="#729f6a" />
      </TouchableOpacity>

      {/* Description */}
      <ThemedText style={{ marginBottom: 30, color: "#716969ff" }}>
        Enter your new password please.
      </ThemedText>

      {/* Password Label */}
      <ThemedText style={{ fontWeight: "bold", color: "#777777" }}>
        Password
      </ThemedText>

      {/* Password Field */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          placeholderTextColor="#999"
        />
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          style={styles.icon}
        >
          <Ionicons
            name={showPassword ? "eye-outline" : "eye-off-outline"}
            size={20}
            color="#777"
          />
        </TouchableOpacity>
      </View>

      {/* Confirm Password Label */}
      <ThemedText style={{ fontWeight: "bold", color: "#777777" }}>
        Confirm Password
      </ThemedText>

      {/* Confirm Password Field */}
      <View style={styles.inputContainer}>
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
      </View>

      {/* Reset Button */}
      <ThemedButton
        onPress={handleSubmit}
        style={{ backgroundColor: "#5b7357"}}
        textStyle={{ color: "#ffffff" }}
      >
        Reset Password
      </ThemedButton>
    </ThemedView>
  );
};

export default NewPassword;

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#ffffff",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  icon: {
    paddingHorizontal: 10,
  },
});
