import { useEffect, useState, useCallback } from "react";
import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/authContext";

/*
  Fetch published trip plans
  - If user logged in → include user_id to fetch user_rating
  - If guest → user_rating will be null
  - Returns ONLY first location image (photo_url / photo_reference / source)
*/
export function usePublishedTripPlans() {
  const { user } = useAuth();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPublishedTripPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Attach user_id ONLY if logged in
      const query = user?.userId
        ? `?user_id=${user.userId}`
        : "";

      const res = await fetch(
        `${API_URL}/home/published${query}`
      );

      if (!res.ok) {
        throw new Error("Failed to fetch published trip plans");
      }

      const json = await res.json();

      /*
        Expected shape per item:
        {
          plan_id,
          title,
          city_id,
          trip_type_slug,
          rating,
          total_ratings,
          user_rating,        // null if guest
          photo_url,
          photo_reference,
          source
        }
      */

      setData(json);
    } catch (err) {
      console.error("usePublishedTripPlans error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchPublishedTripPlans();
  }, [fetchPublishedTripPlans]);

  return {
    data,        // published trip plans
    loading,     // boolean
    error,       // string | null
    refetch: fetchPublishedTripPlans,
  };
}