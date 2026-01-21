import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateFinishedTrips = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateFinishedTrips = async (tripCompleted) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/updateFinished`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripCompleted }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message);
      }
    } catch (err) {
      console.error("updateFinishedTrips error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { updateFinishedTrips, loading, error };
};
