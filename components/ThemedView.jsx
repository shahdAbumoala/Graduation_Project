import { StyleSheet, useColorScheme, View, Image, Dimensions } from 'react-native'
import React from 'react'
import { Colors } from '../constants/Colors'
import { StatusBar } from 'expo-status-bar';
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

const { width, height } = Dimensions.get("window");

const ThemedView = ({ style, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    return (
        /*<View
            style={[{ backgroundColor: theme.background }, style]}
            {...props}
        />*/

        /*<View style={styles.container}>
            <StatusBar style="light" />*/

        <View style={[{ flex: 1 }, { backgroundColor: theme.background }, {
            textAlign: lang === "ar" ? "right" : "left",
            writingDirection: lang === "ar" ? "rtl" : "ltr"
        }, style]}
            {...props}>

            {/* الجزء العلوي الأخضر */}
            <View style={[styles.header, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }]}>
                <Image
                    source={require('../assets/img/logoo.png')}
                    style={[styles.headerImage, {
                        textAlign: lang === "ar" ? "right" : "left",
                        writingDirection: lang === "ar" ? "rtl" : "ltr"
                    }]}
                    resizeMode="contain"
                />
            </View>

            {/* الجزء الأبيض */}
            <View style={[styles.content, { backgroundColor: theme.contentbackground }, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }, style]}
                {...props}></View>
        </View>
    )
}

export default ThemedView

const styles = StyleSheet.create({
    /*container: {
        flex: 1,
        backgroundColor: '#4E664E', // الأخضر الغامق
    },*/
    header: {
        height: 150,
        justifyContent: 'center',
        backgroundColor: "#5B7357",
        alignItems: "center",
        paddingTop: 10,
        paddingBottom: 5,
    },
    headerImage: {
        width: 150,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        backgroundColor: "#fff",
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        paddingHorizontal: 20,
        paddingTop: 20,
        minHeight: height - 170, // ensures it stretches close to bottom
        width: width, // full width of screen
    },
})