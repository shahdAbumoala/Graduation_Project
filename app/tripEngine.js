import { LOCATIONS } from "./(dashboard)/data/locations";




// 1) filterLocations.js
export function filterLocations(tripRequest, allLocations) {
    return allLocations.reduce((acc, loc) => {
        // 1) same destination city
        // if (loc.cityId !== tripRequest.destination) return false;
        // if (loc.cityId !== tripRequest.destinationId) return false;
        if (loc.cityId !== tripRequest.destinationId) return acc;

        // 2) نوع الرحلة
        if (tripRequest.tripType && !loc.tripTypes.includes(tripRequest.tripType)) return acc;

        // 3) العمر
        const ageGroupMatch = loc.recommendedFor?.some((ageGroup) => {
            if (ageGroup === "children" && tripRequest.members.children > 0) return true;
            if (ageGroup === "teens" && tripRequest.members.teens > 0) return true;
            if (ageGroup === "adults" && tripRequest.members.adults > 0) return true;
            if (ageGroup === "elders" && tripRequest.members.elders > 0) return true;
            return false;
        });
        if (!ageGroupMatch) return acc;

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

// بتصير filterLocations تفلتر + تثري البيانات:
// ترجع بس الأماكن اللي إلها على الأقل يوم واحد مناسب.
// ومع كل loc بيكون عندك loc.suitableDays،
// مثال:

// loc = {
//   id: 1,
//   name: "Old City",
//   ...
//   suitableDays: ["2025-12-10", "2025-12-12"]
// }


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

    const makeDateKey = (d) => d.toISOString().slice(0, 10); // "YYYY-MM-DD"
    const pad = (n) => (n < 10 ? "0" + n : "" + n);

    const suitableDays = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateKey = makeDateKey(d);
        const dayOfWeek = d.toLocaleString("en-us", { weekday: "short" }).toLowerCase();

        const openHour = loc.openHours && loc.openHours[dayOfWeek];
        if (!openHour) continue; // هذا اليوم المكان ما له openHours

        // نحدد وقت الرحلة لهذا اليوم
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
    const r = loc.rating ?? 0;     // 0..5 (لو null/undefined يصير 0)
    const rating01 = r / 5;        // 0..1
    return rating01 * weight;      // 0..weight
}


// 2) scoreLocations
export function scoreLocations(tripRequest, filteredLocations) {
    return filteredLocations.map((loc) => {
        let score = 0;

        // // 1) هل المكان في المفضلات؟ إذا كان موجودًا في المفضلات، يعطى وزنًا عاليًا.
        // const isPreferred =
        //     Array.isArray(tripRequest.preferredPlaces) &&
        //     tripRequest.preferredPlaces.some((p) => p.placeId && p.placeId === loc.googlePlaceId); // هل في preferredPlaces عنصر placeId تبعه يساوي loc.googlePlaceId؟
        // if (isPreferred) score += 5;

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


        // // 5) التقييم (rating):
        // score += (loc.rating || 0) * 2; // if loc.rating existe , use it . if not use 0 to Avoids errors or NaN 
        // // نضاعف التقييم لأن التقييم يعطي وزنًا مهمًا. (0–2)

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


// //3) pickTopLocations
/////////////////***************first  */
// export function pickTopLocations(tripRequest, scoredLocations) {
//     let limit = scoredLocations.length; // نبدأ بأن الحد الأقصى هو عدد الأماكن الموجودة

//     // 1) If the user has specified the number of places:
//     if (tripRequest.numPlaces) {
//         limit = tripRequest.numPlaces; // نلتزم بالعدد الذي حدده المستخدم
//     } else {
//         // 2) If no number is specified, we estimate the number of places based on the available time.
//         const totalHours = estimateTotalTripHours(tripRequest); // We calculate the total travel time
//         let avgPlaceTime = 2; // تقدير مبدئي
//         //const avgPlaceTime = 2; // الوقت المقدر لزيارة مكان واحد (يمكن تغييره حسب الحاجة)
//         // const avgPlaceTime = {
//         //     "park": 3,
//         //     "museum": 2,
//         //     "restaurant": 1.5,
//         //     "landmark": 2,
//         //     "shopping_mall": 3,
//         //     "zoo": 3,
//         //     "cafe": 1,
//         //     "theater": 2,         // مسرح = 2 )
//         //     "beach": 4,
//         //     "spiritual_site": 1,  // موقع ديني = 2 ساعات (وقت للزيارة والصلاة)
//         //     "adventure_park": 4,  // منتزه مغامرات = 4 ساعات ()

//         // };

//         if (tripRequest.startDate && tripRequest.endDate) {
//             const totalDays = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate).length;
//             const placesPerDay = tripRequest.placesPerDay || 3; // إذا تم تحديد عدد أماكن لكل يوم أو 3 أماكن بشكل افتراضي
//             limit = totalDays * placesPerDay;
//         } else {
//             // إذا كانت الرحلة ليوم واحد فقط
//             limit = Math.floor(totalHours / avgPlaceTime) || 3;
//         }
//     }

//     // 3) We return the sorted places that do not exceed the specified number
//     return scoredLocations.slice(0, limit); // We select the first places based on the specified number
// }

// 3) pickTopLocations (UPDATED for placesPerDay object + always having dates)

///////////////************ second */
// export function pickTopLocations(tripRequest, scoredLocations) {
//     //  0) تأكيد الترتيب (احتياط) — أعلى score أولاً
//     const sorted = [...scoredLocations].sort((a, b) => (b.score || 0) - (a.score || 0));

//     // 1) إذا المستخدم حدّد numPlaces صراحةً
//     if (tripRequest.numPlaces && Number(tripRequest.numPlaces) > 0) {
//         const limit = Number(tripRequest.numPlaces);
//         return sorted.slice(0, limit);
//     }

//     //  2) حساب limit من placesPerDay (object) أو default
//     // عندك startDate/endDate دايمًا، بس خلّينا آمنين
//     const dayKeys = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate); // ["2025-12-10", "2025-12-11", "2025-12-12"]


//     const defaultPerDay = 3;

//     const ppd = tripRequest.placesPerDay || {};
//     //     ppd = {
//     //   "2025-12-10": "3",
//     //   "2025-12-11": "2"
//     // }


//     let limit = 0;
//     for (const day of dayKeys) {
//         const v = ppd[day];
//         const n = v === undefined || v === null || v === ""
//             ? defaultPerDay
//             : Math.max(0, Number(v) || 0);
//         limit += n;
//     }

//     // ✅ 3) لو لأي سبب طلعت 0 (مثلاً المستخدم حط 0 بكل الأيام) خليها fallback محترم
//     if (limit <= 0) limit = defaultPerDay * Math.max(1, dayKeys.length);

//     // ✅ 4) قصّ أول limit مكان
//     return sorted.slice(0, limit);
// }

export function pickTopLocations(tripRequest, scoredLocations) {
    const sorted = [...scoredLocations].sort((a, b) => (b.score || 0) - (a.score || 0));

    // 1) numPlaces override
    if (tripRequest.numPlaces && Number(tripRequest.numPlaces) > 0) {
        return sorted.slice(0, Number(tripRequest.numPlaces));
    }

    // 2) أيام الرحلة
    const dayKeys = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

    // 3) متوسط وقت زيارة مكان (بالساعات)
    const avgPlaceHours = estimateAvgPlaceHours(sorted);

    const ppd = tripRequest.placesPerDay || {};
    let limit = 0;

    for (const day of dayKeys) {
        // إذا المستخدم كتب placesPerDay لليوم -> احترميه
        const userVal = ppd[day];
        if (userVal !== undefined && userVal !== null && userVal !== "") {
            limit += Math.max(0, Number(userVal) || 0);
            continue;
        }

        // غير هيك -> احسبي من وقت اليوم
        const hours = getTripHoursForDay(tripRequest, day);
        if (!hours || hours <= 0) continue;

        let places = Math.floor(hours / avgPlaceHours);
        if (places < 1) places = 1; // سياسة: أقل شي مكان واحد
        limit += places;
    }

    if (limit <= 0) limit = Math.min(3, sorted.length);
    return sorted.slice(0, limit);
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
    const times = locs
        .map(l => Number(l.estimatedTime))
        .filter(t => Number.isFinite(t) && t > 0);

    if (!times.length) return 2;

    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    return Math.min(4, Math.max(1, avg));
}

// function getDateStringsBetween(startISO, endISO) {
//     const s = new Date(startISO); s.setHours(0, 0, 0, 0);
//     const e = new Date(endISO); e.setHours(0, 0, 0, 0);
//     const arr = [];
//     for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
//         arr.push(d.toISOString().slice(0, 10));
//     }
//     return arr;
// }



// helper: returns ["YYYY-MM-DD", ...] inclusive
function getDateStringsBetween(startISO, endISO) {
    if (!startISO || !endISO) return [];
    const s = new Date(startISO); s.setHours(0, 0, 0, 0);
    const e = new Date(endISO); e.setHours(0, 0, 0, 0);
    if (e < s) return [];

    const arr = [];
    const cur = new Date(s);
    while (cur <= e) {
        arr.push(cur.toISOString().slice(0, 10));
        cur.setDate(cur.getDate() + 1);
    }
    return arr;
}



function estimateTotalTripHours(tripRequest) {
    let totalHours = 0;

    if (tripRequest.startDate && tripRequest.endDate) {
        const daysBetween = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

        daysBetween.forEach((day) => {
            const dayTime = tripRequest.dailyTime[day] || 8; // استخدم الوقت المخصص لكل يوم
            totalHours += dayTime;
        });
    }

    return totalHours;
}



export function runTripEngine(tripRequest, allLocations = LOCATIONS) {
    const filtered = filterLocations(tripRequest, allLocations);
    const scored = scoreLocations(tripRequest, filtered);
    const selected = pickTopLocations(tripRequest, scored);

    return {
        allCandidates: filtered,
        scoredCandidates: scored,
        selected, // هدول اللي فعليًا رح تبني منهم خطة الرحلة
    };
}