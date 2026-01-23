import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { API_URL } from "../constants/api";
import { useRouter } from "expo-router";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        // No Firebase session
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        // Fetch user from DB
        const res = await fetch(`${API_URL}/authentication/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firebase_uid: firebaseUser.uid }),
        });

        if (!res.ok) {
          setUser(null);
          setLoading(false);
          return;
        }

        const userData = await res.json();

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

        // Restore user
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