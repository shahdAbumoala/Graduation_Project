import { auth } from '../firebaseConfig';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';


import { StyleSheet, Text, View, useColorScheme, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from "react";
import { Colors } from "../constants/Colors";
import { textStyles } from "../constants/textStyles";
import ThemedView from "../components/ThemedView";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import ThemedButton from "../components/ThemedButton";
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles";
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { Link, useRouter } from 'expo-router';

import { useLogin } from "../hooks/authentication/useLogin";


export default function Login({ style, textStyle }) {
    const { login } = useLogin();
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');



    const router = useRouter();

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const googleButtonBorder = theme.googleButton;

    //const { lang, setAppLanguage } = useContext(LanguageContext);
    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية



    // Handling the login by email and password
    const handleLogin = async () => {
        if(!email || !password)
        {
            alert('Fill all requiered fields please');
            return;
        }
        try {
            const credintial = await signInWithEmailAndPassword(auth, email, password);
            await login({
                firebase_uid: credintial.user.uid
            });
            console.log('Signed in!');
            // use the useLogin here
            router.push("/home");
        } catch (error) {
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                alert('Invalid email or password');
            } else {
                alert(error.message);
            }
        }
    };
    // Handling the Google sign-in
    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
        clientId: '19562772091-qbvkpvofi8pm92aev4bbvq6uk43sd4k3.apps.googleusercontent.com',
        redirectUri: makeRedirectUri({ useProxy: true }),
    });
    useEffect(() => {
        const redirectUri = makeRedirectUri({ useProxy: true });
        console.log('Expo Redirect URI:', redirectUri); 
         if (response?.type === 'success') {
            const { id_token } = response.params;
            const credential = GoogleAuthProvider.credential(id_token);
            
            signInWithCredential(auth, credential)
            .then(() => {
                console.log('Signed in with Google!');
                // use the useAuthenticatio here
                router.push('/home');
            })
            .catch((err) => {
                console.error('Firebase credential error:', err);
                alert('Error signing in with Google.');
            });
        }
    }, [response]);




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
            <ThemedButton style={[ButtonStyles.primary]} onPress={handleLogin}>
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
            <TouchableOpacity style={[styles.googleButton, { borderColor: googleButtonBorder }, style]} onPress={() => promptAsync()}>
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


