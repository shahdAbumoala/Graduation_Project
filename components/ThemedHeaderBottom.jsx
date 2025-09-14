// ThemedHeaderBottom.jsx
import { View, Text, StyleSheet } from "react-native";
import React from "react";

export default function ThemedHeaderBottom({ title }) {
    return (
        <View style={styles.header}>
            <Text style={styles.text}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 180,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#5B7357", // أخضر
        padding: 15,
        borderBottomLeftRadius: 25, // 👈 الحواف السفلية
        borderBottomRightRadius: 25,
    },
    text: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "bold",
    },
});
