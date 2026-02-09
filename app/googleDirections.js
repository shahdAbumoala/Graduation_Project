// export async function optimizeDayRoute(places, apiKey) {
//     if (!places || places.length < 2) {
//         return { orderedPlaces: places, polyline: null, distance: 0, duration: 0 };
//     }

//     const start = places[0];
//     console.log("START PLACE:", JSON.stringify(start, null, 2));
//     console.log("PLACES FULL:", JSON.stringify(places, null, 2));

//     const candidates = places.slice(1);

//     let best = null;

//     // Collect why each attempt failed (status/error_message)
//     const failures = [];

//     for (const end of candidates) {
//         const middle = candidates.filter(p => p.id !== end.id);

//         const origin = `${Number(start.lat)},${Number(start.lng)}`;
//         const destination = `${Number(end.lat)},${Number(end.lng)}`;

//         const waypoints = middle.map(p => `${Number(p.lat)},${Number(p.lng)}`).join("|");

//         const url =
//             `https://maps.googleapis.com/maps/api/directions/json` +
//             `?origin=${encodeURIComponent(origin)}` +
//             `&destination=${encodeURIComponent(destination)}` +
//             (waypoints ? `&waypoints=${encodeURIComponent("optimize:true|" + waypoints)}` : "") +
//             `&mode=walking` +
//             `&key=${encodeURIComponent(apiKey)}`;

//         let data;
//         try {
//             const res = await fetch(url);
//             data = await res.json();
//         } catch (e) {
//             failures.push({ status: "FETCH_FAILED", error_message: String(e?.message || e) });
//             continue;
//         }

//         if (data.status !== "OK") {
//             failures.push({
//                 status: data.status,
//                 error_message: data.error_message || "",
//                 waypointsCount: middle.length,
//                 origin,
//                 destination,
//             });
//             continue;
//         }

//         const route = data.routes?.[0];
//         if (!route) {
//             failures.push({ status: "NO_ROUTE", error_message: "routes[0] missing" });
//             continue;
//         }

//         const order = route.waypoint_order || [];
//         const orderedPlaces = [start, ...order.map(i => middle[i]), end];

//         const totalDistance = (route.legs || []).reduce((sum, l) => sum + (l?.distance?.value || 0), 0);
//         const totalDuration = (route.legs || []).reduce((sum, l) => sum + (l?.duration?.value || 0), 0);

//         const score = totalDuration;

//         if (!best || score < best.score) {
//             best = {
//                 score,
//                 orderedPlaces,
//                 polyline: route.overview_polyline?.points || null,
//                 distance: totalDistance,
//                 duration: totalDuration,
//             };
//         }
//     }

//     if (!best) {
//         // Show the most informative failure
//         const top = failures[0] || {};
//         const summary =
//             `Directions failed. First failure: status=${top.status || "UNKNOWN"}` +
//             (top.error_message ? `, error="${top.error_message}"` : "") +
//             (typeof top.waypointsCount === "number" ? `, waypoints=${top.waypointsCount}` : "");

//         // Also log all failures in console for full visibility
//         console.log("Directions failures:", failures);

//         throw new Error(summary);
//     }

//     return best;
// }





// ///////////////////////////////
// //تغيير الموود


// export async function optimizeDayRoute(places, apiKey) {
//     if (!places || places.length < 2) {
//         return { orderedPlaces: places, polyline: null, distance: 0, duration: 0, modeUsed: null };
//     }

//     const start = places[0];

//     // (اختياري) Logs
//     console.log("START PLACE:", JSON.stringify(start, null, 2));
//     console.log("PLACES FULL:", JSON.stringify(places, null, 2));

//     const candidates = places.slice(1);
//     let best = null;

//     // Collect why each attempt failed (status/error_message + mode)
//     const failures = [];

//     // Try driving first, then walking
//     const modesToTry = ["driving", "walking"];

//     // helper: try directions with fallback modes
//     async function fetchDirectionsWithFallback({ origin, destination, waypoints }) {
//         const localFailures = [];

//         for (const mode of modesToTry) {
//             const url =
//                 `https://maps.googleapis.com/maps/api/directions/json` +
//                 `?origin=${encodeURIComponent(origin)}` +
//                 `&destination=${encodeURIComponent(destination)}` +
//                 (waypoints ? `&waypoints=${encodeURIComponent("optimize:true|" + waypoints)}` : "") +
//                 `&mode=${encodeURIComponent(mode)}` +
//                 `&key=${encodeURIComponent(apiKey)}`;

//             let data;
//             try {
//                 const res = await fetch(url);
//                 data = await res.json();
//             } catch (e) {
//                 localFailures.push({
//                     mode,
//                     status: "FETCH_FAILED",
//                     error_message: String(e?.message || e),
//                 });
//                 continue;
//             }

//             if (data.status === "OK") {
//                 return { data, modeUsed: mode, localFailures };
//             }

//             localFailures.push({
//                 mode,
//                 status: data.status,
//                 error_message: data.error_message || "",
//             });
//         }

//         return { data: null, modeUsed: null, localFailures };
//     }

//     for (const end of candidates) {
//         const middle = candidates.filter((p) => p.id !== end.id);

//         const origin = `${Number(start.lat)},${Number(start.lng)}`;
//         const destination = `${Number(end.lat)},${Number(end.lng)}`;

//         const waypoints = middle.map((p) => `${Number(p.lat)},${Number(p.lng)}`).join("|");

//         const { data, modeUsed, localFailures } = await fetchDirectionsWithFallback({
//             origin,
//             destination,
//             waypoints,
//         });

//         if (!data) {
//             // add the most useful failure for this attempt (include tried modes)
//             const top = localFailures[0] || {};
//             failures.push({
//                 status: top.status || "FAILED",
//                 error_message: top.error_message || "",
//                 waypointsCount: middle.length,
//                 origin,
//                 destination,
//                 triedModes: localFailures.map((f) => f.mode),
//                 allModeStatuses: localFailures,
//             });
//             continue;
//         }

//         const route = data.routes?.[0];
//         if (!route) {
//             failures.push({
//                 status: "NO_ROUTE",
//                 error_message: "routes[0] missing",
//                 waypointsCount: middle.length,
//                 origin,
//                 destination,
//             });
//             continue;
//         }

//         const order = route.waypoint_order || [];
//         const orderedPlaces = [start, ...order.map((i) => middle[i]), end];

//         const totalDistance = (route.legs || []).reduce(
//             (sum, l) => sum + (l?.distance?.value || 0),
//             0
//         );
//         const totalDuration = (route.legs || []).reduce(
//             (sum, l) => sum + (l?.duration?.value || 0),
//             0
//         );

//         const score = totalDuration;

//         if (!best || score < best.score) {
//             best = {
//                 score,
//                 orderedPlaces,
//                 polyline: route.overview_polyline?.points || null,
//                 distance: totalDistance,
//                 duration: totalDuration,
//                 modeUsed, // ✅ new
//             };
//         }
//     }

//     if (!best) {
//         const top = failures[0] || {};
//         const summary =
//             `Directions failed. First failure: status=${top.status || "UNKNOWN"}` +
//             (top.error_message ? `, error="${top.error_message}"` : "") +
//             (typeof top.waypointsCount === "number" ? `, waypoints=${top.waypointsCount}` : "") +
//             (top.triedModes ? `, tried=${top.triedModes.join("->")}` : "");

//         console.log("Directions failures:", failures);
//         throw new Error(summary);
//     }

//     return best;
// }









//////////////////////////////
///// تغيير الموود

function haversineMeters(a, b) {
    const toRad = (x) => (x * Math.PI) / 180;
    const R = 6371000;
    const lat1 = toRad(Number(a.lat));
    const lon1 = toRad(Number(a.lng));
    const lat2 = toRad(Number(b.lat));
    const lon2 = toRad(Number(b.lng));
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const s =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(s));
}

// تقدير بالسيارة: 30 كم/س داخل المدينة + عامل تعويج للطريق 1.3
function estimateDrivingFromStraightLine(orderedPlaces) {
    const SPEED_KMH = 30;
    const ROAD_FACTOR = 1.3;

    let meters = 0;
    for (let i = 0; i < orderedPlaces.length - 1; i++) {
        meters += haversineMeters(orderedPlaces[i], orderedPlaces[i + 1]) * ROAD_FACTOR;
    }

    const hours = (meters / 1000) / SPEED_KMH;
    const seconds = Math.round(hours * 3600);

    return { distanceMeters: Math.round(meters), durationSeconds: seconds };
}



export async function optimizeDayRoute(places, apiKey) {
    if (!places || places.length < 2) {
        return { orderedPlaces: places, polyline: null, distance: 0, duration: 0, modeUsed: null };
    }

    const start = places[0];

    // (اختياري) Logs
    console.log("START PLACE:", JSON.stringify(start, null, 2));
    console.log("PLACES FULL:", JSON.stringify(places, null, 2));

    const candidates = places.slice(1);
    let best = null;

    // Collect why each attempt failed (status/error_message + mode)
    const failures = [];

    // Try driving first, then walking
    const modesToTry = ["driving", "walking"];

    // helper: try directions with fallback modes
    async function fetchDirectionsWithFallback({ origin, destination, waypoints }) {
        const localFailures = [];

        for (const mode of modesToTry) {
            const url =
                `https://maps.googleapis.com/maps/api/directions/json` +
                `?origin=${encodeURIComponent(origin)}` +
                `&destination=${encodeURIComponent(destination)}` +
                (waypoints ? `&waypoints=${encodeURIComponent("optimize:true|" + waypoints)}` : "") +
                `&mode=${encodeURIComponent(mode)}` +
                `&key=${encodeURIComponent(apiKey)}`;

            let data;
            try {
                const res = await fetch(url);
                data = await res.json();
            } catch (e) {
                localFailures.push({
                    mode,
                    status: "FETCH_FAILED",
                    error_message: String(e?.message || e),
                });
                continue;
            }

            if (data.status === "OK") {
                return { data, modeUsed: mode, localFailures };
            }

            localFailures.push({
                mode,
                status: data.status,
                error_message: data.error_message || "",
            });
        }

        return { data: null, modeUsed: null, localFailures };
    }

    for (const end of candidates) {
        const middle = candidates.filter((p) => p.id !== end.id);

        const origin = `${Number(start.lat)},${Number(start.lng)}`;
        const destination = `${Number(end.lat)},${Number(end.lng)}`;

        const waypoints = middle.map((p) => `${Number(p.lat)},${Number(p.lng)}`).join("|");

        const { data, modeUsed, localFailures } = await fetchDirectionsWithFallback({
            origin,
            destination,
            waypoints,
        });

        if (!data) {
            // add the most useful failure for this attempt (include tried modes)
            const top = localFailures[0] || {};
            failures.push({
                status: top.status || "FAILED",
                error_message: top.error_message || "",
                waypointsCount: middle.length,
                origin,
                destination,
                triedModes: localFailures.map((f) => f.mode),
                allModeStatuses: localFailures,
            });
            continue;
        }

        const route = data.routes?.[0];
        if (!route) {
            failures.push({
                status: "NO_ROUTE",
                error_message: "routes[0] missing",
                waypointsCount: middle.length,
                origin,
                destination,
            });
            continue;
        }

        const order = route.waypoint_order || [];
        const orderedPlaces = [start, ...order.map((i) => middle[i]), end];

        const totalDistance = (route.legs || []).reduce(
            (sum, l) => sum + (l?.distance?.value || 0),
            0
        );
        const totalDuration = (route.legs || []).reduce(
            (sum, l) => sum + (l?.duration?.value || 0),
            0
        );

        const score = totalDuration;

        if (!best || score < best.score) {
            const isFallbackWalking = modeUsed === "walking";

            let finalDistance = totalDistance;
            let finalDuration = totalDuration;

            if (isFallbackWalking) {
                const est = estimateDrivingFromStraightLine(orderedPlaces);
                finalDistance = est.distanceMeters;
                finalDuration = est.durationSeconds;
            }

            best = {
                score,
                orderedPlaces,
                polyline: route.overview_polyline?.points || null,
                distance: finalDistance,
                duration: finalDuration,
                modeUsed,
                durationIsEstimated: isFallbackWalking, // مفيد للـ UI
            };

            // best = {
            //     score,
            //     orderedPlaces,
            //     polyline: route.overview_polyline?.points || null,
            //     distance: totalDistance,
            //     duration: totalDuration,
            //     modeUsed, // ✅ new
            // };
        }
    }

    if (!best) {
        const top = failures[0] || {};
        const summary =
            `Directions failed. First failure: status=${top.status || "UNKNOWN"}` +
            (top.error_message ? `, error="${top.error_message}"` : "") +
            (typeof top.waypointsCount === "number" ? `, waypoints=${top.waypointsCount}` : "") +
            (top.triedModes ? `, tried=${top.triedModes.join("->")}` : "");

        console.log("Directions failures:", failures);
        throw new Error(summary);
    }

    return best;
}









/////////////////////////////////////















// export async function optimizeDayRoute(places, apiKey) {
//     if (!places || places.length < 2) {
//         return { orderedPlaces: places, polyline: "", distance: 0, duration: 0, legDurationsMin: [] };

//     }

//     const start = places[0];
//     const candidates = places.slice(1);

//     let best = null;

//     for (const end of candidates) {
//         const middle = candidates.filter(p => p.id !== end.id);

//         const origin = `${start.lat},${start.lng}`;
//         const destination = `${end.lat},${end.lng}`;

//         const waypoints = middle
//             .map(p => `${p.lat},${p.lng}`)
//             .join("|");

//         const url =
//             `https://maps.googleapis.com/maps/api/directions/json` +
//             `?origin=${origin}` +
//             `&destination=${destination}` +
//             (waypoints ? `&waypoints=optimize:true|${waypoints}` : "") +
//             `&mode=driving` +
//             `&key=${apiKey}`;

//         const res = await fetch(url);
//         const data = await res.json();

//         if (data.status !== "OK") continue;

//         const route = data.routes[0];
//         const order = route.waypoint_order || [];


//         const orderedPlaces = [
//             start,
//             ...order.map(i => middle[i]), // ترتيب الوسط
//             end
//         ];

//         const totalDistance = route.legs.reduce((sum, l) => sum + (l.distance?.value || 0), 0);
//         const totalDuration = route.legs.reduce((sum, l) => sum + (l.duration?.value || 0), 0);


//         const legDurationsMin = route.legs.map(l => Math.round((l.duration?.value || 0) / 60));


//         // اختاري معيار المفاضلة: duration أو distance
//         const score = totalDuration; // أو totalDistance

//         if (!best || score < best.score) {
//             best = {
//                 score,
//                 orderedPlaces,
//                 polyline: route.overview_polyline?.points || "",
//                 distance: totalDistance,
//                 duration: totalDuration,
//                 legDurationsMin,
//             };
//         }
//     }

//     if (!best) throw new Error("Directions API failed for all end candidates");
//     return best;
// }
