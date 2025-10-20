import React from "react";
import { View, Image, FlatList, Text, StyleSheet, useColorScheme } from "react-native";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import { Colors } from "../../constants/Colors";
import { textStyles } from "../../constants/textStyles";

export default function Profile() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    // بيانات مؤقتة
    const tripPlans = [
        { id: "1", name: "Ramallah Trip", image: "../../assets/img/ramallah.jpg" },
        { id: "2", name: "Jenin Trip", image: "../../assets/img/ramallah.jpg" },
        { id: "3", name: "Tulkarm Trip", image: "../../assets/img/ramallah.jpg" },
    ];

    const savedPlaces = [
        { id: "1", name: "Marania Restaurant", image: "../../assets/img/ramallah.jpg" },
        { id: "2", name: "Mukhmas", image: "../../assets/img/ramallah.jpg" },
        { id: "3", name: "Royal Suiets Hotel", image: "../../assets/img/ramallah.jpg" },
    ];

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeader
                showProfile={true}
                profileName="Abdallah Omar"
                profileEmail="abdallahomar@gmail.com"
                profileImage={require("../../assets/img/avatarImage.jpg")} // 🔹 ضيف صورتك هون
            />

            <ThemedContent scrollable={true}>
                {/* Saved Trip Plans */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle }]}>
                    Saved Trip Plans
                </ThemedText>
                <Spacer size={10} />

                <FlatList
                    horizontal
                    data={tripPlans}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <Image source={item.image} style={styles.cardImage} />
                            <Text style={[textStyles.subtitle, { color: theme.text, marginTop: 6 }]}>
                                {item.name}
                            </Text>
                        </View>
                    )}
                />

                {/* Saved Places */}
                <Spacer size={25} />
                <ThemedText style={[textStyles.title, { color: theme.homeTitle }]}>
                    Saved Places
                </ThemedText>
                <Spacer size={10} />

                <FlatList
                    horizontal
                    data={savedPlaces}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <Image source={item.image} style={styles.cardImage} />
                            <Text style={[textStyles.subtitle, { color: theme.text, marginTop: 6 }]}>
                                {item.name}
                            </Text>
                        </View>
                    )}
                />
                <Spacer size={20} />
            </ThemedContent>
        </ThemedViewSecond>
    );
}

const styles = StyleSheet.create({
    card: {
        width: 150,
        backgroundColor: "#fff",
        borderRadius: 15,
        marginRight: 12,
        overflow: "hidden",
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 4,
    },
    cardImage: {
        width: "100%",
        height: 100,
    },
});
