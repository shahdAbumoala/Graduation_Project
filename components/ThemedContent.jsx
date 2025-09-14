import { View, StyleSheet, Dimensions } from "react-native";
import React from "react";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";

const { height, width } = Dimensions.get("window");

export default function ThemedContent({ style, children }) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    return (
        <View
            style={[
                styles.content,
                { backgroundColor: theme.contentbackground },
                style,
            ]}
        >
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    content: {
        flex: 1,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        paddingHorizontal: 20,
        paddingTop: 20,
        minHeight: height - 170, // زي كودك الأصلي
        width: width,
    },
});
