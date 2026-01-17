import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useUsers = () => {
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/users`);

      if (!res.ok) {
        throw new Error("Failed to fetch users");
      }

      const json = await res.json();
      setUsers(json);
    } catch (err) {
      console.error("Users fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { users, loading, error, fetchUsers };
};
