// import React, { useState } from "react";
// import { StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View, Dimensions, } from "react-native";
// //import { Colors } from "../constants/Colors"
// import { Colors } from "../../constants/Colors";

// import { Ionicons } from "@expo/vector-icons";
// import { ButtonStyles } from "../../constants/ButtonStyles";
// import ThemedView from "../../components/ThemedView";
// import ThemedText from "../../components/ThemedText";
// import Spacer from "../../components/Spacer";
// import ThemedButton from "../../components/ThemedButton";
// import { textStyles } from "../../constants/textStyles"
// import ThemedTextView from "../../components/ThemedTextView";
// import ThemedViewSecond from "../../components/ThemedViewSecond";
// import ThemedHeader from "../../components/ThemedHeader";
// import ThemedContent from "../../components/ThemedContent";
// import { Link } from 'expo-router';
// import { useTranslation } from "react-i18next";
// import { useLanguage } from '../../i18n/LanguageProvider';
// import { useRouter } from "expo-router";





// export default function Home({ style, textStyle, children }) {
//     const [showPassword, setShowPassword] = useState(false);
//     const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//     const colorScheme = useColorScheme()
//     const theme = Colors[colorScheme] ?? Colors.light

//     const router = useRouter();

//     //const { lang, setAppLanguage } = useContext(LanguageContext);
//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation(); //  استدعاء الترجمة

//     return (
//         <ThemedViewSecond style={{ flex: 1 }}
//         // showProfileHeader={true}
//         // profileName="Abdullah"
//         // profileEmail="abdullah@gmail.com"
//         // profileImage={require("../../assets/img/avatarImage.jpg")}
//         // showSearch={true}
//         // safe={true}
//         >

//             <ThemedHeader
//                 showProfile={true}
//                 profileName="Abdullah"
//                 profileEmail="abdullah@gmail.com"
//                 profileImage={require("../../assets/img/avatarImage.jpg")}
//                 headerText={t("home")} // أو أي نص بدك ياه
//             />


//             {/* Content */}
//             <ThemedContent style={{ flex: 1 }}>

//                 <ThemedText style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}>{t("home_page_title")}</ThemedText>
//                 <Spacer />

//                 <ThemedText style={[textStyles.description, { color: theme.descriptionHome }]}>{t("home_page_description")}</ThemedText>
//                 <Spacer />



//             </ThemedContent>
//         </ThemedViewSecond>
//     );
// }
// /* <ThemedView
//             showLogo={false}
//             showText={true}
//             textContent={t("reset_password_title")}
//             showSearch={true}>

//         </ThemedView>*/

// const styles = StyleSheet.create({


// });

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
import { useSafeAreaInsets } from "react-native-safe-area-context"; // كتبة react-native-safe-area-context لتضيفي padding يراعي الـ bottom area

const { width } = Dimensions.get("window");

const PREMADE_DATA = [
    {
        id: "1",
        title: "Ramallah Trip",
        description: "A fun-filled trip to Ramallah for all ages.",
        image: require("../../assets/img/ramallah.jpg"),
        rating: 4.5,
    },
    {
        id: "2",
        title: "Jenin Trip",
        description: "A religious filled trip to Jenin for teenagers.",
        image: require("../../assets/img/ramallah.jpg"),
        rating: 4.2,
    },
    {
        id: "3",
        title: "Nablus Trip",
        description: "A historical filled trip to Nablus for children.",
        image: require("../../assets/img/ramallah.jpg"),
        rating: 4.7,
    },
    {
        id: "4",
        title: "Nablus Trip",
        description: "A historical filled trip to Nablus for children.",
        image: require("../../assets/img/ramallah.jpg"),
        rating: 4.7,
    },
    {
        id: "5",
        title: "Nablus Trip",
        description: "A historical filled trip to Nablus for children.",
        image: require("../../assets/img/ramallah.jpg"),
        rating: 4.7,
    },
];



export default function Home({ style, textStyle, children }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const router = useRouter();

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation();

    //const [isUserLoggedIn, setIsUserLoggedIn] = useState(true);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);

    const insets = useSafeAreaInsets();


    // --- عند الضغط على الكرت
    const handlePress = (item) => {
        // تمرير بيانات الرحلة إلى صفحة التفاصيل
        router.push({
            // pathname: "/DetailsPage",
            params: {
                title: item.title,
                description: item.description,
                image: item.image,
                rating: item.rating,
            },
        });
    };

    // --- ريندر كرت الرحلة (العنصر في القائمة العمودية)
    const renderTripCard = ({ item }) => {
        return (
            <TouchableOpacity style={[styles.card, { backgroundColor: theme.cardBackground }]}
                onPress={() => handlePress(item)} //التنقل عند الضغط
            >

                <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
                <View style={styles.cardBody}>
                    <View style={styles.cardHeader}>
                        <Text style={[textStyles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                        <TouchableOpacity style={styles.bookmark}>
                            <Ionicons name="bookmark-outline" size={20} color={theme.icon} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.ratingRow}>
                        {renderStars(item.rating)}
                        <Text style={[styles.ratingText, { color: theme.muted }]}>{item.rating.toFixed(1)}</Text>
                    </View>

                    <Text numberOfLines={2} style={[textStyles.descriptionSmall, { color: theme.description }]}>
                        {item.description}
                    </Text>
                </View>
            </TouchableOpacity >
        );
    };

    // --- ريندر الصور الصغيرة للقائمة الأفقية (Saved Trips)
    const renderSavedItem = ({ item }) => (
        <TouchableOpacity style={styles.savedItem}>
            <Image source={item.image} style={styles.savedImage} />
            <Text style={[styles.savedTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
        </TouchableOpacity>
    );

    // --- دالة بسيطة لتحويل التقييم لنجوم مرئية
    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const halfStar = rating - fullStars >= 0.5;
        const stars = [];

        for (let i = 0; i < fullStars; i++) {
            stars.push(<Ionicons key={"s" + i} name="star" size={14} color="#f1c40f" style={{ marginRight: 3 }} />);
        }
        if (halfStar) {
            stars.push(<Ionicons key={"half"} name="star-half" size={14} color="#f1c40f" />);
        }
        return <View style={{ flexDirection: "row", alignItems: "center" }}>{stars}</View>;
    };

    return (
        <ThemedViewSecond style={{ flex: 1 }}>
            <ThemedHeader
                showProfile={true}
                profileName={t("profileName")}
                profileEmail={t("profileEmail")}
                profileImage={require("../../assets/img/avatarImage.jpg")}
                headerText={t("home")}
                showAuthLinks={!isUserLoggedIn}
            />

            <ThemedContent scrollable={false} style={{
                flex: 1, paddingHorizontal: 16, paddingBottom: insets.bottom + 170, // تلقائي + مساحة إضافية للزر

            }}>

                {/* عنوان الصفحة ووصفها */}
                <ThemedText style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}>{t("home_page_title")}</ThemedText>
                <Spacer />
                <ThemedText style={[textStyles.description, { color: theme.descriptionHome }]}>{t("home_page_description")}</ThemedText>
                <Spacer />


                {/* --- Pre Made Trip Plans (قائمة عمودية من الكروت) */}
                <View style={{ marginBottom: 24 }}>


                    <FlatList
                        data={PREMADE_DATA}
                        renderItem={renderTripCard}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                    // لو حبيت تعمل infinite scrolling:
                    // onEndReached={...} و onEndReachedThreshold={0.5}
                    />
                </View>

            </ThemedContent>
        </ThemedViewSecond>
    );
}

const styles = StyleSheet.create({
    rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },

    card: {
        flexDirection: "row",
        borderRadius: 12,
        overflow: "hidden",

        // 👇 الحدود (خفيفة ولون رمادي فاتح)
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.1)",

        // 👇 الشادو (يخلي الكارد بارز شوي)
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },

        // 👇 لرفع الشادو على أندرويد
        elevation: 3,

        backgroundColor: "#fff", // تأكدي من وجود لون خلفية
    },

    cardImage: {
        width: 100,
        height: 100,
    },
    cardBody: {
        flex: 1,
        padding: 12,
        justifyContent: "center",
    },
    cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    bookmark: { padding: 6 },
    ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 6, marginBottom: 6 },
    ratingText: { marginLeft: 6, fontSize: 13 },

    savedItem: {
        width: 96,
        marginRight: 12,
        alignItems: "center",
    },
    savedImage: {
        width: 96,
        height: 64,
        borderRadius: 8,
    },
    savedTitle: {
        marginTop: 6,
        fontSize: 12,
    },
});
