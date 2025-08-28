import { Image, useColorScheme } from 'react-native'
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from "react-i18next";

// images
import DarkLogo from '../assets/img/logoo.png'
import LightLogo from '../assets/img/logoo.png'

const ThemedLogo = ({ ...props }) => {
    const colorScheme = useColorScheme()
    const logo = colorScheme === 'dark' ? DarkLogo : LightLogo

    const { lang, setAppLanguage } = useLanguage();
    const { t } = useTranslation(); // 👈 يجيب الترجمة حسب اللغة الحالية

    return (
        <Image source={logo} {...props} />
    )
}

export default ThemedLogo