// import { StyleSheet, Text, View } from 'react-native'
// import React from 'react'

// const ProfileSetting = () => {
//     return (
//         <View>
//             <Text>ProfileSetting</Text>
//         </View>
//     )
// }

// export default ProfileSetting

// const styles = StyleSheet.create({})

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";

export default function ProfileSetting() {
    const navigation = useNavigation();
    const router = useRouter();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* 🔙 زر الرجوع */}
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color="#5B654E" />
            </TouchableOpacity>

            {/* 🏷️ العنوان */}
            <Text style={styles.title}>Profile Setting</Text>

            {/* 👤 معلومات المستخدم */}
            <View style={styles.profileCard}>
                {/* <Image
                    source={{ uri: "https://randomuser.me/api/portraits/men/75.jpg" }} // يمكن تبديل الصورة
                    style={styles.profileImage}
                /> */}
                <Image
                    source={require("../assets/img/avatarImage.jpg")}
                    style={styles.profileImage}
                />

                <Text style={styles.profileName}>Abdullah Omar</Text>
            </View>

            {/* ⚙️ عناصر الإعدادات */}
            <View style={styles.settingsList}>
                <TouchableOpacity style={styles.settingItem} onPress={() => router.push("/EditProfile")} >
                    <Text style={styles.settingText}>Edit Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingItem} onPress={() => router.push("/ForgotPassword")} >
                    <Text style={styles.settingText}>Reset Password</Text>
                </TouchableOpacity>


                <TouchableOpacity style={styles.settingItem}>
                    <Text style={styles.settingText}>Application Mode</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.settingItem, { borderBottomWidth: 0 }]}  >
                    <Text style={styles.settingText}>Language</Text>
                </TouchableOpacity>
            </View>

            {/* 🚪 زر تسجيل الخروج */}
            <TouchableOpacity style={styles.logoutButton}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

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
        color: "#333",
        marginTop: 60,
    },
    profileCard: {
        flexDirection: "row",
        backgroundColor: "#5B654E",
        borderRadius: 10,
        alignItems: "center",
        paddingVertical: 15,
        marginTop: 30,
        padding: 10,
    },
    profileImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginBottom: 8,
    },
    profileName: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "500",
        marginLeft: 15,
    },
    settingsList: {
        backgroundColor: "#fff",
        marginTop: 25,
        borderRadius: 10,
        overflow: "hidden",
        borderWidth: 0.5,
        borderColor: "#eee",

    },
    settingItem: {
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderBottomWidth: 0.5,
        borderColor: "#375526ff",
        margin: 8,

    },
    settingText: {
        fontSize: 15,
        color: "#333",
    },
    logoutButton: {
        backgroundColor: "#5B654E",
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 40,
        marginBottom: 40,
    },
    logoutText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
});
