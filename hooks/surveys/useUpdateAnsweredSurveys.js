import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateAnsweredSurveys = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateAnsweredSurveys = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/updateAnswered`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message);
      }
    } catch (err) {
      console.error("updateAnsweredSurveys error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { updateAnsweredSurveys, loading, error };
};
