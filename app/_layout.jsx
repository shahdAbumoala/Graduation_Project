import React from "react";
import { Slot } from "expo-router";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { AuthProvider } from "../context/authContext";
import { ThemeProvider } from "../context/ThemeProvider";
import "../i18n/i18n";
import { I18nManager } from "react-native";
import Toast from "react-native-toast-message";

// Enable RTL
I18nManager.allowRTL(true);
I18nManager.swapLeftAndRightInRTL(true);

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <>
            <Slot />
            <Toast />
          </>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}