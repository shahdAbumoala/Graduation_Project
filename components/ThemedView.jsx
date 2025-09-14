import { View } from "react-native";
import React from "react";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ThemedView({ style, children, safe = true, ...props }) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const insets = useSafeAreaInsets();

    return (
        <View
            style={[
                {
                    flex: 1,
                    backgroundColor: theme.background,
                    paddingTop: safe ? insets.top : 0,
                    paddingBottom: safe ? insets.bottom : 0,
                },
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
}

// import { StyleSheet, useColorScheme, View, Image, Dimensions } from 'react-native'
// import React from 'react'
// import { Colors } from '../constants/Colors'
// import { StatusBar } from 'expo-status-bar';
// import { useLanguage } from '../i18n/LanguageProvider';
// import { useTranslation } from "react-i18next";
// import ThemedText from "../components/ThemedText"
// import ThemedTextView from "../components/ThemedTextView";
// import { useSafeAreaInsets } from 'react-native-safe-area-context'

// const { width, height } = Dimensions.get("window");

// const ThemedView = ({ style, showLogo = true, showText = false, textContent = "", showSearch = false, searchPlaceholder = "Search...", showProfileHeader = false, profileName = "Guest", profileEmail = "", profileImage, safe = false, ...props }) => {
//     const colorScheme = useColorScheme()
//     const theme = Colors[colorScheme] ?? Colors.light

//     const { lang, setAppLanguage } = useLanguage();
//     const { t } = useTranslation(); //  يجيب الترجمة حسب اللغة الحالية

//     const insets = useSafeAreaInsets()

//     if (!safe) return (
//         /*<View
//             style={[{ backgroundColor: theme.background }, style]}
//             {...props}
//         />*/

//         /*<View style={styles.container}>
//             <StatusBar style="light" />*/

//         <View style={[{ flex: 1 }, { backgroundColor: theme.background }, {
//             textAlign: lang === "ar" ? "right" : "left",
//             writingDirection: lang === "ar" ? "rtl" : "ltr"
//         }, style]}
//             {...props}>

//             {/* الجزء العلوي الأخضر */}
//             <View style={[styles.header, {
//                 textAlign: lang === "ar" ? "right" : "left",
//                 writingDirection: lang === "ar" ? "rtl" : "ltr"
//             }]}>
//                 {/*  Profile Header */}
//                 {showProfileHeader && (
//                     <View style={styles.profileContainer}>
//                         <Image
//                             source={profileImage}
//                             style={styles.profileImage}
//                         />
//                         <View >
//                             <ThemedText style={styles.profileName}>{profileName}</ThemedText>
//                             <ThemedText style={styles.profileEmail}>{profileEmail}</ThemedText>
//                         </View>
//                     </View>
//                 )}
//                 {/*  الهيدر الأصلي يضل زي ما هو */}
//                 {!showProfileHeader && (
//                     <>
//                         {showLogo && (
//                             <Image
//                                 source={require('../assets/img/logoo.png')}
//                                 style={[styles.headerImage, {
//                                     textAlign: lang === "ar" ? "right" : "left",
//                                     writingDirection: lang === "ar" ? "rtl" : "ltr"
//                                 }]}
//                                 resizeMode="contain"
//                             />
//                         )}
//                         {showText && (
//                             <View style={{ flex: 1, justifyContent: 'center', alignItems: "center", width: '100%' }}>
//                                 <ThemedText style={styles.headerText}>{textContent}</ThemedText>
//                             </View>
//                         )}

//                     </>
//                 )}
//                 {/*  السيرش يظهر في الحالتين */}

//                 {showSearch && (
//                     <View style={{ width: '100%', marginTop: 'auto' }}>
//                         <ThemedTextView
//                             placeholder={t("browse_location")}
//                             type="search"
//                             inputStyle={{
//                                 backgroundColor: "#fff",
//                                 borderRadius: 10,
//                                 height: 45,
//                             }}
//                             style={{ marginTop: 10, width: '100%' }}
//                         />
//                     </View>
//                 )}



//                 {/*<Image
//                     source={require('../assets/img/logoo.png')}
//                     style={[styles.headerImage, {
//                         textAlign: lang === "ar" ? "right" : "left",
//                         writingDirection: lang === "ar" ? "rtl" : "ltr"
//                     }]}
//                     resizeMode="contain"
//                 />*/}
//             </View>

//             {/* الجزء الأبيض */}
//             <View style={[styles.content, { backgroundColor: theme.contentbackground }, {
//                 textAlign: lang === "ar" ? "right" : "left",
//                 writingDirection: lang === "ar" ? "rtl" : "ltr"
//             }, style]}
//                 {...props}></View>
//         </View >
//     )



//     return (
//         <View style={[{ flex: 1 }, { backgroundColor: theme.background }, {
//             textAlign: lang === "ar" ? "right" : "left",
//             writingDirection: lang === "ar" ? "rtl" : "ltr",
//             paddingTop: insets.top,
//             paddingBottom: insets.bottom,
//         }, style]}
//             {...props}>

//             {/* الجزء العلوي الأخضر */}
//             <View style={[styles.header, {
//                 textAlign: lang === "ar" ? "right" : "left",
//                 writingDirection: lang === "ar" ? "rtl" : "ltr"
//             }]}>
//                 {/*  Profile Header */}
//                 {showProfileHeader && (
//                     <View style={styles.profileContainer}>
//                         <Image
//                             source={profileImage}
//                             style={styles.profileImage}
//                         />
//                         <View >
//                             <ThemedText style={styles.profileName}>{profileName}</ThemedText>
//                             <ThemedText style={styles.profileEmail}>{profileEmail}</ThemedText>
//                         </View>
//                     </View>
//                 )}
//                 {/*  الهيدر الأصلي يضل زي ما هو */}
//                 {!showProfileHeader && (
//                     <>
//                         {showLogo && (
//                             <Image
//                                 source={require('../assets/img/logoo.png')}
//                                 style={[styles.headerImage, {
//                                     textAlign: lang === "ar" ? "right" : "left",
//                                     writingDirection: lang === "ar" ? "rtl" : "ltr"
//                                 }]}
//                                 resizeMode="contain"
//                             />
//                         )}
//                         {showText && (
//                             <View style={{ flex: 1, justifyContent: 'center', alignItems: "center", width: '100%' }}>
//                                 <ThemedText style={styles.headerText}>{textContent}</ThemedText>
//                             </View>
//                         )}

//                     </>
//                 )}
//                 {/*  السيرش يظهر في الحالتين */}

//                 {showSearch && (
//                     <View style={{ width: '100%', marginTop: 'auto' }}>
//                         <ThemedTextView
//                             placeholder={t("browse_location")}
//                             type="search"
//                             inputStyle={{
//                                 backgroundColor: "#fff",
//                                 borderRadius: 10,
//                                 height: 45,
//                             }}
//                             style={{ marginTop: 10, width: '100%' }}
//                         />
//                     </View>
//                 )}



//                 {/*<Image
//                     source={require('../assets/img/logoo.png')}
//                     style={[styles.headerImage, {
//                         textAlign: lang === "ar" ? "right" : "left",
//                         writingDirection: lang === "ar" ? "rtl" : "ltr"
//                     }]}
//                     resizeMode="contain"
//                 />*/}
//             </View>

//             {/* الجزء الأبيض */}
//             <View style={[styles.content, { backgroundColor: theme.contentbackground }, {
//                 textAlign: lang === "ar" ? "right" : "left",
//                 writingDirection: lang === "ar" ? "rtl" : "ltr",
//             }, style]}
//                 {...props}></View>
//         </View >
//     )


// }

// export default ThemedView

// const styles = StyleSheet.create({
//     /*container: {
//         flex: 1,
//         backgroundColor: '#4E664E', // الأخضر الغامق
//     },*/
//     header: {
//         height: 180,
//         justifyContent: 'center',
//         backgroundColor: "#5B7357",
//         alignItems: "center",
//         paddingTop: 10,
//         paddingBottom: 5,
//         paddingHorizontal: 20,
//         flexDirection: 'column',
//     },
//     headerImage: {
//         width: 150,
//         height: 150,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     headerText: {
//         fontSize: 24,
//         color: '#fff',
//     },
//     content: {
//         flex: 1,
//         backgroundColor: "#fff",
//         borderTopLeftRadius: 25,
//         borderTopRightRadius: 25,
//         paddingHorizontal: 20,
//         paddingTop: 20,
//         minHeight: height - 170, // ensures it stretches close to bottom
//         width: width, // full width of screen
//     },

//     profileContainer: {
//         flexDirection: "row",
//         alignItems: "center",
//         width: "100%",
//         marginBottom: 10,
//         marginTop: 25,
//     },
//     profileImage: {
//         width: 65,
//         height: 65,
//         borderRadius: 35,
//         marginRight: 12,
//     },
//     profileName: {
//         fontSize: 18,
//         color: "#fff",
//         fontWeight: "bold",
//     },
//     profileEmail: {
//         fontSize: 14,
//         color: "#eee",
//     },
//     profileLoginText: {
//         fontSize: 12,
//         color: "#ddd",
//         fontWeight: "bold",
//     },
// })