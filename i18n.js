import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from "react-native-localize";
import { I18nManager } from 'react-native';

import en from './locales/en.json';
import ar from './locales/ar.json';

// تحديد لغة الجهاز أو الافتراضية
const locales = RNLocalize.getLocales();
const deviceLang = locales[0]?.languageCode || 'en';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            ar: { translation: ar },
        },
        lng: deviceLang,
        fallbackLng: 'en',
        interpolation: { escapeValue: false },
    });

// ضبط اتجاه النصوص حسب اللغة
if (deviceLang === 'ar') {
    I18nManager.forceRTL(true);
} else {
    I18nManager.forceRTL(false);
}

export default i18n;
