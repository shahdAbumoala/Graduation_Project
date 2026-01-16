import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useTripTypes = () => {
    const [tripTypes, setTripTypes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchTripTypes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/trip-types`);
            const json = await res.json();
            setTripTypes(Array.isArray(json) ? json : []);
        } catch (err) {
            console.error("Trip types error:", err);
            setError("Failed to load trip types");
            setTripTypes([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { tripTypes, isLoading, error, fetchTripTypes };
};
