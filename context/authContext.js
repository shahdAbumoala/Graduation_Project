import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "expo-router";
import { useLogin } from "../hooks/authentication/useLogin";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppTheme } from "./ThemeProvider";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { login } = useLogin();
  const { setThemeMode } = useAppTheme();


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        // No Firebase session
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          setThemeMode("system");
          return;
        }

        // Login or create user in DB in case of first login by google
        const userData = await login({
          firebase_uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName,
        });

        // Blocked user
        if (userData.is_blocked) {
          await signOut(auth);
          Alert.alert(
            "Account Blocked",
            `Blocked until ${new Date(
              userData.blocked_until
            ).toLocaleDateString()}`
          );
          setUser(null);
          setLoading(false);
          return;
        }

        // Restore Un Blocked user
        const restoredUser = {
          userId: userData.user_id,
          firebase_uid: firebaseUser.uid,
          role: userData.role, // admin | user
          name: userData.name,
          email: userData.email,
          theme: userData.theme,
          language: userData.language,
          isBlocked: userData.is_blocked,
          blockedUntil: userData.blocked_until,
          profile_image: userData.profile_image,
        };

        setUser(restoredUser);
        setLoading(false);

        // فعّل ثيم التطبيق حسب ثيم المستخدم
        if (userData.theme === "dark" || userData.theme === "light") {
          setThemeMode(userData.theme);
        } else {
          setThemeMode("system");
        }

        const POST_LOGIN_REDIRECT_KEY = "post_login_redirect";

        try {
          const redirect = await AsyncStorage.getItem(POST_LOGIN_REDIRECT_KEY);

          if (redirect) {
            await AsyncStorage.removeItem(POST_LOGIN_REDIRECT_KEY);

            const parsed = JSON.parse(redirect);
            if (parsed?.pathname) {
              router.replace({
                pathname: parsed.pathname,
                params: parsed.params || {},
              });
              return;
            }
          }
        } catch (e) {
          // ignore redirect errors and continue normal flow
        }

        // Role-based redirect
        if (userData.role === "admin") {
          router.replace("/admin/AdminHome");
        } else {
          router.replace("/home");
        }

      } catch (err) {
        console.error("Auth restore error:", err);
        await signOut(auth);
        setUser(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
