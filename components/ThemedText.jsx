import { Text, useColorScheme } from 'react-native'
import { Colors } from '../constants/Colors'
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

const ThemedText = ({ style, title = false, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    const textColor = title ? theme.title : theme.text

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    return (
        <Text
            style={[{ color: textColor }, {
                textAlign: lang === "ar" ? "right" : "left",
                writingDirection: lang === "ar" ? "rtl" : "ltr"
            }, style]}
            {...props}
        />
    )
}

export default ThemedText