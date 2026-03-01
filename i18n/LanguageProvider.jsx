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
        await AsyncStorage.setItem("appLang", newLang);
        await i18n.changeLanguage(newLang);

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
        // await Updates.reloadAsync();
        try {
            await Updates.reloadAsync();  // 👈 بدون أي arguments
        } catch (e) {
            console.log("Updates.reloadAsync failed:", e);
        }
    };

    return (
        <LanguageContext.Provider value={{ lang, setAppLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);