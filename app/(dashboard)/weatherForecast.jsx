import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import * as Location from "expo-location";
import axios from "axios";

import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../i18n/LanguageProvider";
import { API_URL } from "../../constants/api";
import { useAppTheme } from "../../context/ThemeProvider";

export default function WeatherScreen() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { theme } = useAppTheme();
  const isRTL = lang === "ar";

  const [city, setCity] = useState(""); // text input value
  const [forecast, setForecast] = useState([]);
  const [status, setStatus] = useState("");

  // --- Palestine cities (same as Browse) ---
  const [cities, setCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);

  // selected city object from DB (forces Palestine-only)
  const [selectedCity, setSelectedCity] = useState(null);

  // show "Showing 10-day forecast for X"
  const [forecastLabelCity, setForecastLabelCity] = useState("");

  // ----- styles helpers -----
  const rowDir = useMemo(
    () => ({ flexDirection: isRTL ? "row-reverse" : "row" }),
    [isRTL]
  );
  const textAlign = useMemo(
    () => ({ textAlign: isRTL ? "right" : "left" }),
    [isRTL]
  );

  useEffect(() => {
    fetchCitiesFromDB();
    requestLocationPermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------- Cities from DB --------------------
  const fetchCitiesFromDB = async () => {
    try {
      setCitiesLoading(true);
      const res = await fetch(`${API_URL}/browse/cities`);
      if (!res.ok) throw new Error("Failed to fetch cities");
      const data = await res.json();
      setCities(data);
      setFilteredCities(data);
    } catch (err) {
      console.error("fetchCitiesFromDB error:", err);
    } finally {
      setCitiesLoading(false);
    }
  };

  const handleSearchFocus = () => {
    setShowCityDropdown(true);
    setFilteredCities(cities);
  };

  const handleSearchTyping = (text) => {
    setCity(text);
    setShowCityDropdown(true);
    setSelectedCity(null); // user is typing again, so no longer "locked" selection

    const q = text.trim().toLowerCase();
    if (!q) {
      setFilteredCities(cities);
      return;
    }

    const filtered = cities.filter((c) => {
      const en = (c.name || "").toLowerCase();
      const ar = c.name_ar || "";
      // same logic as Browse: English startsWith, Arabic startsWith for exact arabic typing
      return en.startsWith(q) || ar.startsWith(text.trim());
    });

    setFilteredCities(filtered);
  };

  const handleCitySelect = async (c) => {
    setSelectedCity(c);
    setCity(c.name); // keep input English like Browse
    setShowCityDropdown(false);
    Keyboard.dismiss();

    setForecastLabelCity(c.name); // ✅ show label above search bar
    setStatus(""); // keep the status area clean if you want
    await fetchForecastByCityFromDB(c);
  };

  // prevents random city names (forces pick from list)
  const handleGetForecastPress = async () => {
    const q = city.trim();
    if (!q) return;

    const match = cities.find(
      (c) =>
        (c.name || "").toLowerCase() === q.toLowerCase() || (c.name_ar || "") === q
    );

    if (!match) {
      setShowCityDropdown(true);
      Alert.alert(t("weather_select_city_from_list_title"), t("weather_select_city_from_list_body"));
      return;
    }

    await handleCitySelect(match);
  };

  const renderDropdownList = () => {
    if (!showCityDropdown) return null;

    return (
      <View style={[
                    styles.dropdown,
                    { backgroundColor: theme.contentbackground, borderColor: theme.accent },
                  ]}>
        {citiesLoading ? (
          <ActivityIndicator style={{ padding: 12 }} />
        ) : filteredCities.length === 0 ? (
          <Text style={styles.dropdownEmpty}>{t("browse_city_not_in_palestine")}</Text>
        ) : (
          <ScrollView
            style={{ maxHeight: 220 }}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            {filteredCities.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.dropdownItem,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
                onPress={() => handleCitySelect(item)}
              >
                <Ionicons name="location-outline" size={18} color="#4B6A50" />
                <Text style={[styles.dropdownText, { textAlign: isRTL ? "right" : "left", color: theme.label },]}>
                  {item.name}
                  {item.name_ar ? `  •  ${item.name_ar}` : ""}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    );
  };

  // -------------------- GPS --------------------
  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setStatus(t("weather_location_denied_status"));
        Alert.alert(
          t("weather_location_needed_title"),
          t("weather_location_needed_body"),
          [{ text: t("common_ok") }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // optional: reverse geocode to show city name
      const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
      const gpsCity = geo?.[0]?.city || "";

      // If GPS city matches one of our Palestine cities, auto-select it
      if (gpsCity && cities.length > 0) {
        const match = cities.find(
          (c) =>
            (c.name || "").toLowerCase() === gpsCity.toLowerCase() ||
            (c.name_ar || "") === gpsCity
        );
        if (match) {
          setSelectedCity(match);
          setCity(match.name);
          setForecastLabelCity(match.name);
          setStatus(t("weather_current_location_status", { city: match.name }));
          await fetchForecastByCityFromDB(match);
          return;
        }
      }

      // Otherwise just show generic status + fetch by coords (still allowed because it's user's location)
      setStatus(
        gpsCity
          ? t("weather_current_location_status", { city: gpsCity })
          : t("weather_using_current_location")
      );
      setForecastLabelCity(""); // not a validated DB city
      fetchForecastByCoords(latitude, longitude);
    } catch (error) {
      console.log("Error getting location:", error);
      setStatus(t("weather_error_getting_location"));
    }
  };

  // -------------------- Forecast fetching --------------------
  const fetchForecastByCoords = async (latitude, longitude) => {
    try {
      const res = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&forecast_days=10`
      );

      const days = res.data.daily.time.map((dateStr, idx) => ({
        date: dateStr,
        max: res.data.daily.temperature_2m_max[idx],
        min: res.data.daily.temperature_2m_min[idx],
        code: res.data.daily.weathercode[idx],
      }));

      setForecast(days);
    } catch (err) {
      console.log(err);
      setStatus(t("weather_error_fetching_status"));
      Alert.alert(t("common_error"), t("weather_error_fetching_alert"));
    }
  };

  // ✅ Palestine-only: no open-meteo geocoding. We use DB city coords if available.
  const fetchForecastByCityFromDB = async (cityObj) => {
  const lat = cityObj?.center_lat;
  const lng = cityObj?.center_lng;

  if (lat == null || lng == null) {
    Alert.alert(
      t("common_error"),
      t("weather_city_missing_coords", { city: cityObj?.name || "" })
    );
    return;
  }

  await fetchForecastByCoords(lat, lng);
};

  // 🔹 Weather code → icon + translation key
  const getWeatherInfo = (code) => {
    const map = {
      0: { icon: "☀️", key: "weather_clear_sky" },
      1: { icon: "🌤️", key: "weather_mainly_clear" },
      2: { icon: "⛅", key: "weather_partly_cloudy" },
      3: { icon: "☁️", key: "weather_overcast" },
      45: { icon: "🌫️", key: "weather_fog" },
      48: { icon: "🌫️", key: "weather_rime_fog" },
      51: { icon: "🌦️", key: "weather_light_drizzle" },
      53: { icon: "🌧️", key: "weather_drizzle" },
      55: { icon: "🌧️", key: "weather_heavy_drizzle" },
      61: { icon: "🌦️", key: "weather_light_rain" },
      63: { icon: "🌧️", key: "weather_rain" },
      65: { icon: "🌧️", key: "weather_heavy_rain" },
      71: { icon: "🌨️", key: "weather_light_snow" },
      73: { icon: "🌨️", key: "weather_snow" },
      75: { icon: "❄️", key: "weather_heavy_snow" },
      77: { icon: "🌨️", key: "weather_snow_grains" },
      80: { icon: "🌧️", key: "weather_rain_showers" },
      81: { icon: "🌦️", key: "weather_moderate_rain_showers" },
      82: { icon: "🌧️", key: "weather_violent_rain_showers" },
      85: { icon: "🌨️", key: "weather_snow_showers" },
      86: { icon: "❄️", key: "weather_heavy_snow_showers" },
      95: { icon: "⛈️", key: "weather_thunderstorm" },
      96: { icon: "⛈️", key: "weather_thunderstorm_hail" },
      99: { icon: "🌩️", key: "weather_thunderstorm_strong_hail" },
    };
    return map[code] || { icon: "❔", key: "weather_unknown" };
  };

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: theme.contentbackground }]}>
      <Text style={[styles.title, { textAlign: "center", color: theme.title },]}>{t("weather_title")}</Text>

      {/* keep your old status line */}
      {!!status && <Text style={[styles.status, { textAlign: "center", color: theme.title },]}>{status}</Text>}

      {/* ✅ required: show above search bar */}
      {!!forecastLabelCity && (
        <Text style={[styles.showing, { textAlign: isRTL ? "right" : "left", color: theme.title },]}>
          {t("weather_showing_for_city", { city: forecastLabelCity })}
        </Text>
      )}

      {/* Search + dropdown (same behavior as Browse) */}
      <View style={{ width: "100%", zIndex: 10 }}>
        <TextInput
          style={[styles.input, textAlign, {
                  backgroundColor: theme.contentbackground,
                  color: theme.label,
                  borderColor: theme.placeholderBorderColor,
                },]}
          placeholder={t("weather_city_placeholder")}
          placeholderTextColor={theme.placeholderTextColor}
          value={city}
          onFocus={handleSearchFocus}
          onChangeText={handleSearchTyping}
          onSubmitEditing={() => {
            setShowCityDropdown(false);
            handleGetForecastPress();
          }}
        />

        {renderDropdownList()}
      </View>

      <View style={{ marginVertical: 10, alignSelf: "stretch" }}>
        <Button title={t("weather_get_forecast")} onPress={handleGetForecastPress} />
      </View>

      <ScrollView style={styles.scroll}>
        {forecast.map((day, index) => {
          const date = new Date(day.date);
          const weekday = date.toLocaleDateString(isRTL ? "ar" : "en-US", {
            weekday: "long",
          });

          const weather = getWeatherInfo(day.code);

          return (
            <View key={index} style={[styles.day, rowDir, { backgroundColor: theme.uiBackground },]}>
              <Text style={[styles.dayText, textAlign, { color: theme.title },]} numberOfLines={1}>
                {weekday}
              </Text>

              <Text style={[styles.weather, { textAlign: "center", color: theme.label },]} numberOfLines={1}>
                {weather.icon} {t(weather.key)}
              </Text>

              <Text
                style={[
                  styles.temp,
                  { textAlign: isRTL ? "left" : "right", color: theme.label, }, // opposite because row is reversed
                ]}
                numberOfLines={1}
              >
                {day.max.toFixed(1)}° / {day.min.toFixed(1)}°C
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#b3d9ff",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  status: {
    fontSize: 14,
    marginBottom: 10,
  },

  // ✅ label above search bar
  showing: {
    width: "100%",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#1f2a37",
  },

  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
    color: "#333",
  },

  // dropdown copied vibe from Browse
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

  scroll: {
    width: "100%",
    marginTop: 10,
  },

  // ✅ back to “bigger cards” like your original
  day: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingVertical: 16,   // bigger
    paddingHorizontal: 14, // bigger
    borderRadius: 10,
    marginVertical: 6,     // more spacing
  },
  dayText: {
    fontSize: 15,          // slightly bigger
    fontWeight: "600",
    flex: 1,
  },
  weather: {
    fontSize: 16,
    flex: 2,
  },
  temp: {
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
});