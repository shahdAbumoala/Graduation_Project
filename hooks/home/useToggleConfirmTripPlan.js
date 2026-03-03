import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/authContext";

export function useToggleConfirmTripPlan() {
  const { user } = useAuth();

  const toggleConfirm = async (planId) => {
    const res = await fetch(
      `${API_URL}/home/unConfirmTripPlan`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planId,
          user_id: user?.userId,   // IMPORTANT
        }),
      }
    );

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data?.message || "Failed to toggle confirm");
    }

    return data.confirmed;
  };

  return { toggleConfirm };
}