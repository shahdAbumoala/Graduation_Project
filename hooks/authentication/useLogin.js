import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useLogin = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const login = useCallback(
    async ({ firebase_uid, email = null, name = null }) => {
      try {
        const res = await fetch(`${API_URL}/authentication/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firebase_uid,
            email,
            name,
          }),
        });

        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.message);
        }

        setData(json);
        return json;

      } catch (err) {
        console.error("Login hook error:", err.message);
        setError(err.message);
        throw err;
      }
    },
    []
  );

  return { data, error, login };
};
