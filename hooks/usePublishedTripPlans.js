import { useEffect, useState, useCallback } from "react";
import { API_URL } from "../constants/api";

export function usePublishedTripPlans() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPublishedTripPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/home/published`);
      const text = await res.text();
      if (!res.ok) {
        throw new Error("Failed to fetch published trip plans");
      }
      const json = JSON.parse(text);
      setData(json);
    } catch (err) {
      console.error("Published trip plans hook error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublishedTripPlans();
  }, [fetchPublishedTripPlans]);

  return {
    data,        // array of published trip plans
    loading,     // boolean
    error,       // error message or null
    refetch: fetchPublishedTripPlans,
  };
}