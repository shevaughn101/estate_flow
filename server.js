const express = require('express');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// --- AI TREATMENT LOGIC ---
// This handles the "logic" of how we treat information before it hits the DB
function simulatedAIEvaluation(parish, price, size) {
    const pricePerAcre = price / size;
    let insight = "";
    let investmentScore = 70;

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
    res.send('EstateFlow AI API is running successfully!');
});

// GET all lands
app.get('/api/lands', async (req, res) => {
    try {
        const allLands = await pool.query('SELECT * FROM lands ORDER BY created_at DESC');
        res.json(allLands.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error fetching lands" });
    }
});

// POST a new land (With AI Treatment)
app.post('/api/lands', async (req, res) => {
    try {
        const { title, location, parish, size, price, agent_id } = req.body;

        if (!title || !price || !parish || !size) {
            return res.status(400).json({ error: "Missing required fields." });
        }

        // Apply Treatment
        const aiAnalysis = simulatedAIEvaluation(parish, price, size);
        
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
        console.error(err.message);
        res.status(500).json({ error: "Failed to create listing" });
    }
});

app.delete('/api/lands/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM lands WHERE id = $1', [id]);
        res.json({ message: "Property was deleted successfully!" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 EstateFlow AI Backend live on http://localhost:${PORT}`);
});