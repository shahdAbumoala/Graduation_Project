import { useState } from "react";
import { API_URL } from "../../constants/api";

export function useUpdateReportAfterTripForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submitTripReport = async ({
    members,
    cityId,
    tripTypeId
  }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/reports/trip-form`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          members,
          cityId,
          tripTypeId
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { submitTripReport, loading, error };
}