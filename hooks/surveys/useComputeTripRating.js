import { useState } from "react";
import { API_URL } from "../../constants/api";

export function useComputeTripRating() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const computeTripRating = async (
    planId,
    locationRatings = {},
    selectedProblems = []
  ) => {
    if (!planId) {
      throw new Error("planId is required");
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/computeRating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: planId,
          locationRatings,
          selectedProblems,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to compute trip rating");
      }
      return json.rating; // return only the final rating
    } catch (err) {
      console.error("Compute trip rating hook error:", err.message);
      setError(err.message);
      throw err;
      
    } finally {
      setLoading(false);
    }
  };

  return {
    computeTripRating,
    loading,
    error,
  };
}