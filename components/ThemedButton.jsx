import { StyleSheet, TouchableOpacity } from 'react-native'
import React from 'react'
import ThemedText from "../components/ThemedText"
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { useAppTheme } from "../context/ThemeProvider";

const ThemedButton = ({ style, textStyle, children, title = false, onPress, ...props }) => {

    const { theme } = useAppTheme();
    const backgroundColor = theme.buttonBackground;
    const textColor = theme.buttonText;

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation();

    const rtlStyle = {
        textAlign: lang === "ar" ? "right" : "left",
        writingDirection: lang === "ar" ? "rtl" : "ltr",
    };

    return (
        <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.buttonBackground }, rtlStyle, style]}
            onPress={onPress}
            {...props}
        >
            <ThemedText style={[styles.buttonText, { color: theme.buttonText }, rtlStyle, textStyle]}
                {...props}>{children}</ThemedText>
        </TouchableOpacity>
    );
}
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