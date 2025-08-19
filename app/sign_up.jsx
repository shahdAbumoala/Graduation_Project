import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// custom components
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";

const { width, height } = Dimensions.get("window");

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <ThemedView>
      {/* White card (form container) inside ThemedView */}
      <View style={styles.formContainer}>
        <ThemedText style={styles.title} title>
          Sign up !
        </ThemedText>
        <ThemedText style={styles.subtitle}>Create your account</ThemedText>

        {/* Name */}
        <ThemedText style={styles.label}>Name</ThemedText>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#999"
        />

        {/* Email */}
        <ThemedText style={styles.label}>Email</ThemedText>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          keyboardType="email-address"
          placeholderTextColor="#999"
        />

        {/* Password */}
        <ThemedText style={styles.label}>Password</ThemedText>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            placeholderTextColor="#999"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#777"
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password again"
            secureTextEntry={!showConfirmPassword}
            placeholderTextColor="#999"
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#777"
            />
          </TouchableOpacity>
        </View>

        {/* Terms */}
        <View style={styles.termsContainer}>
          <ThemedText style={styles.termsText}>Terms and conditions</ThemedText>
          <Ionicons name="open-outline" size={16} color="#777" />
        </View>

        {/* Button */}
        <ThemedButton
          style={styles.button}
          textStyle={styles.buttonText}
          onPress={() => console.log("Create Account pressed")}
        >
          Create Account
        </ThemedButton>

        {/* Already have account */}
        <ThemedText style={styles.loginText}>
          Already have an account.{" "}
          <ThemedText style={styles.loginLink}>Login Now</ThemedText>
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 20,
    minHeight: height - 170,
    width: width,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#4F6F46",
  },
  subtitle: {
    color: "#7FA07A",
    marginBottom: 15, // reduced spacing before inputs
  },
  label: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#555",
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  eyeIcon: {
    paddingHorizontal: 10,
  },
  termsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  termsText: {
    color: "#777",
    marginRight: 4,
  },
  button: {
    backgroundColor: "#5E7550", // force button background to green
  },
  buttonText: {
    color: "#ffffffff", // force button text to white
    fontWeight: "bold",
    fontSize: 16,
  },
  loginText: {
    textAlign: "center",
    marginTop: 15,
    color: "#555",
  },
  loginLink: {
    color: "#4F6F46",
    fontWeight: "bold",
  },
});
