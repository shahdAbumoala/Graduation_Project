import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/api";

export function useSavedLocations(firebaseUid) {
  const [data, setData] = useState([]); // list of saved locations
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
      const res = await fetch(`${API_URL}/saved-locations`, {
        headers: { "firebase-uid": firebaseUid },
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || "Failed to load saved locations");
      }

      setData(Array.isArray(json.saved_locations) ? json.saved_locations : []);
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
