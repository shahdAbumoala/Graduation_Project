import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useMarkSurveyAsAnswered = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const markSurveyAsAnswered = async (planId) => {
    if (!planId) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/markAnswered`, {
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
        throw new Error(json.message);
      }
    } catch (err) {
      console.error("markSurveyAsAnswered error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    markSurveyAsAnswered,
    loading,
    error,
  };
};
