import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useEditProfile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const editProfile = useCallback(async ({
    user_id,
    name,
    email,
    profile_image,
  }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/editProfile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id,
          name,
          email,
          profile_image,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Profile update failed");
      }
      return json; 

    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    editProfile,
    loading,
    error,
  };
};