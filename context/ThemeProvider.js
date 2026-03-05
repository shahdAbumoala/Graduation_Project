import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "../constants/Colors";

const STORAGE_KEY = "app_theme_mode"; // light | dark | system

const ThemeContext = createContext({
    themeMode: "system",
    resolvedScheme: "light",
    theme: Colors.light,
    setThemeMode: async (_mode) => { },
});

export const ThemeProvider = ({ children }) => {
    const systemScheme = useColorScheme(); // light/dark
    const [themeMode, setThemeModeState] = useState("system");

    // load saved mode once
    useEffect(() => {
        (async () => {
            try {
                const saved = await AsyncStorage.getItem(STORAGE_KEY);
                if (saved === "light" || saved === "dark" || saved === "system") {
                    setThemeModeState(saved);
                }
            } catch (e) { }
        })();
    }, []);

    const resolvedScheme =
        themeMode === "system" ? (systemScheme ?? "light") : themeMode;

    const theme = Colors[resolvedScheme] ?? Colors.light;

    const setThemeMode = async (mode) => {
        const next = mode === "light" || mode === "dark" || mode === "system" ? mode : "system";
        setThemeModeState(next);
        try {
            await AsyncStorage.setItem(STORAGE_KEY, next);
        } catch (e) { }
    };

    const value = useMemo(
        () => ({ themeMode, resolvedScheme, theme, setThemeMode }),
        [themeMode, resolvedScheme, theme]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useAppTheme = () => useContext(ThemeContext);