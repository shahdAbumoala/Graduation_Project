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

  // =============================
  // Packing Tips Catalog
  // =============================
  const TRIP_TYPE_TIPS = useMemo(
    () => ({
      "cultural/historical": [
        tip("walk_shoes", "Comfortable walking shoes", "walk-outline"),
        tip("small_bag", "Small backpack / crossbody bag", "bag-handle-outline"),
        tip("water", "Reusable water bottle", "water-outline"),
        tip("sunglasses", "Sunglasses", "sunny-outline"),
      ],
      educational: [
        tip("notes", "Notebook / notes app", "document-text-outline"),
        tip("pen", "Pen", "create-outline"),
        tip("powerbank", "Power bank", "battery-charging-outline"),
        tip("id", "ID / student card", "card-outline"),
      ],
      entertainment: [
        tip("casual", "Comfortable casual outfit", "shirt-outline"),
        tip("small_bag", "Small bag", "bag-handle-outline"),
        tip("powerbank", "Power bank", "battery-charging-outline"),
        tip("earbuds", "Earbuds", "headset-outline"),
      ],
      family: [
        tip("snacks", "Snacks", "fast-food-outline"),
        tip("tissues", "Tissues / wet wipes", "medical-outline"),
        tip("firstaid", "Small first-aid kit", "bandage-outline"),
        tip("powerbank", "Power bank", "battery-charging-outline"),
      ],
      kids: [
        tip("extra_clothes", "Extra clothes", "shirt-outline"),
        tip("snacks", "Snacks", "fast-food-outline"),
        tip("tissues", "Wet wipes", "medical-outline"),
        tip("toy", "Small toy / activity", "game-controller-outline"),
      ],
      nature: [
        tip("walk_shoes", "Comfort / hiking shoes", "walk-outline"),
        tip("hat", "Hat / cap", "sunny-outline"),
        tip("sunscreen", "Sunscreen", "sunny-outline"),
        tip("bug", "Insect repellent", "bug-outline"),
        tip("water", "Reusable water bottle", "water-outline"),
      ],
      relaxation: [
        tip("comfy", "Comfortable clothes", "shirt-outline"),
        tip("skincare", "Skincare / lip balm", "sparkles-outline"),
        tip("book", "Book / Kindle", "book-outline"),
        tip("slippers", "Slippers", "footsteps-outline"),
      ],
      religious: [
        tip("modest", "Modest outfit", "shirt-outline"),
        tip("socks", "Socks (for shoe removal)", "footsteps-outline"),
        tip("prayer", "Prayer items (if needed)", "book-outline"),
        tip("small_bag", "Small bag", "bag-handle-outline"),
      ],
    }),
    []
  );

  // Weather-based tips (trip type + weather only)
  const WEATHER_TIPS = useMemo(
    () => ({
      hot: [
        tip("hat", "Hat / cap", "sunny-outline"),
        tip("sunscreen", "Sunscreen", "sunny-outline"),
        tip("water", "Extra water", "water-outline"),
      ],
      cold: [
        tip("jacket", "Jacket / warm layer", "snow-outline"),
        tip("layers", "Layered clothing", "shirt-outline"),
      ],
      rainy: [
        tip("umbrella", "Umbrella", "umbrella-outline"),
        tip("rain_jacket", "Light rain jacket", "rainy-outline"),
        tip("waterproof", "Waterproof bag for electronics", "lock-closed-outline"),
      ],
      windy: [
        tip("windbreaker", "Windbreaker", "leaf-outline"),
      ],
      mild: [
        // optional mild defaults — keep minimal
        tip("light_layer", "Light layer (just in case)", "shirt-outline"),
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
          setError("Missing trip data.");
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
        setError("Weather forecast will be available closer to your trip date.");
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
          throw new Error("Could not find coordinates for this destination.");
        }

        const lat = first.latitude;
        const lon = first.longitude;

        // 2) Daily forecast for date range
        // Using: temperature_2m_max/min, precipitation_probability_max, windspeed_10m_max
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&timezone=auto&start_date=${startDate}&end_date=${endDate}`;

        const wRes = await fetch(forecastUrl);
        const wData = await wRes.json();

        if (!wData?.daily?.time?.length) {
          throw new Error("Weather data not available for these dates.");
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
        <ThemedHeaderSecond showProfile={true} profileName="Packing Tips" />
        <ThemedContent scrollable={false}>
          <View style={styles.center}>
            <Text style={styles.errorText}>No trip data found.</Text>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back-outline" size={18} color="#fff" />
              <Text style={styles.backBtnText}>Go back</Text>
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
            <Text style={styles.title}>
              {destinationName}
            </Text>

            <View style={styles.chipsRow}>
              <View style={styles.chip}>
                <Ionicons name="pricetag-outline" size={14} color="#4A6741" />
                <Text style={styles.chipText}>{normalizedTripTypeKey}</Text>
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
                <Text style={{ marginLeft: 10, color: "#555" }}>Loading weather…</Text>
              </View>
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              <View style={styles.weatherRow}>
                <Ionicons name="partly-sunny-outline" size={18} color="#4A6741" />
                <Text style={styles.weatherText}>{weatherSummaryText}</Text>
              </View>
            )}
          </View>

          {/* Tips */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What to pack</Text>

            {loading && !weatherDaily ? (
              <View style={styles.centerSmall}>
                <ActivityIndicator />
                <Text style={{ marginTop: 8, color: "#666" }}>Preparing tips…</Text>
              </View>
            ) : (
              <View style={styles.tipsGrid}>
                {mergedTips.map((t) => (
                  <View key={t.id} style={styles.tipItem}>
                    <View style={styles.tipIcon}>
                      <Ionicons name={t.icon} size={22} color="#4A6741" />
                    </View>
                    <Text style={styles.tipLabel}>{t.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back-outline" size={18} color="#fff" />
            <Text style={styles.backBtnText}>Back to plan</Text>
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

function tip(id, label, icon) {
  return { id, label, icon };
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
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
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
  },
  section: {
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#333",
    marginBottom: 10,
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