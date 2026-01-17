import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useRouter } from "expo-router";

import { API_URL } from "../../constants/api.js";
import { useFlaggedUsers } from "../../hooks/reports/useFlaggedUsers.js";

export default function BlockUsers() {
  const router = useRouter();
  const { users, loading, fetchFlaggedUsers, setUsers } = useFlaggedUsers();

  useEffect(() => {
    fetchFlaggedUsers();
  }, []);

  const blockUser = (userId, name) => {
    Alert.alert(
      "Block User?",
      `Are you sure you want to block ${name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Block",
          style: "destructive",
          onPress: async () => {
            try {
              await api.patch(`/users/${userId}/block`, { days: 2 });

              setUsers((prev) =>
                prev.filter((u) => u.id !== userId)
              );

              Toast.show({
                type: "success",
                text1: "User Blocked",
                text2: `${name} has been blocked.`,
              });
            } catch (err) {
              Toast.show({
                type: "error",
                text1: "Error",
                text2: "Failed to block user",
              });
            }
          },
        },
      ]
    );
  };

  const renderUser = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>

      <View style={styles.row}>
        <Ionicons name="mail-outline" size={18} color="#4F6F46" />
        <Text style={styles.detail}>{item.email}</Text>
      </View>

      <View style={styles.row}>
        <Ionicons name="time-outline" size={18} color="#4F6F46" />
        <Text style={styles.detail}>
          Trips in last minute: {item.trips_created}
        </Text>
      </View>

      <View style={styles.flag}>
        <Ionicons name="warning-outline" size={18} color="#e6c713ff" />
        <Text style={styles.flagText}>AUTO-FLAGGED</Text>
      </View>

      <TouchableOpacity
        style={styles.blockButton}
        onPress={() => blockUser(item.id, item.name)}
      >
        <Ionicons name="ban-outline" size={20} color="#fff" />
        <Text style={styles.blockButtonText}>Block</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={26} color="#4F6F46" />
      </TouchableOpacity>

      <Text style={styles.title}>Block Bad Registered Users</Text>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4EF",
    paddingHorizontal: 16,
    paddingTop: 50,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  backButton: {
    position: "absolute",
    top: 40,
    left: 12,
    zIndex: 10,
    padding: 6,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2F4F2F",
    marginVertical: 20,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: "#4F6F46",
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2F4F2F",
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  detail: {
    marginLeft: 6,
    fontSize: 14,
    color: "#333",
  },

  flag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3CD",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: "flex-start",
  },

  flagText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: "700",
    color: "#856404",
  },

  blockButton: {
    flexDirection: "row",
    backgroundColor: "#B00020",
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  blockButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 6,
  },
});


// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   StyleSheet,
//   TouchableOpacity,
//   Alert,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { Toast } from "react-native-toast-message";
// import { useRouter } from "expo-router";

// const TIME_WINDOW_SECONDS = 10;     //  can change this to 5 
// const MAX_TRIPS_ALLOWED = 5;        //  max trips in that window

// export default function BlockBadUsers() {
//   const router = useRouter();

//   const [users, setUsers] = useState([
//     {
//       id: "1",
//       name: "Sarah Ahmed",
//       email: "sarah@example.com",
//       tripGenerationTimes: [
//         Date.now() - 2000,
//         Date.now() - 3000,
//         Date.now() - 4000,
//         Date.now() - 5000,
//         Date.now() - 6000,
//         Date.now() - 7000,
//       ],
//     },
//     {
//       id: "2",
//       name: "Yousef Naser",
//       email: "yousef@example.com",
//       tripGenerationTimes: [Date.now() - 20000],
//     },
//     {
//       id: "3",
//       name: "Aseel Jaber",
//       email: "aseel@example.com",
//       tripGenerationTimes: [
//         Date.now() - 1000,
//         Date.now() - 1500,
//         Date.now() - 2000,
//         Date.now() - 2500,
//         Date.now() - 3000,
//         Date.now() - 3500,
//         Date.now() - 4000,
//       ],
//     },
//   ]);

//   // 🔍 Count trips within the last X seconds
//   const tripsInTimeWindow = (times) => {
//     const now = Date.now();
//     return times.filter(
//       (t) => now - t <= TIME_WINDOW_SECONDS * 1000
//     ).length;
//   };

//   const isUserFlagged = (times) => {
//     return tripsInTimeWindow(times) > MAX_TRIPS_ALLOWED;
//   };

//   const blockUser = (userId, name) => {
//     Alert.alert(
//       "Block User?",
//       `Are you sure you want to block ${name}?`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Block",
//           style: "destructive",
//           onPress: () => {
//             setUsers((prev) => prev.filter((u) => u.id !== userId));

//             Toast.show({
//               type: "success",
//               text1: "User Blocked",
//               text2: `${name} has been blocked.`,
//             });
//           },
//         },
//       ]
//     );
//   };

//   const renderUser = ({ item }) => {
//     const recentTrips = tripsInTimeWindow(item.tripGenerationTimes);
//     const flagged = isUserFlagged(item.tripGenerationTimes);

//     return (
//       <View style={styles.card}>
//         <Text style={styles.name}>{item.name}</Text>

//         <View style={styles.row}>
//           <Ionicons name="mail-outline" size={18} color="#4F6F46" />
//           <Text style={styles.detail}>{item.email}</Text>
//         </View>

//         <View style={styles.row}>
//           <Ionicons name="time-outline" size={18} color="#4F6F46" />
//           <Text style={styles.detail}>
//             Trips in last {TIME_WINDOW_SECONDS}s: {recentTrips}
//           </Text>
//         </View>

//         {flagged && (
//           <View style={styles.flag}>
//             <Ionicons name="warning-outline" size={18} color="#e6c713ff" />
//             <Text style={styles.flagText}>AUTO-FLAGGED</Text>
//           </View>
//         )}

//         <TouchableOpacity
//           style={styles.blockButton}
//           onPress={() => blockUser(item.id, item.name)}
//         >
//           <Ionicons name="ban-outline" size={20} color="#fff" />
//           <Text style={styles.blockButtonText}>Block</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <TouchableOpacity
//         style={styles.backButton}
//         onPress={() => router.back()}
//       >
//         <Ionicons name="chevron-back" size={26} color="#4F6F46" />
//       </TouchableOpacity>

//       <Text style={styles.title}>Block Bad Registered Users</Text>

//       <FlatList
//         data={users}
//         renderItem={renderUser}
//         keyExtractor={(item) => item.id}
//         contentContainerStyle={{ paddingBottom: 40 }}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F0F4EF",
//     paddingHorizontal: 16,
//     paddingTop: 50,
//   },

//   backButton: {
//     position: "absolute",
//     top: 40,
//     left: 12,
//     zIndex: 10,
//     padding: 6,
//   },

//   title: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "#2F4F2F",
//     marginVertical: 20,
//     textAlign: "center",
//   },

//   card: {
//     backgroundColor: "#fff",
//     padding: 16,
//     borderRadius: 16,
//     marginBottom: 16,
//     elevation: 4,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 6,
//     borderWidth: 2,
//     borderColor: "#4F6F46",
//   },

//   name: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#2F4F2F",
//     marginBottom: 10,
//   },

//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 6,
//   },

//   detail: {
//     marginLeft: 6,
//     fontSize: 14,
//     color: "#333",
//   },

//   blockButton: {
//     flexDirection: "row",
//     backgroundColor: "#B00020",
//     paddingVertical: 8,
//     borderRadius: 10,
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 12,
//   },

//   blockButtonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//     marginLeft: 6,
//   },
// });