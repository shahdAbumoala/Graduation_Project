import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import * as Location from "expo-location";
import axios from "axios";

export default function WeatherScreen() {
  const [city, setCity] = useState("");
  const [forecast, setForecast] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    requestLocationPermission();
  }, []);

  // 🔹 Request location and fetch forecast
  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setStatus("Location permission denied ❌");
        Alert.alert(
          "Location Access Needed",
          "Please enter your city manually.",
          [{ text: "OK" }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Reverse geocode to get city name (optional)
      const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geo && geo.length > 0) {
        setCity(geo[0].city || "");
        setStatus(`📍 Current location: ${geo[0].city || "Unknown"}`);
      } else {
        setStatus("📍 Using current location");
      }

      fetchForecastByCoords(latitude, longitude);
    } catch (error) {
      console.log("Error getting location:", error);
      setStatus("Error getting location ❗");
    }
  };

  // 🔹 Fetch forecast by coordinates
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
      setStatus((prev) =>
        prev.includes("📍") ? prev : "🌎 Showing 10-day forecast for your location"
      );
    } catch (err) {
      console.log(err);
      setStatus("Error fetching forecast ❗");
      Alert.alert("Error", "Unable to fetch weather data");
    }
  };

  // 🔹 Fetch forecast by city name (manual input)
  const fetchForecast = async (query) => {
    if (!query) return;

    try {
      const geo = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=1`
      );

      if (!geo.data.results || geo.data.results.length === 0) {
        Alert.alert("City not found", "Please try another name.");
        return;
      }

      const { latitude, longitude, name } = geo.data.results[0];
      setCity(name);
      setStatus(`🌎 Showing 10-day forecast for ${name}`);
      fetchForecastByCoords(latitude, longitude);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Unable to fetch weather data");
    }
  };

  // 🔹 Map weather code → icon + description
  const getWeatherInfo = (code) => {
    const map = {
      0: { icon: "☀️", text: "Clear sky" },
      1: { icon: "🌤️", text: "Mainly clear" },
      2: { icon: "⛅", text: "Partly cloudy" },
      3: { icon: "☁️", text: "Overcast" },
      45: { icon: "🌫️", text: "Fog" },
      48: { icon: "🌫️", text: "Rime fog" },
      51: { icon: "🌦️", text: "Light drizzle" },
      53: { icon: "🌧️", text: "Drizzle" },
      55: { icon: "🌧️", text: "Heavy drizzle" },
      61: { icon: "🌦️", text: "Light rain" },
      63: { icon: "🌧️", text: "Rain" },
      65: { icon: "🌧️", text: "Heavy rain" },
      71: { icon: "🌨️", text: "Light snow" },
      73: { icon: "🌨️", text: "Snow" },
      75: { icon: "❄️", text: "Heavy snow" },
      77: { icon: "🌨️", text: "Snow grains" },
      80: { icon: "🌧️", text: "Rain showers" },
      81: { icon: "🌦️", text: "Moderate rain showers" },
      82: { icon: "🌧️", text: "Violent rain showers" },
      85: { icon: "🌨️", text: "Snow showers" },
      86: { icon: "❄️", text: "Heavy snow showers" },
      95: { icon: "⛈️", text: "Thunderstorm" },
      96: { icon: "⛈️", text: "Thunderstorm (hail)" },
      99: { icon: "🌩️", text: "Thunderstorm (strong hail)" },
    };
    return map[code] || { icon: "❔", text: "Unknown" };
  };

  return (
    <KeyboardAvoidingView style={styles.container}>
      <Text style={styles.title}>🌤️ 10-Day Weather Forecast</Text>
      <Text style={styles.status}>{status}</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter city name"
        value={city}
        onChangeText={setCity}
      />

      <View style={{ marginVertical: 10 }}>
        <Button title="Get Forecast" onPress={() => fetchForecast(city)} />
      </View>

      <ScrollView style={styles.scroll}>
        {forecast.map((day, index) => {
          const date = new Date(day.date);
          const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
          const weather = getWeatherInfo(day.code);

          return (
            <View key={index} style={styles.day}>
              <Text style={styles.dayText}>{weekday}</Text>
              <Text style={styles.weather}>
                {weather.icon} {weather.text}
              </Text>
              <Text style={styles.temp}>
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
    textAlign: "center",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
  },
  scroll: {
    width: "100%",
    marginTop: 10,
  },
  day: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
    padding: 12,
    borderRadius: 10,
    marginVertical: 4,
  },
  dayText: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
  },
  weather: {
    fontSize: 15,
    textAlign: "center",
    flex: 2,
  },
  temp: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
});
