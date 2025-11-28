
import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useColorScheme,
    View,
    Dimensions,
    FlatList,
    Image,
} from "react-native";
//import { Colors } from "../constants/Colors"
import { Colors } from "../../constants/Colors";

import { Ionicons } from "@expo/vector-icons";
import { ButtonStyles } from "../../constants/ButtonStyles";
import ThemedView from "../../components/ThemedView";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import ThemedButton from "../../components/ThemedButton";
import { textStyles } from "../../constants/textStyles"
import ThemedTextView from "../../components/ThemedTextView";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import { Link } from 'expo-router';
import { useTranslation } from "react-i18next";
import { useLanguage } from '../../i18n/LanguageProvider';
import { useRouter } from "expo-router";

export default function Browse({ style, textStyle, children }) {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const router = useRouter();

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); //  استدعاء الترجمة

    // --- عند الضغط على الكرت
    const handlePress = (item) => {
        // تمرير بيانات الرحلة إلى صفحة التفاصيل
        router.push({
            pathname: "/DetailsPage",
            params: {
                title: item.title,
                description: item.description,
                image: item.image,
                rating: item.rating,
            },
        });
    };

    const categories = [
        { id: "1", name: "Hotels", icon: "bed-outline" },
        { id: "2", name: "Restaurant", icon: "restaurant-outline" },
        { id: "3", name: "Parks", icon: "leaf-outline" },
        { id: "4", name: "Museums", icon: "business-outline" },
    ];

    const topRestaurants = [
        { id: "1", name: "Taneen Restaurant", location: "Nablus, 5 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "2", name: "Marania Restaurant", location: "Ramallah, 4.5 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "3", name: "TWO Taneen Restaurant", location: "Nablus, 5 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "4", name: "THREE Marania Restaurant", location: "Ramallah, 4.5 Stars", image: require("../../assets/img/ramallah.jpg") },
    ];

    const topHotels = [
        { id: "1", name: "Yaldiz Palace Hotel", location: "Nablus, 5 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "2", name: "Royal Suiets Hotel", location: "Ramallah, 4 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "3", name: "two Yaldiz Palace Hotel", location: "Nablus, 5 Stars", image: require("../../assets/img/ramallah.jpg") },
        { id: "4", name: "three Royal Suiets Hotel", location: "Ramallah, 4 Stars", image: require("../../assets/img/ramallah.jpg") },
    ];

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeader
                showProfile={true}
                profileName="Explore Palestinian Locations"
                headerText={t("home")}
            />

            <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
                {/* Categories */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}>
                    Categories
                </ThemedText>
                <Spacer />
                <View style={styles.categoryContainer}>
                    {categories.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.categoryItem}>
                            <Ionicons name={item.icon} size={28} color={theme.iconColorFocused} />
                            <Text style={[textStyles.subtitle, { marginTop: 4, color: theme.iconColorFocused }]}>{item.name}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Top Restaurants */}
                <Spacer size={20} />
                <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                    Top Restaurants
                </ThemedText>
                <Spacer size={10} />
                <FlatList
                    data={topRestaurants}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item)} activeOpacity={0.8}>

                            <View style={styles.card}>
                                <Image source={item.image} style={styles.cardImage} />
                                <Text style={[textStyles.subtitle, { color: theme.subText }]}>{item.name}</Text>
                                <Text style={[textStyles.body, { color: theme.placeholderTextColor }]}>{item.location}</Text>
                            </View>
                        </TouchableOpacity>

                    )}
                />

                {/* Top Hotels */}
                <Spacer size={20} />
                <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                    Top Hotels
                </ThemedText>
                <Spacer size={10} />
                <FlatList
                    data={topHotels}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item)} activeOpacity={0.8}>

                            <View style={styles.card}>
                                <Image source={item.image} style={styles.cardImage} />
                                <Text style={[textStyles.subtitle, { color: theme.subText }]}>{item.name}</Text>
                                <Text style={[textStyles.body, { color: theme.placeholderTextColor }]}>{item.location}</Text>
                            </View>
                        </TouchableOpacity>

                    )}
                />
                {/* Top Parks */}
                <Spacer size={20} />
                <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                    Top Parks
                </ThemedText>
                <Spacer size={10} />
                <FlatList
                    data={topRestaurants}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item)} activeOpacity={0.8}>

                            <View style={styles.card}>
                                <Image source={item.image} style={styles.cardImage} />
                                <Text style={[textStyles.subtitle, { color: theme.subText }]}>{item.name}</Text>
                                <Text style={[textStyles.body, { color: theme.placeholderTextColor }]}>{item.location}</Text>
                            </View>
                        </TouchableOpacity>

                    )}
                />

                {/* Top Museums */}
                <Spacer size={20} />
                <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                    Top Museums
                </ThemedText>
                <Spacer size={10} />
                <FlatList
                    data={topRestaurants}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item)} activeOpacity={0.8}>

                            <View style={styles.card}>
                                <Image source={item.image} style={styles.cardImage} />
                                <Text style={[textStyles.subtitle, { color: theme.subText }]}>{item.name}</Text>
                                <Text style={[textStyles.body, { color: theme.placeholderTextColor }]}>{item.location}</Text>
                            </View>
                        </TouchableOpacity>

                    )}
                />
                <Spacer size={30} />
            </ThemedContent>
        </ThemedViewSecond>
    );
}



const styles = StyleSheet.create({
    categoryContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        flexWrap: "wrap",
    },
    categoryItem: {
        width: "22%",
        backgroundColor: "#fff",
        borderRadius: 16,
        alignItems: "center",
        paddingVertical: 10,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 3,
        marginBottom: 12,
    },
    card: {
        width: 160,
        backgroundColor: "#fff",
        borderRadius: 16,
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