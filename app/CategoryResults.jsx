import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "../constants/api";
import { Colors } from "../constants/Colors";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";
import ThemedText from "../components/ThemedText";
import Spacer from "../components/Spacer";
import { textStyles } from "../constants/textStyles";
import { GOOGLE_API_KEY } from "../config";

const SECTION_TO_SLUG = {
  restaurants: "restaurant",
  parks: "park",
  museums: "museum",
  cafes: "cafe",
};

const MAIN_SLUGS = ["restaurant", "park", "museum", "cafe"];

export default function CategoryResults() {
  const theme = Colors.light;
  const router = useRouter();
  const params = useLocalSearchParams();

  const city = typeof params.city === "string" ? params.city : "";
  const categorySlugParam =
    typeof params.categorySlug === "string" ? params.categorySlug : "";
  const sectionParam = typeof params.section === "string" ? params.section : "";
  const titleParam = typeof params.title === "string" ? params.title : "";

  const resolvedSlug = useMemo(() => {
    if (categorySlugParam) return categorySlugParam;
    if (sectionParam && SECTION_TO_SLUG[sectionParam]) return SECTION_TO_SLUG[sectionParam];
    return "";
  }, [categorySlugParam, sectionParam]);

  const buildGooglePhotoUrl = (photoRef, maxWidth = 400) => {
  if (!photoRef) return null;

  // ✅ NEW Places API v1 format: "places/.../photos/..."
  if (photoRef.startsWith("places/")) {
    // This returns an image (or a redirect to the image)
    return `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=${maxWidth}&key=${GOOGLE_API_KEY}`;
  }

  // ✅ OLD Places API format: just the "AcnlK..." photoreference
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${encodeURIComponent(
    photoRef
  )}&key=${GOOGLE_API_KEY}`;
};

const getLocationImage = (loc) => {
  if (!loc) return null;

  if (loc.photo_source === "admin" && loc.photo_url) {
    // make sure it's https (http can appear blank on Android)
    const safeUrl = loc.photo_url.startsWith("http://")
      ? loc.photo_url.replace("http://", "https://")
      : loc.photo_url;

    return { uri: safeUrl };
  }

  if (loc.photo_source === "google" && loc.photo_reference) {
    const uri = buildGooglePhotoUrl(loc.photo_reference, 400);
    return uri ? { uri } : null;
  }

  return null;
};

  const isOther = sectionParam === "other" || titleParam.toLowerCase() === "other";

  const headerTitle = useMemo(() => {
    if (titleParam) return titleParam;
    if (isOther) return "Other";
    if (resolvedSlug) return resolvedSlug.replaceAll("_", " ");
    return "Results";
  }, [titleParam, isOther, resolvedSlug]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [locations, setLocations] = useState([]);

  // ✅ Search (letter-filter like cities)
  const [query, setQuery] = useState("");

  const fetchLocations = async () => {
    if (!city) {
      setErrorMsg("Missing city.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);

      // If "Other": fetch ALL and filter out main slugs
      const url = isOther
        ? `${API_URL}/browse/locations?city=${encodeURIComponent(city)}`
        : `${API_URL}/browse/locations?city=${encodeURIComponent(
            city
          )}&categorySlug=${encodeURIComponent(resolvedSlug)}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || "Failed to load locations");

      let list = data?.locations || [];

      if (isOther) {
        list = list.filter((loc) => !MAIN_SLUGS.includes(loc.category_slug));
      }

      setLocations(list);
    } catch (err) {
      console.error("CategoryResults fetch error:", err);
      setErrorMsg(err.message || "Failed to load locations");
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, resolvedSlug, isOther]);

  // ✅ Filtered locations (startsWith like cities; also supports "contains" if you want)
  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return locations;

    return locations.filter((loc) => {
      const name = (loc.name || "").toLowerCase();

      // letter-filter behavior:
      const starts = name.startsWith(q);

      // also allow contains for convenience (comment this out if you want strict startsWith only)
      const contains = name.includes(q);

      return starts || contains;
    });
  }, [locations, query]);

  const handlePlacePress = (loc) => {
    router.push({
      pathname: "/DetailsPage",
      params: { locationId: loc.id },
    });
  };

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      {/* ✅ Header with Back Arrow */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() =>
            router.replace({
              pathname: "/browse",
              params: { city: city }, // keep the same city
            })
          }
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={theme.iconColorFocused} />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {headerTitle}
          </Text>
          <Text style={styles.topSubtitle} numberOfLines={1}>
            {city}
          </Text>
        </View>

        {/* spacer so title stays centered-ish */}
        <View style={{ width: 40 }} />
      </View>

      <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
        <Spacer size={10} />

        {/* ✅ Search bar (same vibe as your app) */}
        {!loading && !errorMsg && locations.length > 0 ? (
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={theme.iconColorFocused} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search in results..."
              placeholderTextColor="#777"
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
            />
            {query.length > 0 ? (
              <TouchableOpacity onPress={() => setQuery("")}>
                <Ionicons name="close-circle" size={18} color="#888" />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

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
        ) : locations.length === 0 ? (
          <Text style={{ color: "#777", textAlign: "center", marginTop: 20 }}>
            No locations found.
          </Text>
        ) : (
          <>
            <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
              {filteredLocations.length} places
            </ThemedText>
            <Spacer size={10} />

            <FlatList
              data={filteredLocations}
              keyExtractor={(item) => item.id}
              scrollEnabled={false} // parent scroll handles it
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              ListEmptyComponent={
                <Text style={{ color: "#777", textAlign: "center", marginTop: 20 }}>
                  No matches found.
                </Text>
              }
              renderItem={({ item }) => {
                const img = getLocationImage(item);

                return (
                <TouchableOpacity style={styles.rowCard} onPress={() => handlePlacePress(item)}>
                  <Image
                    source={img || require("../assets/img/no-image.png")} // ✅ adjust path
                    style={styles.rowImage}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={[textStyles.subtitle, { color: theme.subText }]} numberOfLines={1}>
                      {item.name}
                    </Text>

                    <Text style={[textStyles.body, { color: theme.placeholderTextColor }]}>
                      ⭐ {item.rating ?? "N/A"}
                      {item.category_name ? `  •  ${item.category_name}` : ""}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#888" />
                </TouchableOpacity>
                );
              }}
            />
          </>
        )}

        <Spacer size={30} />
      </ThemedContent>
    </ThemedViewSecond>
  );
}

const styles = StyleSheet.create({
  // ✅ back header bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },
  topSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: "#777",
  },

  // ✅ search bar styling (matches your Browse search vibe)
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#4B6A50",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: "#333",
    fontSize: 14,
  },

  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  rowImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
});

