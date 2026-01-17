import { useEffect, useState } from "react";
import { API_URL } from "../../constants/api";

/* ---------- Helper ---------- */
function jsonToArray(obj = {}) {
  return Object.keys(obj).map((key, index) => ({
    id: index.toString(),
    name: key,
  }));
}

export default function useSystemSettings() {
  const [loading, setLoading] = useState(true);

  const [tripTypes, setTripTypes] = useState([]);
  const [memberTypes, setMemberTypes] = useState([]);
  const [problemTypes, setProblemTypes] = useState([]);
  const [destinations, setDestinations] = useState([]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/admin/system-settings`);

      if (!res.ok) throw new Error("Failed to fetch system settings");

      const data = await res.json();

      setTripTypes(jsonToArray(data.trip_types));
      setMemberTypes(jsonToArray(data.member_types));
      setProblemTypes(jsonToArray(data.problem_types));
      setDestinations(jsonToArray(data.destinations));
    } catch (err) {
      console.error("Fetch system settings error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // ✅ Add trip type (uses your mergeJson logic)
  const addTripType = async (name) => {
    const trimmed = String(name ?? "").trim();
    if (!trimmed) return;

    // optional: prevent duplicates in UI
    if (tripTypes.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error("Trip type already exists");
    }

    const body = {
      trip_types: {
        [trimmed]: trimmed, // add/update key
      },
    };

    const res = await fetch(`${API_URL}/admin/system-settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || "Failed to add trip type");
    }

    await fetchSettings();
  };

  // ✅ Delete trip type (uses null to remove key)
  const deleteTripType = async (name) => {
    const trimmed = String(name ?? "").trim();
    if (!trimmed) return;

    const body = {
      trip_types: {
        [trimmed]: null, // remove key
      },
    };

    const res = await fetch(`${API_URL}/admin/system-settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || "Failed to delete trip type");
    }

    await fetchSettings();
  };

  return {
    loading,
    tripTypes,
    memberTypes,
    problemTypes,
    destinations,
    refetch: fetchSettings,

    // ✅ actions for your UI
    addTripType,
    deleteTripType,
  };
}


//import useSystemSettings from "../hooks/reports/useSystemSettings";