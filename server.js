const express = require('express');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// Logger for real-time monitoring
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} to ${req.url}`);
    next();
});

// --- AI TREATMENT LOGIC ---
function simulatedAIEvaluation(parish, price, size) {
    const pricePerAcre = price / size;
    let insight = "";
    let investmentScore = 70;

    // Manchester-specific logic (Local context)
    if (parish.toLowerCase() === 'manchester') {
        if (pricePerAcre > 15000000) {
            insight = "Price is above average for Manchester. High-end or overpriced.";
            investmentScore = 55;
        } else {
            insight = "Excellent value for the Manchester area.";
            investmentScore = 85;
        }
    } else {
        insight = "Market data limited for this parish. Evaluation pending.";
    }

    return { insight, investmentScore };
}

// --- ROUTES ---

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// GET all lands
app.get('/api/lands', async (req, res) => {
    try {
        const allLands = await pool.query('SELECT * FROM lands ORDER BY created_at DESC');
        res.json(allLands.rows);
    } catch (err) {
        console.error("GET Error:", err.message);
        res.status(500).json({ error: "Server error fetching lands" });
    }
});

// POST a new land (With Auto-ID handling)
app.post('/api/lands', async (req, res) => {
    try {
        const { title, location, parish, size, price, agent_id } = req.body;

        if (!title || !price || !parish || !size) {
            return res.status(400).json({ error: "Missing required fields." });
        }

        // Apply Logic Treatment
        const aiAnalysis = simulatedAIEvaluation(parish, price, size);
        
        // We do NOT insert 'id' here; PostgreSQL handles it now
        const newLand = await pool.query(
            "INSERT INTO lands (title, location, parish, size, price, agent_id, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
            [title, location, parish, size, price, agent_id, `AI Note: ${aiAnalysis.insight}`]
        );

        res.status(201).json({
            property: newLand.rows[0],
            ai_score: aiAnalysis.investmentScore,
            ai_recommendation: aiAnalysis.insight
        });

    } catch (err) {
        console.error("--- DATABASE ERROR ---");
        console.error("Message:", err.message);
        console.error("Detail:", err.detail);
        
        res.status(500).json({ 
            error: "Failed to create listing", 
            db_detail: err.detail || err.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 EstateFlow AI Backend live on http://localhost:${PORT}`);
});