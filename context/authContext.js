import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { API_URL } from "../constants/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    try {
      // No Firebase session
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Try fetching user from DB
      const res = await fetch(`${API_URL}/authentication/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firebase_uid: firebaseUser.uid }),
      });

      // User NOT in DB yet (email verification stage)
      if (!res.ok) {
        setUser(null);
        setLoading(false);
        return;
      }

      const userData = await res.json();
      if (userData.is_blocked) {
        await signOut(auth);
        setUser(null);

        Alert.alert(
          "Account Blocked",
          `Your account is blocked until ${new Date(
            userData.blocked_until
          ).toLocaleDateString()}`
        );

        setLoading(false);
        return;
      }

      // Restore user
      setUser({
        userId: userData.user_id,
        role: userData.role,
        name: userData.name,
        email: userData.email,
        theme: userData.theme,
        language: userData.language,
        points: userData.points,
        level: userData.level,
        isBlocked: userData.is_blocked,
        blockedUntil: userData.blocked_until,
      });

      setLoading(false);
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