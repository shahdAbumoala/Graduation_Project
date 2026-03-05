import { StyleSheet, TextInput, View, TouchableOpacity } from 'react-native'
import ThemedText from "../components/ThemedText"
import { textStyles } from "../constants/textStyles"
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons"
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { useAppTheme } from "../context/ThemeProvider";

const ThemedTextView = ({ label, placeholder, keyboardType = "default", style, type = "text", secureTextEntry = false, inputStyle, ...props }) => {
    const [showPassword, setShowPassword] = useState(false);
    // const theme = Colors[colorScheme] ?? Colors.light
    const { theme } = useAppTheme();

    const textColor = theme.label;
    const placeholderTextcolor = theme.placeholderTextColor;
    const placeholderBordercolor = theme.placeholderBorderColor;
    const isPassword = type === "password" || type === "confirmPassword";
    const isSearch = type === "search";

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation();
    const rtlStyle = {
        textAlign: lang === "ar" ? "right" : "left",
        writingDirection: lang === "ar" ? "rtl" : "ltr",
    };

    return (
        <View>
            {/* Label */}
            {label ? (
                <ThemedText style={[textStyles.label, { color: textColor }, rtlStyle]}>{label}</ThemedText>
            ) : null}

            {isPassword ? (
                // Password / Confirm Password Input with icon
                <View style={[styles.passwordContainer, { borderColor: placeholderBordercolor }, rtlStyle]}>
                    <TextInput
                        style={[styles.passwordInput, { color: theme.linktext }, rtlStyle, style]}
                        placeholder={placeholder}
                        secureTextEntry={!showPassword}
                        keyboardType={keyboardType}
                        placeholderTextColor={placeholderTextcolor}
                        {...props}
                    />
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={[{ paddingHorizontal: 10 }, {
                            textAlign: lang === "ar" ? "right" : "left",
                            writingDirection: lang === "ar" ? "rtl" : "ltr"
                        }]}
                    >
                        <Ionicons
                            name={showPassword ? "eye-outline" : "eye-off-outline"}
                            size={20}
                            color="#777"
                        />
                    </TouchableOpacity>
                </View>
            ) : isSearch ? (
                //  Search Bar
                <View style={[styles.searchContainer, { backgroundColor: theme.contentbackground, borderColor: placeholderBordercolor }]}>
                    <Ionicons name="search-outline" size={18} color="#777" style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.linktext }, rtlStyle, {
                            textAlign: lang === "ar" ? "right" : "left",
                            writingDirection: lang === "ar" ? "rtl" : "ltr"
                        }]}
                        placeholder={placeholder}
                        keyboardType="default"
                        placeholderTextColor={placeholderTextcolor}
                        {...props}
                    />
                </View>
            ) : (
                // Normal Input 
                <TextInput
                    style={[styles.input, { borderColor: placeholderBordercolor, color: theme.linktext, backgroundColor: theme.contentbackground }, inputStyle, rtlStyle, rtlStyle, style]}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
                    placeholderTextColor={placeholderTextcolor}
                    {...props}
                />
            )}
        </View>
    )
}
export default ThemedTextView

const styles = StyleSheet.create({

    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
        fontSize: 14,
    },
    passwordContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        marginBottom: 15,
        borderRadius: 10,

    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 14,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        //backgroundColor: "#fff",
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 10,
        borderWidth: 1,
        // borderColor: "#ddd",
        width: "100%",
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 10,
    },
})
