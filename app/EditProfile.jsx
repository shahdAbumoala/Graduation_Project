import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    StyleSheet,
    ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function EditProfile() {
    const router = useRouter();

    // بيانات المستخدم (كمثال)
    const [username, setUsername] = useState("Abdullah Omar");
    const [email, setEmail] = useState("abdullahomar@gmail.com");
    const [phone, setPhone] = useState("+94 77 710 0242");
    const [gender, setGender] = useState("Male");

    const handleSave = () => {
        alert("Profile saved successfully ✅");
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* 🔙 زر الرجوع */}
            <TouchableOpacity
                onPress={() => router.back()}
                style={styles.backButton}
            >
                <Ionicons name="arrow-back" size={22} color="#6B705C" />
            </TouchableOpacity>

            {/* 🧾 العنوان */}
            <Text style={styles.title}>Edit Profile</Text>

            {/* 👤 صورة المستخدم مع الأيقونة */}
            <View style={styles.imageContainer}>
                <Image
                    source={require("../assets/img/avatarImage.jpg")}
                    style={styles.profileImage}
                />
                <View style={styles.badge}>
                    <Ionicons name="pencil" size={14} color="#fff" />
                </View>
            </View>

            {/* 📝 الحقول */}
            <View style={styles.form}>
                <Text style={styles.label}>Username</Text>
                <TextInput
                    style={styles.input}
                    value={username}
                    onChangeText={setUsername}
                />

                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                />

                <Text style={styles.label}>Gender</Text>
                <TextInput
                    style={styles.input}
                    value={gender}
                    onChangeText={setGender}
                />
            </View>

            {/* 💾 زر الحفظ */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: "center",
        backgroundColor: "#fff",
        flexGrow: 1,
    },
    backButton: {
        alignSelf: "flex-start",
        marginTop: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: "600",
        marginVertical: 20,
        marginTop: 60,
    },
    imageContainer: {
        position: "relative",
        alignItems: "center",
        marginBottom: 25,
    },
    profileImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
    },
    badge: {
        position: "absolute",
        bottom: 2,
        right: 115 / 2 - 10, // يضبط موقع الأيقونة
        backgroundColor: "#FFD700",
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    form: {
        width: "100%",
        marginTop: 10,
    },
    label: {
        fontSize: 14,
        color: "#333",
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 6,
        padding: 10,
        marginBottom: 15,
    },
    saveButton: {
        backgroundColor: "#6B705C",
        paddingVertical: 12,
        paddingHorizontal: 40,
        borderRadius: 8,
        marginTop: 10,
        width: "100%",
    },
    saveText: {
        color: "#fff",
        fontSize: 16,
        textAlign: "center",
    },
});
