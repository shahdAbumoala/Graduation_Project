import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/api";

export function useSavedTripPlans(firebaseUid) {
  const [data, setData] = useState([]); // list of saved trip plans
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    if (!firebaseUid) {
      setData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/saved-trip-plans`, {
        headers: { "firebase-uid": firebaseUid },
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || "Failed to load saved trip plans");
      }

      setData(Array.isArray(json.saved_trip_plans) ? json.saved_trip_plans : []);
    } catch (e) {
      setError(e.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [firebaseUid]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}
