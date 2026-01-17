import { useState } from "react";
import { API_URL } from "../../constants/api";

export function useUpdateReportAfterSurvey() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submitSurveyReport = async ({
    answered,
    finished,
    problems
  }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/reports/survey`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          answered,
          finished,
          problems
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { submitSurveyReport, loading, error };
}