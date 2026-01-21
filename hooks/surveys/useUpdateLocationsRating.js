import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateLocationsRating = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const updateLocationsRating = async (locationRatings) => {
    if (!locationRatings || Object.keys(locationRatings).length === 0) {
      return true;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const res = await fetch(
        `${API_URL}/survey/locations/rate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ locationRatings }),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to update ratings");
      }

      setSuccess(true);
      return true;

    } catch (err) {
      console.error("useUpdateLocationsRating error:", err.message);
      setError(err.message);
      return false;

    } finally {
      setLoading(false);
    }
  };

  return {
    updateLocationsRating,
    loading,
    error,
    success,
  };
};
