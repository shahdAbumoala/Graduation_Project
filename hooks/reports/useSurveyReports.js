import { useCallback, useState } from "react";
import { API_URL } from "../../constants/api";

export const useSurveyReports = () => {
  const [data, setData] = useState(null);

  const fetchSurveyReports = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/reports/surveyReport`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Survey reports error:", err);
    }
  }, []);

  return { data, fetchSurveyReports };
};