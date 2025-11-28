const pool = require("./connection");

// This query returns the current date and time from the server
pool.query("SELECT NOW()", (err, result) => {
    if (err) {
        console.error("Database connection failed", err);
    } else {
        console.log("Connected to PostgreSQL", result.rows[0]);
    }
    // This closes the PostgreSQL connection
    pool.end();
});