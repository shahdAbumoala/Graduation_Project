import { Text } from 'react-native'
import { Colors } from '../constants/Colors'
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";
import { useAppTheme } from "../context/ThemeProvider";

const ThemedText = ({ style, title = false, ...props }) => {

    const { theme } = useAppTheme();
    const textColor = title ? theme.title : theme.text

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation();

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