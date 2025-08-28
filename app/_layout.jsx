import React from 'react';
import { Slot } from 'expo-router';
import { LanguageProvider } from '../i18n/LanguageProvider';
import '../i18n/i18n'; // حمّل التهيئة مرة واحدة
import { I18nManager } from "react-native";

// تفعيل RTL قبل أي UI
I18nManager.allowRTL(true);
I18nManager.swapLeftAndRightInRTL(true);

export default function RootLayout() {
    return (
        <LanguageProvider>
            <Slot />
        </LanguageProvider>
    );
}
