import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useCities = () => {
    const [cities, setCities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadCities = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch(`${API_URL}/cities`);
            const json = await res.json();
            setCities(Array.isArray(json) ? json : []);
        } catch (e) {
            console.error("Cities error:", e);
            setError("Failed to load cities");
            setCities([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { cities, isLoading, error, loadCities };
};
