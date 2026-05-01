const pool = require('./db');

async function getAvailableLands() {
    try {
        const queryText = 'SELECT * FROM lands WHERE status = $1';
        const values = ['Available'];

        const res = await pool.query(queryText, values);
        
        console.log("--- Available Lands in Jamaica ---");
        console.table(res.rows); // This prints the data in a nice table in your console
    } catch (err) {
        console.error("Error executing query", err.stack);
    } finally {
        pool.end(); // Close the connection
    }
}

getAvailableLands();