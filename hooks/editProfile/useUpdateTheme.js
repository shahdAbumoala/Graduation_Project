import { API_URL } from "../../constants/api";

export function useUpdateTheme() {
  const updateTheme = async ({ user_id, theme }) => {
    const res = await fetch(`${API_URL}/update-theme`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id, theme }),
    });

    if (!res.ok) throw new Error("Failed to update theme");
    return res.json();
  };

  return { updateTheme };
}
