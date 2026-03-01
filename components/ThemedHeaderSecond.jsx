// import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
// import ThemedText from "./ThemedText";
// import { useColorScheme } from "react-native";
// import { Colors } from "../constants/Colors";
// import { useLanguage } from '../i18n/LanguageProvider';
// import { useTranslation } from "react-i18next";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import ThemedTextView from "./ThemedTextView";

// const ThemedHeaderSecond = ({ profileName = "Guest", }) => {

//     const colorScheme = useColorScheme();
//     const theme = Colors[colorScheme] ?? Colors.light;
//     const router = useRouter();
//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation(); //  يجيب الترجمة حسب اللغة الحالية

//     return (
//         <View style={[styles.header, {
//             textAlign: lang === "ar" ? "right" : "left",
//             writingDirection: lang === "ar" ? "rtl" : "ltr"
//         }, { backgroundColor: theme.background }]}>

//             <TouchableOpacity onPress={() => router.back()} style={{
//                 marginBottom: 5, marginLeft: 10, alignSelf: "flex-start"
//             }}>
//                 <Ionicons name="chevron-back" size={24} color="#e7eee6ff" />
//             </TouchableOpacity>

//             <View >

//                 <View>
//                     <ThemedText style={styles.profileName}>{profileName}</ThemedText>

//                 </View>
//             </View>

//         </View>
//     )
// }

// export default ThemedHeaderSecond

import { StyleSheet, View, TouchableOpacity } from "react-native";
import ThemedText from "./ThemedText";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useLanguage } from "../i18n/LanguageProvider";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const ThemedHeaderSecond = ({ profileName = "Guest", onBack }) => {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const router = useRouter();
    const { lang } = useLanguage();
    const { t } = useTranslation();

    const handleBack = () => {
        if (typeof onBackPress === "function") return onBackPress();
        router.back();
    };

    return (
        <View
            style={[
                styles.header,
                {
                    textAlign: lang === "ar" ? "right" : "left",
                    writingDirection: lang === "ar" ? "rtl" : "ltr",
                    backgroundColor: theme.background,
                },
            ]}
        >
            <TouchableOpacity
                //onPress={handleBack}
                onPress={onBack ? onBack : () => router.back()}
                style={{ marginBottom: 5, marginLeft: 10, alignSelf: "flex-start" }}
            >
                <Ionicons name="chevron-back" size={24} color="#e7eee6ff" />
            </TouchableOpacity>

            <View>
                <ThemedText style={styles.profileName}>{profileName}</ThemedText>
            </View>
        </View>
    );
};

export default ThemedHeaderSecond;

// styles نفسها

const styles = StyleSheet.create({
    header: {
        // flexDirection: "row"
        flexDirection: "column",
        height: 100,
        justifyContent: "center",
        alignItems: "center",
        padding: 15,
        width: "100%",
        backgroundColor: "#4B6A50", // الأخضر
        // borderBottomLeftRadius: 25,
        //borderBottomRightRadius: 25,
        marginBottom: -20,     // يخلي الأخضر نازل على الأبيض
        zIndex: 2,             // يخلي الأخضر فوق الأبيض
        elevation: 2,          // (أندرويد) يخلي التأثير يبين
    },

    profileName: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#fff",

    },
})