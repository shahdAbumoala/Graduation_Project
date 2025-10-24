
//////////////////////////////////////////////////
//import { auth } from '@react-native-firebase/auth';
//import { GoogleSignin } from 'react-native-google-signin/google-signin';

import {
    StyleSheet, Text, View, useColorScheme,
    TextInput, TouchableOpacity
} from 'react-native'
import { Link } from 'expo-router'
import React, { useState } from "react";

import { Colors } from "../constants/Colors"
import { textStyles } from "../constants/textStyles"
import ThemedView from "../components/ThemedView"
import ThemedText from "../components/ThemedText"
import Spacer from "../components/Spacer"
import ThemedButton from "../components/ThemedButton";
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles"
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";






export default function Login({ style, textStyle }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Handling the login by email and password
    const handleLogin = async (email, password) => {
        try {
            //await auth().signInWithEmailAndPassword(email, password); this is what Jeneen commented out so the login button opens the home page directly

            // After login, make the token in the shared preference of the device unnull and go back to the home page
            // Also, After logout, make the token in the shared preference of the device null and go back to the home page
            router.push("/home");
            console.log('Signed in!');
        } catch (error) {
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                alert('Invalid email or password.');
            } else {
                alert(error.message);
            }
        }
    };
    // Handling the login by google
    const handleGoogleSignIn = async () => {
        try {
            await GoogleSignin.hasPlayServices();
            const { idToken } = await GoogleSignin.signIn();

            const googleCredential = auth.GoogleAuthProvider.credential(idToken);
            await auth().signInWithCredential(googleCredential);

            console.log('Signed in with Google!');
        } catch (error) {
            console.error(error);
        }
    };

    // why these 6 lines????????????????????????????????????????????????????????????????//??/
    const router = useRouter();

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const googleButtonBorder = theme.googleButton;

    //const { lang, setAppLanguage } = useContext(LanguageContext);
    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية





    return (
        <ThemedView showLogo={true}  >

            <ThemedText style={[textStyles.title, { color: theme.title }]}>{t("login")}</ThemedText>
            <Spacer />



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

            {/* Login Button */}
            <ThemedButton style={[ButtonStyles.primary]} onPress={handleLogin}            >
                <Text>{t("login")}</Text>
            </ThemedButton>

            {/* Language Switcher */}
            <TouchableOpacity
                onPress={() => setAppLanguage(lang === 'en' ? 'ar' : 'en')}
                style={styles.langButton}
            >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                    {lang === 'en' ? t("switch_ar") : t("switch_en")}
                </Text>
            </TouchableOpacity>


            <Link href="/ForgotPassword" style={styles.link}><ThemedText style={{ color: theme.linktext }}>{t("forgot_password")}</ThemedText></Link>


            {/* Divider */}
            <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.orText}>{t("or")}</Text>
                <View style={styles.divider} />
            </View>



            {/* Google Login Button */}
            <TouchableOpacity style={[styles.googleButton, { borderColor: googleButtonBorder }, style]}>
                <ThemedText style={[styles.googleButtonText, { color: googleButtonBorder }, textStyle]}>{t("login_google")}</ThemedText>
            </TouchableOpacity>


            {/* or Create Account */}
            <View style={[styles.row, {
                flexDirection: lang === "ar" ? "row-reverse" : "row",
                alignItems: "center",
                justifyContent: "center",
            }]}>
                <ThemedText style={{ color: theme.linktext, marginRight: lang === "ar" ? 0 : 5, marginLeft: lang === "ar" ? 5 : 0 }}>{t("or")} </ThemedText>

                <Link href="/sign_up"><ThemedText style={{ color: theme.linktext }}>{t("create_account")}</ThemedText></Link>
            </View>


        </ThemedView>
    )
}

const styles = StyleSheet.create({
    link: {
        textAlign: 'right',
        color: '#1d1f1dff',
        marginVertical: 15,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: '#ccc',
    },
    orText: {
        marginHorizontal: 10,
        color: '#777',
    },
    googleButton: {
        borderWidth: 1,
        borderRadius: 10,
        paddingVertical: 12,
        marginTop: 20,
        alignItems: 'center',
    },
    googleButtonText: {
        fontSize: 14,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        marginTop: 20,
    },
    langButton: {
        marginTop: 20,
        paddingVertical: 12,
        paddingHorizontal: 20,
        backgroundColor: '#2f4f2f',
        borderRadius: 8,
        alignItems: 'center',
    },


})


