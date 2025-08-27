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




const Login = ({ style, textStyle, children }) => {

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const googleButtonBorder = theme.googleButton;

    return (
        <ThemedView >
            <ThemedText style={[textStyles.title, { color: theme.title }]}>Login</ThemedText>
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
                label="Email"
                placeholder="Enter your email"
                keyboardType="email-address"
            />

            {/* Password */}
            <ThemedTextView
                label="Password"
                placeholder="Enter your password"
                type="password"
            />

            {/* Login Button */}
            <ThemedButton style={[ButtonStyles.primary]}
                onPress={() => console.log("Login pressed")}// edit
            >
                <Text>Login</Text>
            </ThemedButton>

            <Link href="/ForgotPassword" style={styles.link}><ThemedText style={{ color: theme.linktext }}>Forgot Password </ThemedText></Link>


            {/* Divider */}
            <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.divider} />
            </View>

            {/* Google Login Button */}
            <TouchableOpacity style={[styles.googleButton, { borderColor: googleButtonBorder }, style]}>
                <ThemedText style={[styles.googleButtonText, { color: googleButtonBorder }, textStyle]}>Login with Google Account</ThemedText>
            </TouchableOpacity>


            {/* or Create Account */}
            <View style={styles.row}>
                <ThemedText style={{ color: theme.linktext }}>or </ThemedText>
                <Link href="/sign_up"><ThemedText style={{ color: theme.linktext }}>Create Account </ThemedText></Link>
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

})