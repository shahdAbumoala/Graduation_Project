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
// import { Link } from 'expo-router';
// import { useTranslation } from "react-i18next";
// import { useLanguage } from '../../i18n/LanguageProvider';





// export default function SignUp({ style, textStyle, children }) {
//     const [showPassword, setShowPassword] = useState(false);
//     const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//     const colorScheme = useColorScheme()
//     const theme = Colors[colorScheme] ?? Colors.light

//     //const { lang, setAppLanguage } = useContext(LanguageContext);
//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation(); //  استدعاء الترجمة

//     return (
//         <ThemedView
//             showProfileHeader={true}
//             profileName="Abdullah"
//             profileEmail="abdullah@gmail.com"
//             profileImage={require("../../assets/img/avatarImage.jpg")}
//             showSearch={true}
//             safe={true}


//         >

//             {/* Email */}
//             <ThemedTextView
//                 label={t("email")}
//                 placeholder={t("enter_email")}
//                 keyboardType="email-address"
//             />

//             {/* Password */}
//             <ThemedTextView
//                 label={t("password")}
//                 placeholder={t("enter_password")}
//                 type="password"
//             />
//         </ThemedView>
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
import { StyleSheet, useColorScheme, TouchableOpacity } from "react-native";
import { Colors } from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ThemedView from "../../components/ThemedView";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import ThemedTextView from "../../components/ThemedTextView";

import { useTranslation } from "react-i18next";
import { useLanguage } from "../../i18n/LanguageProvider";

export default function Home() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const router = useRouter();

    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // للترجمة

    return (
        <ThemedView safe={true}>
            {/* 🟢 الهيدر (الجزء الأخضر) */}
            <ThemedHeader
                showProfile={true}
                profileName="Abdullah"
                profileEmail="abdullah@gmail.com"
                profileImage={require("../../assets/img/avatarImage.jpg")}
                showLogo={false}
                headerText={t("home")} // مثال: بدل كلمة Home بالترجمة
            />

            {/* ⚪ المحتوى الأبيض */}
            <ThemedContent>

                {/* Back Arrow */}
                <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 5 }}>
                    <Ionicons name="chevron-back" size={24} color="#729f6a" />
                </TouchableOpacity>


                {/* Email */}
                <ThemedTextView
                    label={t("email")}
                    placeholder={t("enter_email")}
                    keyboardType="email-address"
                />

                {/* Password */}
                <ThemedTextView
                    label={t("password")}
                    placeholder={t("enter_password")}
                    type="password"
                />
            </ThemedContent>
        </ThemedView>
    );
}

const styles = StyleSheet.create({});

