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
        // 1) same destination city
        // if (loc.cityId !== tripRequest.destination) return false;
        // if (loc.cityId !== tripRequest.destinationId) return false;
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


        // 3) العمر
        // const hasRecommended = Array.isArray(loc.recommendedFor) && loc.recommendedFor.length > 0;

        // let ageGroupMatch = true; // الافتراضي: مقبول
        // if (hasRecommended) {
        //     ageGroupMatch = loc.recommendedFor.some((ageGroup) => {
        //         if (ageGroup === "children" && tripRequest.members.children > 0) return true;
        //         if (ageGroup === "teens" && tripRequest.members.teens > 0) return true;
        //         if (ageGroup === "adults" && tripRequest.members.adults > 0) return true;
        //         if (ageGroup === "elders" && tripRequest.members.elders > 0) return true;
        //         return false;
        //     });
        // }
        // if (!ageGroupMatch) return acc;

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


//// هاد بدنا اياه
// export function pickTopLocations(tripRequest, scoredLocations) {
//     const sorted = [...scoredLocations].sort((a, b) => (b.score || 0) - (a.score || 0));

//     // 1) numPlaces override
//     if (tripRequest.numPlaces && Number(tripRequest.numPlaces) > 0) {
//         return sorted.slice(0, Number(tripRequest.numPlaces));
//     }

//     // 2) أيام الرحلة
//     const dayKeys = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

//     // 3) متوسط وقت زيارة مكان (بالساعات)
//     const avgPlaceHours = estimateAvgPlaceHours(sorted);

//     const ppd = tripRequest.placesPerDay || {};
//     let limit = 0;

//     for (const day of dayKeys) {
//         // إذا المستخدم كتب placesPerDay لليوم -> احترميه
//         const userVal = ppd[day];
//         if (userVal !== undefined && userVal !== null && userVal !== "") {
//             limit += Math.max(0, Number(userVal) || 0);
//             continue;
//         }

//         // غير هيك -> احسبي من وقت اليوم
//         const hours = getTripHoursForDay(tripRequest, day);
//         if (!hours || hours <= 0) continue;

//         let places = Math.floor(hours / avgPlaceHours);
//         if (places < 1) places = 1; // سياسة: أقل شي مكان واحد
//         limit += places;
//     }

//     if (limit <= 0) limit = Math.min(3, sorted.length);
//     return sorted.slice(0, limit);
// }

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

// function estimateAvgPlaceHours(locs) {
//     const times = locs
//         .map(l => Number(l.estimatedTime))
//         .filter(t => Number.isFinite(t) && t > 0);

//     if (!times.length) return 2;

//     const avg = times.reduce((a, b) => a + b, 0) / times.length;
//     return Math.min(4, Math.max(1, avg));
// }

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

//------------------------------


// applyTripTypeRules.js

// export function applyTripTypeRules(tripRequest, scoredLocations) {
//     const rules = TRIP_TYPE_RULES[tripRequest.tripType];

//     // إذا ما في قواعد لهذا النوع → نرجّع كل الأماكن
//     if (!rules) {
//         return {
//             dayPattern: [],
//             categorized: {},
//             all: scoredLocations,
//         };
//     }

//     const categorized = {};

//     // تجميع الأماكن حسب الفئات المطلوبة
//     rules.dayPattern.forEach(rule => {
//         rule.categories.forEach(cat => {
//             categorized[cat] = scoredLocations
//                 .filter(loc => loc.category === cat)
//                 .sort((a, b) => (b.score || 0) - (a.score || 0));
//         });
//     });

//     return {
//         dayPattern: rules.dayPattern,
//         categorized,
//         all: scoredLocations,
//     };
// }
// applyTripTypeRules.js
export function applyTripTypeRules(dayPattern, scoredLocations) {
    if (!Array.isArray(dayPattern) || dayPattern.length === 0) return {};

    const buckets = {};

    for (const rule of dayPattern) {
        for (const cat of rule.categories || []) {
            if (!buckets[cat]) buckets[cat] = [];
        }
    }

    // for (const loc of scoredLocations) {
    //     if (buckets[loc.category]) {
    //         buckets[loc.category].push(loc);
    //     }
    // }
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

// export function applyTripTypeRules(tripRequest, scoredLocations) {
//     const rules = TRIP_TYPE_RULES[tripRequest.tripType];
//     if (!rules) return {};

//     const buckets = {};

//     for (const rule of rules.dayPattern) {
//         for (const cat of rule.categories) {
//             buckets[cat] = [];
//         }
//     }

//     for (const loc of scoredLocations) {
//         if (buckets[loc.category]) {
//             buckets[loc.category].push(loc);
//         }
//     }

//     // ترتيب كل bucket حسب السكور
//     Object.keys(buckets).forEach((k) => {
//         buckets[k].sort((a, b) => b.score - a.score);
//     });

//     return buckets;
// }


// buildDailyItinerary.js
// export function buildDailyItinerary(tripRequest, preparedData) {
//     const { dayPattern, categorized, all } = preparedData;

//     const days = getDateStringsBetween(
//         tripRequest.startDate,
//         tripRequest.endDate
//     );

//     const usedLocationIds = new Set();
//     const dailyPlan = {};

//     days.forEach(day => {
//         dailyPlan[day] = {
//             places: [],
//             totalHours: 0,
//         };

//         const dayHoursLimit = getTripHoursForDay(tripRequest, day);
//         if (!dayHoursLimit) return;

//         // 1️⃣ نطبّق pattern اليوم
//         for (const rule of dayPattern) {
//             let added = 0;

//             for (const category of rule.categories) {
//                 const candidates = categorized[category] || [];

//                 for (const loc of candidates) {
//                     if (added >= rule.count) break;
//                     if (usedLocationIds.has(loc.id)) continue;
//                     if (!loc.suitableDays?.includes(day)) continue;

//                     const durHoursation = Number(loc.estimatedTime) || 0;
//                     if (dailyPlan[day].totalHours + durHoursation > dayHoursLimit) continue;

//                     dailyPlan[day].places.push(loc);
//                     dailyPlan[day].totalHours += durHoursation;
//                     usedLocationIds.add(loc.id);
//                     added++;
//                 }
//             }
//         }

//         // 2️⃣ إذا ضل وقت → نملأه بأعلى score من الباقي
//         for (const loc of all) {
//             if (usedLocationIds.has(loc.id)) continue;
//             if (!loc.suitableDays?.includes(day)) continue;

//             const durHoursation = Number(loc.estimatedTime) || 0;
//             if (dailyPlan[day].totalHours + durHoursation > dayHoursLimit) continue;

//             dailyPlan[day].places.push(loc);
//             dailyPlan[day].totalHours += durHoursation;
//             usedLocationIds.add(loc.id);
//         }
//     });

//     return dailyPlan;
// }
// buildPatternBasedDailyPlan.js



function findCentralStart(places) {
    let best = null;
    let bestTotal = Infinity;

    for (const p of places) {
        let total = 0;
        for (const other of places) {
            if (p.id !== other.id) {
                total += haversineDistance(p, other);
            }
        }

        if (total < bestTotal) {
            bestTotal = total;
            best = p;
        }
    }

    return best;
}


// export function buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scoredLocations) {
//     const days = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

//     const plan = {};
//     const remainingHours = {};
//     const usedPlaceIds = new Set();

//     // init
//     for (const day of days) {
//         plan[day] = { places: [], totalHours: 0 };
//         remainingHours[day] = getTripHoursForDay(tripRequest, day);
//     }

//     // 👇 احسبي "سقف أماكن" لكل يوم (مهم عشان ما ينعّب يوم 1 لحاله)
//     const avgPlace = estimateAvgPlaceHours(scoredLocations);
//     const maxPlacesPerDay = {};
//     const ppd = tripRequest.placesPerDay || {};

//     for (const day of days) {
//         const userVal = ppd?.[day];
//         if (userVal !== undefined && userVal !== null && userVal !== "") {
//             maxPlacesPerDay[day] = Math.max(0, Number(userVal) || 0);
//         } else {
//             const hours = remainingHours[day] || 0;
//             // سياسة بسيطة: كم مكان بقدر ضمن ساعات اليوم
//             maxPlacesPerDay[day] = hours > 0 ? Math.max(1, Math.floor(hours / avgPlace)) : 0;
//         }
//     }


//     // 1) PATTERN: لكل يوم، طبّق القواعد مع count
//     for (const day of days) {
//         let remaining = remainingHours[day];

//         if (!remaining || remaining <= 0) continue;

//         for (const rule of (Array.isArray(dayPattern) ? dayPattern : [])) {
//             const need = Math.max(0, Number(rule?.count) || 0);
//             if (!need) continue;

//             let added = 0;
//             const cats = Array.isArray(rule?.categories) ? rule.categories : [];

//             // نحاول نضيف need أماكن من أي category ضمن rule.categories
//             while (added < need) {
//                 if (plan[day].places.length >= (maxPlacesPerDay[day] || 0)) break;

//                 let picked = null;

//                 for (const cat of cats) {
//                     const bucket = categorized?.[cat] || [];
//                     const candidate = bucket.find((p) => {
//                         if (!p) return false;
//                         if (usedPlaceIds.has(p.id)) return false;
//                         if (!p.suitableDays?.includes(day)) return false;
//                         if ((Number(p.estimatedTime) || 0) > remaining) return false;
//                         return true;
//                     });

//                     if (candidate) {
//                         picked = candidate;
//                         break;
//                     }
//                 }

//                 // ما لقينا أي مكان مناسب من كل الفئات
//                 if (!picked) break;

//                 plan[day].places.push(picked);
//                 plan[day].totalHours += Number(picked.estimatedTime) || 0;
//                 remaining -= Number(picked.estimatedTime) || 0;
//                 usedPlaceIds.add(picked.id);
//                 added++;
//             }
//         }

//         remainingHours[day] = remaining;
//     }

//     // 2) FALLBACK: عبّي باقي الوقت من أعلى scoredLocations
//     const unusedPlaces = (Array.isArray(scoredLocations) ? scoredLocations : [])
//         .filter((p) => p && !usedPlaceIds.has(p.id))
//         .sort((a, b) => (b.score || 0) - (a.score || 0));

//     for (const day of days) {
//         let remaining = remainingHours[day];
//         if (!remaining || remaining <= 0) continue;

//         const cap = maxPlacesPerDay[day] || 0;
//         if (cap && plan[day].places.length >= cap) continue;

//         for (const loc of unusedPlaces) {
//             if (cap && plan[day].places.length >= cap) break;
//             if (usedPlaceIds.has(loc.id)) continue;
//             if (!loc.suitableDays?.includes(day)) continue;

//             const durHours = Number(loc.estimatedTime) || 0;
//             if (durHours <= 0) continue;
//             if (durHours > remaining) continue;

//             plan[day].places.push(loc);
//             plan[day].totalHours += durHours;
//             remaining -= durHours;
//             usedPlaceIds.add(loc.id);
//         }

//         remainingHours[day] = remaining;
//     }

//     return plan;
// }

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


            // for (let k = 0; k < need; k++) {
            //     const durHours = Number(picked.estimatedTime) || 0;
            //     if ((maxPlacesPerDay[day] || 0) && plan[day].places.length >= maxPlacesPerDay[day]) break;

            //     const picked = pickNextFromCats(day, cats);
            //     if (!picked) break;

            //     plan[day].places.push(picked);
            //     plan[day].totalHours += durHours;
            //     remainingHours[day] -= durHours;
            //     usedPlaceIds.add(picked.id);
            // }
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


// export function buildPatternBasedDailyPlan(tripRequest, categorized, scoredLocations) {
//     const days = getDateStringsBetween(tripRequest.startDate, tripRequest.endDate);

//     const plan = {};
//     const remainingHours = {};
//     const usedPlaceIds = new Set();

//     // تهيئة الأيام
//     days.forEach((day) => {
//         plan[day] = { places: [], totalHours: 0 };
//         remainingHours[day] = getTripHoursForDay(tripRequest, day);
//     });

//     // 🔁 نوزّع حسب النوع أولاً (هذا الفرق الجوهري)
//     for (const [category, places] of Object.entries(categorized)) {
//         if (!places || places.length === 0) continue;

//         let placeIndex = 0;

//         for (const day of days) {
//             if (placeIndex >= places.length) break;

//             const candidate = places.find(
//                 (p, idx) =>
//                     idx >= placeIndex &&
//                     p.suitableDays?.includes(day) &&
//                     p.estimatedTime <= remainingHours[day]
//             );

//             if (!candidate) continue;

//             plan[day].places.push(candidate);
//             plan[day].totalHours += candidate.estimatedTime;
//             remainingHours[day] -= candidate.estimatedTime;
//             usedPlaceIds.add(candidate.id); // ✅ مهم
//             placeIndex++;

//         }
//     }

//     // بعد التوزيع الأساسي
//     //const allPlaces = Object.values(categorized).flat();
//     const allPlaces = scoredLocations;


//     // الأماكن اللي ما استُخدمت
//     const unusedPlaces = allPlaces
//         .filter((p) => !usedPlaceIds.has(p.id))
//         .sort((a, b) => b.score - a.score);

//     /* هذا اللوج رح يقولك:
// هل فعلًا في أماكن غير مستخدمة؟
// كم مدتها؟
// لأي أيام بتنفع؟*/
//     console.log(
//         "🟠 Fallback unused places:",
//         unusedPlaces.map(p => ({
//             name: p.name,
//             time: p.estimatedTime,
//             days: p.suitableDays
//         }))
//     );


//     for (const day of days) {

//         let remaining = remainingHours[day];
//         console.log(
//             `📅 Fallback check for day ${day}, remaining hours: ${remaining}`
//         );


//         for (const loc of unusedPlaces) {
//             if (
//                 usedPlaceIds.has(loc.id) ||
//                 !loc.suitableDays?.includes(day) ||
//                 loc.estimatedTime > remaining
//             ) {
//                 continue;
//             }

//             console.log(
//                 "🟢 Adding via fallback:",
//                 loc.name,
//                 "to day",
//                 day,
//                 "| time:",
//                 loc.estimatedTime
//             );

//             plan[day].places.push(loc);
//             plan[day].totalHours += loc.estimatedTime;
//             remaining -= loc.estimatedTime;
//             usedPlaceIds.add(loc.id); // ⭐

//         }

//         remainingHours[day] = remaining;
//     }


//     return plan;
// }


// export function runTripEngine(tripRequest, allLocations = LOCATIONS) {
//     const filtered = filterLocations(tripRequest, allLocations);
//     const scored = scoreLocations(tripRequest, filtered);
//     //const selected = pickTopLocations(tripRequest, scored);

//     const categorized = applyTripTypeRules(tripRequest, scored);
//     const dailyPlan = buildPatternBasedDailyPlan(tripRequest, categorized, scored);

//     return {
//         allCandidates: filtered,
//         scoredCandidates: scored,
//         //selected, // هدول اللي فعليًا رح تبني منهم خطة الرحلة
//         dailyPlan,
//     };
// }

export function runTripEngine(tripRequest, allLocations, dayPattern = []) {
    const safeLocations = Array.isArray(allLocations) ? allLocations : [];

    const filtered = filterLocations(tripRequest, safeLocations);
    const scored = scoreLocations(tripRequest, filtered);

    //const categorized = applyTripTypeRules(tripRequest, scored);\
    const categorized = applyTripTypeRules(dayPattern, scored);
    const dailyPlan = buildPatternBasedDailyPlan(tripRequest, dayPattern, categorized, scored);



    return {
        allCandidates: filtered,
        scoredCandidates: scored,
        dailyPlan,
    };
}
