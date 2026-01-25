export async function optimizeDayRoute(places, apiKey) {
    if (!places || places.length < 2) {
        return { orderedPlaces: places, polyline: null, distance: 0, duration: 0 };
    }

    const start = places[0];
    const candidates = places.slice(1);

    let best = null;

    // Collect why each attempt failed (status/error_message)
    const failures = [];

    for (const end of candidates) {
        const middle = candidates.filter(p => p.id !== end.id);

        const origin = `${Number(start.lat)},${Number(start.lng)}`;
        const destination = `${Number(end.lat)},${Number(end.lng)}`;

        const waypoints = middle.map(p => `${Number(p.lat)},${Number(p.lng)}`).join("|");

        const url =
            `https://maps.googleapis.com/maps/api/directions/json` +
            `?origin=${encodeURIComponent(origin)}` +
            `&destination=${encodeURIComponent(destination)}` +
            (waypoints ? `&waypoints=${encodeURIComponent("optimize:true|" + waypoints)}` : "") +
            `&mode=driving` +
            `&key=${encodeURIComponent(apiKey)}`;

        let data;
        try {
            const res = await fetch(url);
            data = await res.json();
        } catch (e) {
            failures.push({ status: "FETCH_FAILED", error_message: String(e?.message || e) });
            continue;
        }

        if (data.status !== "OK") {
            failures.push({
                status: data.status,
                error_message: data.error_message || "",
                waypointsCount: middle.length,
                origin,
                destination,
            });
            continue;
        }

        const route = data.routes?.[0];
        if (!route) {
            failures.push({ status: "NO_ROUTE", error_message: "routes[0] missing" });
            continue;
        }

        const order = route.waypoint_order || [];
        const orderedPlaces = [start, ...order.map(i => middle[i]), end];

        const totalDistance = (route.legs || []).reduce((sum, l) => sum + (l?.distance?.value || 0), 0);
        const totalDuration = (route.legs || []).reduce((sum, l) => sum + (l?.duration?.value || 0), 0);

        const score = totalDuration;

        if (!best || score < best.score) {
            best = {
                score,
                orderedPlaces,
                polyline: route.overview_polyline?.points || null,
                distance: totalDistance,
                duration: totalDuration,
            };
        }
    }

    if (!best) {
        // Show the most informative failure
        const top = failures[0] || {};
        const summary =
            `Directions failed. First failure: status=${top.status || "UNKNOWN"}` +
            (top.error_message ? `, error="${top.error_message}"` : "") +
            (typeof top.waypointsCount === "number" ? `, waypoints=${top.waypointsCount}` : "");

        // Also log all failures in console for full visibility
        console.log("Directions failures:", failures);

        throw new Error(summary);
    }

    return best;
}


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
