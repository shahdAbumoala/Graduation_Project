import { View } from "react-native";
import React from "react";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

export default function ThemedViewSecond({ style, children, safe = true, ...props }) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const insets = useSafeAreaInsets();

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); //  يجيب الترجمة حسب اللغة الحالية

    return (
        <View
            style={[
                {
                    flex: 1,
                    backgroundColor: theme.background,
                    //backgroundColor: theme.iconColorFocused,
                    paddingTop: safe ? insets.top : 0,
                    //paddingBottom: safe ? insets.bottom : 0,
                }, {
                    textAlign: lang === "ar" ? "right" : "left",
                    writingDirection: lang === "ar" ? "rtl" : "ltr"
                },
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
}