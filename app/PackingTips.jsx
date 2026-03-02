import React, { useEffect, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import ThemedHeaderSecond from "../components/ThemedHeaderSecond";
import ThemedViewSecond from "../components/ThemedViewSecond";
import ThemedContent from "../components/ThemedContent";
import { useTranslation } from "react-i18next";
import { I18nManager } from "react-native";

/**
 * PackingTips.jsx
 * - Reads tripRequest from params.plan (same string you already pass)
 * - Uses Open-Meteo geocoding to get lat/lon for destinationName
 * - Fetches daily forecast for trip date range
 * - Classifies weather into tags: hot, cold, rainy, windy (plus mild)
 * - Generates packing tips from: trip type + weather only
 */

const PackingTips = () => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  //const { t } = useTranslation();
  const isRTL = i18n.language?.startsWith("ar") || I18nManager.isRTL;

  const { plan } = useLocalSearchParams();

  const tripRequest = useMemo(() => {
    try {
      return plan ? JSON.parse(plan) : null;
    } catch (e) {
      console.error("Failed to parse plan param:", e);
      return null;
    }
  }, [plan]);

  const destinationName =
    tripRequest?.destinationName ||
    tripRequest?.destination ||
    tripRequest?.cityName ||
    tripRequest?.destinationId ||
    "Destination";

  const tripTypeRaw = String(tripRequest?.tripType || "").trim().toLowerCase();

  // Dates (YYYY-MM-DD) from ISO
  const { startDate, endDate } = useMemo(() => {
    const fallbackToday = new Date();
    const isoStart = tripRequest?.tripStartTime;
    const isoEnd = tripRequest?.tripEndTime;

    const d1 = isoStart ? new Date(isoStart) : fallbackToday;
    const d2 = isoEnd ? new Date(isoEnd) : fallbackToday;

    const toYMD = (d) => {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    };

    const s = toYMD(d1);
    const e = toYMD(d2);

    // Ensure end >= start
    if (new Date(e) < new Date(s)) return { startDate: s, endDate: s };
    return { startDate: s, endDate: e };
  }, [tripRequest?.tripStartTime, tripRequest?.tripEndTime]);

  const [loading, setLoading] = useState(true);
  const [weatherDaily, setWeatherDaily] = useState(null);
  const [weatherTags, setWeatherTags] = useState(new Set());
  const [error, setError] = useState(null);

  const TRIP_TYPE_TIPS = useMemo(
    () => ({
      "cultural/historical": [
        tip("walk_shoes", "tip_walk_shoes", "walk-outline"),
        tip("small_bag", "tip_small_bag", "bag-handle-outline"),
        tip("water", "tip_water", "water-outline"),
        tip("sunglasses", "tip_sunglasses", "sunny-outline"),
      ],
      educational: [
        tip("notes", "tip_notes", "document-text-outline"),
        tip("pen", "tip_pen", "create-outline"),
        tip("powerbank", "tip_powerbank", "battery-charging-outline"),
        tip("id", "tip_id", "card-outline"),
      ],
      entertainment: [
        tip("casual", "tip_casual", "shirt-outline"),
        tip("small_bag", "tip_small_bag", "bag-handle-outline"),
        tip("powerbank", "tip_powerbank", "battery-charging-outline"),
        tip("earbuds", "tip_earbuds", "headset-outline"),
      ],
      family: [
        tip("snacks", "tip_snacks", "fast-food-outline"),
        tip("tissues", "tip_tissues", "medical-outline"),
        tip("firstaid", "tip_firstaid", "bandage-outline"),
        tip("powerbank", "tip_powerbank", "battery-charging-outline"),
      ],
      kids: [
        tip("extra_clothes", "tip_extra_clothes", "shirt-outline"),
        tip("snacks", "tip_snacks", "fast-food-outline"),
        tip("tissues", "tip_tissues", "medical-outline"),
        tip("toy", "tip_toy", "game-controller-outline"),
      ],
      nature: [
        tip("walk_shoes", "tip_walk_shoes", "walk-outline"),
        tip("hat", "tip_hat", "sunny-outline"),
        tip("sunscreen", "tip_sunscreen", "sunny-outline"),
        tip("bug", "tip_bug", "bug-outline"),
        tip("water", "tip_water", "water-outline"),
      ],
      relaxation: [
        tip("comfy", "tip_comfy", "shirt-outline"),
        tip("skincare", "tip_skincare", "sparkles-outline"),
        tip("book", "tip_book", "book-outline"),
        tip("slippers", "tip_slippers", "footsteps-outline"),
      ],
      religious: [
        tip("modest", "tip_modest", "shirt-outline"),
        tip("socks", "tip_socks", "footsteps-outline"),
        tip("prayer", "tip_prayer", "book-outline"),
        tip("small_bag", "tip_small_bag", "bag-handle-outline"),
      ],
    }),
    []
  );

  const WEATHER_TIPS = useMemo(
    () => ({
      hot: [
        tip("hat", "tip_hat", "sunny-outline"),
        tip("sunscreen", "tip_sunscreen", "sunny-outline"),
        tip("water", "tip_water", "water-outline"),
      ],
      cold: [
        tip("jacket", "tip_jacket", "snow-outline"),
        tip("layers", "tip_layers", "shirt-outline"),
      ],
      rainy: [
        tip("umbrella", "tip_umbrella", "umbrella-outline"),
        tip("rain_jacket", "tip_rain_jacket", "rainy-outline"),
        tip("waterproof", "tip_waterproof", "lock-closed-outline"),
      ],
      windy: [
        tip("windbreaker", "tip_windbreaker", "leaf-outline"),
      ],
      mild: [
        tip("light_layer", "tip_light_layer", "shirt-outline"),
      ],
    }),
    []
  );

  const normalizedTripTypeKey = useMemo(() => {
    // Map your supported values to keys we stored above
    // You said: cultural/historical, educational, entertainment, family, kids, nature, relaxation, religious
    const t = tripTypeRaw;

    if (t.includes("cultural") || t.includes("historical")) return "cultural/historical";
    if (t.includes("educat")) return "educational";
    if (t.includes("entertain")) return "entertainment";
    if (t.includes("family")) return "family";
    if (t.includes("kids") || t.includes("children")) return "kids";
    if (t.includes("nature") || t.includes("hiking") || t.includes("outdoor")) return "nature";
    if (t.includes("relax")) return "relaxation";
    if (t.includes("relig")) return "religious";

    // fallback: try exact key
    return t || "cultural/historical";
  }, [tripTypeRaw]);

  const tripTypeLabel = useMemo(() => {
    const keyMap = {
      "cultural/historical": "triptype_cultural_historical",
      educational: "triptype_educational",
      entertainment: "triptype_entertainment",
      family: "triptype_family",
      kids: "triptype_kids",
      nature: "triptype_nature",
      relaxation: "triptype_relaxation",
      religious: "triptype_religious",
    };

    const k = normalizedTripTypeKey || "cultural/historical";
    const trKey = keyMap[k] || "triptype_cultural_historical";
    return t(trKey);
  }, [normalizedTripTypeKey, t]);

  // =============================
  // Fetch weather (Open-Meteo)
  // =============================
  useEffect(() => {
    let alive = true;

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);

        if (!tripRequest) {
          setError(t("missing_trip_data"));
          setLoading(false);
          return;
        }

        // ⛔ Skip weather if trip is too far in the future
        const isTooFarFuture = (dateStr) => {
          const start = new Date(dateStr);
          const now = new Date();
          const diffDays = (start - now) / (1000 * 60 * 60 * 24);
          return diffDays > 16; // forecast APIs usually allow ~14–16 days ahead
        };

        if (isTooFarFuture(startDate)) {
          setWeatherDaily(null);
          setWeatherTags(new Set()); // no weather tags
          setError(t("weather_available_later"));
          setLoading(false);
          return; // stop here — don't call API
        }

        // 1) Geocode destination name -> lat/lon
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          destinationName
        )}&count=1&language=en&format=json`;

        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        const first = geoData?.results?.[0];
        if (!first?.latitude || !first?.longitude) {
          throw new Error(t("geo_not_found"));
        }

        const lat = first.latitude;
        const lon = first.longitude;

        // 2) Daily forecast for date range
        // Using: temperature_2m_max/min, precipitation_probability_max, windspeed_10m_max
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&timezone=auto&start_date=${startDate}&end_date=${endDate}`;

        const wRes = await fetch(forecastUrl);
        const wData = await wRes.json();

        if (!wData?.daily?.time?.length) {
          throw new Error(t("weather_not_available"));
        }

        if (!alive) return;

        setWeatherDaily(wData.daily);

        // 3) Classify tags across trip
        const tags = classifyWeatherTags(wData.daily);
        setWeatherTags(tags);
      } catch (e) {
        if (!alive) return;
        setError(e?.message || "Failed to load weather.");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    fetchWeather();
    return () => {
      alive = false;
    };
  }, [tripRequest, destinationName, startDate, endDate]);

  // =============================
  // Build tips lists
  // =============================
  const tripTypeTips = useMemo(() => {
    const tips = TRIP_TYPE_TIPS[normalizedTripTypeKey] || [];
    return tips;
  }, [TRIP_TYPE_TIPS, normalizedTripTypeKey]);

  const weatherTips = useMemo(() => {
    // If we haven't loaded weather yet, return empty
    if (!weatherTags || weatherTags.size === 0) return [];

    const out = [];
    for (const tag of weatherTags) {
      const list = WEATHER_TIPS[tag] || [];
      out.push(...list);
    }
    return out;
  }, [weatherTags, WEATHER_TIPS]);

  const mergedTips = useMemo(() => {
    // Dedupe by id, keep first occurrence
    const map = new Map();

    // trip type first (so it "wins" ordering)
    for (const t of tripTypeTips) map.set(t.id, t);

    // then add weather tips (won't overwrite trip type ones)
    for (const t of weatherTips) {
      if (!map.has(t.id)) map.set(t.id, t);
    }

    return Array.from(map.values());
  }, [tripTypeTips, weatherTips]);

  const weatherSummaryText = useMemo(() => {
    if (!weatherDaily?.time?.length) return "";
    return summarizeWeather(weatherDaily);
  }, [weatherDaily]);

  if (!tripRequest) {
    return (
      <ThemedViewSecond style={{ flex: 1 }}>
        <ThemedHeaderSecond showProfile={true} profileName={t("packing_title")} />
        <ThemedContent scrollable={false}>
          <View style={styles.center}>
            <Text style={[styles.errorText, { textAlign: isRTL ? "right" : "left" }]}>{t("no_trip_data")}</Text>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back-outline" size={18} color="#fff" />
              <Text style={styles.backBtnText}>{t("go_back")}</Text>
            </TouchableOpacity>
          </View>
        </ThemedContent>
      </ThemedViewSecond>
    );
  }

  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeaderSecond showProfile={true} profileName="Packing Tips" />

      <ThemedContent scrollable={false}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Top summary */}
          <View style={styles.summaryCard}>
            <Text style={[styles.title, { textAlign: isRTL ? "right" : "left" }]}>
              {destinationName}
            </Text>

            <View style={[styles.chipsRow, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
              <View style={styles.chip}>
                <Ionicons name="pricetag-outline" size={14} color="#4A6741" />
                <Text style={styles.chipText}>{tripTypeLabel}</Text>
              </View>

              <View style={styles.chip}>
                <Ionicons name="calendar-outline" size={14} color="#4A6741" />
                <Text style={styles.chipText}>
                  {startDate} → {endDate}
                </Text>
              </View>
            </View>

            {loading ? (
              <View style={{ marginTop: 12, flexDirection: "row", alignItems: "center" }}>
                <ActivityIndicator />
                <Text style={{ marginLeft: 10, color: "#555" }}>{t("loading_weather")}</Text>
              </View>
            ) : error ? (
              <Text style={[styles.errorText, { textAlign: isRTL ? "right" : "left" }]}>{error}</Text>
            ) : (
              <View style={styles.weatherRow}>
                <Ionicons name="partly-sunny-outline" size={18} color="#4A6741" />
                <Text style={[styles.weatherText, { textAlign: isRTL ? "right" : "left" }]}>
                  {weatherSummaryText}
                </Text>
              </View>
            )}
          </View>

          {/* Tips */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>{t("what_to_pack")}</Text>

            {loading && !weatherDaily ? (
              <View style={styles.centerSmall}>
                <ActivityIndicator />
                <Text style={{ marginTop: 8, color: "#666" }}>{t("preparing_tips")}</Text>
              </View>
            ) : (
              <View style={styles.tipsGrid}>
                {mergedTips.map((tipItem) => (
                  <View key={tipItem.id} style={styles.tipItem}>
                    <View style={styles.tipIcon}>
                      <Ionicons name={tipItem.icon} size={22} color="#4A6741" />
                    </View>
                    <Text style={styles.tipLabel}>{t(tipItem.labelKey)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back-outline" size={18} color="#fff" />
            <Text style={styles.backBtnText}>{t("back_to_plan")}</Text>
          </TouchableOpacity>
        </ScrollView>
      </ThemedContent>
    </ThemedViewSecond>
  );
};

export default PackingTips;

/* =========================
   Helpers
========================= */

// function tip(id, label, icon) {
//   return { id, label, icon };
// }
function tip(id, labelKey, icon) {
  return { id, labelKey, icon };
}

function classifyWeatherTags(daily) {
  // daily.time[], daily.temperature_2m_max[], daily.temperature_2m_min[],
  // daily.precipitation_probability_max[], daily.windspeed_10m_max[]

  const maxArr = daily?.temperature_2m_max || [];
  const minArr = daily?.temperature_2m_min || [];
  const rainArr = daily?.precipitation_probability_max || [];
  const windArr = daily?.windspeed_10m_max || [];

  const tags = new Set();

  for (let i = 0; i < (daily?.time?.length || 0); i++) {
    const maxT = Number(maxArr[i]);
    const minT = Number(minArr[i]);
    const rainP = Number(rainArr[i]);
    const wind = Number(windArr[i]);

    // Rules (adjust if you want)
    if (!Number.isNaN(maxT) && maxT >= 25) tags.add("hot");
    if (!Number.isNaN(maxT) && maxT < 15) tags.add("cold");

    // Sometimes min is the better indicator for cold nights
    if (!Number.isNaN(minT) && minT < 10) tags.add("cold");

    if (!Number.isNaN(rainP) && rainP >= 40) tags.add("rainy");
    if (!Number.isNaN(wind) && wind >= 25) tags.add("windy");
  }

  if (tags.size === 0) tags.add("mild");
  return tags;
}

function summarizeWeather(daily) {
  const maxArr = daily?.temperature_2m_max || [];
  const minArr = daily?.temperature_2m_min || [];
  const rainArr = daily?.precipitation_probability_max || [];
  const windArr = daily?.windspeed_10m_max || [];

  const maxMax = safeMax(maxArr);
  const minMin = safeMin(minArr);
  const maxRain = safeMax(rainArr);
  const maxWind = safeMax(windArr);

  const parts = [];

  if (isFiniteNumber(minMin) && isFiniteNumber(maxMax)) {
    parts.push(`${Math.round(minMin)}–${Math.round(maxMax)}°C`);
  }

  if (isFiniteNumber(maxRain) && maxRain > 0) {
    parts.push(`Rain chance up to ${Math.round(maxRain)}%`);
  }

  if (isFiniteNumber(maxWind) && maxWind > 0) {
    parts.push(`Wind up to ${Math.round(maxWind)} km/h`);
  }

  return parts.join(" • ");
}

function safeMax(arr) {
  const nums = (arr || []).map(Number).filter(isFiniteNumber);
  if (!nums.length) return NaN;
  return Math.max(...nums);
}

function safeMin(arr) {
  const nums = (arr || []).map(Number).filter(isFiniteNumber);
  if (!nums.length) return NaN;
  return Math.min(...nums);
}

function isFiniteNumber(n) {
  return typeof n === "number" && Number.isFinite(n);
}

/* =========================
   Styles
========================= */
const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: "#fff",
  },
  summaryCard: {
    backgroundColor: "#F9F9F9",
    borderRadius: 16,
    padding: 14,
    elevation: 2,
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#333",
    marginBottom: 8,
    textAlign: "left",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    textAlign: "left",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDEDED",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  chipText: {
    color: "#333",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  weatherRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 8,
  },
  weatherText: {
    color: "#555",
    fontWeight: "700",
    textAlign: "left",
  },
  section: {
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#333",
    marginBottom: 10,
    textAlign: "left",
  },
  tipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tipItem: {
    width: "48%",
    backgroundColor: "#F9F9F9",
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EAF3E7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    elevation: 2,
  },
  tipLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: "#333",
  },
  center: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  centerSmall: {
    paddingVertical: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: "#B00020",
    fontWeight: "700",
    marginTop: 10,
    textAlign: "left",
  },
  backBtn: {
    marginTop: 14,
    backgroundColor: "#4A6741",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  backBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
});