import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../../../constants/api";

export const useSurveyLocations = (planId) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSurveyLocations = useCallback(async () => {
    if (!planId) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/locations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planId,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to fetch survey locations");
      }

      setData(json);
    } catch (err) {
      console.error("useSurveyLocations error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    fetchSurveyLocations();
  }, [fetchSurveyLocations]);

  return {
    data,
    loading,
    error,
    refetch: fetchSurveyLocations,
  };
};
