import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import ThemedView from "../../components/ThemedView";
import ThemedContent from "../../components/ThemedContent";
import ThemedHeaderBottom from "../../components/ThemedHeaderBottom";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ThemedTextView from "../../components/ThemedTextView";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../i18n/LanguageProvider";


export default function Profile() {

    const router = useRouter();
    const { t } = useTranslation(); // للترجمة
    return (
        <ThemedView safe={true}>
            {/* الأبيض الأساسي */}
            <ThemedContent>
                {/* محتوى الصفحة */}
                {/* Back Arrow */}
                <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 5 }}>
                    <Ionicons name="chevron-back" size={24} color="#729f6a" />
                </TouchableOpacity>


                {/* Email */}
                <ThemedTextView
                    label={t("email")}
                    placeholder={t("enter_email")}
                    keyboardType="email-address"
                />
            </ThemedContent>

            {/* الأخضر يجي فوق الأبيض */}
            <ThemedHeaderBottom title="Profile" />
        </ThemedView>
    );
}
