import { useCallback, useState } from "react";
import { API_URL } from "../constants/api";

export const useTripTypeRules = () => {
    const [dayPattern, setDayPattern] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);


    // const fetchTripTypeRules = useCallback(async (slug) => {
    //     const clean = (slug || "").trim();
    //     if (!clean) {
    //         setDayPattern([]);
    //         return;
    //     }

    //     setIsLoading(true);
    //     setError(null);

    //     try {
    //         const url = `${API_URL}/trip_type_rules?slug=${encodeURIComponent(slug)}`;
    //         const res = await fetch(url);
    //         // const json = await res.json();
    //         const contentType = res.headers.get("content-type") || "";
    //         const text = await res.text();

    //         if (!res.ok) {
    //             console.error("Trip type rules HTTP error:", res.status, text?.slice(0, 200));
    //             setDayPattern([]);
    //             setError(`HTTP ${res.status}`);
    //             return;
    //         }

    //         if (!contentType.includes("application/json")) {
    //             // هذا بالضبط سبب خطأ "<"
    //             console.error("Trip type rules returned non-JSON:", contentType, text?.slice(0, 200));
    //             setDayPattern([]);
    //             setError("Server returned non-JSON (wrong URL or backend error)");
    //             return;
    //         }

    //         const json = JSON.parse(text);

    //         setDayPattern(Array.isArray(json?.dayPattern) ? json.dayPattern : []);
    //     } catch (err) {
    //         console.error("Trip type rules error:", err);
    //         setDayPattern([]);
    //         setError("Failed to load rules");
    //     } finally {
    //         setIsLoading(false);
    //     }
    // }, []);

    const fetchTripTypeRules = useCallback(async (slug) => {
        const clean = (slug || "").trim();
        if (!clean) {
            setDayPattern([]);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // جرّبي أولاً slug (حسب كودك الحالي)
            // إذا طلع فاضي، راح نجرب tripType كـ fallback
            const makeUrl = (key) => `${API_URL}/trip_type_rules?${key}=${encodeURIComponent(clean)}`;

            let url = makeUrl("slug");
            console.log("FETCH RULES URL:", url);

            let res = await fetch(url);
            let contentType = res.headers.get("content-type") || "";
            let text = await res.text();

            console.log("RULES STATUS:", res.status);
            console.log("RULES CONTENT-TYPE:", contentType);
            console.log("RULES RAW (first 300):", text.slice(0, 300));

            // إذا السيرفر رجع OK لكن البيانات فاضية بسبب param غلط، نجرب key ثاني
            const tryParse = () => {
                if (!contentType.includes("application/json")) return null;
                try {
                    return JSON.parse(text);
                } catch {
                    return null;
                }
            };

            let json = tryParse();

            // إذا غير JSON أو فشل parse
            if (!res.ok || !json) {
                // جربي fallback param مشهور: tripType
                url = makeUrl("tripType");
                console.log("FETCH RULES URL (fallback):", url);

                res = await fetch(url);
                contentType = res.headers.get("content-type") || "";
                text = await res.text();

                console.log("RULES STATUS (fallback):", res.status);
                console.log("RULES CONTENT-TYPE (fallback):", contentType);
                console.log("RULES RAW (fallback first 300):", text.slice(0, 300));

                json = tryParse();
            }

            if (!res.ok) {
                setDayPattern([]);
                setError(`HTTP ${res.status}`);
                return;
            }

            if (!json) {
                setDayPattern([]);
                setError("Server returned non-JSON (wrong URL or backend error)");
                return;
            }

            // ✅ قبول أكثر من شكل
            const arr =
                Array.isArray(json) ? json :
                    Array.isArray(json?.dayPattern) ? json.dayPattern :
                        Array.isArray(json?.day_pattern) ? json.day_pattern :
                            Array.isArray(json?.data) ? json.data :
                                Array.isArray(json?.rules) ? json.rules :
                                    [];

            console.log("RULES COUNT:", arr.length);
            if (arr[0]) console.log("FIRST RULE:", arr[0]);

            setDayPattern(arr);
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
