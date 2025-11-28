import React, { useEffect, useState } from "react";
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
import { GOOGLE_API_KEY } from "../config";

export default function DetailsPage() {
  const router = useRouter();
  const { placeId } = useLocalSearchParams();
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch place details from Google API
  useEffect(() => {
    if (!placeId) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,geometry,photos,rating,opening_hours,review,user_ratings_total&key=${GOOGLE_API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.status !== "OK") {
          setError("Failed to load place details.");
          return;
        }

        setPlace(data.result);
      } catch (err) {
        setError("Error fetching details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [placeId]);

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
        <Text style={{ color: "red" }}>{error || "No place data found."}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonAlt}>
          <Ionicons name="arrow-back" size={22} color="#000" />
          <Text style={{ marginLeft: 6 }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const photoUrl =
    place.photos && place.photos.length > 0
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${place.photos[0].photo_reference}&key=${GOOGLE_API_KEY}`
      : require("../assets/img/no-image.png");

  const region = {
    latitude: place.geometry.location.lat,
    longitude: place.geometry.location.lng,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView style={styles.container}>
        {/* Map Section */}
        <View style={styles.mapContainer}>
          <MapView style={styles.map} initialRegion={region}>
            <Marker coordinate={region} title={place.name} />
          </MapView>

          {/* Back Button */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <Image
          source={typeof photoUrl === "string" ? { uri: photoUrl } : photoUrl}
          style={{ width: "100%", height: 200, borderRadius: 12, marginBottom: 10 }}
          resizeMode="cover"
        />

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.name}>{place.name}</Text>
              <Text style={styles.location}>{place.formatted_address}</Text>
            </View>
            <Ionicons name="bookmark-outline" size={22} color="#333" />
          </View>

          {/* Description / Summary */}
          <Text style={styles.description}>
            {place.user_ratings_total
              ? `⭐ ${place.rating || "N/A"} (${place.user_ratings_total} reviews)`
              : "No reviews yet"}
          </Text>

          {/* Opening Hours */}
          {place.opening_hours?.weekday_text && (
            <>
              <Text style={styles.sectionTitle}>Opening Hours</Text>
              {place.opening_hours.weekday_text.map((line, i) => (
                <Text key={i} style={styles.openingHours}>
                  {line}
                </Text>
              ))}
            </>
          )}

          {/* Reviews (if available) */}
          {place.reviews && (
            <>
              <Text style={styles.sectionTitle}>
                Reviews ({place.reviews.length})
              </Text>
              {place.reviews.map((rev) => (
                <View key={rev.author_name} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Ionicons name="person-circle-outline" size={26} color="#555" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewerName}>{rev.author_name}</Text>
                      <Text style={styles.reviewDate}>{rev.relative_time_description}</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewText}>{rev.text}</Text>
                </View>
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
  reviewCard: {
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    paddingVertical: 10,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 6,
  },
  reviewerName: { fontSize: 14, fontWeight: "600", color: "#333" },
  reviewDate: { fontSize: 12, color: "#777" },
  reviewText: { fontSize: 14, color: "#444", lineHeight: 20, marginTop: 4 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});
