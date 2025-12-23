import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useUsersLevels = () => {
  const [levelsSummary, setLevelsSummary] = useState({});
  const [users, setUsers] = useState([]);

  const fetchLevelsSummary = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/reports/levels`);
      const json = await res.json();
      setLevelsSummary(json);
    } catch (err) {
      console.error("Levels summary error:", err);
    }
  }, []);

  const fetchUsersByLevel = useCallback(async (level) => {
    try {
      const res = await fetch(`${API_URL}/reports/levels/${level}`);
      const json = await res.json();
      setUsers(json);
    } catch (err) {
      console.error("Users by level error:", err);
    }
  }, []);

  return {
    levelsSummary,
    users,
    fetchLevelsSummary,
    fetchUsersByLevel
  };
};
