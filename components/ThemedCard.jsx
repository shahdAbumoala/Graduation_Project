import { StyleSheet, useColorScheme, View } from 'react-native'
import { Colors } from '../constants/Colors'
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

const ThemedCard = ({ style, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    return (
        <View
            style={[{ backgroundColor: theme.uiBackground }, styles.card, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }, style]}
            {...props}
        />
    )
}

export default ThemedCard

const styles = StyleSheet.create({
    card: {
        borderRadius: 5,
        padding: 20
    }
})