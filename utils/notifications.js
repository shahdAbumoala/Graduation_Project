import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function ensureNotificationPermission() {
  // Android: channel is important
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("trip-reminders", {
      name: "Trip reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export function computeTripStartDateTime(tripRequest) {
  // Prefer earliest per-day start if exists, else global tripStartTime, else 9:00
  const startDate = new Date(tripRequest.startDate);

  // tripDayTimes is object like { "2026-02-01": { start: ISO, end: ISO }, ... }
  const dayTimes = tripRequest.tripDayTimes || {};
  const keys = Object.keys(dayTimes).sort(); // earliest day key first

  for (const k of keys) {
    const rec = dayTimes[k];
    if (rec?.start) return new Date(rec.start);
  }

  if (tripRequest.tripStartTime) return new Date(tripRequest.tripStartTime);

  const fallback = new Date(startDate);
  fallback.setHours(9, 0, 0, 0);
  return fallback;
}

export async function scheduleTripReminder({ tripId, destinationName, tripStartDateTime }) {
  const triggerDate = new Date(tripStartDateTime.getTime() - 24 * 60 * 60 * 1000);

  if (triggerDate.getTime() <= Date.now()) return null;

  const trigger = {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: triggerDate,
    ...(Platform.OS === "android" ? { channelId: "trip-reminders" } : {}),
  };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Trip reminder 🧳",
      body: `Your trip to ${destinationName || "your destination"} is tomorrow!`,
      data: { tripId },
    },
    trigger,
  });

  return id;
}