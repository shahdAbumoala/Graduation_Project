import { useEffect, useState, useCallback } from "react";
import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/authContext";

/*
  Fetch published trip plans
  - If user logged in → include user_id
  - Returns plans with:
      basic info
      rating
      user_rating
      days with locations & times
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

      // Ensure days is always array
      const normalized = json.map(plan => ({
        ...plan,
        days: plan.days || []
      }));

      setData(normalized);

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
    data,
    loading,
    error,
    refetch: fetchPublishedTripPlans,
  };
}