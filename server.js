const express = require('express');
const pool = require('./db'); // This imports your pgAdmin connection
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies (essential for POST requests)
app.use(express.json());

// --- ROUTES ---

// 1. Health Check (To see if the API is alive)
app.get('/', (req, res) => {
    res.send('EstateFlow AI API is running successfully!');
});

// 2. GET all lands (Read)
app.get('/api/lands', async (req, res) => {
    try {
        const allLands = await pool.query('SELECT * FROM lands ORDER BY created_at DESC');
        res.json(allLands.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error fetching lands" });
    }
});

// 3. GET lands by Parish (Filtered Read)
// Example: http://localhost:3000/api/lands/Manchester
app.get('/api/lands/parish/:parish_name', async (req, res) => {
    try {
        const { parish_name } = req.params;
        const result = await pool.query('SELECT * FROM lands WHERE parish = $1', [parish_name]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: `No properties found in ${parish_name}` });
        }
        
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

// 4. POST a new land (Create)
app.post('/api/lands', async (req, res) => {
    try {
        const { title, location, parish, size, price, agent_id } = req.body;

        // Validation: Ensure required fields are present
        if (!title || !price || !parish) {
            return res.status(400).json({ error: "Missing required fields: title, price, and parish are mandatory." });
        }

        const newLand = await pool.query(
            "INSERT INTO lands (title, location, parish, size, price, agent_id, status) VALUES ($1, $2, $3, $4, $5, $6, 'Available') RETURNING *",
            [title, location, parish, size, price, agent_id]
        );

        res.status(201).json(newLand.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to create listing" });
    }
});

// 5. DELETE a listing (Delete)
app.delete('/api/lands/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deleteLand = await pool.query('DELETE FROM lands WHERE id = $1', [id]);
        
        if (deleteLand.rowCount === 0) {
            return res.status(404).json({ error: "Property not found" });
        }

        res.json({ message: "Property was deleted successfully!" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`\n🚀 EstateFlow AI Backend is live!`);
    console.log(`📡 Listening on: http://localhost:${PORT}`);
    console.log(`✅ Press Ctrl+C to stop the server\n`);
});