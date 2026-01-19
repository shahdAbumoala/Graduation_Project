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
//_______________________________________________________________________

import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useLocations = () => {
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // const fetchLocations = useCallback(async ({ cityId, tripType, limit } = {}) => {
    //     setIsLoading(true);
    //     setError(null);

    //     try {
    //         let url = `${API_URL}/locations`;
    //         const params = [];
    //         console.log("FETCH LOCATIONS URL:", url);

    //         // (اختياري) دِبَغ مرة واحدة بدون ما توقف الدالة
    //         const dbgRes = await fetch(url);
    //         console.log("LOCATIONS STATUS:", dbgRes.status);
    //         const dbgText = await dbgRes.text();
    //         console.log("LOCATIONS RAW BODY (first 500):", dbgText.slice(0, 500));


    //         if (cityId) params.push(`cityId=${encodeURIComponent(cityId)}`);
    //         if (tripType) params.push(`tripType=${encodeURIComponent(tripType)}`);
    //         if (limit !== undefined && limit !== null && limit !== "")
    //             params.push(`limit=${encodeURIComponent(limit)}`);

    //         if (params.length) url += `?${params.join("&")}`;

    //         const res = await fetch(url);
    //         if (!res.ok) {
    //             const txt = await res.text().catch(() => "");
    //             throw new Error(`HTTP ${res.status} ${txt}`);
    //         }

    //         const json = await res.json();
    //         console.log("raw locations:", json);  // هنا يتم طباعة البيانات القادمة من الـ API

    //         const arr = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
    //         //setLocations(Array.isArray(json) ? json : []);
    //         if (arr?.[0]) {
    //             console.log("FIRST LOCATION KEYS:", Object.keys(arr[0]));
    //             console.log("FIRST LOCATION cityId/city_id:", arr[0].cityId, arr[0].city_id);
    //         }

    //         setLocations(arr);

    //         console.log("updated locations:", arr);  // طباعة الأماكن بعد تحديث الـ state

    //     } catch (err) {
    //         console.error("Locations error:", err);
    //         setError("Failed to load locations");
    //         setLocations([]);
    //     } finally {
    //         setIsLoading(false);
    //     }
    // }, []);

    const fetchLocations = useCallback(async ({ cityId, tripType, limit } = {}) => {
        setIsLoading(true);
        setError(null);

        try {
            // 1) ابني URL النهائي مع params
            let url = `${API_URL}/locations`;
            const params = [];

            if (cityId) params.push(`cityId=${encodeURIComponent(cityId)}`);
            if (tripType) params.push(`tripType=${encodeURIComponent(tripType)}`);
            if (limit !== undefined && limit !== null && limit !== "")
                params.push(`limit=${encodeURIComponent(limit)}`);

            if (params.length) url += `?${params.join("&")}`;

            // ✅ اطبعي بعد البناء النهائي
            console.log("FETCH LOCATIONS URL:", url);

            // 2) نفّذي request واحد فقط
            const res = await fetch(url);

            // ✅ لوج status
            console.log("LOCATIONS STATUS:", res.status);

            // 3) اقرأ body مرة واحدة (نص) ثم parse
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

            // 4) استخرج array بشكل مرن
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
    }, []);


    return { locations, isLoading, error, fetchLocations };
};
