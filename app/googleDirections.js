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

function sanitizePlaces(places) {
    const out = [];
    for (const p of places || []) {
        const lat = Number(p?.lat);
        const lng = Number(p?.lng);

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) continue;

        out.push({ ...p, lat, lng });
    }
    return out;
}

function estimateLegDistancesFromStraightLine(orderedPlaces) {
    const ROAD_FACTOR = 1.3;
    const out = [];
    for (let i = 0; i < orderedPlaces.length - 1; i++) {
        out.push(Math.round(haversineMeters(orderedPlaces[i], orderedPlaces[i + 1]) * ROAD_FACTOR));
    }
    return out;
}

export async function optimizeDayRoute(places, apiKey) {
    if (!places || places.length < 2) {
        return { orderedPlaces: places, polyline: null, distance: 0, duration: 0, modeUsed: null };
    }

    const safePlaces = sanitizePlaces(places);

    console.log("PLACES FULL:", JSON.stringify(places, null, 2));

    const start = safePlaces[0];
    const candidates = safePlaces.slice(1);
    console.log("START PLACE:", JSON.stringify(start, null, 2));

    if (safePlaces.length < 2) {
        return { orderedPlaces: safePlaces, polyline: null, distance: 0, duration: 0, modeUsed: null };
    }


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
            let estLegDistancesMeters = null;

            if (isFallbackWalking) {
                const est = estimateDrivingFromStraightLine(orderedPlaces);
                estLegDistancesMeters = estimateLegDistancesFromStraightLine(orderedPlaces);
                finalDistance = est.distanceMeters;
                finalDuration = est.durationSeconds;
            }

            const legDistancesMeters = (route.legs || []).map(
                (l) => Number(l?.distance?.value || 0)
            );
            const legDurationsMin = (route.legs || []).map(
                (l) => Math.round(Number(l?.duration?.value || 0) / 60)
            );

            const finalLegDistances = isFallbackWalking && Array.isArray(estLegDistancesMeters)
                ? estLegDistancesMeters
                : legDistancesMeters;

            best = {
                score,
                orderedPlaces,
                polyline: route.overview_polyline?.points || null,
                distance: finalDistance,
                duration: finalDuration,
                modeUsed,
                durationIsEstimated: isFallbackWalking,
                legDistancesMeters: finalLegDistances,
                legDurationsMin,
            };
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
        console.log("⚠️ Fallback to estimated route (no polyline):", summary);

        // fallback: keep current order + estimate
        const est = estimateDrivingFromStraightLine(safePlaces);
        const legDistancesMeters = estimateLegDistancesFromStraightLine(safePlaces);
        const legDurationsMin = legDistancesMeters.map(m => {
            const SPEED_KMH = 30;
            const hours = (m / 1000) / SPEED_KMH;
            return Math.max(1, Math.round(hours * 60));
        });
        return {
            orderedPlaces: safePlaces,
            polyline: null,
            distance: est.distanceMeters,
            duration: est.durationSeconds,
            modeUsed: "estimated",
            durationIsEstimated: true,
            legDistancesMeters,
            legDurationsMin,
        };
    }

    return best;
}