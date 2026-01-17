import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useSystemGrowth = () => {
  const [growthData, setGrowthData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [lastYearUsers, setLastYearUsers] = useState(0);
  const [lastMonthUsers, setLastMonthUsers] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchSystemGrowth = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/reports/growthReport`);
      const json = await res.json();

      /**
       * Normalize growth data
       * Ensures:
       * - unique keys
       * - readable labels
       * - safe for charts & lists
       */
      const normalizedGrowth = json.growth.map((item, index) => ({
        ...item,
        id: item.year && item.month
          ? `${item.year}-${item.month}`
          : `${item.label}-${index}`, // fallback safety
        label: item.year && item.monthName
          ? `${item.monthName} ${item.year}`
          : item.label
      }));

      setGrowthData(normalizedGrowth);
      setTotalUsers(json.totalUsers);
      setLastYearUsers(json.lastYearUsers);
      setLastMonthUsers(json.lastMonthUsers);

    } catch (err) {
      console.error("System growth error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    growthData,
    totalUsers,
    lastYearUsers,
    lastMonthUsers,
    loading,
    fetchSystemGrowth
  };
};
