import { useState } from "react";
import { API_URL } from "../constants/api";

export const useSubmitTripForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submitTripForm = async ({
    memberType,
    cityId,
    tripTypeId,
  }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${API_URL}/reports/trip-form`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            members: memberType,
            cityId,
            tripTypeId,
          }),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Failed to submit trip form");
      }

      return json;

    } catch (err) {
      console.error("Submit trip form error:", err.message);
      setError(err.message);
      throw err;

    } finally {
      setLoading(false);
    }
  };

  return {
    submitTripForm,
    loading,
    error,
  };
};