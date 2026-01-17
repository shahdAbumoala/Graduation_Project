import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useTripReports = () => {
  const [data, setData] = useState(null);

  const fetchTripReports = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/reports/tripsReport`);
      if (!res.ok) {
        const text = await res.text();
        console.error("Trip reports API error:", text);
        return;
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Trip reports error:", err);
    }
  }, []);
  return { data, fetchTripReports };
};
