import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/authContext";

/*
  Rate a published trip plan
*/
export function useRateTripPlan() {
  const { user } = useAuth();

  const rateTripPlan = async (planId, rating) => {
    if (!user?.userId) {
      throw new Error("User not authenticated");
    }

    const res = await fetch(`${API_URL}/home/rating`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: planId,
        rating,
        user_id: user.userId,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to rate trip plan");
    }

    return data;
    /*
      {
        rating: number,
        total_ratings: number
      }
    */
  };

  return { rateTripPlan };
}