//import { LOCATIONS } from "./(dashboard)/data/locations";
//import { TRIP_TYPE_RULES } from "./tripRules";

const pad2 = (n) => String(n).padStart(2, "0");
function localDateKey(d) {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}


// 1) filterLocations.js
export function filterLocations(tripRequest, allLocations) {
    return allLocations.reduce((acc, loc) => {
        if (loc.cityId !== tripRequest.destinationId) return acc;


        // 2) نوع الرحلة
        if (tripRequest.tripType && !loc.tripTypes.includes(tripRequest.tripType)) return acc;

        // 3) recommended_for (DB tags)
        const locTags = Array.isArray(loc.recommendedFor) ? loc.recommendedFor : [];
        const userTag = (tripRequest.audienceTag || "").toLowerCase().trim();

        if (userTag) {
            // إذا المكان عنده tags، لازم يدعم الاختيار
            // وإذا المكان tags فاضية، اعتبريه عام (اختياري)
            const ok = locTags.length === 0 ? true : locTags.includes(userTag);
            if (!ok) return acc;
        }




        const tags = Array.isArray(loc.recommendedFor) ? loc.recommendedFor : [];
        const m = tripRequest.members || { children: 0, teens: 0, adults: 0, elders: 0 };

        let audienceOk = true;

        // إذا ما في tags بالمكان => لا تفلتره
        if (tags.length > 0) {
            // سياسة عملية:
            // - إذا في أطفال => لازم المكان يدعم kids أو family
            if ((m.children || 0) > 0) {
                audienceOk = tags.includes("kids") || tags.includes("family");
            }

            // - إذا في كبار سن => لازم يدعم elderly أو family
            if (audienceOk && (m.elders || 0) > 0) {
                audienceOk = tags.includes("elderly") || tags.includes("family");
            }

            // - إذا ما في أطفال ولا كبار (عادة بالغين/مراهقين):
            //   اعتبري solo/couples/friends/family كلها مناسبة
            if (audienceOk && (m.children || 0) === 0 && (m.elders || 0) === 0) {
                audienceOk =
                    tags.includes("solo") ||
                    tags.includes("couples") ||
                    tags.includes("friends") ||
                    tags.includes("family") ||
                    tags.length === 0;
            }
        }

        if (!audienceOk) return acc;



        // 4) مفتوح في أيام الرحلة (منطق الأيام)
        if (!locationOpenOnTripDays(tripRequest, loc)) return acc;

        // 5) مناسب للوقت (per-day أو global)
        const suitableDays = getLocationSuitableDays(tripRequest, loc);
        if (suitableDays.length === 0) return acc;

        // 6) التكلفة
        if (tripRequest.budgetMax && loc.maxCost > tripRequest.budgetMax) return acc;

        // ✅ بدل ما نعدل loc نفسه، نعمل نسخة جديدة
        acc.push({ ...loc, suitableDays });

        return acc;
    }, []);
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
//If the venue is closed on the days of the trip, it is excluded.
function locationOpenOnTripDays(tripRequest, loc) {
    const days = getTripDays(tripRequest);

    // التأكد من أن المكان مفتوح في أي يوم من أيام الرحلة.
    // some : هل يوجد على الأقل يوم واحد في الرحلة لا يكون في closedDays؟ 
    return days.some((day) => { // use some mean th location just be open at leat one day in trip days  

        return !loc.closedDays?.includes(day); //This sentence checks whether day is not in the closedDays list for the site (loc).
    });
}


function getLocationSuitableDays(tripRequest, loc) {

    const tripDayTimes = tripRequest.tripDayTimes || {};
    const hasGlobalTime = !!(tripRequest.tripStartTime && tripRequest.tripEndTime);

    const start = new Date(tripRequest.startDate);
    const end = new Date(tripRequest.endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    //const makeDateKey = (d) => d.toISOString().slice(0, 10); // "YYYY-MM-DD"
    const makeDateKey = (d) => localDateKey(d);
    const pad = (n) => (n < 10 ? "0" + n : "" + n);

    const suitableDays = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateKey = makeDateKey(d);
        const dayOfWeek = d.toLocaleString("en-us", { weekday: "short" }).toLowerCase();

        const openHour = loc.openHours && loc.openHours[dayOfWeek];
        //if (!openHour) continue;
        if (!openHour) { // if null
            if (loc.closedDays?.includes(dayOfWeek)) continue;
            suitableDays.push(dateKey);
            continue;
        }

        let dayStartStr = null;
        let dayEndStr = null;

        const perDay = tripDayTimes[dateKey];
        if (perDay && perDay.start && perDay.end) {
            dayStartStr = perDay.start;
            dayEndStr = perDay.end;
        } else if (hasGlobalTime) {
            dayStartStr = tripRequest.tripStartTime;
            dayEndStr = tripRequest.tripEndTime;
        } else {
            // لا global time ولا per-day time → نعتبره مناسب من ناحية الوقت
            suitableDays.push(dateKey);
            continue;
        }

        const open = new Date(`1970-01-01T${openHour.open}:00`);
        const close = new Date(`1970-01-01T${openHour.close}:00`);

        const dayStartDate = new Date(dayStartStr);
        const dayEndDate = new Date(dayEndStr);

        const startTime = new Date(
            `1970-01-01T${pad(dayStartDate.getHours())}:${pad(
                dayStartDate.getMinutes()
            )}:00`
        );
        const endTime = new Date(
            `1970-01-01T${pad(dayEndDate.getHours())}:${pad(
                dayEndDate.getMinutes()
            )}:00`
        );

        if (startTime >= open && endTime <= close) {
            // هذا اليوم مناسب
            suitableDays.push(dateKey);
        }
    }

    return suitableDays;
}

function ratingScoreNormalized(loc, weight = 2) {
    const r = loc.rating ?? 2;
    // 0..5 (لو null/undefined يصير 0)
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


        // 3) تناسب التكلفة:
        score += costFitScore(tripRequest, loc); // هذه الدالة ستحسب السكور بناءً على التكلفة.

        // 4) تناسب الوقت:
        //score += timeFitScore(tripRequest, loc); // هذه الدالة ستحدد السكور بناءً على الوقت المتاح.
        score += Math.min(2, (loc.suitableDays?.length || 0) / 2);




        // 5) rating (Normalized)
        score += ratingScoreNormalized(loc, 2);

        return { ...loc, score }; // رجعنا المكان مع السكور الخاص به.
    }).sort((a, b) => b.score - a.score); // ترتيب الأماكن من الأعلى للمنخفض حسب السكور.
}



//We use the costFitScore function to calculate the impact of cost on the score.
function costFitScore(tripRequest, loc) {
    if (!tripRequest.budgetMax) return 0;

    const maxBudgetPercentage = tripRequest.budgetMax;

    // Low cost: less than 40% of the budget
    if (loc.maxCost <= maxBudgetPercentage * 0.4) return 2;

    // Average cost: between 40% and 70% of the budget
    if (loc.maxCost <= maxBudgetPercentage * 0.7) return 1;

    //High cost: More than 70% of the budget
    return 0;
}



// We use the timeFitScore function to calculate the effect of time compatibility with openHours.
function timeFitScore(tripRequest, loc) {
    const tripStart = new Date(tripRequest.tripStartTime);
    const tripEnd = new Date(tripRequest.tripEndTime);
    const dayOfWeek = tripStart.toLocaleString("en-us", { weekday: "short" }).toLowerCase(); //// Get the day from the trip date

    const openHour = loc.openHours[dayOfWeek]; //We are looking into today's working hours.
    if (openHour) {
        const open = new Date(`1970-01-01T${openHour.open}:00`); //// Convert time to comparable date
        const close = new Date(`1970-01-01T${openHour.close}:00`);

        // If the trip starts and ends within the location's opening hours, we award 2 points
        if (tripStart >= open && tripEnd <= close) {
            return 2;
        }

        //// If the trip partially overlaps with working hours (part of the trip is within working hours)
        if (tripStart < close && tripEnd > open) {
            return 1;
        }
    }
    return 0; /// If the place is closed at this time, we award 0 points.
}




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



function estimateAvgPlaceHours(locs) {
    const timesMin = locs
        .map(l => Number(l.estimatedTime))
        .filter(t => Number.isFinite(t) && t > 0);

    if (!timesMin.length) return 2;

    const avgMin = timesMin.reduce((a, b) => a + b, 0) / timesMin.length;
    const avgHours = avgMin / 60;

    return Math.min(4, Math.max(1, avgHours));
}



// helper: returns ["YYYY-MM-DD", ...] inclusive
function getDateStringsBetween(startISO, endISO) {
    if (!startISO || !endISO) return [];
    const s = new Date(startISO); s.setHours(0, 0, 0, 0);
    const e = new Date(endISO); e.setHours(0, 0, 0, 0);
    if (e < s) return [];

    const arr = [];
    const cur = new Date(s);
    while (cur <= e) {
        //arr.push(cur.toISOString().slice(0, 10));
        arr.push(localDateKey(cur));

        cur.setDate(cur.getDate() + 1);
    }
    return arr;
}



//------------------------------



// applyTripTypeRules.js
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










export function buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scoredLocations) {
    const days = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

    const plan = {};
    const remainingHours = {};
    const usedPlaceIds = new Set();

    // init
    for (const day of days) {
        plan[day] = { places: [], totalHours: 0 };
        remainingHours[day] = getTripHoursForDay(tripRequest, day);
    }

    const avgPlace = estimateAvgPlaceHours(scoredLocations);
    const ppd = tripRequest.placesPerDay || {};
    const maxPlacesPerDay = {};

    for (const day of days) {
        const userVal = ppd?.[day];
        if (userVal !== undefined && userVal !== null && userVal !== "") {
            maxPlacesPerDay[day] = Math.max(0, Number(userVal) || 0);
        } else {
            const hours = remainingHours[day] || 0;
            maxPlacesPerDay[day] = hours > 0 ? Math.max(1, Math.floor(hours / avgPlace)) : 0;
        }
    }


    // مؤشرات لكل category عشان نوزّع "الأفضل" على الأيام بالتتابع
    const idx = {};
    Object.keys(categorized || {}).forEach((cat) => (idx[cat] = 0));

    const pickNextFromCats = (day, cats) => {
        for (const cat of cats) {
            const bucket = categorized?.[cat] || [];
            let i = idx[cat] || 0;

            while (i < bucket.length) {
                const p = bucket[i];
                // قدّم المؤشر للأمام حتى لو ما نفع هذا المكان
                i++;

                if (!p) continue;
                if (usedPlaceIds.has(p.id)) continue;
                if (!p.suitableDays?.includes(day)) continue;

                //const durHours = Number(p.estimatedTime) || 0;
                const durHours = (Number(p.estimatedTime) || 0) / 60;
                if (durHours <= 0) continue;
                if (durHours > (remainingHours[day] || 0)) continue;


                // ثبت المؤشر الجديد
                idx[cat] = i;
                return p;
            }

            idx[cat] = i;
        }
        return null;
    };

    // =========
    // PASS 1: طبّق الـ RULES على "كل الأيام" أولاً
    // =========
    for (const day of days) {
        if (!remainingHours[day] || remainingHours[day] <= 0) continue;

        for (const rule of (Array.isArray(dayPattern) ? dayPattern : [])) {
            const need = Math.max(0, Number(rule?.count) || 0);
            const cats = Array.isArray(rule?.categories) ? rule.categories : [];
            for (let k = 0; k < need; k++) {
                if ((maxPlacesPerDay[day] || 0) && plan[day].places.length >= maxPlacesPerDay[day]) break;

                const picked = pickNextFromCats(day, cats);
                if (!picked) break;

                const durHours = (Number(picked.estimatedTime) || 0) / 60;
                plan[day].places.push(picked);
                plan[day].totalHours += durHours;
                remainingHours[day] -= durHours;

                usedPlaceIds.add(picked.id);
            }



        }
    }

    // =========
    // PASS 2: FALLBACK (بعد ما خلصنا rules لكل الأيام)
    // وزّع الأماكن المتبقية على الأيام اللي فيها وقت (بدون تكرار)
    // توزيع دائري (round-robin) عشان ما ينعّبى يوم واحد قبل الباقي
    // =========
    const leftovers = (Array.isArray(scoredLocations) ? scoredLocations : [])
        .filter((p) => p && !usedPlaceIds.has(p.id))
        .sort((a, b) => (b.score || 0) - (a.score || 0));

    let dayPtr = 0;

    for (const loc of leftovers) {
        const durHours = (Number(loc.estimatedTime) || 0) / 60;
        if (durHours <= 0) continue;

        let placed = false;

        for (let tries = 0; tries < days.length; tries++) {
            const day = days[(dayPtr + tries) % days.length];

            if (usedPlaceIds.has(loc.id)) continue;
            if (!loc.suitableDays?.includes(day)) continue;

            const cap = maxPlacesPerDay[day] || 0;
            if (cap && plan[day].places.length >= cap) continue;

            const rem = remainingHours[day] || 0;
            if (rem <= 0) continue;
            if (durHours > rem) continue;

            plan[day].places.push(loc);
            plan[day].totalHours += durHours;
            remainingHours[day] -= durHours;
            usedPlaceIds.add(loc.id);

            dayPtr = (dayPtr + tries + 1) % days.length;
            placed = true;
            break;
        }

        // إذا ما انحط بأي يوم (ما في وقت/مش مناسب) → تجاهليه
        if (!placed) continue;
    }

    return plan;
}







export function runTripEngine(tripRequest, allLocations, dayPattern = []) {
    const safeLocations = Array.isArray(allLocations) ? allLocations : [];

    const filtered = filterLocations(tripRequest, safeLocations);
    const scored = scoreLocations(tripRequest, filtered);
    const categorized = applyTripTypeRules(dayPattern, scored);
    const dailyPlan = buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scored);



    return {
        allCandidates: filtered,
        scoredCandidates: scored,
        dailyPlan,
    };
}
