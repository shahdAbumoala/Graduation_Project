import { View, Image, StyleSheet } from "react-native";
import React from "react";
import ThemedText from "./ThemedText";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";

export default function ThemedHeader({
    showLogo = true,
    showProfile = false,
    profileName = "Guest",
    profileEmail = "",
    profileImage,
    headerText,
}) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    return (
        <View style={[styles.header, { backgroundColor: theme.background }]}>
            {showProfile ? (
                <View style={styles.profileContainer}>
                    <Image source={profileImage} style={styles.profileImage} />
                    <View>
                        <ThemedText style={styles.profileName}>{profileName}</ThemedText>
                        <ThemedText style={styles.profileEmail}>{profileEmail}</ThemedText>
                    </View>
                </View>
            ) : (
                <>
                    {showLogo && (
                        <Image
                            source={require("../assets/img/logoo.png")}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                    )}
                    {headerText && (
                        <ThemedText style={[styles.headerText, { color: theme.title }]}>
                            {headerText}
                        </ThemedText>
                    )}
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 130,
        justifyContent: "center",
        alignItems: "center",
        padding: 15,
    },
    logo: {
        width: 120,
        height: 120,
    },
    profileContainer: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        // marginTop: 20,
    },
    profileImage: {
        width: 65,
        height: 65,
        borderRadius: 35,
        marginRight: 12,
    },
    profileName: {
        fontSize: 18,
        fontWeight: "bold",
    },
    profileEmail: {
        fontSize: 14,
    },
    headerText: {
        fontSize: 22,
        marginTop: 10,
    },
});
