import { auth } from '../firebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';

import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from "react-native";
import { Colors } from "../constants/Colors"
import { Ionicons } from "@expo/vector-icons";
import { ButtonStyles } from "../constants/ButtonStyles";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import { textStyles } from "../constants/textStyles"
import ThemedTextView from "../components/ThemedTextView";
import { useTranslation } from "react-i18next";
import { useLanguage } from '../i18n/LanguageProvider';
import { Link } from 'expo-router';
import { useRouter } from "expo-router";

import { useSignUp } from "../hooks/authentication/useSignUp";


export default function SignUp({ style, textStyle, children }) {
  const { signUp } = useSignUp();


  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmedPassword, setConfirmedPassword] = useState('');



  const router = useRouter();

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

  //const { lang, setAppLanguage } = useContext(LanguageContext);
  const { lang, setAppLanguage } = useLanguage();
  const { t } = useTranslation(); // 👈 استدعاء الترجمة



  // Handling the sign up
  const handleSignUp = async () => {
    // check if one of the fields is empty
    if (!name || !email || !password || !confirmedPassword) {
      alert("Fill all requiered fields please");
      return;
    }
    // check if the confirmedPassword matches the password
    if (password !== confirmedPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      const credintial = await createUserWithEmailAndPassword(auth, email, password);
      await signUp({
        firebase_uid: credintial.user.uid,
        name,
        email: credintial.user.email
      });
      console.log('User account created & signed in!');
<<<<<<< HEAD
      //router.push("/home");
=======
>>>>>>> 11a19785a34010b01bb16e3ff8c4d3e8fc308756
      router.push("./reports/ReportsHome");
    } catch (error) {
      if (error.code === 'auth/weak-password') {
        alert('The password is too weak');
      } else if (error.code === 'auth/email-already-in-use') {
        alert('That email is already in use');
      } else {
        alert(error.message);
      }
    }
  };



  return (
    <ThemedView>
      <ThemedText style={[textStyles.title, { color: theme.title }]}>{t("signup_title")}</ThemedText>
      <ThemedText style={[textStyles.subtitle, { color: theme.subtitle }]}>{t("signup_subtitle")}</ThemedText>
      <Spacer />

      {/* Name */}
      <ThemedTextView
        label={t("name")}
        placeholder={t("enter_name")}
        value={name}
        onChangeText={setName}
      />

      {/* Email */}
      <ThemedTextView
        label={t("email")}
        placeholder={t("enter_email")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      {/* Password */}
      <ThemedTextView
        label={t("password")}
        placeholder={t("enter_password")}
        value={password}
        onChangeText={setPassword}
        type="password"
      />

      {/* Confirm Password */}
      <ThemedTextView
        placeholder={t("enter_password_again")}
        value={confirmedPassword}
        onChangeText={setConfirmedPassword}
        type="confirmPassword"
      />

      {/* Terms */}
      <View style={styles.termsContainer}>
        <Link href="/login" style={styles.link}><ThemedText style={{ color: "#777" }}>{t("terms")}</ThemedText></Link>
        <Ionicons name="open-outline" size={16} color="#777" />
      </View>


      {/* Create Account Button */}
      <ThemedButton style={[ButtonStyles.primary]} onPress={handleSignUp}>
        <Text>{t("create_account")}</Text>
      </ThemedButton>


      {/* Already have account */}
      <View style={[styles.row, {
        flexDirection: lang === "ar" ? "row-reverse" : "row",
        alignItems: "center",
        justifyContent: "center",
      }]}>
        <ThemedText style={{ color: theme.linktext, marginRight: lang === "ar" ? 0 : 5, marginLeft: lang === "ar" ? 5 : 0 }}>{t("already_have_account")}</ThemedText>

        <Link href="/login"><ThemedText style={{ color: theme.title }}>{t("login")}</ThemedText></Link>
      </View>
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
