import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View, Dimensions, } from "react-native";
import { Colors } from "../constants/Colors"
import { Ionicons } from "@expo/vector-icons";
import { ButtonStyles } from "../constants/ButtonStyles";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import { textStyles } from "../constants/textStyles"
import ThemedTextView from "../components/ThemedTextView";
import { Link } from 'expo-router';



const { width, height } = Dimensions.get("window");

export default function SignUp({ style, textStyle, children }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

  return (
    <ThemedView>
      <ThemedText style={[textStyles.title, { color: theme.title }]}>Sign up !</ThemedText>
      <ThemedText style={[textStyles.subtitle, { color: theme.subtitle }]}>Create your account</ThemedText>
      <Spacer />

      {/* Name */}
      <ThemedTextView
        label="Name"
        placeholder="Enter your full name"
      //keyboardType="email-address"
      />

      {/* Email */}
      <ThemedTextView
        label="Email"
        placeholder="Enter your email"
        keyboardType="email-address"
      />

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

      {/* Terms */}
      <View style={styles.termsContainer}>
        <Link href="/login" style={styles.link}><ThemedText style={{ color: "#777" }}>Terms and conditions</ThemedText></Link>
        <Ionicons name="open-outline" size={16} color="#777" />
      </View>


      {/* Create Account Button */}
      <ThemedButton style={[ButtonStyles.primary]}
        onPress={() => console.log("Create Account pressed")}// edit
      >
        <Text>Create Account</Text>
      </ThemedButton>


      {/* or Create Account */}
      <View style={styles.row}>
        <ThemedText style={{ color: theme.linktext }}>Already have an account. </ThemedText>
        <Link href="/login"><ThemedText style={{ color: theme.title }}>Create Account </ThemedText></Link>
      </View>


      {/* Already have account */}

    </ThemedView>
  );
}

const styles = StyleSheet.create({

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 14,
  },


  eyeIcon: {
    paddingHorizontal: 10,
  },
  termsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 5,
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


  link: {
    textAlign: 'center',
    marginVertical: 7,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: 20,
  },

});
