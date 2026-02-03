import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/api";

export function useConfirmedTripPlans(firebaseUid) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    if (!firebaseUid) {
      setData([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/confirmed-trip-plans`, {
        headers: { "firebase-uid": firebaseUid },
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.message || "Failed to load confirmed trip plans");

      setData(Array.isArray(json.confirmed_trip_plans) ? json.confirmed_trip_plans : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [firebaseUid]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, refetch };
}
