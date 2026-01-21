import { useState } from "react";
import { API_URL } from "../../constants/api";

export const usePublishTripPlan = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const publishTripPlan = async (planId, title) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: planId,
          title,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message);

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { publishTripPlan, loading, error };
};
