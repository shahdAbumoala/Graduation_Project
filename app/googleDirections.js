// export async function optimizeDayRoute(places, apiKey) {
//     if (!places || places.length < 2) {
//         return {
//             orderedPlaces: places,
//             polyline: null,
//             distance: 0,
//             duration: 0,
//         };
//     }

//     const origin = `${places[0].lat},${places[0].lng}`;
//     const destination = `${places[0].lat},${places[0].lng}`;

//     const waypoints = places
//         .slice(1)
//         .map(p => `${p.lat},${p.lng}`)
//         .join("|");

//     const url =
//         `https://maps.googleapis.com/maps/api/directions/json` +
//         `?origin=${origin}` +
//         `&destination=${destination}` +
//         `&waypoints=optimize:true|${waypoints}` +
//         `&mode=driving` +
//         `&key=${apiKey}`;

//     const res = await fetch(url);
//     const data = await res.json();

//     if (data.status !== "OK") {
//         throw new Error("Directions API failed");
//     }

//     const route = data.routes[0];
//     const order = route.waypoint_order;

//     const orderedPlaces = [
//         places[0],
//         ...order.map(i => places[i + 1]),
//     ];

//     const totalDistance = route.legs.reduce(
//         (sum, l) => sum + l.distance.value,
//         0
//     );

//     const totalDuration = route.legs.reduce(
//         (sum, l) => sum + l.duration.value,
//         0
//     );

//     return {
//         orderedPlaces,
//         polyline: route.overview_polyline.points,
//         distance: totalDistance,
//         duration: totalDuration,
//     };
// }


// export async function optimizeDayRoute(places, apiKey) {
//     if (!places || places.length < 2) {
//         return {
//             orderedPlaces: places,
//             polyline: null,
//             distance: 0,
//             duration: 0,
//         };
//     }

//     const start = places[0];
//     const end = places[places.length - 1];

//     // ✅ فقط الأماكن اللي بالنص (بدون start و end)
//     const middle = places.slice(1, -1);

//     const origin = `${start.lat},${start.lng}`;
//     const destination = `${end.lat},${end.lng}`;

//     const waypoints = middle.map(p => `${p.lat},${p.lng}`).join("|");

//     const url =
//         `https://maps.googleapis.com/maps/api/directions/json` +
//         `?origin=${origin}` +
//         `&destination=${destination}` +
//         (middle.length ? `&waypoints=optimize:true|${waypoints}` : "") +
//         `&mode=driving` +
//         `&key=${apiKey}`;

//     const res = await fetch(url);
//     const data = await res.json();

//     if (data.status !== "OK") {
//         console.log("Directions status:", data.status, data.error_message);
//         throw new Error("Directions API failed");
//     }

//     const route = data.routes[0];
//     const order = route.waypoint_order || [];

//     // ✅ الترتيب النهائي: start + middle (بعد ترتيب Google) + end
//     const orderedPlaces = [
//         start,
//         ...order.map(i => middle[i]),
//         end,
//     ];

//     const totalDistance = route.legs.reduce((sum, l) => sum + l.distance.value, 0);
//     const totalDuration = route.legs.reduce((sum, l) => sum + l.duration.value, 0);

//     return {
//         orderedPlaces,
//         polyline: route.overview_polyline.points,
//         distance: totalDistance,
//         duration: totalDuration,
//     };
// }


export async function optimizeDayRoute(places, apiKey) {
    if (!places || places.length < 2) {
        return { orderedPlaces: places, polyline: null, distance: 0, duration: 0 };
    }

    const start = places[0];
    const candidates = places.slice(1);

    let best = null;

    for (const end of candidates) {
        const middle = candidates.filter(p => p.id !== end.id);

        const origin = `${start.lat},${start.lng}`;
        const destination = `${end.lat},${end.lng}`;

        const waypoints = middle
            .map(p => `${p.lat},${p.lng}`)
            .join("|");

        const url =
            `https://maps.googleapis.com/maps/api/directions/json` +
            `?origin=${origin}` +
            `&destination=${destination}` +
            (waypoints ? `&waypoints=optimize:true|${waypoints}` : "") +
            `&mode=driving` +
            `&key=${apiKey}`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.status !== "OK") continue;

        const route = data.routes[0];
        const order = route.waypoint_order || [];

        const orderedPlaces = [
            start,
            ...order.map(i => middle[i]), // ترتيب الوسط
            end
        ];

        const totalDistance = route.legs.reduce((sum, l) => sum + l.distance.value, 0);
        const totalDuration = route.legs.reduce((sum, l) => sum + l.duration.value, 0);

        // اختاري معيار المفاضلة: duration أو distance
        const score = totalDuration; // أو totalDistance

        if (!best || score < best.score) {
            best = {
                score,
                orderedPlaces,
                polyline: route.overview_polyline.points,
                distance: totalDistance,
                duration: totalDuration,
            };
        }
    }

    if (!best) throw new Error("Directions API failed for all end candidates");
    return best;
}
