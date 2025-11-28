import { KeyboardAvoidingView, ScrollView, View, StyleSheet, Dimensions, Platform } from "react-native";
import React from "react";
import { useColorScheme } from "react-native"; // The Hook from React Native gives you the current device mode (dark or light).
import { Colors } from "../constants/Colors";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

const { height, width } = Dimensions.get("window");

export default function ThemedContent({ style, children, scrollable = true }) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    if (!scrollable) { //Useful on screens that have, for example, a FlatList (which has Scroll itself).
        return (
            // <SafeAreaView
            //     style={[
            //         styles.content,
            //         {
            //             backgroundColor: theme.contentbackground, paddingBottom: 40,
            //             paddingTop: 0,
            //         }, //  حتى ما تنزل العناصر تحت الـ tab bar 
            //         style,
            //     ]}
            // >
            //     {children}
            // </SafeAreaView>
            <View style={[styles.content, { backgroundColor: theme.contentbackground }, style]}>
                {children}
            </View>

        );
    }


    return (
        <KeyboardAwareScrollView
            style={{ flex: 1, backgroundColor: theme.contentbackground }}
            contentContainerStyle={{ flexGrow: 1, padding: 20, paddingBottom: 30 }}
            //contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: 0 }}

            enableOnAndroid={true}
            extraScrollHeight={20} // The content is raised slightly above the keyboard.
            keyboardShouldPersistTaps="handled" //When the user presses outside the writing field, the keyboard disappears.
        >
            {children}
        </KeyboardAwareScrollView>
    );
}

const styles = StyleSheet.create({
    content: {
        flex: 1,
        backgroundColor: "#fff", // الأبيض
        paddingHorizontal: 20,
        paddingVertical: 20,
        //paddingTop: 20,
        padding: 20,
        zIndex: 1,
        // marginTop: -25,
        // minHeight: height - 130,
        //maxHeight: height - 130,
    },
    // content: {
    //     flex: 1,
    //     borderTopLeftRadius: 25,
    //     borderTopRightRadius: 25,
    //     paddingHorizontal: 20,
    //     paddingTop: 20,
    //     minHeight: height - 170, // زي كودك الأصلي
    //     width: width,
    //     //marginTop: -25, // يخلي الأبيض يطلع فوق الأخضر
    // },
});


// export default function ThemedContent({ style, children }) {
//     const colorScheme = useColorScheme();
//     const theme = Colors[colorScheme] ?? Colors.light;

//     return (
//         <KeyboardAwareScrollView
//             style={{ flex: 1, backgroundColor: theme.contentbackground }}
//             contentContainerStyle={{ flexGrow: 1, padding: 20 }}
//             enableOnAndroid={true}
//             extraScrollHeight={20}   // يخلي النص يطلع فوق الكيبورد شوية
//             keyboardShouldPersistTaps="handled"
//         >
//             {children}
//         </KeyboardAwareScrollView>
//         // <KeyboardAvoidingView
//         //     style={{ flex: 1 }}
//         //     behavior={Platform.OS === "ios" ? "padding" : "height"} // iOS يستخدم padding، أندرويد height
//         //     //keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // اضبط حسب الهيدر
//         //     keyboardVerticalOffset={130} // ارتفاع الهيدر
//         // >
//         //     <ScrollView
//         //         style={[
//         //             styles.content,
//         //             { backgroundColor: theme.contentbackground },
//         //             style,
//         //         ]}
//         //         contentContainerStyle={{ paddingTop: 30, paddingBottom: 20 }}
//         //         keyboardShouldPersistTaps="handled"
//         //     >
//         //         {children}
//         //     </ScrollView>
//         // </KeyboardAvoidingView>
//     );
// }

// const styles = StyleSheet.create({
//     content: {
//         flex: 1,
//         backgroundColor: "#fff", // الأبيض
//         paddingHorizontal: 20,
//         paddingVertical: 20,
//         //paddingTop: 20,
//         padding: 20,
//         zIndex: 1,
//         // marginTop: -25,
//         // minHeight: height - 130,
//         //maxHeight: height - 130,
//     },
//     // content: {
//     //     flex: 1,
//     //     borderTopLeftRadius: 25,
//     //     borderTopRightRadius: 25,
//     //     paddingHorizontal: 20,
//     //     paddingTop: 20,
//     //     minHeight: height - 170, // زي كودك الأصلي
//     //     width: width,
//     //     //marginTop: -25, // يخلي الأبيض يطلع فوق الأخضر
//     // },
// });
