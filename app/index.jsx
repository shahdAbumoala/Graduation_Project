import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Image, Animated } from "react-native";
import { useRouter } from "expo-router";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import Logo from "../assets/img/logoo.png";
import { I18nManager } from "react-native";

// تمكين RTL والتخزين عشان ما ينمسح بعد restart
I18nManager.allowRTL(true);
I18nManager.swapLeftAndRightInRTL(true);

const Splash = () => {
    const router = useRouter();
    const fadeAnim = useRef(new Animated.Value(0)).current; // initial opacity = 0

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 2000, // 2 ثواني
            useNativeDriver: true,
        }).start();

        const timeout = setTimeout(() => {
            router.replace("./(dashboard)/home");
        }, 5000);

        return () => clearTimeout(timeout);
    }, []);

    return (
        <View style={styles.container}>
            <Animated.Image source={Logo} style={[styles.logo, { opacity: fadeAnim }]} />
            <Spacer />
            <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
                3al blaad
            </Animated.Text>
        </View>
    );
};

export default Splash;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
    },
    logo: {
        width: 150,
        height: 150,
        borderRadius: 75,
    },
    title: {
        fontWeight: "bold",
        fontSize: 28,
        marginTop: 20,
        color: "#2f4f2f",
    },
});




