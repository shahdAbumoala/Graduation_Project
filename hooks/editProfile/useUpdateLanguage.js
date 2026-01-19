import { API_URL } from "../../constants/api";

export function useUpdateLanguage() {
  const updateLanguage = async ({ user_id, language }) => {
    const res = await fetch(`${API_URL}/update-language`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id, language }),
    });

    if (!res.ok) throw new Error("Failed to update language");
    return res.json();
  };

  return { updateLanguage };
}
