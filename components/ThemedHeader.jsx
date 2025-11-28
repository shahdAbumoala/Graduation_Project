import { View, Image, StyleSheet, TouchableOpacity, Text } from "react-native";
import React from "react";
import ThemedText from "./ThemedText";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ThemedTextView from "./ThemedTextView";
import { I18nManager } from "react-native";




export default function ThemedHeader({
    showLogo = true,
    showProfile = false,
    profileName = "Guest",
    textContent = "",
    profileEmail = "",
    profileImage,
    headerText,
    showAuthLinks = false,     // showLogin/Signup links
    onLoginPress = null,   // when click on login
    onSignupPress = null,      // when click on signup
    authTextStyle = {},          // style for text link
    customIcon = null,       //  أيقونة مخصصة
    onIconPress = null,      //  دالة عند الضغط عليها
    showSearch = true,
    iconPosition = "right",  // مكان الأيقونة (right أو left)
}) {
    const colorScheme = useColorScheme(); // read the theme
    const theme = Colors[colorScheme] ?? Colors.light; // take the colors from Colors[colorScheme] 
    const router = useRouter();
    const { lang, setAppLanguage } = useLanguage(); // support the languages ( Arabic / English ) through  useLanguage() and i18next
    const { t } = useTranslation(); //  The translation will be based on the current language.

    const handleLogin = () => {
        if (onLoginPress) return onLoginPress();
        router.push("../login");
    };
    const handleSignup = () => {
        if (onSignupPress) return onSignupPress();
        router.push("../ForgotPassword");
    };

    return (

        // <View style={[styles.header, {
        //     textAlign: lang === "ar" ? "right" : "left",
        //     writingDirection: lang === "ar" ? "rtl" : "ltr"
        // }, { backgroundColor: theme.background }]}>

        <View style={[styles.header, {

            backgroundColor: theme.background
        }]}>

            {/* ---- auth links: تندمج فوق الهيدر (position:absolute) */}
            {showAuthLinks && (
                // <View style={[
                //     styles.authContainer,
                //     {
                //         textAlign: lang === "ar" ? "right" : "left",
                //         writingDirection: lang === "ar" ? "rtl" : "ltr"
                //     }
                // ]}>
                <View
                    style={[
                        styles.authContainer,
                        lang === "ar"
                            ? { left: 20, flexDirection: "row-reverse" } //  بالعربي على اليسار
                            : { right: 20, flexDirection: "row" },       //  بالإنجليزي على اليمين
                    ]}
                >

                    <TouchableOpacity
                        onPress={handleLogin}
                        accessibilityRole="button"
                        accessibilityLabel={t("login") || "Login"}
                        style={styles.authButton}
                    >
                        <ThemedText style={[styles.authText, authTextStyle, { color: theme.text }]}>
                            {t("login") || "Login"}
                        </ThemedText>
                    </TouchableOpacity>

                    <ThemedText >/</ThemedText>

                    <TouchableOpacity
                        onPress={handleSignup}
                        accessibilityRole="button"
                        accessibilityLabel={t("signup_title") || "Sign up"}
                        style={styles.authButton}
                    >
                        <ThemedText style={[styles.authText, authTextStyle, { color: theme.text }]}>
                            {t("signup_title") || "Sign up"}
                        </ThemedText>
                    </TouchableOpacity>
                </View>
            )
            }

            {/* 🔹 أيقونة مخصصة على الهيدر */}
            {customIcon && (
                <TouchableOpacity
                    onPress={onIconPress}
                    style={[
                        styles.customIconContainer,
                        iconPosition === "left" ? { left: 20 } : { right: 20 },
                    ]}
                >
                    {customIcon}
                </TouchableOpacity>
            )}



            {/* <TouchableOpacity onPress={() => router.back()} style={[
                {
                    marginBottom: 5,
                    alignSelf: "flex-start",
                    position: "absolute",
                    top: 10,
                },
                lang === "ar"
                    ? { right: 10 }   // بالعربي على اليمين
                    : { left: 10 }    // بالإنجليزي على اليسار
            ]}>
                <Ionicons
                    name={lang === "ar" ? "chevron-forward" : "chevron-back"} // 🔁 يعكس السهم
                    size={24}
                    color="#e7eee6ff"
                />
            </TouchableOpacity> */}

            <TouchableOpacity onPress={() => router.back()} style={[
                { position: "absolute", top: 10 },
                lang === "ar" ? { right: 10 } : { left: 10 }
            ]}
            >
                <Ionicons
                    name={lang === "ar" ? "chevron-forward" : "chevron-back"}
                    size={24}
                    color="#e7eee6ff"
                />
            </TouchableOpacity>


            {
                showProfile ? (
                    <View style={[styles.profileContainer, { flexDirection: lang === "ar" ? "row-reverse" : "row" }]}>
                        <Image source={profileImage} style={styles.profileImage} />
                        <View>
                            <ThemedText style={styles.profileName}>{profileName}</ThemedText>
                            <ThemedText style={styles.profileEmail}>{profileEmail}</ThemedText>
                        </View>
                    </View>
                ) : (
                    <>
                        {showLogo && (
                            <Image
                                source={require("../assets/img/logoo.png")}
                                style={[styles.logo, {
                                    textAlign: lang === "ar" ? "right" : "left",
                                    writingDirection: lang === "ar" ? "rtl" : "ltr"
                                }]}
                                resizeMode="contain"
                            />
                        )}
                        {headerText && (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: "center", width: '100%' }}>
                                <ThemedText style={styles.headerText}>{textContent}</ThemedText>
                            </View>
                        )}
                    </>
                )
            }

            {/* Search Bar تحت البروفايل */}
            {showSearch && (
            <View style={styles.searchWrapper}>
                <ThemedTextView type="search" placeholder={t("search_placeholder") || "Search..."} />
            </View>
            )}
        </View >
    );
}

const styles = StyleSheet.create({
    header: {
        //flexDirection: "row",
        //justifyContent: "space-between",
        flexDirection: "column",
        height: 150,
        justifyContent: "center",
        alignItems: "center",
        padding: 15,
        width: "100%",
        backgroundColor: "#4B6A50", // الأخضر
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        marginBottom: -20,     // يخلي الأخضر نازل على الأبيض
        zIndex: 2,             // يخلي الأخضر فوق الأبيض
        elevation: 2,          // (أندرويد) يخلي التأثير يبين
    },
    logo: {
        width: 100,
        height: 100,
    },
    authContainer: {
        position: "absolute",
        top: 12,
        flexDirection: "row",
        alignItems: "center",
        zIndex: 10,
    },
    authButton: {
        paddingHorizontal: 8,
        paddingVertical: 6,
        minHeight: 36,
        justifyContent: "center",
    },
    authText: {
        fontSize: 13,
        textDecorationLine: "underline",
        opacity: 0.95,
    },
    profileContainer: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        // marginTop: 20,
    },
    profileImage: {
        width: 65,
        height: 65,
        borderRadius: 35,
        marginRight: 12,
    },
    profileName: {
        fontSize: 18,
        fontWeight: "bold",
    },
    profileEmail: {
        fontSize: 14,
    },
    headerText: {
        fontSize: 22,
        marginTop: 10,
        color: "#fff",
    },
    searchWrapper: {
        width: "90%",
        marginTop: 10,
    },
    customIconContainer: {
        position: "absolute",
        top: 12,
        zIndex: 10,
        padding: 8,
    },


});
