import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Image,
  ActivityIndicator,
  TextInput,
  Keyboard,
} from "react-native";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import { textStyles } from "../../constants/textStyles";
import { useRouter } from "expo-router";
import { GOOGLE_API_KEY } from "../../config";
import { API_URL } from "../../constants/api"; // ✅ adjust if your path is different

export default function Browse() {
  const theme = Colors.light;
  const router = useRouter();

  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState({});
  const [loading, setLoading] = useState(true);

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);

  // Cities dropdown (DB)
  const [cities, setCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = [
    { id: "1", name: "Hotels", icon: "bed-outline", type: "lodging" },
    { id: "2", name: "Restaurants", icon: "restaurant-outline", type: "restaurant" },
    { id: "3", name: "Parks", icon: "leaf-outline", type: "park" },
    { id: "4", name: "Museums", icon: "business-outline", type: "museum" },
  ];

  // ---------- Cities from DB ----------
  const fetchCitiesFromDB = async () => {
    try {
      setCitiesLoading(true);
      const res = await fetch(`${API_URL}/browse/cities`);
      if (!res.ok) throw new Error("Failed to fetch cities");
      const data = await res.json(); // [{id,name,name_ar,...}, ...]
      setCities(data);
      setFilteredCities(data);
    } catch (err) {
      console.error("fetchCitiesFromDB error:", err);
      setErrorMsg("Failed to load cities");
    } finally {
      setCitiesLoading(false);
    }
  };

  const handleSearchFocus = async () => {
    setShowCityDropdown(true);

    // lazy-load once
    if (cities.length === 0) {
      await fetchCitiesFromDB();
    } else {
      setFilteredCities(cities);
    }
  };

  const handleSearchTyping = (text) => {
    setSearchQuery(text);
    setShowCityDropdown(true);

    const q = text.trim().toLowerCase();

    if (!q) {
      setFilteredCities(cities);
      return;
    }

    const filtered = cities.filter((c) => {
      const en = (c.name || "").toLowerCase();
      const ar = (c.name_ar || "");
      return en.startsWith(q) || ar.startsWith(text.trim());
    });

    setFilteredCities(filtered);
  };

  const handleCitySelect = (city) => {
    setSearchQuery(city.name);
    setShowCityDropdown(false);
    setErrorMsg(null);
    Keyboard.dismiss();

    // ✅ Keep your existing behavior (Google Geocode)
    // (If you want to use DB center_lat/center_lng instead, tell me and I’ll switch it)
    setTimeout(() => handleSearch(), 0);
  };

  // ---------- Location ----------
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Location permission denied.");
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // Fetch nearby places when location updates
  useEffect(() => {
    if (location) fetchAllNearbyPlaces(location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const fetchAllNearbyPlaces = async (coords) => {
    setLoading(true);
    const results = {};
    try {
      for (let cat of categories) {
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${coords.latitude},${coords.longitude}&radius=3000&type=${cat.type}&key=${GOOGLE_API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        results[cat.name] = data.results ? data.results.slice(0, 6) : [];
      }
      setPlaces(results);
      setErrorMsg(null);
    } catch (err) {
      console.error("fetchAllNearbyPlaces error:", err);
      setErrorMsg("Error fetching nearby places");
    } finally {
      setLoading(false);
    }
  };

  // Search a city (Google Geocode)
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setErrorMsg(null);

      const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        searchQuery
      )}&key=${GOOGLE_API_KEY}`;

      const geoRes = await fetch(geoUrl);
      const geoJson = await geoRes.json();

      if (!geoJson.results?.length) {
        setErrorMsg("City not found");
        setLoading(false);
        return;
      }

      const loc = geoJson.results[0].geometry.location;
      setLocation({ latitude: loc.lat, longitude: loc.lng });
      await fetchAllNearbyPlaces({ latitude: loc.lat, longitude: loc.lng });
    } catch (err) {
      console.error("handleSearch error:", err);
      setErrorMsg("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePlacePress = (place) => {
    router.push({
      pathname: "/DetailsPage",
      params: { placeId: place.place_id },
    });
  };

  // Filter logic
  const handleCategorySelect = (categoryName) => {
    setSelectedCategory((prev) => (prev === categoryName ? null : categoryName));
  };

  const displayedPlaces = selectedCategory
    ? { [selectedCategory]: places[selectedCategory] || [] }
    : places;

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeader
        showProfile={true}
        profileName="Explore Palestinian Locations"
        headerText=""
        showSearch={false}
      />

      <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
        {/* Search Bar + Dropdown */}
        <View style={{ marginTop: 10, marginBottom: 8, zIndex: 10 }}>
          <View style={styles.searchContainer}>
            <TextInput
              placeholder="Search by city..."
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchQuery}
              onFocus={handleSearchFocus}
              onChangeText={handleSearchTyping}
              onSubmitEditing={() => {
                setShowCityDropdown(false);
                handleSearch();
              }}
            />

            <TouchableOpacity
              style={styles.searchButton}
              onPress={() => {
                setShowCityDropdown(false);
                handleSearch();
              }}
            >
              <Ionicons name="search" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {showCityDropdown && (
            <View style={styles.dropdown}>
              {citiesLoading ? (
                <ActivityIndicator style={{ padding: 12 }} />
              ) : filteredCities.length === 0 ? (
                <Text style={styles.dropdownEmpty}>No matching cities</Text>
              ) : (
                <FlatList
                  data={filteredCities}
                  keyExtractor={(item) => item.id}
                  keyboardShouldPersistTaps="handled"
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.dropdownItem}
                      onPress={() => handleCitySelect(item)}
                    >
                      <Ionicons name="location-outline" size={18} color="#4B6A50" />
                      <Text style={styles.dropdownText}>
                        {item.name}
                        {item.name_ar ? `  •  ${item.name_ar}` : ""}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          )}
        </View>

        {/* Categories / Filters */}
        <ThemedText style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}>
          Categories
        </ThemedText>
        <Spacer />

        <View style={styles.categoryContainer}>
          {categories.map((item) => {
            const isSelected = selectedCategory === item.name;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryItem,
                  isSelected && { backgroundColor: theme.iconColorFocused },
                ]}
                onPress={() => handleCategorySelect(item.name)}
              >
                <Ionicons
                  name={item.icon}
                  size={28}
                  color={isSelected ? "#fff" : theme.iconColorFocused}
                />
                <Text
                  style={[
                    textStyles.subtitle,
                    {
                      marginTop: 4,
                      color: isSelected ? "#fff" : theme.iconColorFocused,
                    },
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.iconColorFocused}
            style={{ marginTop: 30 }}
          />
        ) : errorMsg ? (
          <Text style={{ color: "red", textAlign: "center", marginVertical: 10 }}>
            {errorMsg}
          </Text>
        ) : (
          <>
            {Object.entries(displayedPlaces).map(([category, list]) => (
              <View key={category}>
                <Spacer size={20} />
                <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                  Top {category}
                </ThemedText>
                <Spacer size={10} />

                <FlatList
                  data={list}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.place_id}
                  renderItem={({ item }) => (
                    <TouchableOpacity style={styles.card} onPress={() => handlePlacePress(item)}>
                      {item.photos ? (
                        <Image
                          source={{
                            uri: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${item.photos[0].photo_reference}&key=${GOOGLE_API_KEY}`,
                          }}
                          style={styles.cardImage}
                        />
                      ) : (
                        <Image
                          source={require("../../assets/img/no-image.png")}
                          style={styles.cardImage}
                        />
                      )}

                      <Text style={[textStyles.subtitle, { color: theme.subText }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text
                        style={[textStyles.body, { color: theme.placeholderTextColor }]}
                        numberOfLines={1}
                      >
                        ⭐ {item.rating || "N/A"}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            ))}
          </>
        )}

        <Spacer size={30} />
      </ThemedContent>
    </ThemedViewSecond>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#4B6A50",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#333",
  },
  searchButton: {
    backgroundColor: "#4B6A50",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
  },

  dropdown: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#4B6A50",
    borderRadius: 10,
    marginTop: 6,
    maxHeight: 220,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownText: {
    color: "#333",
    fontSize: 14,
  },
  dropdownEmpty: {
    padding: 12,
    color: "#777",
  },

  categoryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  categoryItem: {
    width: "22%",
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 12,
  },
  card: {
    width: 160,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginRight: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  cardImage: {
    width: "100%",
    height: 100,
  },
});


// import React, { useEffect, useState } from "react";
// import {
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   FlatList,
//   Image,
//   ActivityIndicator,
//   TextInput,
// } from "react-native";
// import * as Location from "expo-location";
// import { Ionicons } from "@expo/vector-icons";
// import { Colors } from "../../constants/Colors";
// import ThemedViewSecond from "../../components/ThemedViewSecond";
// import ThemedHeader from "../../components/ThemedHeader";
// import ThemedContent from "../../components/ThemedContent";
// import ThemedText from "../../components/ThemedText";
// import Spacer from "../../components/Spacer";
// import { textStyles } from "../../constants/textStyles";
// import { useRouter } from "expo-router";
// import { GOOGLE_API_KEY } from "../../config";

// export default function Browse() {
//   const theme = Colors.light;
//   const router = useRouter();

//   const [location, setLocation] = useState(null);
//   const [places, setPlaces] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [errorMsg, setErrorMsg] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null); // ✅ for filters

//   const categories = [
//     { id: "1", name: "Hotels", icon: "bed-outline", type: "lodging" },
//     { id: "2", name: "Restaurants", icon: "restaurant-outline", type: "restaurant" },
//     { id: "3", name: "Parks", icon: "leaf-outline", type: "park" },
//     { id: "4", name: "Museums", icon: "business-outline", type: "museum" },
//   ];

//   // Get user location once
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") {
//         setErrorMsg("Location permission denied.");
//         setLoading(false);
//         return;
//       }
//       const loc = await Location.getCurrentPositionAsync({});
//       setLocation(loc.coords);
//     })();
//   }, []);

//   // Fetch nearby places when location updates
//   useEffect(() => {
//     if (location) fetchAllNearbyPlaces(location);
//   }, [location]);

//   const fetchAllNearbyPlaces = async (coords) => {
//     setLoading(true);
//     const results = {};
//     try {
//       for (let cat of categories) {
//         const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${coords.latitude},${coords.longitude}&radius=3000&type=${cat.type}&key=${GOOGLE_API_KEY}`;
//         const res = await fetch(url);
//         const data = await res.json();
//         results[cat.name] = data.results ? data.results.slice(0, 6) : [];
//       }
//       setPlaces(results);
//     } catch (err) {
//       setErrorMsg("Error fetching nearby places");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // // Search a city instead of current location
//   const handleSearch = async () => {
//     if (!searchQuery.trim()) return;
//     try {
//       setLoading(true);
//       const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
//         searchQuery
//       )}&key=${GOOGLE_API_KEY}`;
//       const geoRes = await fetch(geoUrl);
//       const geoJson = await geoRes.json();
//       if (!geoJson.results?.length) {
//         setErrorMsg("City not found");
//         setLoading(false);
//         return;
//       }
//       const loc = geoJson.results[0].geometry.location;
//       setLocation({ latitude: loc.lat, longitude: loc.lng });
//       await fetchAllNearbyPlaces({ latitude: loc.lat, longitude: loc.lng });
//     } catch {
//       setErrorMsg("Search failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePlacePress = (place) => {
//     router.push({
//       pathname: "/DetailsPage",
//       params: { placeId: place.place_id },
//     });
//   };

//   // ✅ Filter logic
//   const handleCategorySelect = (categoryName) => {
//     setSelectedCategory((prev) => (prev === categoryName ? null : categoryName));
//   };

//   // ✅ Filtered display data
//   const displayedPlaces = selectedCategory
//     ? { [selectedCategory]: places[selectedCategory] || [] }
//     : places;

//   return (
//     <ThemedViewSecond style={{ flex: 1 }}>
//       {/* ✅ Only ONE Header */}
//       <ThemedHeader
//         showProfile={true}
//         profileName="Explore Palestinian Locations"
//         headerText=""
//         showSearch={false}
//       />

//       <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
//         {/* Search Bar */}
//         <View style={styles.searchContainer}>
//           <TextInput
//             placeholder="Search by city..."
//             placeholderTextColor="#777"
//             style={styles.searchInput}
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             onSubmitEditing={handleSearch}
//           />
//           <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
//             <Ionicons name="search" size={20} color="#fff" />
//           </TouchableOpacity>
//         </View>

//         {/* Categories / Filters */}
//         <ThemedText
//           style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}
//         >
//           Categories
//         </ThemedText>
//         <Spacer />
//         <View style={styles.categoryContainer}>
//           {categories.map((item) => {
//             const isSelected = selectedCategory === item.name;
//             return (
//               <TouchableOpacity
//                 key={item.id}
//                 style={[
//                   styles.categoryItem,
//                   isSelected && { backgroundColor: theme.iconColorFocused },
//                 ]}
//                 onPress={() => handleCategorySelect(item.name)}
//               >
//                 <Ionicons
//                   name={item.icon}
//                   size={28}
//                   color={isSelected ? "#fff" : theme.iconColorFocused}
//                 />
//                 <Text
//                   style={[
//                     textStyles.subtitle,
//                     {
//                       marginTop: 4,
//                       color: isSelected ? "#fff" : theme.iconColorFocused,
//                     },
//                   ]}
//                 >
//                   {item.name}
//                 </Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>

//         {loading ? (
//           <ActivityIndicator
//             size="large"
//             color={theme.iconColorFocused}
//             style={{ marginTop: 30 }}
//           />
//         ) : errorMsg ? (
//           <Text
//             style={{ color: "red", textAlign: "center", marginVertical: 10 }}
//           >
//             {errorMsg}
//           </Text>
//         ) : (
//           <>
//             {/* Dynamic sections */}
//             {Object.entries(displayedPlaces).map(([category, list]) => (
//               <View key={category}>
//                 <Spacer size={20} />
//                 <ThemedText
//                   style={[textStyles.listTitle, { color: theme.homeTitle }]}
//                 >
//                   Top {category}
//                 </ThemedText>
//                 <Spacer size={10} />
//                 <FlatList
//                   data={list}
//                   horizontal
//                   showsHorizontalScrollIndicator={false}
//                   keyExtractor={(item) => item.place_id}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={styles.card}
//                       onPress={() => handlePlacePress(item)}
//                     >
//                       {item.photos ? (
//                         <Image
//                           source={{
//                             uri: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${item.photos[0].photo_reference}&key=${GOOGLE_API_KEY}`,
//                           }}
//                           style={styles.cardImage}
//                         />
//                       ) : (
//                         <Image
//                           source={require("../../assets/img/no-image.png")} // 🔹 use a placeholder image
//                           style={styles.cardImage}
//                         />
//                       )}

//                       <Text
//                         style={[textStyles.subtitle, { color: theme.subText }]}
//                         numberOfLines={1}
//                       >
//                         {item.name}
//                       </Text>
//                       <Text
//                         style={[
//                           textStyles.body,
//                           { color: theme.placeholderTextColor },
//                         ]}
//                         numberOfLines={1}
//                       >
//                         ⭐ {item.rating || "N/A"}
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 />
//               </View>
//             ))}
//           </>
//         )}

//         <Spacer size={30} />
//       </ThemedContent>
//     </ThemedViewSecond>
//   );
// }

// const styles = StyleSheet.create({
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 10,
//     marginBottom: 8,
//   },
//   searchInput: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderWidth: 1.5,
//     borderColor: "#4B6A50",
//     borderRadius: 10,
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     fontSize: 14,
//     color: "#333",
//   },
//   searchButton: {
//     backgroundColor: "#4B6A50",
//     padding: 10,
//     borderRadius: 10,
//     marginLeft: 8,
//   },
//   categoryContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     flexWrap: "wrap",
//   },
//   categoryItem: {
//     width: "22%",
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     alignItems: "center",
//     paddingVertical: 10,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     marginBottom: 12,
//   },
//   card: {
//     width: 160,
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     marginRight: 12,
//     overflow: "hidden",
//     elevation: 3,
//     shadowColor: "#000",
//     shadowOpacity: 0.15,
//     shadowRadius: 4,
//   },
//   cardImage: {
//     width: "100%",
//     height: 100,
//   },
// });
