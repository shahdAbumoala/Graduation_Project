import { useState, useCallback } from "react";
import { API_URL } from "../../constants/api";

export const useFlaggedUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFlaggedUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/users/high-trip-creation`);

      if (!res.ok) {
        throw new Error("Failed to fetch flagged users");
      }

      const json = await res.json();
      setUsers(json);
    } catch (err) {
      console.error("Flagged users fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { users, loading, error, fetchFlaggedUsers, setUsers };
};
