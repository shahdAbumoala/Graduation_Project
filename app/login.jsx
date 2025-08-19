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
import { ButtonStyles } from "../constants/ButtonStyles"




const Login = () => {
    const [showPassword, setShowPassword] = useState(false);

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    return (
        <ThemedView >
            <ThemedText style={[textStyles.title, { color: theme.title }]}>Login</ThemedText>
            <Spacer />

            {/* Email */}
            <ThemedText style={[textStyles.label, { color: theme.label }]}>Email</ThemedText>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                keyboardType="email-address"
                placeholderTextColor="#999"
            />

            {/* Password */}
            <ThemedText style={[textStyles.label, { color: theme.label }]}>Password</ThemedText>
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
            </View>


            {/* Button */}
            <ThemedButton style={[ButtonStyles.primary]}
                onPress={() => console.log("Login pressed")}// edit
            >
                <ThemedText style={[textStyles.label, { color: theme.text }]}>Login</ThemedText>
            </ThemedButton>

            <Link href="/ForgotPassword" style={styles.link}><ThemedText style={{ color: theme.newtext }}>Forgot Password </ThemedText></Link>


            {/* Divider */}
            <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.divider} />
            </View>

            {/* Google Login Button */}
            <TouchableOpacity style={styles.googleButton}>
                <Text style={styles.googleButtonText}>Login with Google Account</Text>
            </TouchableOpacity>



            <View style={styles.row}>
                <Text >or </Text>
                <Link href="/sign_up">Create Account</Link>
            </View>

        </ThemedView>
    )
}
/*<ThemedText style={[styles.title, { color: theme.title }]}>Login</ThemedText>*/
/*<Link href="/" style={[styles.link, { color: theme.text }]}><ThemedText>Home Page</ThemedText></Link>*/

/*<ThemedText style={[textStyles.label, { color: theme.label }]}>Email</ThemedText>
            <Link href="/" style={styles.link}><ThemedText style={{ color: theme.newtext }}>Forgot Password </ThemedText></Link>*/


export default Login

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#e0dfe8',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    /*title: {
        fontWeight: 'bold',
        fontSize: 18,
    },*/
    link: {
        textAlign: 'right',
        color: '#1d1f1dff',
        marginVertical: 15,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 10,
        fontSize: 14,
    },
    passwordContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        marginBottom: 10,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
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
        borderColor: '#4E664E',
        borderRadius: 10,
        paddingVertical: 12,
        marginTop: 20,
        alignItems: 'center',
    },
    googleButtonText: {
        color: '#4E664E',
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