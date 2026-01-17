import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useUsersActivity = () => {
  const [activityData, setActivityData] = useState([]);

  const fetchUsersActivity = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/reports/activityReport`);
      const json = await res.json();
      setActivityData(json);
    } catch (err) {
      console.error("Users activity error:", err);
    }
  }, []);

  return { activityData, fetchUsersActivity };
};
