// import React from "react";
// import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
// import { Link } from "expo-router";
// import { useTranslation } from "react-i18next";
// import { useColorScheme } from "react-native";
// import { useLanguage } from "../i18n/LanguageProvider";
// import { useRouter } from "expo-router";

// import { Colors } from "../constants/Colors";
// import { textStyles } from "../constants/textStyles";
// import { ButtonStyles } from "../constants/ButtonStyles";

// import ThemedView from "../components/ThemedView";
// import ThemedHeader from "../components/ThemedHeader";
// import ThemedSearchBar from "../components/ThemedSearchBar";
// import ThemedContent from "../components/ThemedContent";
// import ThemedText from "../components/ThemedText";
// import ThemedTextView from "../components/ThemedTextView";
// import ThemedButton from "../components/ThemedButton";

// const Login = () => {
//     const router = useRouter();
//     const colorScheme = useColorScheme();
//     const theme = Colors[colorScheme] ?? Colors.light;

//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation();

//     const handleSubmit = () => {
//         router.push("/home");
//     };

//     return (
//         <ThemedView>
//             {/* Header */}
//             <ThemedHeader
//                 showLogo={true}
//                 headerText={t("login")}
//             />

//             {/* Content */}
//             <ThemedContent>

//                 {/* Email */}
//                 <ThemedTextView
//                     label={t("email")}
//                     placeholder={t("enter_email")}
//                     keyboardType="email-address"
//                     inputStyle={{ backgroundColor: theme.contentbackground, color: theme.text }}
//                 />

//                 {/* Password */}
//                 <ThemedTextView
//                     label={t("password")}
//                     placeholder={t("enter_password")}
//                     type="password"
//                     inputStyle={{ backgroundColor: theme.contentbackground, color: theme.text }}
//                 />

//                 {/* Login Button */}
//                 <ThemedButton style={[ButtonStyles.primary]} onPress={handleSubmit}>
//                     <Text style={{ color: theme.buttonText }}>{t("login")}</Text>
//                 </ThemedButton>

//                 {/* Language Switcher */}
//                 <TouchableOpacity
//                     onPress={() => setAppLanguage(lang === 'en' ? 'ar' : 'en')}
//                     style={[styles.langButton, { backgroundColor: theme.buttonBackground }]}
//                 >
//                     <Text style={{ color: theme.buttonText, fontWeight: 'bold' }}>
//                         {lang === 'en' ? t("switch_ar") : t("switch_en")}
//                     </Text>
//                 </TouchableOpacity>

//                 {/* Forgot Password */}
//                 <Link href="/ForgotPassword">
//                     <ThemedText style={{ color: theme.linktext, marginVertical: 10 }}>
//                         {t("forgot_password")}
//                     </ThemedText>
//                 </Link>

//                 {/* Divider */}
//                 <View style={styles.dividerContainer}>
//                     <View style={[styles.divider, { backgroundColor: theme.divider }]} />
//                     <Text style={[styles.orText, { color: theme.text }]}>{t("or")}</Text>
//                     <View style={[styles.divider, { backgroundColor: theme.divider }]} />
//                 </View>

//                 {/* Google Login Button */}
//                 <TouchableOpacity style={[styles.googleButton, { borderColor: theme.googleButton }]}>
//                     <ThemedText style={[styles.googleButtonText, { color: theme.googleButton }]}>
//                         {t("login_google")}
//                     </ThemedText>
//                 </TouchableOpacity>

//                 {/* Optional Search Bar */}
//                 <ThemedSearchBar placeholder={t("search_placeholder")} />

//                 {/* Or Create Account */}
//                 <View style={[styles.row, { flexDirection: lang === "ar" ? "row-reverse" : "row" }]}>
//                     <ThemedText style={{ color: theme.linktext, marginRight: lang === "ar" ? 0 : 5, marginLeft: lang === "ar" ? 5 : 0 }}>
//                         {t("or")}
//                     </ThemedText>
//                     <Link href="/sign_up">
//                         <ThemedText style={{ color: theme.linktext }}>{t("create_account")}</ThemedText>
//                     </Link>
//                 </View>

//             </ThemedContent>
//         </ThemedView>
//     );
// };

// export default Login;

// const styles = StyleSheet.create({
//     langButton: {
//         marginTop: 20,
//         paddingVertical: 12,
//         paddingHorizontal: 20,
//         borderRadius: 8,
//         alignItems: 'center',
//     },
//     dividerContainer: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         marginVertical: 15,
//     },
//     divider: {
//         flex: 1,
//         height: 1,
//     },
//     orText: {
//         marginHorizontal: 10,
//         textAlign: 'center',
//     },
//     googleButton: {
//         borderWidth: 1,
//         borderRadius: 10,
//         paddingVertical: 12,
//         marginTop: 20,
//         alignItems: 'center',
//     },
//     googleButtonText: {
//         fontSize: 14,
//     },
//     row: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'center',
//         width: '100%',
//         marginTop: 20,
//     },
// });


////////////////////////////////////////////////////////

import {
    StyleSheet, Text, View, useColorScheme,
    TextInput, TouchableOpacity
} from 'react-native'
import React, { useState } from "react";
import { Link } from 'expo-router'
import { Colors } from "../constants/Colors"
import { textStyles } from "../constants/textStyles"
import ThemedView from "../components/ThemedView"
import ThemedText from "../components/ThemedText"
import Spacer from "../components/Spacer"
import { Ionicons } from "@expo/vector-icons"
import ThemedButton from "../components/ThemedButton";
import ThemedTextView from "../components/ThemedTextView";
import { ButtonStyles } from "../constants/ButtonStyles"
//import { useContext } from 'react';
//import { LanguageContext } from '../i18n/LanguageProvider';
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";





const Login = ({ style, textStyle, children }) => {

    const router = useRouter();

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const googleButtonBorder = theme.googleButton;

    //const { lang, setAppLanguage } = useContext(LanguageContext);
    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    const handleSubmit = () => {
        // Here you would validate passwords and update in backend
        router.push("/home"); // for now, go back to home
    };


    return (
        <ThemedView showLogo={true}  >

            <ThemedText style={[textStyles.title, { color: theme.title }]}>{t("login")}</ThemedText>
            <Spacer />

            {/* Email */}
            {/*<ThemedText style={[textStyles.label, { color: theme.label }]}>Email</ThemedText>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                keyboardType="email-address"
                placeholderTextColor="#999"
            />*/}

            {/* Password */}
            {/*<ThemedText style={[textStyles.label, { color: theme.label }]}>Password</ThemedText>
            <View style={styles.passwordContainer}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter your password"
                    secureTextEntry={!showPassword}
                    placeholderTextColor="#999"
                />
                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={{ paddingHorizontal: 10 }}
                >
                    <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color="#777"
                    />

                </TouchableOpacity>
            </View>*/}

            {/* Email */}
            <ThemedTextView
                label={t("email")}
                placeholder={t("enter_email")}
                keyboardType="email-address"
            />

            {/* Password */}
            <ThemedTextView
                label={t("password")}
                placeholder={t("enter_password")}
                type="password"
            />

            {/* Login Button */}
            <ThemedButton style={[ButtonStyles.primary]} onPress={handleSubmit}
            /*onPress={() => console.log("Login pressed")}*/// edit
            >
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


export default Login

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

/////////////////////////////////////////////////////////////

//final

// import React from "react";
// import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
// import { Link, useRouter } from "expo-router";
// import { useTranslation } from "react-i18next";
// import { useColorScheme } from "react-native";
// import { useLanguage } from "../i18n/LanguageProvider";
// import { textStyles } from "../constants/textStyles";
// import { Colors } from "../constants/Colors";
// import { ButtonStyles } from "../constants/ButtonStyles";

// import ThemedView from "../components/ThemedView";
// import ThemedHeader from "../components/ThemedHeader";
// import ThemedSearchBar from "../components/ThemedSearchBar";
// import ThemedContent from "../components/ThemedContent";
// import ThemedText from "../components/ThemedText";
// import ThemedTextView from "../components/ThemedTextView";
// import ThemedButton from "../components/ThemedButton";

// const Login = () => {
//     const router = useRouter();
//     const colorScheme = useColorScheme();
//     const theme = Colors[colorScheme] ?? Colors.light;

//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation();

//     const handleSubmit = () => {
//         router.push("/home");
//     };

//     return (
//         <ThemedView>
//             {/* Header (الأخضر فوق الأبيض) */}
//             <ThemedHeader
//                 showLogo={true}
//                 headerText={t("login")}
//                 style={{
//                     position: "absolute",
//                     top: 0,
//                     left: 0,
//                     right: 0,
//                     borderBottomLeftRadius: 25,
//                     borderBottomRightRadius: 25,
//                     overflow: "hidden"
//                 }}
//             />

//             {/* Content (الأبيض) */}
//             <ThemedContent>
//                 {/* Email */}
//                 <ThemedTextView
//                     label={t("email")}
//                     placeholder={t("enter_email")}
//                     keyboardType="email-address"
//                     inputStyle={{ backgroundColor: theme.contentbackground, color: theme.text }}
//                 />

//                 {/* Password */}
//                 <ThemedTextView
//                     label={t("password")}
//                     placeholder={t("enter_password")}
//                     type="password"
//                     inputStyle={{ backgroundColor: theme.contentbackground, color: theme.text }}
//                 />

//                 {/* Login Button */}
//                 <ThemedButton style={[ButtonStyles.primary]} onPress={handleSubmit}>
//                     <Text style={{ color: theme.buttonText }}>{t("login")}</Text>
//                 </ThemedButton>

//                 {/* Language Switcher */}
//                 <TouchableOpacity
//                     onPress={() => setAppLanguage(lang === 'en' ? 'ar' : 'en')}
//                     style={[styles.langButton, { backgroundColor: theme.buttonBackground }]}
//                 >
//                     <Text style={{ color: theme.buttonText, fontWeight: 'bold' }}>
//                         {lang === 'en' ? t("switch_ar") : t("switch_en")}
//                     </Text>
//                 </TouchableOpacity>

//                 {/* Forgot Password */}
//                 <Link href="/ForgotPassword">
//                     <ThemedText style={{ color: theme.linktext, marginVertical: 10 }}>
//                         {t("forgot_password")}
//                     </ThemedText>
//                 </Link>

//                 {/* Divider */}
//                 <View style={styles.dividerContainer}>
//                     <View style={[styles.divider, { backgroundColor: theme.divider }]} />
//                     <Text style={[styles.orText, { color: theme.text }]}>{t("or")}</Text>
//                     <View style={[styles.divider, { backgroundColor: theme.divider }]} />
//                 </View>

//                 {/* Google Login Button */}
//                 <TouchableOpacity style={[styles.googleButton, { borderColor: theme.googleButton }]}>
//                     <ThemedText style={[styles.googleButtonText, { color: theme.googleButton }]}>
//                         {t("login_google")}
//                     </ThemedText>
//                 </TouchableOpacity>

//                 {/* Optional Search Bar */}
//                 <ThemedSearchBar placeholder={t("search_placeholder")} />

//                 {/* Or Create Account */}
//                 <View style={[styles.row, { flexDirection: lang === "ar" ? "row-reverse" : "row" }]}>
//                     <ThemedText style={{ color: theme.linktext, marginRight: lang === "ar" ? 0 : 5, marginLeft: lang === "ar" ? 5 : 0 }}>
//                         {t("or")}
//                     </ThemedText>
//                     <Link href="/sign_up">
//                         <ThemedText style={{ color: theme.linktext }}>{t("create_account")}</ThemedText>
//                     </Link>
//                 </View>
//             </ThemedContent>


//         </ThemedView>
//     );
// };

// export default Login;

// const styles = StyleSheet.create({
//     langButton: {
//         marginTop: 20,
//         paddingVertical: 12,
//         paddingHorizontal: 20,
//         borderRadius: 8,
//         alignItems: 'center',
//     },
//     dividerContainer: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         marginVertical: 15,
//     },
//     divider: {
//         flex: 1,
//         height: 1,
//     },
//     orText: {
//         marginHorizontal: 10,
//         textAlign: 'center',
//     },
//     googleButton: {
//         borderWidth: 1,
//         borderRadius: 10,
//         paddingVertical: 12,
//         marginTop: 20,
//         alignItems: 'center',
//     },
//     googleButtonText: {
//         fontSize: 14,
//     },
//     row: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'center',
//         width: '100%',
//         marginTop: 20,
//     },
// });
