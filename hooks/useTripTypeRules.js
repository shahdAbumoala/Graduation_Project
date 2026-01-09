import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useTripTypeRules = () => {
    const [dayPattern, setDayPattern] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // const fetchTripTypeRules = useCallback(async (slug) => {
    //     if (!slug) {
    //         setDayPattern([]);
    //         return;
    //     }
    const fetchTripTypeRules = useCallback(async (slug) => {
        const clean = (slug || "").trim();
        if (!clean) {
            setDayPattern([]);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const url = `${API_URL}/trip_type_rules?slug=${encodeURIComponent(slug)}`;
            const res = await fetch(url);
            // const json = await res.json();
            const contentType = res.headers.get("content-type") || "";
            const text = await res.text();

            if (!res.ok) {
                console.error("Trip type rules HTTP error:", res.status, text?.slice(0, 200));
                setDayPattern([]);
                setError(`HTTP ${res.status}`);
                return;
            }

            if (!contentType.includes("application/json")) {
                // هذا بالضبط سبب خطأ "<"
                console.error("Trip type rules returned non-JSON:", contentType, text?.slice(0, 200));
                setDayPattern([]);
                setError("Server returned non-JSON (wrong URL or backend error)");
                return;
            }

            const json = JSON.parse(text);

            setDayPattern(Array.isArray(json?.dayPattern) ? json.dayPattern : []);
        } catch (err) {
            console.error("Trip type rules error:", err);
            setDayPattern([]);
            setError("Failed to load rules");
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { dayPattern, isLoading, error, fetchTripTypeRules };
};
