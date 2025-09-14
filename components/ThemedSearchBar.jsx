import { View, StyleSheet } from "react-native";
import React from "react";
import ThemedTextView from "./ThemedTextView";
import { useTranslation } from "react-i18next";

export default function ThemedSearchBar({ placeholder = "Search..." }) {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <ThemedTextView
                placeholder={t("browse_location") || placeholder}
                type="search"
                inputStyle={styles.input}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        marginTop: 10,
    },
    input: {
        backgroundColor: "#fff",
        borderRadius: 10,
        height: 45,
    },
});
