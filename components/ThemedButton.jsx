import { StyleSheet, Text, TouchableOpacity, useColorScheme } from 'react-native'
import React from 'react'
import { Colors } from '../constants/Colors'
import ThemedText from "../components/ThemedText"
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

const ThemedButton = ({ style, textStyle, children, title = false, onPress, ...props }) => {

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const backgroundColor = theme.buttonBackground;
    const textColor = theme.buttonText;

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    return (
        <TouchableOpacity
            style={[styles.button, { backgroundColor }, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }, style]}
            onPress={onPress}
            {...props}
        >
            <ThemedText style={[styles.buttonText, { color: textColor }, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }, style]}
                {...props}>{children}</ThemedText>
        </TouchableOpacity>
    );
}
/**   style={[styles.button, { backgroundColor }, style]}
            onPress={onPress}
            {...props}
        >
            <ThemedText style={[styles.buttonText, { color: textColor }, style]}
                {...props}>{children}</ThemedText>
        </TouchableOpacity> */
export default ThemedButton

const styles = StyleSheet.create({

    button: {
        borderRadius: 8,
        justifyContent: 'center',
        paddingVertical: 12,
        alignItems: "center",
        marginTop: 5,
    },
    buttonText: {
        fontWeight: "bold",
        fontSize: 16,
    },
})