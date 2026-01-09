// app/tripRules.js
export const TRIP_TYPE_RULES = {
    Historical: {
        dayPattern: [
            { categories: ["landmark", "historic_area"], count: 1 },
            { categories: ["museum"], count: 1 },
            { categories: ["restaurant", "cafe"], count: 1 },
        ],
    },

    Entertainment: {
        dayPattern: [
            { categories: ["park", "amusement", "activity"], count: 1 },
            { categories: ["restaurant", "cafe"], count: 1 },
            { categories: ["landmark", "cultural_center"], count: 1 },
        ],
    },

    Family: {
        dayPattern: [
            { categories: ["park", "zoo", "kids_activity"], count: 1 },
            { categories: ["restaurant"], count: 1 },
            { categories: ["open_area", "landmark"], count: 1 },
        ],
    },
};
