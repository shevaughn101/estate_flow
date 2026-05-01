# EstateFlow AI Backend

A polished real estate API and dashboard for Jamaican property listings, built with Node.js, PostgreSQL, Express, and Tailwind CSS.

## Project Overview

EstateFlow provides:
- A PostgreSQL-backed listings API for `lands`, `agents`, and `investments`
- A modern static dashboard served by Express from `frontend/index.html`
- AI-style property notes and insight for portfolio-ready presentation

## Key Features

- Real estate listing management via `GET /api/lands` and `POST /api/lands`
- Browser dashboard with responsive listing cards and JMD pricing
- PostgreSQL identity-based primary keys for safe insert operations
- Static dashboard served at the application root

## Setup

1. Copy environment variables into a `.env` file using `.env.example`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend:
   ```bash
   npm start
   ```
4. Open the dashboard at:
   ```
   http://localhost:3000
   ```

## API Documentation

| Endpoint | Method | Description | Request Body | Response |
|---|---|---|---|---|
| `/api/lands` | GET | Retrieve all land listings | N/A | Array of land objects |
| `/api/lands` | POST | Create a new property listing | `{ title, location, parish, size, price, agent_id }` | Created land object plus AI score |

### POST Request Body Example

```json
{
  "title": "Mountain View Lot",
  "location": "Waldreston",
  "parish": "Manchester",
  "size": 10,
  "price": 1200000,
  "agent_id": 0
}
```

### Sample POST Response

```json
{
  "property": {
    "id": 1,
    "title": "Mountain View Lot",
    "location": "Waldreston",
    "parish": "Manchester",
    "size": 10,
    "price": 1200000,
    "currency": "USD",
    "status": "AI Note: Excellent value for the Manchester area.",
    "created_at": "2026-04-30T12:34:56.789Z",
    "agent_id": 0
  },
  "ai_score": 85,
  "ai_recommendation": "Excellent value for the Manchester area."
}
```

## Frontend Dashboard

The `frontend` folder contains a Tailwind CSS-powered single-page dashboard that:
- Displays land listings in a responsive card grid
- Highlights parish, price in JMD, location, and AI notes
- Loads data from `/api/lands`

## Scraper

The `scraper/scraper.py` file is available for extracting property listings and converting price strings into clean numeric values for this API.

## Environment Variables

Use `.env.example` as a template for local development:

```text
DB_USER=your_db_username
DB_HOST=localhost
DB_NAME=estateflow
DB_PASSWORD=your_db_password
DB_PORT=5432
PORT=3000
```

## Portfolio Notes

This repository demonstrates a full-stack real estate solution with:
- backend API development
- database schema design
- interactive frontend dashboard
- deployment-ready documentation

Visit `http://localhost:3000` after starting the server to view the dashboard.
