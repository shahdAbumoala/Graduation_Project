import { KeyboardAvoidingView, ScrollView, View, StyleSheet, Dimensions, Platform } from "react-native";
import React from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../context/ThemeProvider";

const { height, width } = Dimensions.get("window");

export default function ThemedContent({ style, children, scrollable = true }) {
    const { theme } = useAppTheme();

    if (!scrollable) {
        return (
            <View style={[styles.content, { backgroundColor: theme.contentbackground }, style]}>
                {children}
            </View>
        );
    }

    return (
        <KeyboardAwareScrollView
            style={[styles.scroll, { backgroundColor: theme.contentbackground }]}
            contentContainerStyle={[
                styles.scrollContent,
                { backgroundColor: theme.contentbackground },
            ]}

            enableOnAndroid={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
        >
            {children}
        </KeyboardAwareScrollView>
    );
}

const styles = StyleSheet.create({
    content: {
        flex: 1,
        padding: 20,
        zIndex: 1,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
        paddingBottom: 30,
    },
});
