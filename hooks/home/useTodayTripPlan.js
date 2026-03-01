import { useEffect, useState } from "react";
import { API_URL } from "../../constants/api";

export const useTodayTripPlan = (user_id) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user_id) {
      setLoading(false);
      return;
    }

    const fetchTodayTrip = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${API_URL}/home/todayTripPlan?user_id=${user_id}`
        );

        if (res.status === 404) {
          setData(null); // no trip today
          return;
        }

        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.message);
        }

        setData({
          ...json,
          days: json.days || []
        });

      } catch (err) {
        console.error("useTodayTripPlan error:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTodayTrip();
  }, [user_id]);

  return { data, loading, error };
};