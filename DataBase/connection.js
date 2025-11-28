const { Pool } = require("pg");

// pool contains the database connection configuration (username, password, host, port, database name
const pool = new Pool({
    connectionString: "postgresql://postgres:EqiyVQOtbHiabOwYFLSWjHfHVtsnNWsG@maglev.proxy.rlwy.net:56205/TripPlanningApp",
    ssl: { rejectUnauthorized: false }
});
module.exports = pool;