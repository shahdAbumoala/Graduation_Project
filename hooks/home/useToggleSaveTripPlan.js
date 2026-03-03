import { useState } from "react";
import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/authContext";

export function useToggleSaveTripPlan() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const toggleSave = async (planId) => {
    if (!planId) return null;

    try {
      setLoading(true);

      const res = await fetch(
        `${API_URL}/home/saveTripPlan`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            plan_id: planId,
            user_id: user?.userId,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to toggle save");
      }

      return data.saved; // true or false

    } catch (err) {
      console.error("Toggle save error:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    toggleSave,
    loading,
  };
}