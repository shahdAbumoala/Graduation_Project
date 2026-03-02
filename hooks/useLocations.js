import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";
import { useLanguage } from "../i18n/LanguageProvider";

export const useLocations = () => {
    const { lang } = useLanguage();

    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchLocations = useCallback(async ({ cityId, tripType, limit } = {}) => {
        setIsLoading(true);
        setError(null);

        try {
            let url = `${API_URL}/locations`;
            const params = [];

            if (cityId) params.push(`cityId=${encodeURIComponent(cityId)}`);
            if (tripType) params.push(`tripType=${encodeURIComponent(tripType)}`);
            if (limit !== undefined && limit !== null && limit !== "")
                params.push(`limit=${encodeURIComponent(limit)}`);

            params.push(`lang=${encodeURIComponent(lang)}`);

            if (params.length) url += `?${params.join("&")}`;

            console.log("FETCH LOCATIONS URL:", url);


            const res = await fetch(url);
            console.log("LOCATIONS STATUS:", res.status);

            const text = await res.text();
            console.log("LOCATIONS RAW BODY (first 500):", text.slice(0, 500));

            if (!res.ok) {
                throw new Error(`HTTP ${res.status} ${text}`);
            }

            let json;
            try {
                json = JSON.parse(text);
            } catch (e) {
                throw new Error("Failed to parse JSON response from /locations");
            }

            const arr = Array.isArray(json)
                ? json
                : Array.isArray(json?.data)
                    ? json.data
                    : Array.isArray(json?.locations)
                        ? json.locations
                        : [];

            if (arr?.[0]) {
                console.log("FIRST LOCATION KEYS:", Object.keys(arr[0]));
                console.log("FIRST LOCATION cityId/city_id:", arr[0].cityId, arr[0].city_id);
            }

            setLocations(arr);
            console.log("updated locations count:", arr.length);
        } catch (err) {
            console.error("Locations error:", err);
            setError("Failed to load locations");
            setLocations([]);
        } finally {
            setIsLoading(false);
        }
    }, [lang]);

    const setLocationsDirect = (arr) => {
        setLocations(Array.isArray(arr) ? arr : []);
    };

    return { locations, isLoading, error, fetchLocations, setLocationsDirect };
};