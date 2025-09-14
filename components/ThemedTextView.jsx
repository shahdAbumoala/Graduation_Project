import { StyleSheet, TextInput, View, useColorScheme, TouchableOpacity } from 'react-native'
import ThemedText from "../components/ThemedText"
import { textStyles } from "../constants/textStyles"
import { Colors } from '../constants/Colors'
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons"
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

const ThemedTextView = ({ label, placeholder, keyboardType = "default", style, type = "text", secureTextEntry = false, inputStyle, ...props }) => {

    const [showPassword, setShowPassword] = useState(false);
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const textColor = theme.label;
    const placeholderTextcolor = theme.placeholderTextColor;
    const placeholderBordercolor = theme.placeholderBorderColor;
    const isPassword = type === "password" || type === "confirmPassword";
    const isSearch = type === "search";

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // يجيب الترجمة حسب اللغة الحالية

    return (
        <View>
            {/* Label */}
            {label ? (
                <ThemedText style={[textStyles.label, { color: textColor }, {
                    textAlign: lang === "ar" ? "right" : "left",
                    writingDirection: lang === "ar" ? "rtl" : "ltr"
                }]}>{label}</ThemedText>
            ) : null}

            {isPassword ? (
                // Password / Confirm Password Input with icon
                <View style={[styles.passwordContainer, { borderColor: placeholderBordercolor }, {
                    textAlign: lang === "ar" ? "right" : "left",
                    writingDirection: lang === "ar" ? "rtl" : "ltr"
                }]}>
                    <TextInput
                        style={[styles.passwordInput, { color: theme.linktext }, {
                            textAlign: lang === "ar" ? "right" : "left",
                            writingDirection: lang === "ar" ? "rtl" : "ltr"
                        }, style]}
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
                <View style={styles.searchContainer}>
                    <Ionicons name="search-outline" size={18} color="#777" style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, {
                            textAlign: lang === "ar" ? "right" : "left",
                            writingDirection: lang === "ar" ? "rtl" : "ltr"
                        }]}
                        placeholder={placeholder}
                        keyboardType="default"
                        placeholderTextColor="#999"
                        {...props}
                    />
                </View>
            ) : (
                // Normal Input 
                <TextInput
                    style={[styles.input, { borderColor: placeholderBordercolor }, inputStyle, { color: theme.linktext }, {
                        textAlign: lang === "ar" ? "right" : "left",
                        writingDirection: lang === "ar" ? "rtl" : "ltr"
                    }, style]}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
                    placeholderTextColor={placeholderTextcolor}
                    {...props}
                />
            )}

            {/*{secureTextEntry ? (
                // Password Input with icone
                <View style={[styles.passwordContainer, { borderColor: placeholderBordercolor }]}>
                    <TextInput
                        style={[styles.passwordInput, { color: theme.linktext }, style]}
                        placeholder={placeholder}
                        secureTextEntry={!showPassword}
                        keyboardType={keyboardType}
                        placeholderTextColor={placeholderTextcolor}
                        {...props}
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
                </View>
            ) : (
                // Normal Input 
                <TextInput
                    style={[styles.input, { borderColor: placeholderBordercolor }, { color: theme.linktext }, style]}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
                    placeholderTextColor={placeholderTextcolor}
                    {...props}
                />
            )}*/}
        </View>
    )
}
/* return (
        <View style={styles.container}>
           
            <ThemedText style={[textStyles.label, { color: textColor }]}>{label}</ThemedText>

          
            <TextInput
                style={[styles.input, { borderColor: placeholderBordercolor }, style]}
                placeholder={placeholder}
                keyboardType={keyboardType}
                placeholderTextColor={placeholderTextcolor}
                {...props}
            />
        </View >
    ) */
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
        backgroundColor: "#fff",
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        width: "100%",
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 10,
        color: "#000",
    },
})
