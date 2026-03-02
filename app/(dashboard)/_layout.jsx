// import React from "react";
// import { Stack, Tabs } from "expo-router";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import { useColorScheme, View, TouchableOpacity } from "react-native"
// import { Colors } from "../../constants/Colors";
// import { Ionicons } from "@expo/vector-icons"


// function CustomCreateButton({ children, onPress }) {
//     return (
//         <TouchableOpacity
//             style={{
//                 top: -30, // يطلع الدائرة فوق شريط الـ Tabs
//                 justifyContent: "center",
//                 alignItems: "center",
//                 shadowColor: "#000",
//                 shadowOpacity: 0.25,
//                 shadowRadius: 4,
//                 elevation: 5,
//             }}
//             onPress={onPress}
//         >
//             <View
//                 style={{
//                     width: 70,
//                     height: 70,
//                     borderRadius: 35,
//                     backgroundColor: "#5A7D5A", // الأخضر
//                     justifyContent: "center",
//                     alignItems: "center",
//                 }}
//             >
//                 {children}
//             </View>
//         </TouchableOpacity>
//     );
// }

// export default function DashboardLayout() {
//     const colorScheme = useColorScheme()
//     const theme = Colors[colorScheme] ?? Colors.light
//     return (
//         <SafeAreaProvider>
//             <Tabs screenOptions={{
//                 headerShown: false,
//                 tabBarStyle: { backgroundColor: theme.navBackground, paddingTop: 10, height: 90 },
//                 tabBarActiveTintColor: theme.iconColorFocused,
//                 tabBarInactiveTintColor: theme.iconColor,
//             }}>

//                 <Tabs.Screen
//                     name="home"
//                     options={{
//                         title: "Home", tabBarIcon: ({ focused }) => (
//                             <Ionicons
//                                 size={24}
//                                 name={focused ? "home" : "home-outline"}
//                                 color={focused ? theme.iconColorFocused : theme.iconColor}
//                             />
//                         )
//                     }}
//                 />

//                 <Tabs.Screen
//                     name="browse"
//                     options={{
//                         title: "Browse", tabBarIcon: ({ focused }) => (
//                             <Ionicons
//                                 size={24}
//                                 name={focused ? "search" : "search-outline"} // Browse
//                                 color={focused ? theme.iconColorFocused : theme.iconColor}
//                             />
//                         )
//                     }}
//                 />



//                 <Tabs.Screen
//                     name="createPlan"
//                     options={{
//                         title: "Create Plan",
//                         tabBarIcon: ({ focused }) => (
//                             <Ionicons
//                                 size={30}
//                                 name="add"
//                                 color={"white"} // داخل الدائرة أبيض
//                             />
//                         ),
//                         tabBarButton: (props) => <CustomCreateButton {...props} />,
//                     }}
//                 />

//                 <Tabs.Screen
//                     name="profile"
//                     options={{
//                         title: "Profile", tabBarIcon: ({ focused }) => (
//                             <Ionicons
//                                 size={24}
//                                 name={focused ? 'person' : "person-outline"}
//                                 color={focused ? theme.iconColorFocused : theme.iconColor}
//                             />
//                         )
//                     }}
//                 />





//             </Tabs>
//         </SafeAreaProvider>

//     );
// }


import React from "react";
import { Tabs } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useColorScheme, View, TouchableOpacity, Text, Dimensions } from "react-native";
import { Colors } from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import * as Notifications from "expo-notifications";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../i18n/LanguageProvider";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

const { width } = Dimensions.get("window");
const tabHeight = 80;

function CustomCreateButton({ onPress, lang, t }) {
    return (
        <TouchableOpacity
            style={{
                top: -30,
                justifyContent: "center",
                alignItems: "center",
            }}
            onPress={onPress}
        >
            <View
                style={{
                    width: 80,
                    height: 80,
                    borderRadius: 45,
                    backgroundColor: "#5A7D5A",
                    justifyContent: "center",
                    alignItems: "center",
                    shadowColor: "#000",
                    shadowOpacity: 0.25,
                    shadowRadius: 4,
                    elevation: 5,
                }}
            >
                <Text
                    style={{
                        color: "white",
                        fontSize: 14,
                        fontWeight: "600",
                        textAlign: "center",
                    }}
                >
                    {lang === "ar" ? t("tab_create_plan_ar_two_lines") : t("tab_create_plan_en_two_lines")}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

function CurvedTabBackground() {
    const radius = 45; // نفس نصف قطر زر Create Plan
    const centerX = width / 2;

    // Path يبدأ من يسار الشاشة، يروح لحد نص الشريط، يعمل نصف دائرة، ثم يكمل لليمين
    const path = `
    M0 0 
    H${centerX - radius}
    A${radius} ${radius} 0 0 0 ${centerX + radius} 0
    H${width} 
    V${tabHeight} 
    H0 
    Z
  `;

    return (
        <Svg  //Scalable Vector Graphics
            width={width}
            height={tabHeight}
            style={{ position: "absolute", bottom: 0 }}
        >
            <Path
                d={path}
                fill="#D9D9D9"
                stroke="#ccc"
                strokeWidth={1}
            />
        </Svg>
    );
}



export default function DashboardLayout() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;
    const { t } = useTranslation();
    const { lang } = useLanguage();
    return (
        <SafeAreaProvider>
            <Tabs
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: "transparent",
                        position: "absolute",
                        height: tabHeight,
                        borderTopWidth: 0, // نخلي الحدود على الـ SVG
                        bottom: 0,
                    },
                    tabBarBackground: () => <CurvedTabBackground />,
                    tabBarActiveTintColor: "#5A7D5A",
                    tabBarInactiveTintColor: "#524a37ff",
                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontWeight: "500",
                        marginTop: -5,
                    },
                }}
            >
                <Tabs.Screen
                    name="home"
                    options={{
                        title: t("tab_home"),
                        tabBarIcon: ({ focused, color }) => (
                            <Ionicons
                                size={24}
                                name={focused ? "home" : "home-outline"}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="browse"
                    options={{
                        title: t("tab_browse"),
                        tabBarIcon: ({ focused, color }) => (
                            <Ionicons
                                size={24}
                                name={focused ? "search" : "search-outline"}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="createPlan"
                    options={{
                        title: t("tab_create_plan"),
                        tabBarIcon: () => null,
                        tabBarButton: (props) => <CustomCreateButton {...props} lang={lang} t={t} />,
                    }}
                />

                <Tabs.Screen
                    name="weatherForecast"
                    options={{
                        title: t("tab_weather"),
                        tabBarIcon: ({ focused, color }) => (
                            <Ionicons
                                size={24}
                                name={focused ? "partly-sunny" : "cloud-outline"}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="profile"
                    options={{
                        title: t("tab_profile"),
                        tabBarIcon: ({ focused, color }) => (
                            <Ionicons
                                size={24}
                                name={focused ? "person" : "person-outline"}
                                color={color}
                            />
                        ),
                    }}
                />
            </Tabs>
        </SafeAreaProvider>
    );
}
