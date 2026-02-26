import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useComputeTripRating = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const computeTripRating = async ({
    plan_id,
    user_id,
    locationRatings = {},
    selectedProblems = [],
  }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/computeRating`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id,
          user_id,
          locationRatings,
          selectedProblems,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message);
      }
      return json;
    } catch (err) {
      console.error("computeTripRating error:", err.message);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { computeTripRating, loading, error };
};