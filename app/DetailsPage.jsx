import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  I18nManager,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "../constants/api";
import { GOOGLE_API_KEY } from "../config";
import { Alert } from "react-native";
import { useAuth } from "../context/authContext";
import { useSavedLocation } from "../hooks/useSavedLocation";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../i18n/LanguageProvider";
import { useAppTheme } from "../context/ThemeProvider";

export default function DetailsPage() {
  const { theme, themeMode } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const { t } = useTranslation();
  const { lang } = useLanguage();
  const isRTL = lang === "ar" || I18nManager.isRTL;

  const locationId =
    typeof params.locationId === "string"
      ? params.locationId
      : Array.isArray(params.locationId)
        ? params.locationId[0]
        : null;

  const { user } = useAuth();
  const firebaseUid = user?.firebase_uid;

  const { saved, toggling, toggleSaved } = useSavedLocation(locationId, firebaseUid);

  const returnTo = typeof params.returnTo === "string" ? params.returnTo : null;

  const cityParam =
    typeof params.city === "string"
      ? params.city
      : Array.isArray(params.city)
        ? params.city[0]
        : "";

  const handleGoBack = () => {
    if (returnTo === "/browse") {
      router.replace({
        pathname: "/browse",
        params: cityParam ? { city: cityParam } : {},
      });
      return;
    }

    if (returnTo === "/(dashboard)/profile") {
      router.replace("/(dashboard)/profile");
      return;
    }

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

  // ✅ Tags translation (DB values like: solo, couples, friends, family, kids, elderly)
  const translateTag = (tag) => {
    const key = `tag_${String(tag || "").trim().toLowerCase()}`;
    const out = t(key);
    return out === key ? String(tag || "") : out;
  };

  // ✅ Closed days translation (sun/mon...)
  const translateDay = (d) => {
    const key = `day_${String(d || "").trim().toLowerCase()}`;
    const out = t(key);
    return out === key ? String(d || "") : out;
  };

  // ✅ pick localized DB fields (supports both snake_case and camelCase, and both naming variants)
  const cityNameLocalized = useMemo(() => {
    if (!place) return "";
    const arName = place.city_name_ar ?? place.cityNameAr ?? place.city_ar ?? null;
    const enName = place.city_name ?? place.cityName ?? place.city_name_en ?? place.cityNameEn ?? null;
    return lang === "ar" ? (arName || enName || "") : (enName || arName || "");
  }, [place, lang]);

  const categoryNameLocalized = useMemo(() => {
    if (!place) return "";
    const arName = place.category_name_ar ?? place.categoryNameAr ?? null;
    const enName = place.category_name ?? place.categoryName ?? place.category_name_en ?? place.categoryNameEn ?? null;
    return lang === "ar" ? (arName || enName || "") : (enName || arName || "");
  }, [place, lang]);

  // DB arrays
  const recommendedForList = useMemo(
    () => parseStringArray(place?.recommended_for || place?.recommendedFor),
    [place?.recommended_for, place?.recommendedFor]
  );

  const closedDaysList = useMemo(
    () => parseStringArray(place?.closed_days || place?.closedDays),
    [place?.closed_days, place?.closedDays]
  );

  // normalize DB open_hours to weekday text list (if possible)
  const dbWeekdayText = useMemo(() => {
    const oh = place?.open_hours || place?.openHours;
    if (!oh) return null;
    if (Array.isArray(oh.weekday_text)) return oh.weekday_text;
    if (Array.isArray(oh.weekdayText)) return oh.weekdayText;
    if (Array.isArray(oh.days)) return oh.days;
    if (Array.isArray(oh)) return oh;
    return null;
  }, [place?.open_hours, place?.openHours]);

  // final weekday text (DB first, else Google fallback)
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
    if (!place?.google_place_id && !place?.googlePlaceId) return;

    const placeId = place?.google_place_id || place?.googlePlaceId;

    const needsHours = !(dbWeekdayText && dbWeekdayText.length > 0);

    const fetchGoogleExtras = async () => {
      try {
        const fields = needsHours ? "formatted_address,opening_hours" : "formatted_address";
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
          placeId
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
  }, [place?.google_place_id, place?.googlePlaceId, dbWeekdayText]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: theme.contentbackground }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  if (error || !place) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: theme.contentbackground }]}>
        <Text style={{ color: "#B00020" }}>{error || t("details_location_details")}</Text>
        <TouchableOpacity onPress={handleGoBack} style={[
          styles.backButtonAlt,
          { backgroundColor: theme.uiBackground, borderColor: theme.placeholderBorderColor },
        ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.iconColor}
            style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }} />
          <Text style={{ marginLeft: 6, color: theme.label }}>
            {t("details_go_back")}
          </Text>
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

  // ✅ Address line: show Google address if available, else City • Category (localized)
  const subtitleLine =
    googleAddress ||
    (cityNameLocalized || categoryNameLocalized
      ? `${cityNameLocalized || ""}${cityNameLocalized && categoryNameLocalized ? " • " : ""}${categoryNameLocalized || ""
      }`
      : t("details_location_details"));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.contentbackground }}>
      <ScrollView style={[styles.container, { backgroundColor: theme.contentbackground }]}>
        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView style={styles.map} initialRegion={region}>
            <Marker coordinate={region} title={place.name} />
          </MapView>

          <TouchableOpacity onPress={handleGoBack} style={[
            styles.backButton,
            isRTL && styles.backButtonRTL,
            { backgroundColor: theme.contentbackground, borderColor: theme.placeholderBorderColor },
          ]}>
            <Ionicons name="arrow-back" size={24} color={theme.iconColor}
              style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }} />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <Image
          source={img}
          style={{
            width: "100%", height: 200, borderRadius: 12, marginBottom: 10,
            borderWidth: 1,
            // borderColor: theme.placeholderBorderColor,
          }}
          resizeMode="cover"
        />

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
            <View style={{ flex: 1, paddingRight: isRTL ? 0 : 10, paddingLeft: isRTL ? 10 : 0 }}>
              <Text style={[styles.name, isRTL && styles.textRTL, { color: theme.title }]}>{place.name}</Text>
              <Text style={[styles.location, isRTL && styles.textRTL, { color: theme.subtitle }]}>{subtitleLine}</Text>
            </View>

            <TouchableOpacity
              onPress={async () => {
                if (!user) {
                  Alert.alert(t("details_login_required"), t("details_login_required_save"));
                  return;
                }

                const result = await toggleSaved();

                if (!result.ok && result.status === 401) {
                  Alert.alert(t("details_login_required"), t("details_login_required_save"));
                  return;
                }

                if (!result.ok) {
                  Alert.alert(t("details_error"), result.message || t("details_error"));
                }
              }}
              disabled={toggling}
              style={{ padding: 6 }}
            >
              <Ionicons
                name={saved ? "bookmark" : "bookmark-outline"}
                size={22}
                color={saved ? theme.accent : theme.iconColor}
              />
            </TouchableOpacity>
          </View>

          <Text style={[styles.description, isRTL && styles.textRTL, { color: theme.label }]}>
            {place.user_ratings_total
              ? `⭐ ${place.rating ?? "N/A"} (${place.user_ratings_total} reviews)`
              : place.rating
                ? `⭐ ${place.rating}`
                : t("details_no_reviews")}
          </Text>

          {(place.estimated_time || place.max_cost) && (
            <>
              <Text style={[styles.sectionTitle, isRTL && styles.textRTL, { color: theme.accent }]}>
                {t("details_info")}
              </Text>

              {place.estimated_time ? (
                <Text style={[styles.openingHours, isRTL && styles.textRTL, { color: theme.label }]}>
                  ⏱ {t("details_estimated_time")}: {place.estimated_time} {t("details_mins")}
                </Text>
              ) : null}

              {place.max_cost ? (
                <Text style={[styles.openingHours, isRTL && styles.textRTL]}>
                  💰 {t("details_max_cost")}: {place.max_cost}
                </Text>
              ) : null}
            </>
          )}

          {recommendedForList.length > 0 && (
            <>
              <Text style={[
                styles.sectionTitle,
                isRTL && styles.textRTL,
                { color: theme.accent },
              ]}>{t("details_recommended_for")}</Text>
              <View style={[styles.chipsWrap, isRTL && styles.chipsWrapRTL]}>
                {recommendedForList.map((tag) => (
                  <View key={tag} style={[
                    styles.chip,
                    { backgroundColor: theme.uiBackground, borderColor: theme.placeholderBorderColor },
                  ]}>
                    <Text style={[styles.chipText, isRTL && styles.textRTL, { color: theme.label }]}>
                      {translateTag(tag)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {closedDaysList.length > 0 && (
            <>
              <Text style={[
                styles.sectionTitle,
                isRTL && styles.textRTL,
                { color: theme.accent },
              ]}>{t("details_closed_days")}</Text>
              {closedDaysList.map((d, i) => (
                <Text key={`${d}-${i}`} style={[
                  styles.openingHours,
                  isRTL && styles.textRTL,
                  { color: theme.label },
                ]}>
                  {translateDay(d)}
                </Text>
              ))}
            </>
          )}

          {weekdayText && weekdayText.length > 0 && (
            <>
              <Text style={[
                styles.sectionTitle,
                isRTL && styles.textRTL,
                { color: theme.accent },
              ]}>{t("details_opening_hours")}</Text>
              {weekdayText.map((line, i) => (
                <Text key={i} style={[
                  styles.openingHours,
                  isRTL && styles.textRTL,
                  { color: theme.label },
                ]}>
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
  container: {
    flex: 1,
  },
  mapContainer: { height: 200, position: "relative" },
  map: { ...StyleSheet.absoluteFillObject },

  backButton: {
    position: "absolute",
    top: 10,
    left: 10,
    // backgroundColor: "#fff",
    borderRadius: 20,
    padding: 6,
    elevation: 3,
    borderWidth: 1,
  },
  backButtonRTL: {
    left: undefined,
    right: 10,
  },

  backButtonAlt: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eee",
    borderRadius: 8,
    padding: 8,
    marginTop: 16,
    borderWidth: 1,
  },

  detailsContainer: { padding: 16 },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  rowRTL: {
    flexDirection: "row-reverse",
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
    // color: "#5B7357",
    marginTop: 18,
    marginBottom: 8,
  },

  openingHours: {
    fontSize: 14,
    //color: "#333", 
    fontWeight: "500"
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: "#fff",
  },

  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chipsWrapRTL: {
    flexDirection: "row-reverse",
  },

  chip: {
    // backgroundColor: "#EEF3EE",
    borderWidth: 1,
    // borderColor: "#D7E3D7",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },

  chipText: {
    // color: "#2E3D2E",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },

  textRTL: {
    textAlign: "right",
  },
});