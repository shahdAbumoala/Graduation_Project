import { useState } from "react";
import { API_URL } from "../../constants/api";

export function useUpdateReportAfterSettings() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateAfterSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/reports/updated_settings`, {
        method: "POST"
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

  return { updateAfterSettings, loading, error };
}
