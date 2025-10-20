import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import ThemedText from "./ThemedText";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ThemedTextView from "./ThemedTextView";



export default function ThemedHeader({
    showLogo = true,
    showProfile = false,
    profileName = "Guest",
    textContent = "",
    profileEmail = "",
    profileImage,
    headerText,
}) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const router = useRouter();
    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); //  يجيب الترجمة حسب اللغة الحالية

    return (
        <View style={[styles.header, {
            textAlign: lang === "ar" ? "right" : "left",
            writingDirection: lang === "ar" ? "rtl" : "ltr"
        }, { backgroundColor: theme.background }]}>

            <TouchableOpacity onPress={() => router.back()} style={{
                marginBottom: 5, marginLeft: 10, alignSelf: "flex-start"
            }}>
                <Ionicons name="chevron-back" size={24} color="#e7eee6ff" />
            </TouchableOpacity>

            {
                showProfile ? (
                    <View style={styles.profileContainer}>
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
            <View style={styles.searchWrapper}>
                <ThemedTextView
                    type="search"
                    placeholder={t("search_placeholder") || "Search..."}
                />
            </View>
        </View >
    );
}

const styles = StyleSheet.create({
    header: {
        // flexDirection: "row"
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

});
