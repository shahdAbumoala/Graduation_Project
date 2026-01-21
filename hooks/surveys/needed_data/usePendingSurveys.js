import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../../../constants/api";

export const usePendingSurveys = (userId) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPendingSurveys = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/pending`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message);
      }

      setData(json);

    } catch (err) {
      console.error("Pending surveys hook error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchPendingSurveys();
  }, [fetchPendingSurveys]);

  return {
    data,
    loading,
    error,
    refetch: fetchPendingSurveys,
  };
};
