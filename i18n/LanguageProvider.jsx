/*import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates'; // اختياري
import i18n from './i18n';

const LanguageContext = createContext({
    lang: i18n.language || 'en',
    setAppLanguage: async (_lng) => { }
});

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(i18n.language || 'en');

    // عند الإقلاع: لو فيه لغة محفوظة، طبقيها
    useEffect(() => {
        (async () => {
            const saved = await AsyncStorage.getItem('lang');
            if (saved && saved !== lang) {
                await i18n.changeLanguage(saved);
                setLang(saved);
                applyRTL(saved);
            } else {
                applyRTL(lang);
            }
        })();
    }, []);

    const applyRTL = (lng) => {
        const shouldRTL = lng.startsWith('ar');
        // مسموح بالـ RTL
        I18nManager.allowRTL(true);

        // لو الحالة اختلفت، نعمل forceRTL
        if (I18nManager.isRTL !== shouldRTL) {
            I18nManager.forceRTL(shouldRTL);
            // ملاحظة: بعض الأجهزة تحتاج إعادة تحميل لتطبيق RTL على مستوى التطبيق
        }
    };

    const setAppLanguage = async (lng) => {
        await AsyncStorage.setItem('lang', lng);
        await i18n.changeLanguage(lng);
        setLang(lng);
        const wasRTL = I18nManager.isRTL;
        applyRTL(lng);

        // لو تغيرت حالة RTL، يفضّل إعادة تحميل التطبيق
        if (Platform.OS !== 'web' && wasRTL !== lng.startsWith('ar')) {
            try {
                await Updates.reloadAsync(); // ينعش التطبيق لتطبيق RTL عالميًا
            } catch {
                // لو فشل، المستخدم يقدر يغلق ويفتح التطبيق يدويًا
            }
        }
    };

    return (
        <LanguageContext.Provider value={{ lang, setAppLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);*/

import React, { createContext, useContext, useState, useEffect } from "react";
import i18n from "./i18n";
import * as Updates from "expo-updates";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";

I18nManager.allowRTL(true);
I18nManager.swapLeftAndRightInRTL(true);

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState("en");

    useEffect(() => {
        // استرجاع اللغة المحفوظة عند تشغيل التطبيق
        const loadLang = async () => {
            const savedLang = await AsyncStorage.getItem("appLang");
            if (savedLang) {
                setLang(savedLang);
                i18n.changeLanguage(savedLang);
                if (savedLang === "ar") {
                    I18nManager.forceRTL(true);
                } else {
                    I18nManager.forceRTL(false);
                }
            }
        };
        loadLang();
    }, []);

    const setAppLanguage = async (newLang) => {
        setLang(newLang);
        i18n.changeLanguage(newLang);
        await AsyncStorage.setItem("appLang", newLang);

        if (newLang === "ar") {
            I18nManager.allowRTL(true);
            I18nManager.forceRTL(true);
        } else {
            I18nManager.allowRTL(false);
            I18nManager.forceRTL(false);
        }

        // ضروري لإعادة بناء الـ UI بالاتجاه الجديد
        //Expo.Updates.reloadAsync(); // أو Restart app (حسب مشروعك)
        // إعادة تشغيل التطبيق حتى ياخذ الاتجاه الجديد
        await Updates.reloadAsync();

    };

    return (
        <LanguageContext.Provider value={{ lang, setAppLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);

