import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";
import { useLanguage } from "../i18n/LanguageProvider";

export const useCities = () => {
    const { lang } = useLanguage();
    const [cities, setCities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadCities = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch(`${API_URL}/cities?lang=${encodeURIComponent(lang)}`);
            const json = await res.json();
            setCities(Array.isArray(json) ? json : []);
        } catch (e) {
            console.error("Cities error:", e);
            setError("Failed to load cities");
            setCities([]);
        } finally {
            setIsLoading(false);
        }
    }, [lang]);

    return { cities, isLoading, error, loadCities };
};
