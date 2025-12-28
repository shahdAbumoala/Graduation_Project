import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useLogin = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const login = useCallback(async ({ firebase_uid }) => {
    try {
      setError(null);

      const res = await fetch(`${API_URL}/authentication/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firebase_uid,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Login failed");
      }
      setData(json);
      return json;

    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  return { data, error, login };
};
