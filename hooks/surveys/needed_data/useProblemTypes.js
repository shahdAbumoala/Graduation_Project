import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../../../constants/api";

export const useProblemTypes = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProblemTypes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/problems`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to fetch problem types");
      }
      setData(json);
      return json;

    } catch (err) {
      console.error("Problem types hook error:", err.message);
      setError(err.message);
      throw err;

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProblemTypes();
  }, [fetchProblemTypes]);

  return {
    data,
    loading,
    error,
    refetch: fetchProblemTypes,
  };
};




