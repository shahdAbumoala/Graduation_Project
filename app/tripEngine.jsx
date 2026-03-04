//import { LOCATIONS } from "./(dashboard)/data/locations";
//import { TRIP_TYPE_RULES } from "./tripRules";

const pad2 = (n) => String(n).padStart(2, "0");
function localDateKey(d) {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}


// 1) filterLocations.js
export function filterLocations(tripRequest, allLocations) {
    const preferredSet = new Set(
        (tripRequest.preferredPlaces || [])
            .map(p => p?.placeId)
            .filter(Boolean)
    );

    return allLocations.reduce((acc, loc) => {

        if (loc.cityId !== tripRequest.destinationId) return acc;

        if (tripRequest.tripType && !loc.tripTypes.includes(tripRequest.tripType)) return acc;

        const isPreferred = preferredSet.has(loc.googlePlaceId);

        // 3) recommended_for (DB tags)
        // audienceTag filter ONLY if not preferred
        if (!isPreferred) {
            const locTags = Array.isArray(loc.recommendedFor) ? loc.recommendedFor : [];
            const userTag = (tripRequest.audienceTag || "").toLowerCase().trim();

            if (userTag) {
                const ok = locTags.length === 0 ? true : locTags.includes(userTag);
                if (!ok) return acc;
            }
        }

        /**Open on the days of the trip (day logic)
        Is the place open at least one day during the trip? */
        if (!locationOpenOnTripDays(tripRequest, loc)) return acc;

        // suitableDays: the days when the location is suitable for the time (based on open hours + flight time globally or per-day).
        const suitableDays = getLocationSuitableDays(tripRequest, loc);
        if (suitableDays.length === 0) return acc; //If no suitable days are available, the location will be removed.

        if (tripRequest.budgetMax && loc.maxCost > tripRequest.budgetMax) return acc;

        acc.push({ ...loc, suitableDays });

        return acc;
    }, []);
}

function buildPreferredDiagnostics(tripRequest, allLocations, filteredLocations, favoritePlacementReport) {
    const preferred = Array.isArray(tripRequest?.preferredPlaces) ? tripRequest.preferredPlaces : [];
    const preferredIds = preferred.map(p => p?.placeId).filter(Boolean);

    // map googlePlaceId -> { name } from the request (if any)
    const reqNameById = new Map(preferred.map(p => [p?.placeId, p?.name]).filter(([id]) => !!id));

    const byGoogleIdAll = new Map(
        (Array.isArray(allLocations) ? allLocations : [])
            .filter(l => l?.googlePlaceId)
            .map(l => [l.googlePlaceId, l])
    );

    const byGoogleIdFiltered = new Map(
        (Array.isArray(filteredLocations) ? filteredLocations : [])
            .filter(l => l?.googlePlaceId)
            .map(l => [l.googlePlaceId, l])
    );

    // what engine already tried to place (PASS 0)
    const placedSet = new Set((favoritePlacementReport?.placed || []).map(x => x.placeId).filter(Boolean));

    // normalize existing failures from placement stage
    const placementFailedMap = new Map(
        (favoritePlacementReport?.failed || []).map(f => [f.placeId, f]).filter(([id]) => !!id)
    );

    const failed = [];

    for (const placeId of preferredIds) {
        // if already placed -> no message
        if (placedSet.has(placeId)) continue;

        // if engine tried but failed at placement stage -> keep that reason
        const pf = placementFailedMap.get(placeId);
        if (pf) {
            // convert text reasons to codes (best-effort)
            let code = "NO_SUITABLE_DAY_TIME";
            if (String(pf.reason || "").toLowerCase().includes("estimatedtime")) code = "MISSING_ESTIMATED_TIME";
            failed.push({
                placeId,
                name: pf.name || reqNameById.get(placeId) || "",
                code,
                meta: {},
            });
            continue;
        }

        // Not even reached placement stage -> diagnose why
        const loc = byGoogleIdAll.get(placeId);

        if (!loc) {
            failed.push({
                placeId,
                name: reqNameById.get(placeId) || "",
                code: "NOT_FOUND",
                meta: {},
            });
            continue;
        }

        // same city?
        if (loc.cityId !== tripRequest.destinationId) {
            failed.push({
                placeId,
                name: loc.name || reqNameById.get(placeId) || "",
                code: "WRONG_CITY",
                meta: { cityId: loc.cityId, destId: tripRequest.destinationId },
            });
            continue;
        }

        // tripType tag?
        if (tripRequest.tripType && Array.isArray(loc.tripTypes) && loc.tripTypes.length) {
            if (!loc.tripTypes.includes(tripRequest.tripType)) {
                failed.push({
                    placeId,
                    name: loc.name || reqNameById.get(placeId) || "",
                    code: "WRONG_TRIPTYPE",
                    meta: { tripType: tripRequest.tripType },
                });
                continue;
            }
        }

        // open days?
        if (!locationOpenOnTripDays(tripRequest, loc)) {
            failed.push({
                placeId,
                name: loc.name || reqNameById.get(placeId) || "",
                code: "CLOSED_ON_TRIP_DAYS",
                meta: {},
            });
            continue;
        }

        // suitable days by time windows?
        const suitableDays = getLocationSuitableDays(tripRequest, loc);
        if (!suitableDays.length) {
            failed.push({
                placeId,
                name: loc.name || reqNameById.get(placeId) || "",
                code: "NO_SUITABLE_TIME",
                meta: {},
            });
            continue;
        }

        // budget?
        if (tripRequest.budgetMax && loc.maxCost > tripRequest.budgetMax) {
            failed.push({
                placeId,
                name: loc.name || reqNameById.get(placeId) || "",
                code: "OVER_BUDGET",
                meta: { maxCost: loc.maxCost, budgetMax: tripRequest.budgetMax },
            });
            continue;
        }

        // if it passed all filters but still not placed, it's probably due to remaining time constraints
        // (engine didn't place it because day time got filled)
        failed.push({
            placeId,
            name: loc.name || reqNameById.get(placeId) || "",
            code: "NO_REMAINING_TIME",
            meta: {},
        });
    }

    return { failed };
}

//This function returns the days between startDate and endDate in a tripRequest
function getTripDays(tripRequest) {
    const startDate = new Date(tripRequest.startDate);
    const endDate = new Date(tripRequest.endDate);
    const days = [];

    for (let date = startDate; date <= endDate; date.setDate(date.getDate() + 1)) {
        const dayName = date.toLocaleString("en-us", { weekday: "short" }).toLowerCase();
        days.push(dayName);
    }

    return days; // Array as ['mon', 'tue', ...]
}


// This function checks if the location is open on any of the days included in the trip.
//If the location is closed on the days of the trip, it is excluded.
function locationOpenOnTripDays(tripRequest, loc) {
    const days = getTripDays(tripRequest);
    return days.some((day) => { // use some mean th location just be open at least one day in trip days  
        return !loc.closedDays?.includes(day); //checks whether day is not in the closedDays list for the location
    });
}


function getLocationSuitableDays(tripRequest, loc) {
    const tripDayTimes = tripRequest.tripDayTimes || {};
    const hasGlobalTime = !!(tripRequest.tripStartTime && tripRequest.tripEndTime);

    const start = new Date(tripRequest.startDate);
    const end = new Date(tripRequest.endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const suitableDays = [];

    // --- helpers ---
    const toMinutes = (dateStr) => {
        const d = new Date(dateStr);
        return d.getHours() * 60 + d.getMinutes();
    };

    const hhmmToMinutes = (hhmm) => {
        // expects "HH:MM"
        if (!hhmm || typeof hhmm !== "string") return null;
        const [h, m] = hhmm.split(":").map(Number);
        if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
        return h * 60 + m;
    };

    const overlapMinutes = (aStart, aEnd, bStart, bEnd) => {
        // intervals are [start, end) in minutes
        const s = Math.max(aStart, bStart);
        const e = Math.min(aEnd, bEnd);
        return Math.max(0, e - s);
    };

    const localDateKey = (d) => {
        const pad2 = (n) => String(n).padStart(2, "0");
        const dt = new Date(d);
        return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
    };

    // dynamic minimum overlap (recommended)
    const rawEst = Number(loc.estimatedTime);
    const estMin = Number.isFinite(rawEst) && rawEst > 0 ? rawEst : null;

    // clamp(estimatedTime, 30, 120) fallback 60
    const minOverlapRequired =
        estMin === null ? 60 : Math.max(30, Math.min(120, estMin));

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateKey = localDateKey(d);
        const dayOfWeek = d.toLocaleString("en-us", { weekday: "short" }).toLowerCase();

        // If the place has no openHours info for that day:
        // - if day is listed in closedDays => skip
        // - otherwise assume it's ok (your current behavior)
        const openHour = loc.openHours && loc.openHours[dayOfWeek];
        if (!openHour) {
            if (loc.closedDays?.includes(dayOfWeek)) continue;
            suitableDays.push(dateKey);
            continue;
        }

        // Determine user window for this day (per-day preferred, else global, else accept day)
        let userStartStr = null;
        let userEndStr = null;

        const perDay = tripDayTimes[dateKey];
        if (perDay?.start && perDay?.end) {
            userStartStr = perDay.start;
            userEndStr = perDay.end;
        } else if (hasGlobalTime) {
            userStartStr = tripRequest.tripStartTime;
            userEndStr = tripRequest.tripEndTime;
        } else {
            // no time window => do not block by time
            suitableDays.push(dateKey);
            continue;
        }

        // Convert user window into minutes in day
        let userStartMin = toMinutes(userStartStr);
        let userEndMin = toMinutes(userEndStr);

        // handle if user window crosses midnight (rare but possible)
        // ex: 22:00 -> 02:00
        const userCrossesMidnight = userEndMin <= userStartMin;
        if (userCrossesMidnight) userEndMin += 24 * 60; // extend into next day

        // Convert venue hours into minutes
        const openMin = hhmmToMinutes(openHour.open);
        const closeMinRaw = hhmmToMinutes(openHour.close);

        if (openMin === null || closeMinRaw === null) {
            // bad data: don't hard-fail; treat as suitable unless closedDays says otherwise
            suitableDays.push(dateKey);
            continue;
        }

        // handle overnight venue hours: close earlier than open => closes next day
        let closeMin = closeMinRaw;
        const venueOvernight = closeMin <= openMin;
        if (venueOvernight) closeMin += 24 * 60;

        // Now compute overlap between: user window [userStartMin, userEndMin] and venue window [openMin, closeMin]
        const overlaps = [];

        // 1) direct
        overlaps.push(overlapMinutes(userStartMin, userEndMin, openMin, closeMin));

        // 2) also consider user window shifted +24h (helps when venue overnight and user not, or vice versa)
        overlaps.push(overlapMinutes(userStartMin + 24 * 60, userEndMin + 24 * 60, openMin, closeMin));
        overlaps.push(overlapMinutes(userStartMin, userEndMin, openMin + 24 * 60, closeMin + 24 * 60));
        const bestOverlap = Math.max(...overlaps);

        if (bestOverlap >= minOverlapRequired) {
            suitableDays.push(dateKey);
        }
    }
    return suitableDays;
}

function ratingScoreNormalized(loc, weight = 2) {
    const r = loc.rating ?? 2.5;
    const rating01 = r / 5;        // 0..1
    return rating01 * weight;      // 0..weight
}

// 2) scoreLocations
export function scoreLocations(tripRequest, filteredLocations) {
    return filteredLocations.map((loc) => {
        let score = 0;
        const isPreferred =
            Array.isArray(tripRequest.preferredPlaces) &&
            tripRequest.preferredPlaces.some(
                (p) => p.placeId === loc.googlePlaceId
            );

        if (isPreferred) score += 5;
        score += costFitScore(tripRequest, loc);
        score += Math.min(2, (loc.suitableDays?.length || 0) / 2);
        score += ratingScoreNormalized(loc, 2);
        return { ...loc, score };
    }).sort((a, b) => b.score - a.score);
}


function countTripDays(tripRequest) {
    const s = new Date(tripRequest.startDate); s.setHours(0, 0, 0, 0);
    const e = new Date(tripRequest.endDate); e.setHours(0, 0, 0, 0);
    if (e < s) return 1;
    const diffDays = Math.round((e - s) / (24 * 60 * 60 * 1000)) + 1; // inclusive
    return Math.max(1, diffDays);
}

function costFitScore(tripRequest, loc) {
    const budgetMax = Number(tripRequest.budgetMax);
    const cost = Number(loc.maxCost);
    if (!Number.isFinite(budgetMax) || budgetMax <= 0) return 0;
    if (!Number.isFinite(cost) || cost < 0) return 0;
    const daysCount = countTripDays(tripRequest);
    const dailyBudget = budgetMax / daysCount;
    if (dailyBudget <= 0) return 0;
    const ratio = cost / dailyBudget; // What portion of the day's cost does the location take up?
    if (ratio <= 0.30) return 2;  // <= 30% of today's budget
    if (ratio <= 0.60) return 1;  // <= 60%
    if (ratio <= 1.00) return 0;  // Within today's budget, but expensive
    return -1; // More expensive than today's budget (a minor penalty)
}

//It calculates how many hours the user has available on a given day.
function getTripHoursForDay(tripRequest, dayKey) {
    const perDay = tripRequest.tripDayTimes?.[dayKey];
    let startStr = null, endStr = null;
    if (perDay?.start && perDay?.end) {
        startStr = perDay.start;
        endStr = perDay.end;
    } else if (tripRequest.tripStartTime && tripRequest.tripEndTime) {
        startStr = tripRequest.tripStartTime;
        endStr = tripRequest.tripEndTime;
    } else {
        return 0;
    }
    const start = new Date(startStr);
    const end = new Date(endStr);
    const diffMs = end.getTime() - start.getTime();
    if (diffMs <= 0) return 0;
    return diffMs / (60 * 60 * 1000);
}

//It calculates the average duration of a single location (in hours)
function estimateAvgPlaceHours(locs) {
    const timesMin = (Array.isArray(locs) ? locs : [])
        .map(l => Number(l?.estimatedTime))
        .filter(t => Number.isFinite(t) && t > 0)
        .sort((a, b) => a - b);
    if (!timesMin.length) return 2; //fallback
    const mid = Math.floor(timesMin.length / 2);
    const medianMin =
        timesMin.length % 2 === 1
            ? timesMin[mid]
            : (timesMin[mid - 1] + timesMin[mid]) / 2;
    const hours = medianMin / 60;
    return Math.min(4, Math.max(1, hours));
}


// A list of the days between the start and end dates is displayed, including. And return them in the format: ["YYYY-MM-DD", ...]
function getDateStringsBetween(startISO, endISO) {
    if (!startISO || !endISO) return [];
    const s = new Date(startISO); s.setHours(0, 0, 0, 0);
    const e = new Date(endISO); e.setHours(0, 0, 0, 0);
    if (e < s) return [];
    const arr = [];
    const cur = new Date(s);
    while (cur <= e) {
        arr.push(localDateKey(cur));
        cur.setDate(cur.getDate() + 1);
    }
    return arr;
}

//This creates "Buckets" based on the categoryId found in the tripType (dayPattern) rules.
// A Bucket is a list for each category, containing the appropriate places for that category, sorted from highest to lowest score.
export function applyTripTypeRules(dayPattern, scoredLocations) {
    if (!Array.isArray(dayPattern) || dayPattern.length === 0) return {};
    const buckets = {};
    for (const rule of dayPattern) {
        for (const cat of rule.categories || []) {
            if (!buckets[cat]) buckets[cat] = [];
        }
    }
    for (const loc of scoredLocations) {
        const cid = loc.categoryId;
        if (cid && buckets[cid]) {
            buckets[cid].push(loc);
        }
    }
    Object.keys(buckets).forEach((k) => {
        buckets[k].sort((a, b) => b.score - a.score);
    });
    return buckets;
}

//The function that converts a list of locations (scoredLocations) + rules (dayPattern) into a daily plan.
// export function buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scoredLocations) {
//     const days = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);
//     const plan = {};
//     const remainingHours = {};
//     const usedPlaceIds = new Set(); //Set to prevent the same place from being used more than once a day.

//     // init for each day
//     for (const day of days) {
//         plan[day] = { places: [], totalHours: 0 }; //totalHours: Total hours of the places that were placed
//         remainingHours[day] = getTripHoursForDay(tripRequest, day);//Available hours of day
//     }

//     const avgPlace = estimateAvgPlaceHours(scoredLocations);
//     const maxPlacesPerDay = {};
//     for (const day of days) {
//         const hours = remainingHours[day] || 0;
//         maxPlacesPerDay[day] = hours > 0 ? Math.max(1, Math.floor(hours / avgPlace)) : 0;
//     }


//     // PASS 0: FAVORITES FIRST
//     // Try to place user's preferred places first (but still respect time + suitableDays)
//     const favoriteGoogleIds = new Set(
//         (tripRequest.preferredPlaces || [])
//             .map(p => p?.placeId)
//             .filter(Boolean)
//     );

//     console.log("PREFERRED PLACES RAW:", tripRequest.preferredPlaces);
//     console.log("FAVORITE GOOGLE IDS:", [...favoriteGoogleIds]);
//     console.log("SAMPLE SCORED googlePlaceId:", scoredLocations.slice(0, 3).map(x => x.googlePlaceId));

//     // favorites must be chosen from scoredLocations
//     const favorites = (Array.isArray(scoredLocations) ? scoredLocations : [])
//         .filter(loc => favoriteGoogleIds.has(loc.googlePlaceId))
//         .sort((a, b) => (b.score || 0) - (a.score || 0));

//     const favoritePlacementReport = { //find out if a favorite wasn't added and why.
//         placed: [],   // { placeId, name, day }
//         failed: [],   // { placeId, name, reason }
//     };

//     for (const fav of favorites) {
//         if (!fav || usedPlaceIds.has(fav.id)) continue;
//         const durHours = (Number(fav.estimatedTime) || 0) / 60;
//         //If estimatedTime is not valid:
//         if (durHours <= 0) {
//             favoritePlacementReport.failed.push({
//                 placeId: fav.googlePlaceId,
//                 name: fav.name,
//                 reason: "Missing/invalid estimatedTime",
//             });
//             continue;
//         }
//         let placed = false;

//         // Try earliest suitable day that has enough remaining time
//         for (const day of days) {
//             if (!fav.suitableDays?.includes(day)) continue;
//             const rem = remainingHours[day] || 0;
//             if (rem <= 0) continue;
//             if (durHours > rem) continue;

//             plan[day].places.push(fav);
//             plan[day].totalHours += durHours;
//             remainingHours[day] -= durHours;
//             usedPlaceIds.add(fav.id);
//             favoritePlacementReport.placed.push({
//                 placeId: fav.googlePlaceId,
//                 name: fav.name,
//                 day,
//             });
//             placed = true;
//             break;
//         }
//         if (!placed) {
//             favoritePlacementReport.failed.push({
//                 placeId: fav.googlePlaceId,
//                 name: fav.name,
//                 reason: "No suitable day/time available (suitableDays/time remaining)",
//             });
//         }
//     }

//     const idx = {}; //idx for each category
//     Object.keys(categorized || {}).forEach((cat) => (idx[cat] = 0)); //categorized is the buckets that applyTripTypeRules returned

//     //This is a "choose next place" function from a set of categories.
//     const pickNextFromCats = (day, cats) => {
//         for (const cat of cats) {
//             const bucket = categorized?.[cat] || [];
//             let i = idx[cat] || 0;
//             while (i < bucket.length) {
//                 const p = bucket[i];
//                 i++;
//                 if (!p) continue;
//                 if (usedPlaceIds.has(p.id)) continue;
//                 if (!p.suitableDays?.includes(day)) continue;
//                 const durHours = (Number(p.estimatedTime) || 0) / 60;
//                 if (durHours <= 0) continue;
//                 if (durHours > (remainingHours[day] || 0)) continue;
//                 idx[cat] = i;
//                 return p;
//             }
//             idx[cat] = i;
//         }
//         return null;
//     };

//     // PASS 1 — Applying rules to each day
//     for (const day of days) {
//         if (!remainingHours[day] || remainingHours[day] <= 0) continue;
//         for (const rule of (Array.isArray(dayPattern) ? dayPattern : [])) {
//             const need = Math.max(0, Number(rule?.count) || 0);
//             const cats = Array.isArray(rule?.categories) ? rule.categories : [];
//             for (let k = 0; k < need; k++) {
//                 if ((maxPlacesPerDay[day] || 0) && plan[day].places.length >= maxPlacesPerDay[day]) break;

//                 const picked = pickNextFromCats(day, cats);
//                 if (!picked) break;

//                 const durHours = (Number(picked.estimatedTime) || 0) / 60;
//                 plan[day].places.push(picked);
//                 plan[day].totalHours += durHours;
//                 remainingHours[day] -= durHours;
//                 usedPlaceIds.add(picked.id);
//             }
//         }
//     }

//     // PASS 2: FALLBACK (After we finish the rules for all days)
//     // Distribute the remaining locations across the days with time (without duplication)
//     // Round-robin distribution so that no day fills up before the others
//     const leftovers = (Array.isArray(scoredLocations) ? scoredLocations : [])
//         .filter((p) => p && !usedPlaceIds.has(p.id))
//         .sort((a, b) => (b.score || 0) - (a.score || 0));

//     let dayPtr = 0;
//     for (const loc of leftovers) {
//         const durHours = (Number(loc.estimatedTime) || 0) / 60;
//         if (durHours <= 0) continue;
//         let placed = false;
//         for (let tries = 0; tries < days.length; tries++) {
//             const day = days[(dayPtr + tries) % days.length];
//             if (usedPlaceIds.has(loc.id)) continue;
//             if (!loc.suitableDays?.includes(day)) continue;
//             const cap = maxPlacesPerDay[day] || 0;
//             if (cap && plan[day].places.length >= cap) continue;
//             const rem = remainingHours[day] || 0;
//             if (rem <= 0) continue;
//             if (durHours > rem) continue;
//             plan[day].places.push(loc);
//             plan[day].totalHours += durHours;
//             remainingHours[day] -= durHours;
//             usedPlaceIds.add(loc.id);
//             dayPtr = (dayPtr + tries + 1) % days.length;
//             placed = true;
//             break;
//         }
//         if (!placed) continue;
//     }
//     return { plan, favoritePlacementReport };
// }




export function buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scoredLocations) {
    const days = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);
    const plan = {};
    const remainingHours = {};
    const usedPlaceIds = new Set();

    // init for each day
    for (const day of days) {
        plan[day] = { places: [], totalHours: 0 };
        remainingHours[day] = getTripHoursForDay(tripRequest, day);
    }

    // cap by time (your existing idea)
    const avgPlace = estimateAvgPlaceHours(scoredLocations);
    const maxPlacesPerDay = {};
    for (const day of days) {
        const hours = remainingHours[day] || 0;
        maxPlacesPerDay[day] = hours > 0 ? Math.max(1, Math.floor(hours / avgPlace)) : 0;
    }

    // ---------- Build ordered slots per day from dayPattern ----------
    const safePattern = Array.isArray(dayPattern) ? dayPattern : [];
    const slots = [];
    for (const rule of safePattern) {
        const need = Math.max(0, Number(rule?.count) || 0);
        const cats = Array.isArray(rule?.categories) ? rule.categories.filter(Boolean) : [];
        for (let i = 0; i < need; i++) {
            slots.push({ cats }); // ordered slot
        }
    }

    // If no pattern, fallback to old behavior: just return empty-ish plan
    // (or you can keep your previous PASS logic here)
    if (!slots.length) {
        return { plan, favoritePlacementReport: { placed: [], failed: [] } };
    }

    // we should not exceed cap (optional: you can let slots exceed cap, but then some slots will remain empty)
    const slotsPerDay = {};
    for (const day of days) {
        const cap = maxPlacesPerDay[day] || 0;
        // keep slot order but limit by cap
        slotsPerDay[day] = cap ? slots.slice(0, cap) : [];
    }

    // For tracking which slot indexes filled per day
    const filledSlot = {};
    const filledCount = {};
    for (const day of days) {
        filledSlot[day] = new Array(slotsPerDay[day].length).fill(false);
        filledCount[day] = 0;
    }

    // Helper: duration hours
    const durHoursOf = (p) => (Number(p?.estimatedTime) || 0) / 60;

    // ---------- PASS 0: Favorites into matching slots with balancing ----------
    const favoriteGoogleIds = new Set(
        (tripRequest.preferredPlaces || []).map(p => p?.placeId).filter(Boolean)
    );

    const favorites = (Array.isArray(scoredLocations) ? scoredLocations : [])
        .filter(loc => favoriteGoogleIds.has(loc.googlePlaceId))
        .sort((a, b) => (b.score || 0) - (a.score || 0));

    const favoritePlacementReport = { placed: [], failed: [] };

    // Find best day+slot for a favorite:
    // - slot cats includes fav.categoryId
    // - slot not filled
    // - fav suitableDays includes day
    // - time fits
    // - balance: prefer day with smaller filledCount, then more remainingHours
    function findBestSlotForFav(fav) {
        const favCat = fav?.categoryId;
        if (!favCat) return null;

        const dur = durHoursOf(fav);
        if (dur <= 0) return null;

        let best = null;

        for (const day of days) {
            if (!fav.suitableDays?.includes(day)) continue;
            if ((remainingHours[day] || 0) < dur) continue;

            const daySlots = slotsPerDay[day] || [];
            for (let sIdx = 0; sIdx < daySlots.length; sIdx++) {
                if (filledSlot[day][sIdx]) continue;
                const cats = daySlots[sIdx]?.cats || [];
                if (!cats.includes(favCat)) continue;

                const score =
                    (filledCount[day] * 100000) - (remainingHours[day] || 0); // smaller filledCount wins; more remainingHours wins

                if (!best || score < best.score) {
                    best = { day, sIdx, score };
                }
            }
        }

        return best;
    }

    for (const fav of favorites) {
        if (!fav || usedPlaceIds.has(fav.id)) continue;

        const dur = durHoursOf(fav);
        if (dur <= 0) {
            favoritePlacementReport.failed.push({
                placeId: fav.googlePlaceId,
                name: fav.name,
                reason: "Missing/invalid estimatedTime",
            });
            continue;
        }

        const slotPick = findBestSlotForFav(fav);

        if (!slotPick) {
            // couldn't fit into a matching slot; (optional) fallback to any day like your old logic
            favoritePlacementReport.failed.push({
                placeId: fav.googlePlaceId,
                name: fav.name,
                reason: "No matching slot/day/time available for this favorite",
            });
            continue;
        }

        const { day, sIdx } = slotPick;

        // place it
        plan[day].places.push(fav);
        plan[day].totalHours += dur;
        remainingHours[day] -= dur;
        usedPlaceIds.add(fav.id);

        filledSlot[day][sIdx] = true;
        filledCount[day] += 1;

        favoritePlacementReport.placed.push({
            placeId: fav.googlePlaceId,
            name: fav.name,
            day,
        });
    }

    // ---------- PASS 1: Fill remaining slots in pattern order ----------
    const idx = {};
    Object.keys(categorized || {}).forEach((cat) => (idx[cat] = 0));

    function pickNextFromCats(day, cats) {
        for (const cat of cats) {
            const bucket = categorized?.[cat] || [];
            let i = idx[cat] || 0;

            while (i < bucket.length) {
                const p = bucket[i];
                i++;

                if (!p) continue;
                if (usedPlaceIds.has(p.id)) continue;
                if (!p.suitableDays?.includes(day)) continue;

                const dur = durHoursOf(p);
                if (dur <= 0) continue;
                if (dur > (remainingHours[day] || 0)) continue;

                idx[cat] = i;
                return p;
            }

            idx[cat] = i;
        }
        return null;
    }

    for (const day of days) {
        const cap = maxPlacesPerDay[day] || 0;
        if (!cap || cap <= 0) continue;

        const daySlots = slotsPerDay[day] || [];

        // Fill slots in strict order
        for (let sIdx = 0; sIdx < daySlots.length; sIdx++) {
            if (plan[day].places.length >= cap) break;
            if (filledSlot[day][sIdx]) continue; // already filled by favorite

            const cats = daySlots[sIdx]?.cats || [];
            const picked = pickNextFromCats(day, cats);
            if (!picked) continue;

            const dur = durHoursOf(picked);
            plan[day].places.push(picked);
            plan[day].totalHours += dur;
            remainingHours[day] -= dur;
            usedPlaceIds.add(picked.id);

            filledSlot[day][sIdx] = true;
            filledCount[day] += 1;
        }
    }

    // ---------- PASS 2: Leftovers but KEEP THEME (only pattern categories) ----------
    const patternCatsSet = new Set();
    for (const rule of safePattern) {
        for (const c of (rule?.categories || [])) patternCatsSet.add(c);
    }

    const leftovers = (Array.isArray(scoredLocations) ? scoredLocations : [])
        .filter((p) => p && !usedPlaceIds.has(p.id))
        .filter((p) => patternCatsSet.has(p.categoryId)) // << key change: keep theme
        .sort((a, b) => (b.score || 0) - (a.score || 0));

    let dayPtr = 0;
    for (const loc of leftovers) {
        const dur = durHoursOf(loc);
        if (dur <= 0) continue;

        let placed = false;
        for (let tries = 0; tries < days.length; tries++) {
            const day = days[(dayPtr + tries) % days.length];

            const cap = maxPlacesPerDay[day] || 0;
            if (!cap || plan[day].places.length >= cap) continue;

            if (usedPlaceIds.has(loc.id)) continue;
            if (!loc.suitableDays?.includes(day)) continue;

            const rem = remainingHours[day] || 0;
            if (rem <= 0) continue;
            if (dur > rem) continue;

            plan[day].places.push(loc);
            plan[day].totalHours += dur;
            remainingHours[day] -= dur;
            usedPlaceIds.add(loc.id);

            dayPtr = (dayPtr + tries + 1) % days.length;
            placed = true;
            break;
        }
        if (!placed) continue;
    }

    return { plan, favoritePlacementReport };
}

export function runTripEngine(tripRequest, allLocations, dayPattern = []) {
    const safeLocations = Array.isArray(allLocations) ? allLocations : [];
    const filtered = filterLocations(tripRequest, safeLocations);
    const scored = scoreLocations(tripRequest, filtered);
    const categorized = applyTripTypeRules(dayPattern, scored);
    const built = buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scored);

    const preferredDiagnostics = buildPreferredDiagnostics(
        tripRequest,
        safeLocations,
        filtered,
        built.favoritePlacementReport
    );

    return {
        allCandidates: filtered,
        scoredCandidates: scored,
        dailyPlan: built.plan,
        favoritePlacementReport: built.favoritePlacementReport,
        preferredDiagnostics,
    };
}