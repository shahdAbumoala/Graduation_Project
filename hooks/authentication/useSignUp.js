import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useSignUp = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const signUp = useCallback(async ({ firebase_uid, name, email }) => {
    try {
      const res = await fetch(`${API_URL}/authentication/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firebase_uid,
          name,
          email,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message);
      }
      setData(json);
      return json;

    } catch (err) {
      console.error("Sign up hook error:", err.message);
      setError(err.message);
      throw err;
    }
  }, []);
  return { data, error, signUp };
};
