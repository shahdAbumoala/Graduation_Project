import { useEffect, useState } from "react";
import { API_URL } from "../../../constants/api";

export function useSurveyLocations(planId) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!planId) return;

    const fetchLocations = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${API_URL}/survey/locations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan_id: planId }),
        });

        if (!res.ok) {
          throw new Error("Failed to fetch survey locations");
        }

        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, [planId]);

  return { data, loading, error };
}
