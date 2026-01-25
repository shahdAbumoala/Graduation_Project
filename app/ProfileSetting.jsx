import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "../firebaseConfig";
import { useAuth } from "../context/authContext";
import { useLogout } from "../hooks/authentication/useLogout";
import { useUpdateName } from "../hooks/editProfile/useUpdateName";
import { useUpdateTheme } from "../hooks/editProfile/useUpdateTheme";
import { useUpdateLanguage } from "../hooks/editProfile/useUpdateLanguage";

import { uploadToCloudinary } from "../utils/cloudinary";
import { useUpdateProfileImage } from "../hooks/editProfile/useUpdateProfileImage";
import { useLocalSearchParams } from "expo-router";



export default function ProfileSetting() {
  const router = useRouter();

  // 🔹 hooks MUST always run
  const { user, setUser } = useAuth();
  const { logout } = useLogout();
  const { updateName } = useUpdateName();
  const { updateTheme } = useUpdateTheme();
  const { updateLanguage } = useUpdateLanguage();

  const { updateProfileImage } = useUpdateProfileImage();
  const { returnTo } = useLocalSearchParams();


  // 🔹 local UI state (safe defaults)
  const [profileImage, setProfileImage] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState("en");

  const [editOpen, setEditOpen] = useState(false);
  const [tempName, setTempName] = useState("");

  // 🔹 sync when user becomes available
  useEffect(() => {
    if (!user) return;

    setTempName(user.name);
    setIsDark(user.theme === "dark");
    setLanguage(user.language || "en");
    // show saved image if exists
    setProfileImage(user.profile_image || null);

  }, [user]);

  // 🔹 SAFE GUARD (NO early return)
  if (!user) {
    return <View style={{ flex: 1, backgroundColor: "#fff" }} />;
  }

  /* ================= ACTIONS ================= */

  const pickImage = async () => {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Allow gallery access");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (result.canceled) return;

    const compressed = await manipulateAsync(
      result.assets[0].uri,
      [{ resize: { width: 600 } }],
      { compress: 0.7, format: SaveFormat.JPEG }
    );

    // show immediately (optional)
    setProfileImage(compressed.uri);

    // upload to cloudinary
    const imageUrl = await uploadToCloudinary(compressed.uri);

    // save to DB
    await updateProfileImage({
      user_id: user.userId,
      profile_image: imageUrl,
    });

    // update UI permanently
    setProfileImage(imageUrl);
    setUser((prev) => ({ ...prev, profile_image: imageUrl }));

    Alert.alert("Success", "Profile photo updated!");
  } catch (err) {
    Alert.alert("Error", err.message);
  }
};


  const handleSaveName = async () => {
    if (!tempName.trim()) {
      Alert.alert("Validation", "Name is required");
      return;
    }

    await updateName({
      user_id: user.userId,
      name: tempName,
    });

    setUser((prev) => ({ ...prev, name: tempName }));
    setEditOpen(false);
  };

  const handleThemeChange = async (value) => {
    const theme = value ? "dark" : "light";
    setIsDark(value);

    await updateTheme({ user_id: user.userId, theme });
    setUser((prev) => ({ ...prev, theme }));
  };

  const handleLanguageChange = async (lng) => {
    setLanguage(lng);

    await updateLanguage({ user_id: user.userId, language: lng });
    setUser((prev) => ({ ...prev, language: lng }));
  };

  const handleResetPassword = async () => {
    await sendPasswordResetEmail(auth, user.email);
    Alert.alert("Success", "Password reset email sent.");
  };

  /* ================= UI ================= */

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Back */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            router.push(
              typeof returnTo === "string"
                ? returnTo
                : "/(dashboard)/profile"
            )
          }
        >
          <Ionicons name="arrow-back" size={24} color="#4B5D4A" />
        </TouchableOpacity>


        <Text style={styles.title}>Profile Setting</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <Image
              source={
                profileImage
                  ? { uri: profileImage }
                  : require("../assets/img/avatarImage.jpg")
              }
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Ionicons name="camera" size={16} color="#4B5D4A" />
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{user.name}</Text>
              <TouchableOpacity onPress={() => setEditOpen(true)}>
                <Ionicons name="pencil" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleResetPassword}
          >
            <Text style={styles.settingText}>Reset Password</Text>
          </TouchableOpacity>

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingText}>Appearance</Text>
              <Text style={styles.subText}>
                {isDark ? "Dark Mode" : "Light Mode"}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleThemeChange}
              trackColor={{ false: "#E5E7EB", true: "#5F7161" }}
            />
          </View>

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingText}>Language</Text>
              <Text style={styles.subText}>
                {language === "ar" ? "Arabic" : "English"}
              </Text>
            </View>

            <View style={styles.langGroup}>
              {["en", "ar"].map((lng) => (
                <TouchableOpacity
                  key={lng}
                  style={[
                    styles.langBtn,
                    language === lng && styles.langActive,
                  ]}
                  onPress={() => handleLanguageChange(lng)}
                >
                  <Text
                    style={[
                      styles.langText,
                      language === lng && styles.langTextActive,
                    ]}
                  >
                    {lng.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Name Modal */}
      <Modal transparent visible={editOpen} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Name</Text>

            <TextInput
              value={tempName}
              onChangeText={setTempName}
              style={styles.modalInput}
              placeholder="Enter your name"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditOpen(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveName}
              >
                <Text style={{ color: "#fff" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 140,     
    paddingBottom: 20, 
  },
  backButton: {
    position: "absolute",
    top: 70,
    left: 20,
  },
  title: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 30,
  },
  profileCard: {
    backgroundColor: "#5F7161",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20
  },
  avatarWrapper: {
    marginRight: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  cameraBtn: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 6,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  email: {
    color: "#E5E7EB",
    marginTop: 2,
  },
  settingsCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    marginTop: 25,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  settingItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  settingRow: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  settingText: {
    fontWeight: "600",
  },
  subText: {
    color: "#6B7280",
    fontSize: 13,
    marginTop: 4,
  },
  langGroup: {
    flexDirection: "row",
    gap: 8,
  },
  langBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  langActive: {
    backgroundColor: "#5F7161",
  },
  langText: {
    fontWeight: "600",
    color: "#374151",
  },
  langTextActive: {
    color: "#fff",
  },
  logoutBtn: {
    backgroundColor: "#5F7161",
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 40,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    padding: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 15,
  },
  cancelBtn: {
    padding: 10,
  },
  saveBtn: {
    backgroundColor: "#5F7161",
    padding: 10,
    borderRadius: 8,
  },
});
