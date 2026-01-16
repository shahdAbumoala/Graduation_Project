import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/authContext";
import { useEditProfile } from "../hooks/useEditProfile";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";

export default function EditProfile() {
  const navigation = useNavigation();
  const router = useRouter();

  const { user, setUser } = useAuth();
  const { editProfile, loading } = useEditProfile();

  if (!user) return null;

  /* ================= STATE ================= */
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [imageUri, setImageUri] = useState(user.profile_image || null);

  /* ================= VALIDATION ================= */
  const isValidEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  /* ================= IMAGE PICK + COMPRESS ================= */
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Allow gallery access");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (result.canceled) return;

      const originalUri = result.assets[0].uri;

      const compressed = await manipulateAsync(
        originalUri,
        [{ resize: { width: 600 } }],
        { compress: 0.7, format: SaveFormat.JPEG }
      );

      setImageUri(compressed.uri);
    } catch (err) {
      Alert.alert("Image error", err.message);
    }
  };

  /* ================= CLOUDINARY UPLOAD ================= */
  const uploadToCloudinary = async () => {
    if (!imageUri || imageUri === user.profile_image) return user.profile_image;

    const data = new FormData();
    data.append("file", {
      uri: imageUri,
      type: "image/jpeg",
      name: "profile.jpg",
    });
    data.append("upload_preset", "profile_preset"); // create this preset
    data.append("cloud_name", "dnopsbn3c");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dnopsbn3c/image/upload",
      { method: "POST", body: data }
    );

    const json = await res.json();
    return json.secure_url;
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Validation", "Name is required");
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert("Validation", "Invalid email format");
      return;
    }

    try {
      const imageUrl = await uploadToCloudinary();

      await editProfile({
        user_id: user.userId,
        name,
        email,
        profile_image: imageUrl,
      });

      // ✅ Sync AuthContext
      setUser({
        ...user,
        name,
        email,
        profile_image: imageUrl,
      });

      Alert.alert("Success", "Profile updated successfully");
      router.back();
    } catch (err) {
      Alert.alert("Update failed", err.message);
    }
  };

  /* ================= UI ================= */
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* 🔙 Back */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color="#5B7357" />
      </TouchableOpacity>

      <Text style={styles.title}>Edit Profile</Text>

      {/* Profile Image */}
      <View style={styles.imageContainer}>
        <TouchableOpacity onPress={pickImage}>
          <Image
            source={
              imageUri
                ? { uri: imageUri }
                : require("../assets/img/avatarImage.jpg")
            }
            style={styles.profileImage}
          />
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.hint}>Tap image to change</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {/* Save */}
      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveText}>
          {loading ? "Saving..." : "Save"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },
  title: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 60,
  },
  imageContainer: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  cameraBadge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    backgroundColor: "#5B7357",
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  hint: {
    marginTop: 8,
    fontSize: 13,
    color: "#6B7280",
  },
  form: {
    width: "100%",
    marginTop: 10,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: "#5B7357",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});