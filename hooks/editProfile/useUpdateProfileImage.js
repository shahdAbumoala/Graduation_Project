import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateProfileImage = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const updateProfileImage = useCallback(async ({ user_id, profile_image }) => {
    try {
      const url = `${API_URL}/users/update-profile-image`;
      console.log("PROFILE IMAGE URL:", url);

      const res = await fetch(`${API_URL}/users/update-profile-image`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "user-id": user_id, // EXACTLY like your auth expects
        },
        body: JSON.stringify({ profile_image }),
      });

      const text = await res.text();

        let json;
        try {
        json = JSON.parse(text);
        } catch (e) {
        console.log("NON-JSON RESPONSE status:", res.status);
        console.log("NON-JSON RESPONSE first 200:", text.slice(0, 200));
        throw new Error("Server returned HTML (wrong URL/route). Check console logs.");
        }


      if (!res.ok) {
        throw new Error(json.message);
      }

      setData(json);
      return json;
    } catch (err) {
      console.error("Update profile image hook error:", err.message);
      setError(err.message);
      throw err;
    }
  }, []);

  return { data, error, updateProfileImage };
};
