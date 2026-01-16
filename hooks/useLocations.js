// import { useCallback, useState } from "react";
// import { API_URL } from "../constants/api";

// export const useLocations = () => {
//     const [locations, setLocations] = useState([]);
//     const [isLoading, setIsLoading] = useState(false);

//     const fetchLocations = useCallback(async ({ cityId, limit } = {}) => {
//         setIsLoading(true);
//         try {
//             // بناء الرابط
//             let url = `${API_URL}/locations`;

//             const params = [];
//             if (cityId) params.push(`cityId=${encodeURIComponent(cityId)}`);
//             // if (limit) params.push(`limit=${encodeURIComponent(limit)}`);
//             if (limit !== undefined && limit !== null && limit !== "") {
//                 params.push(`limit=${encodeURIComponent(limit)}`);
//             }


//             if (params.length) url += `?${params.join("&")}`;

//             const res = await fetch(url);
//             const json = await res.json();

//             // endpoint عندك بيرجع array مباشرة
//             setLocations(Array.isArray(json) ? json : []);
//         } catch (err) {
//             console.error("Locations error:", err);
//             setLocations([]);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     return { locations, isLoading, fetchLocations };
// };

import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useLocations = () => {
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

            if (params.length) url += `?${params.join("&")}`;

            const res = await fetch(url);
            if (!res.ok) {
                const txt = await res.text().catch(() => "");
                throw new Error(`HTTP ${res.status} ${txt}`);
            }

            const json = await res.json();

            const arr = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
            //setLocations(Array.isArray(json) ? json : []);
            setLocations(arr);
        } catch (err) {
            console.error("Locations error:", err);
            setError("Failed to load locations");
            setLocations([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { locations, isLoading, error, fetchLocations };
};
