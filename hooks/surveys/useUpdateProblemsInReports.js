import { useState } from "react";
import { API_URL } from "../../constants/api";

export const useUpdateProblemsInReports = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProblemsInReports = async (problems) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/survey/updateProblems`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problems }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message);
      }
    } catch (err) {
      console.error("updateProblemsInReports error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { updateProblemsInReports, loading, error };
};
