import React from "react";
import { View, Image, FlatList, Text, StyleSheet, useColorScheme, TouchableOpacity, } from "react-native";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import { Colors } from "../../constants/Colors";
import { textStyles } from "../../constants/textStyles";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function Profile() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const router = useRouter();

    const { t } = useTranslation();
    //const [saved, setSaved] = React.useState(false);
    //const { i18n } = useTranslation();
    //const isRTL = i18n.language === "ar";

    // بيانات مؤقتة
    const tripPlans = [
        { id: "1", name: "Ramallah Trip", image: require("../../assets/img/ramallah.jpg") },
        { id: "2", name: "Jenin Trip", image: require("../../assets/img/ramallah.jpg") },
        { id: "3", name: "Tulkarm Trip", image: require("../../assets/img/ramallah.jpg") },
        { id: "4", name: "Ramallah Trip", image: require("../../assets/img/ramallah.jpg") },
        { id: "5", name: "Jenin Trip", image: require("../../assets/img/ramallah.jpg") },
        { id: "6", name: "Tulkarm Trip", image: require("../../assets/img/ramallah.jpg") },
    ];

    const savedPlaces = [
        { id: "1", name: "Marania Restaurant", image: require("../../assets/img/ramallah.jpg") },
        { id: "2", name: "Mukhmas", image: require("../../assets/img/ramallah.jpg") },
        { id: "3", name: "Royal Suiets Hotel", image: require("../../assets/img/ramallah.jpg") },
        { id: "4", name: "Marania Restaurant", image: require("../../assets/img/ramallah.jpg") },
        { id: "5", name: "Mukhmas", image: require("../../assets/img/ramallah.jpg") },
        { id: "6", name: "Royal Suiets Hotel", image: require("../../assets/img/ramallah.jpg") },
    ];



    function SavedItemCard({ item, theme }) {
        const [saved, setSaved] = React.useState(false);
        const { i18n } = useTranslation();
        const isRTL = i18n.language === "ar";

        return (
            <View style={styles.card}>
                <View>
                    <Image source={item.image} style={styles.cardImage} />

                    {/*  Save icon*/}
                    <TouchableOpacity
                        style={[
                            styles.saveIconContainer,
                            { [isRTL ? "left" : "right"]: 8 },
                        ]}
                        onPress={() => setSaved(!saved)}
                    >
                        <Ionicons
                            name={saved ? "bookmark" : "bookmark-outline"}
                            size={24}
                            color={saved ? "#FFD700" : "#fff"}
                        />
                    </TouchableOpacity>
                </View>

                <Text style={[textStyles.subtitle, { color: theme.label, marginTop: 6 }]}>
                    {item.name}
                </Text>
            </View>
        );
    }


    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeader
                showProfile={true}
                profileName="My Profile"
                headerText="Profile"
                customIcon={<Ionicons name="settings-outline" size={24} color="#fff" />}
                onIconPress={() => router.push("/ProfileSetting")}
                iconPosition="right"
            />


            <ThemedContent scrollable={true}>

                {/* The trips the user  created */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle }]}>
                    Trips you Created
                </ThemedText>
                {/* <Spacer size={2} /> */}

                <FlatList
                    horizontal
                    data={savedPlaces}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => <SavedItemCard item={item} theme={theme} />}
                />
                <Spacer size={10} />



                {/* Saved Trip Plans */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle }]}>
                    Saved Trip Plans
                </ThemedText>
                {/* <Spacer size={5} /> */}

                {/* <FlatList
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

                            
                            <TouchableOpacity style={styles.saveButton} onPress={() => alert("Saved!")}>
                                <Text style={styles.saveButtonText}>Save</Text>
                            </TouchableOpacity>

                        </View>
                    )}
                /> */}

                <FlatList
                    horizontal
                    data={savedPlaces}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => <SavedItemCard item={item} theme={theme} />}
                />
                <Spacer size={10} />


                {/* Saved Places */}
                {/* <Spacer size={25} /> */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle }]}>
                    Saved Places
                </ThemedText>
                {/* <Spacer size={5} /> */}

                <FlatList
                    // horizontal
                    // data={savedPlaces}
                    // keyExtractor={(item) => item.id}
                    // showsHorizontalScrollIndicator={false}
                    // renderItem={({ item }) => (
                    //     <View style={styles.card}>
                    //         <Image source={item.image} style={styles.cardImage} />
                    //         <Text style={[textStyles.subtitle, { color: theme.text, marginTop: 6 }]}>
                    //             {item.name}
                    //         </Text>
                    //     </View>
                    // )}

                    horizontal
                    data={tripPlans}
                    keyExtractor={(item) => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => <SavedItemCard item={item} theme={theme} />}


                />
                <Spacer size={20} />
            </ThemedContent>
        </ThemedViewSecond>
    );
}

const styles = StyleSheet.create({
    card: {
        width: 140,
        height: 160,
        backgroundColor: "#fff",
        borderRadius: 16,
        marginRight: 12,
        overflow: "hidden",
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 4,
        borderWidth: 2,
        borderColor: "#4F6F46",

    },
    cardImage: {
        width: "100%",
        height: 130,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
    saveButton: {
        backgroundColor: "#007AFF", // أزرق مثلاً
        paddingVertical: 6,
        borderRadius: 8,
        alignItems: "center",
    },

    saveButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 14,
    },
    saveIconContainer: {
        position: "absolute",
        top: 8,
        backgroundColor: "rgba(0,0,0,0.4)", // خلفية شفافة خفيفة
        borderRadius: 20,
        padding: 4,
    },

});
