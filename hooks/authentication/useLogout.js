import { auth } from "../../firebaseConfig";
import { signOut } from "firebase/auth";
import { useAuth } from "../../context/authContext";
import { useRouter } from "expo-router";

export const useLogout = () => {
  const { setUser } = useAuth();
  const router = useRouter();

  const logout = async () => {
    await signOut(auth);      // Firebase logout
    setUser(null);            // Clear AuthContext
    router.replace("/home"); // Go to the home page as a guest user
  };

  return { logout };
};
