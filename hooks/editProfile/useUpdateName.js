import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateName = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const updateName = useCallback(async ({ user_id, name }) => {
    try {
      const res = await fetch(`${API_URL}/update-name`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ user_id, name }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message);
      }

      setData(json);
      return json;

    } catch (err) {
      console.error("Update name hook error:", err.message);
      setError(err.message);
      throw err;
    }
  }, []);

  return { data, error, updateName };
};
