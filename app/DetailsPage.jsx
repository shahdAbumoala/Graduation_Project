import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "../constants/api";
import { Colors } from "../constants/Colors";
import { GOOGLE_API_KEY } from "../config"; 

import { Alert } from "react-native";
import { useAuth } from "../context/authContext";
import { useSavedLocation } from "../hooks/useSavedLocation";


export default function DetailsPage() {

  const theme = Colors.light;
  const router = useRouter();
  const params = useLocalSearchParams();
  const locationId =
    typeof params.locationId === "string"
      ? params.locationId
      : Array.isArray(params.locationId)
      ? params.locationId[0]
      : null;

  const { user } = useAuth();
  const firebaseUid = user?.firebase_uid;

  const { saved, toggling, toggleSaved } = useSavedLocation(locationId, firebaseUid);


  const returnTo =
  typeof params.returnTo === "string" ? params.returnTo : null;

  const cityParam =
    typeof params.city === "string"
      ? params.city
      : Array.isArray(params.city)
      ? params.city[0]
      : "";

  const handleGoBack = () => {
    // If we came from Browse, go back to Browse with the same city
    if (returnTo === "/browse") {
      router.replace({
        pathname: "/browse",
        params: cityParam ? { city: cityParam } : {},
      });
      return;
    }

    // If we came from Profile: go back to profile explicitly
    if (returnTo === "/(dashboard)/profile") {
      router.replace("/(dashboard)/profile");
      return;
    }

  // Otherwise, normal back
  router.back();
};

  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Google extras (fallback)
  const [googleAddress, setGoogleAddress] = useState(null);
  const [googleWeekdayText, setGoogleWeekdayText] = useState(null);

  // ---------- Helpers ----------
  const parseStringArray = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        const cleaned = value
          .replace(/^\s*\[|\]\s*$/g, "")
          .replaceAll('""', '"')
          .replaceAll('"', "")
          .replaceAll("'", "")
          .trim();

        if (!cleaned) return [];
        return cleaned
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    return [];
  };

  const recommendedForList = useMemo(
    () => parseStringArray(place?.recommended_for),
    [place?.recommended_for]
  );

  const closedDaysList = useMemo(
    () => parseStringArray(place?.closed_days),
    [place?.closed_days]
  );

  // normalize DB open_hours to weekday text list (if possible)
  const dbWeekdayText = useMemo(() => {
    if (!place?.open_hours) return null;
    if (Array.isArray(place.open_hours.weekday_text)) return place.open_hours.weekday_text;
    if (Array.isArray(place.open_hours.weekdayText)) return place.open_hours.weekdayText;
    if (Array.isArray(place.open_hours.days)) return place.open_hours.days;
    if (Array.isArray(place.open_hours)) return place.open_hours;
    return null;
  }, [place?.open_hours]);

  // ✅ final weekday text (DB first, else Google fallback)
  const weekdayText = dbWeekdayText && dbWeekdayText.length > 0 ? dbWeekdayText : googleWeekdayText;

  // ---------- Fetch DB location ----------
  useEffect(() => {
    if (!locationId) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_URL}/browse/location/${locationId}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data?.message || "Failed to load location details.");
          return;
        }

        setPlace(data.location);
      } catch (err) {
        console.error("DetailsPage fetch error:", err);
        setError("Error fetching details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [locationId]);

  // ---------- Fetch Google formatted_address + opening_hours (fallback) ----------
  useEffect(() => {
    if (!place?.google_place_id) return;

    // If DB already has opening hours, we only need address.
    // If DB doesn't have opening hours, fetch both.
    const needsHours = !(dbWeekdayText && dbWeekdayText.length > 0);

    const fetchGoogleExtras = async () => {
      try {
        const fields = needsHours ? "formatted_address,opening_hours" : "formatted_address";
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
          place.google_place_id
        )}&fields=${fields}&key=${GOOGLE_API_KEY}`;

        const res = await fetch(url);
        const json = await res.json();

        if (json.status !== "OK") return;

        setGoogleAddress(json?.result?.formatted_address || null);

        if (needsHours) {
          const wt = json?.result?.opening_hours?.weekday_text || null;
          setGoogleWeekdayText(Array.isArray(wt) ? wt : null);
        }
      } catch (e) {
        console.log("Google extras fetch failed:", e?.message);
      }
    };

    fetchGoogleExtras();
  }, [place?.google_place_id, dbWeekdayText]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#4B6A50" />
      </SafeAreaView>
    );
  }

  if (error || !place) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={{ color: "red" }}>{error || "No location data found."}</Text>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButtonAlt}>
          <Ionicons name="arrow-back" size={22} color="#000" />
          <Text style={{ marginLeft: 6 }}>Go Back</Text>
        </TouchableOpacity>

      </SafeAreaView>
    );
  }

  const buildGooglePhotoUrl = (photoRef, maxWidth = 800) => {
    if (!photoRef) return null;

    if (photoRef.startsWith("places/")) {
      return `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=${maxWidth}&key=${GOOGLE_API_KEY}`;
    }

    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${encodeURIComponent(
      photoRef
    )}&key=${GOOGLE_API_KEY}`;
  };

  // ...
  const img =
    place?.photo_source === "admin" && place?.photo_url
      ? {
          uri: place.photo_url.startsWith("http://")
            ? place.photo_url.replace("http://", "https://")
            : place.photo_url,
        }
      : place?.photo_source === "google" && place?.photo_reference
      ? { uri: buildGooglePhotoUrl(place.photo_reference, 800) }
      : require("../assets/img/no-image.png");

  const region = {
    latitude: Number(place.lat) || 0,
    longitude: Number(place.lng) || 0,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  };

  // ✅ Address line: show Google address if available, else City • Category
  const subtitleLine =
    googleAddress ||
    (place.city_name || place.category_name
      ? `${place.city_name || ""}${place.city_name && place.category_name ? " • " : ""}${
          place.category_name || ""
        }`
      : "Location details");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView style={styles.container}>
        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView style={styles.map} initialRegion={region}>
            <Marker coordinate={region} title={place.name} />
          </MapView>

          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>

        </View>

        {/* Image */}
        <Image
          source={img}
          style={{ width: "100%", height: 200, borderRadius: 12, marginBottom: 10 }}
          resizeMode="cover"
        />

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.name}>{place.name}</Text>
              <Text style={styles.location}>{subtitleLine}</Text>
            </View>
            <TouchableOpacity
              onPress={async () => {
                if (!user) {
                  Alert.alert(
                    "Login required",
                    "You need to have an account to be able to save locations."
                  );
                  return;
                }

                const result = await toggleSaved();

                if (!result.ok && result.status === 401) {
                  Alert.alert(
                    "Login required",
                    "You need to have an account to be able to save locations."
                  );
                  return;
                }

                if (!result.ok) {
                  Alert.alert("Error", result.message || "Something went wrong");
                }
              }}
              disabled={toggling}
              style={{ padding: 6 }}
            >
              <Ionicons
                name={saved ? "bookmark" : "bookmark-outline"}
                size={22}
                color={saved ? "#5B7357" : "#333"}
              />
            </TouchableOpacity>

          </View>

          <Text style={styles.description}>
            {place.user_ratings_total
              ? `⭐ ${place.rating ?? "N/A"} (${place.user_ratings_total} reviews)`
              : place.rating
              ? `⭐ ${place.rating}`
              : "No reviews yet"}
          </Text>

          {(place.estimated_time || place.max_cost) && (
            <>
              <Text style={styles.sectionTitle}>Info</Text>
              {place.estimated_time ? (
                <Text style={styles.openingHours}>⏱ Estimated time: {place.estimated_time} mins</Text>
              ) : null}
              {place.max_cost ? (
                <Text style={styles.openingHours}>💰 Max cost: {place.max_cost}</Text>
              ) : null}
            </>
          )}

          {recommendedForList.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Recommended For</Text>
              <View style={styles.chipsWrap}>
                {recommendedForList.map((tag) => (
                  <View key={tag} style={styles.chip}>
                    <Text style={styles.chipText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {closedDaysList.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Closed Days</Text>
              {closedDaysList.map((d, i) => (
                <Text key={`${d}-${i}`} style={styles.openingHours}>
                  {d}
                </Text>
              ))}
            </>
          )}

          {weekdayText && weekdayText.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Opening Hours</Text>
              {weekdayText.map((line, i) => (
                <Text key={i} style={styles.openingHours}>
                  {line}
                </Text>
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  mapContainer: { height: 200, position: "relative" },
  map: { ...StyleSheet.absoluteFillObject },
  backButton: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 6,
    elevation: 3,
  },
  backButtonAlt: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eee",
    borderRadius: 8,
    padding: 8,
    marginTop: 16,
  },
  detailsContainer: { padding: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  name: { fontSize: 20, fontWeight: "700", color: "#222" },
  location: { fontSize: 14, color: "#666" },
  description: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#5B7357",
    marginTop: 18,
    marginBottom: 8,
  },
  openingHours: { fontSize: 14, color: "#333", fontWeight: "500" },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: "#EEF3EE",
    borderWidth: 1,
    borderColor: "#D7E3D7",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  chipText: {
    color: "#2E3D2E",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});


