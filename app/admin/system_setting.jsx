import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";

import { API_URL } from "../../constants/api";

export default function ManageSystemSettings() {

  // ---------------- Loading ----------------
  const [loadingTripTypes, setLoadingTripTypes] = useState(true);
  const [loadingProblemTypes, setLoadingProblemTypes] = useState(true);
  const [loadingLimits, setLoadingLimits] = useState(true);

  // ---------------- Data ----------------
  const [tripTypes, setTripTypes] = useState([]); // [{id, slug, name, name_ar}]
  const [problemTypes, setProblemTypes] = useState([]); // ["Road closed", ...]
  const [limits, setLimits] = useState({
    maxTripsPerMinute: "5",
    maxLocationsPerDay: "6",
  });

  // ---------------- Inputs ----------------
  const [newTripTypeName, setNewTripTypeName] = useState("");
  const [newTripTypeNameAr, setNewTripTypeNameAr] = useState("");
  const [newProblemType, setNewProblemType] = useState("");

  const normalize = (v) => String(v ?? "").trim();

  const fetchTripTypes = async () => {
    try {
      setLoadingTripTypes(true);
      const res = await fetch(`${API_URL}/admin/trip-types`);
      if (!res.ok) throw new Error("Failed to fetch trip types");
      const data = await res.json();
      setTripTypes(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      Toast.show({ type: "error", text1: "Failed to load trip types" });
    } finally {
      setLoadingTripTypes(false);
    }
  };

  const fetchProblemTypes = async () => {
    try {
      setLoadingProblemTypes(true);
      const res = await fetch(`${API_URL}/admin/system-settings/problem-types`);
      if (!res.ok) throw new Error("Failed to fetch problem types");
      const data = await res.json();
      setProblemTypes(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      Toast.show({ type: "error", text1: "Failed to load problem types" });
    } finally {
      setLoadingProblemTypes(false);
    }
  };

  const fetchLimits = async () => {
    try {
      setLoadingLimits(true);
      const res = await fetch(`${API_URL}/admin/system-settings`);
      if (!res.ok) throw new Error("Failed to fetch system settings");
      const data = await res.json();

      setLimits({
        maxTripsPerMinute: String(data?.max_trips_per_minute ?? "5"),
        maxLocationsPerDay: String(data?.max_locations_per_day ?? "6"),
      });
    } catch (e) {
      console.error(e);
      Toast.show({ type: "error", text1: "Failed to load limits" });
    } finally {
      setLoadingLimits(false);
    }
  };

  useEffect(() => {
    (async () => {
      await Promise.all([fetchTripTypes(), fetchProblemTypes(), fetchLimits()]);
    })();
  }, []);

  // ---------------- Trip Types ----------------
  const addTripType = async () => {
    const name = normalize(newTripTypeName);
    if (!name) return;

    const slug = name; // ✅ slug = english name
    const name_ar = normalize(newTripTypeNameAr) || null;

    try {
      const res = await fetch(`${API_URL}/admin/trip-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, name_ar }),
      });

      if (res.status === 409) {
        Toast.show({ type: "info", text1: "Trip type already exists" });
        return;
      }
      if (!res.ok) throw new Error("Failed to add trip type");

      setNewTripTypeName("");
      setNewTripTypeNameAr("");
      Toast.show({ type: "success", text1: "Trip type added" });
      fetchTripTypes();
    } catch (e) {
      console.error(e);
      Toast.show({ type: "error", text1: "Failed to add trip type" });
    }
  };

  const deleteTripType = (item) => {
    Alert.alert("Delete Trip Type?", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/admin/trip-types/${item.id}`, {
              method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete trip type");

            Toast.show({ type: "success", text1: "Trip type deleted" });
            fetchTripTypes();
          } catch (e) {
            console.error(e);
            Toast.show({ type: "error", text1: "Failed to delete trip type" });
          }
        },
      },
    ]);
  };

  // ---------------- Problem Types ----------------
  const addProblemType = async () => {
    const name = normalize(newProblemType);
    if (!name) return;

    const exists = problemTypes.some(
      (x) => String(x).toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      Toast.show({ type: "info", text1: "Problem type already exists" });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/admin/system-settings/problem-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (res.status === 409) {
        Toast.show({ type: "info", text1: "Problem type already exists" });
        return;
      }
      if (!res.ok) throw new Error("Failed to add problem type");

      setNewProblemType("");
      Toast.show({ type: "success", text1: "Problem type added" });
      fetchProblemTypes();
    } catch (e) {
      console.error(e);
      Toast.show({ type: "error", text1: "Failed to add problem type" });
    }
  };

  const deleteProblemType = (name) => {
    Alert.alert("Delete Problem Type?", `Delete "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const encoded = encodeURIComponent(name);
            const res = await fetch(
              `${API_URL}/admin/system-settings/problem-types/${encoded}`,
              { method: "DELETE" }
            );
            if (!res.ok) throw new Error("Failed to delete problem type");

            Toast.show({ type: "success", text1: "Problem type deleted" });
            fetchProblemTypes();
          } catch (e) {
            console.error(e);
            Toast.show({ type: "error", text1: "Failed to delete problem type" });
          }
        },
      },
    ]);
  };

  // ---------------- Limits ----------------
  const saveLimits = () => {
    Alert.alert("Save Changes?", "Update system limits?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Save",
        onPress: async () => {
          try {
            const maxTrips = Number(limits.maxTripsPerMinute);
            const maxLocations = Number(limits.maxLocationsPerDay);

            if (Number.isNaN(maxTrips) || Number.isNaN(maxLocations)) {
              Toast.show({ type: "info", text1: "Please enter valid numbers" });
              return;
            }

            const res = await fetch(`${API_URL}/admin/system-settings/limits`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                max_trips_per_minute: maxTrips,
                max_locations_per_day: maxLocations,
              }),
            });

            if (!res.ok) throw new Error("Failed to update limits");

            Toast.show({ type: "success", text1: "Limits updated" });
            fetchLimits();
          } catch (e) {
            console.error(e);
            Toast.show({ type: "error", text1: "Failed to update limits" });
          }
        },
      },
    ]);
  };

  const renderLimit = (label, value, key) => (
    <View style={styles.limitCard}>
      <Text style={styles.limitLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(text) => setLimits((prev) => ({ ...prev, [key]: text }))}
        keyboardType="numeric"
        style={styles.limitInput}
        returnKeyType="done"
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 70 : 0}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Trip Types */}
        <Text style={styles.sectionTitle}>Trip Types</Text>

        <View style={{ gap: 10, marginBottom: 12 }}>
          <TextInput
            placeholder="Trip type name (English)"
            value={newTripTypeName}
            onChangeText={setNewTripTypeName}
            style={styles.input}
            returnKeyType="next"
          />

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TextInput
              placeholder="Arabic name (optional)"
              value={newTripTypeNameAr}
              onChangeText={setNewTripTypeNameAr}
              style={[styles.input, { flex: 1 }]}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={addTripType}>
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {loadingTripTypes ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : (
          <FlatList
            data={tripTypes}
            keyExtractor={(item) => String(item.id)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Ionicons name="map-outline" size={20} color="#4F6F46" />
                <Text style={styles.cardText}>
                  {item.name}
                  {item.name_ar ? `  •  ${item.name_ar}` : ""}
                </Text>
                <TouchableOpacity onPress={() => deleteTripType(item)}>
                  <Ionicons name="trash-outline" size={20} color="#B00020" />
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        <View style={styles.divider} />

        {/* Problem Types */}
        <Text style={styles.sectionTitle}>Problem Types</Text>

        <View style={styles.addBox}>
          <TextInput
            placeholder="New problem type"
            value={newProblemType}
            onChangeText={setNewProblemType}
            style={styles.input}
            returnKeyType="done"
          />
          <TouchableOpacity style={styles.addBtn} onPress={addProblemType}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {loadingProblemTypes ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : (
          <FlatList
            data={problemTypes}
            keyExtractor={(item, index) => `${item}-${index}`}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#4F6F46"
                />
                <Text style={styles.cardText}>{String(item)}</Text>
                <TouchableOpacity onPress={() => deleteProblemType(String(item))}>
                  <Ionicons name="trash-outline" size={20} color="#B00020" />
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        <View style={styles.divider} />

        {/* Limits */}
        <Text style={styles.sectionTitle}>System Limits</Text>

        {loadingLimits ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : (
          <>
            {renderLimit(
              "Max Trips / Minute",
              limits.maxTripsPerMinute,
              "maxTripsPerMinute"
            )}
            {renderLimit(
              "Max Locations / Day",
              limits.maxLocationsPerDay,
              "maxLocationsPerDay"
            )}

            <TouchableOpacity style={styles.saveBtn} onPress={saveLimits}>
              <Ionicons name="save-outline" size={20} color="#fff" />
              <Text style={styles.saveText}>Save Limits</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4EF",
    paddingHorizontal: 16,
    paddingTop: 24, // ✅ less padding since we have a header now
  },

  scrollContent: {
    paddingBottom: 30,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4F6F46",
    marginBottom: 12,
    marginTop: 10,
  },

  loadingText: {
    color: "#2F4F2F",
    fontWeight: "600",
    paddingVertical: 10,
  },

  addBox: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "center",
  },

  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: "#C7D3C4",
  },

  addBtn: {
    backgroundColor: "#4F6F46",
    marginLeft: 10,
    borderRadius: 12,
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#4F6F46",
  },

  cardText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 10,
    color: "#2F4F2F",
    fontWeight: "600",
  },

  divider: {
    height: 1,
    backgroundColor: "#C7D3C4",
    marginVertical: 25,
  },

  limitCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#4F6F46",
  },

  limitLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2F4F2F",
    marginBottom: 6,
  },

  limitInput: {
    backgroundColor: "#F7F9F6",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: "#C7D3C4",
    fontSize: 16,
  },

  saveBtn: {
    flexDirection: "row",
    backgroundColor: "#4F6F46",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 30,
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});






// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   FlatList,
//   TextInput,
//   Alert,
//   ScrollView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import Toast from "react-native-toast-message"; 
// import { useRouter } from "expo-router";

// export default function ManageSystemSettings() {
//   const router = useRouter();

//   /* ---------------- Trip Types ---------------- */
//   const [tripTypes, setTripTypes] = useState([
//     { id: "1", name: "Historical" },
//     { id: "2", name: "Religious" },
//     { id: "3", name: "Nature" },
//   ]);

//   const [newType, setNewType] = useState("");

//   const addTripType = () => {
//     if (!newType.trim()) return;

//     setTripTypes(prev => [
//       ...prev,
//       { id: Date.now().toString(), name: newType },
//     ]);

//     setNewType("");
//     Toast.show({ type: "success", text1: "Trip type added" });
//   };

//   const deleteTripType = (id, name) => {
//     Alert.alert(
//       "Delete Trip Type?",
//       `Delete "${name}"?`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Delete",
//           style: "destructive",
//           onPress: () => {
//             setTripTypes(prev => prev.filter(t => t.id !== id));
//             Toast.show({ type: "success", text1: "Trip type deleted" });
//           },
//         },
//       ]
//     );
//   };

//   /* ---------------- System Limits ---------------- */
//   const [limits, setLimits] = useState({
//     maxTripsPerMinute: "5",
//     maxLocationsPerDay: "6",
//     maxTripDays: "7",
//   });

//   const saveLimits = () => {
//     Alert.alert(
//       "Save Changes?",
//       "Update system limits?",
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Save",
//           onPress: () =>
//             Toast.show({
//               type: "success",
//               text1: "System limits updated",
//             }),
//         },
//       ]
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Back */}
//       <TouchableOpacity style={styles.back} onPress={() => router.back()}>
//         <Ionicons name="chevron-back" size={26} color="#4F6F46" />
//       </TouchableOpacity>

//       <Text style={styles.title}>Manage System Settings</Text>

//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* -------- Trip Types -------- */}
//         <Text style={styles.sectionTitle}>Trip Types</Text>

//         <View style={styles.addBox}>
//           <TextInput
//             placeholder="New trip type"
//             value={newType}
//             onChangeText={setNewType}
//             style={styles.input}
//           />
//           <TouchableOpacity style={styles.addBtn} onPress={addTripType}>
//             <Ionicons name="add" size={24} color="#fff" />
//           </TouchableOpacity>
//         </View>

//         <FlatList
//           data={tripTypes}
//           keyExtractor={item => item.id}
//           scrollEnabled={false}
//           renderItem={({ item }) => (
//             <View style={styles.card}>
//               <Ionicons name="map-outline" size={20} color="#4F6F46" />
//               <Text style={styles.cardText}>{item.name}</Text>
//               <TouchableOpacity
//                 onPress={() => deleteTripType(item.id, item.name)}
//               >
//                 <Ionicons name="trash-outline" size={20} color="#B00020" />
//               </TouchableOpacity>
//             </View>
//           )}
//         />

//         {/* -------- Divider -------- */}
//         <View style={styles.divider} />

//         {/* -------- System Limits -------- */}
//         <Text style={styles.sectionTitle}>System Limits</Text>

//         {renderLimit("Max Trips / Minute", limits.maxTripsPerMinute, "maxTripsPerMinute")}
//         {renderLimit("Max Locations / Day", limits.maxLocationsPerDay, "maxLocationsPerDay")}
//         {renderLimit("Max Trip Days", limits.maxTripDays, "maxTripDays")}

//         <TouchableOpacity style={styles.saveBtn} onPress={saveLimits}>
//           <Ionicons name="save-outline" size={20} color="#fff" />
//           <Text style={styles.saveText}>Save Limits</Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </View>
//   );

//   function renderLimit(label, value, key) {
//     return (
//       <View style={styles.limitCard}>
//         <Text style={styles.limitLabel}>{label}</Text>
//         <TextInput
//           value={value}
//           onChangeText={text =>
//             setLimits(prev => ({ ...prev, [key]: text }))
//           }
//           keyboardType="numeric"
//           style={styles.limitInput}
//         />
//       </View>
//     );
//   }
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F0F4EF",
//     paddingHorizontal: 16,
//     paddingTop: 50,
//   },

//   back: {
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
//     marginBottom: 20,
//     textAlign: "center",
//   },

//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#4F6F46",
//     marginBottom: 12,
//     marginTop: 10,
//   },

//   /* -------- Trip Types -------- */

//   addBox: {
//     flexDirection: "row",
//     marginBottom: 16,
//   },

//   input: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     height: 46,
//     borderWidth: 1,
//     borderColor: "#C7D3C4",
//   },

//   addBtn: {
//     backgroundColor: "#4F6F46",
//     marginLeft: 10,
//     borderRadius: 12,
//     width: 46,
//     height: 46,
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   card: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     padding: 14,
//     borderRadius: 14,
//     marginBottom: 10,
//     elevation: 3,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     borderWidth: 1,
//     borderColor: "#4F6F46",
//   },

//   cardText: {
//     flex: 1,
//     fontSize: 16,
//     marginLeft: 10,
//     color: "#2F4F2F",
//     fontWeight: "600",
//   },

//   divider: {
//     height: 1,
//     backgroundColor: "#C7D3C4",
//     marginVertical: 25,
//   },

//   /* -------- System Limits -------- */

//   limitCard: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 12,
//     elevation: 3,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     borderWidth: 1,
//     borderColor: "#4F6F46",
//   },

//   limitLabel: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#2F4F2F",
//     marginBottom: 6,
//   },

//   limitInput: {
//     backgroundColor: "#F7F9F6",
//     borderRadius: 10,
//     paddingHorizontal: 12,
//     height: 42,
//     borderWidth: 1,
//     borderColor: "#C7D3C4",
//     fontSize: 16,
//   },

//   saveBtn: {
//     flexDirection: "row",
//     backgroundColor: "#4F6F46",
//     paddingVertical: 12,
//     borderRadius: 14,
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 10,
//     marginBottom: 30,
//   },

//   saveText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//     marginLeft: 8,
//   },
// });
