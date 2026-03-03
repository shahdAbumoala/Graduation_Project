import { API_URL } from "../../constants/api";

export const useIncrementTripPlanSeens = () => {

  const incrementSeens = async (planId) => {
    if (!planId) return;

    try {
      const res = await fetch(`${API_URL}/home/seen`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planId,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message);
      }

      const data = await res.json();
      return data; // { number_of_seens }
      
    } catch (err) {
      console.error("Increment seens error:", err.message);
    }
  };

  return { incrementSeens };
};