import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from '../locales/en.json';
import ar from '../locales/ar.json';

// تحديد لغة الجهاز كبداية
const deviceLang = Localization.locale?.toLowerCase().startsWith('ar') ? 'ar' : 'en';

i18n
    .use(initReactI18next)
    .init({
        compatibilityJSON: 'v3', // مفيد مع Expo/Hermes
        resources: {
            en: { translation: en },
            ar: { translation: ar }
        },
        lng: deviceLang,         // لغة البداية
        fallbackLng: 'en',
        interpolation: { escapeValue: false }
    });

export default i18n;
