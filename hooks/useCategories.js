import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useCategories = () => {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const url = `${API_URL}/categories`;
            const res = await fetch(url);

            if (!res.ok) {
                const txt = await res.text().catch(() => "");
                throw new Error(`HTTP ${res.status} ${txt}`);
            }

            const json = await res.json();
            const arr = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
            setCategories(arr);
        } catch (err) {
            console.error("Categories error:", err);
            setError("Failed to load categories");
            setCategories([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { categories, isLoading, error, fetchCategories };
};
