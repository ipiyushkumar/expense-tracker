/**
 * @file server.js
 * @description Express.js application entry point for the Expense Tracker API.
 *
 * Responsibilities:
 * - Loads environment variables from .env via dotenv
 * - Configures Express middleware (CORS, JSON body parsing)
 * - Mounts the /api/expenses router
 * - Serves the compiled React frontend as static files in production
 * - Connects to MongoDB via Mongoose and starts the HTTP server
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load .env variables into process.env before anything else
dotenv.config();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────

/** Allow cross-origin requests during development (frontend on :5173, API on :5000) */
app.use(cors());

/** Parse incoming JSON request bodies */
app.use(express.json());

// ─── API Routes ────────────────────────────────────────────────────────────────

/** All /api/expenses/* routes handled by the expenses router */
app.use('/api/expenses', require('./routes/expenses'));

/** Simple health check endpoint — useful for Cloud Run startup probes */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Static Frontend (Production) ─────────────────────────────────────────────

/**
 * In production (NODE_ENV=production), Express serves the compiled
 * React bundle from frontend/dist. The catch-all sends index.html for
 * any non-API route so React Router (if used) can handle client-side navigation.
 */
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// ─── Database + Server Boot ────────────────────────────────────────────────────

const PORT        = process.env.PORT         || 5000;
const MONGODB_URI = process.env.MONGODB_URI  || 'mongodb://localhost:27017/expense-tracker';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // Exit non-zero so container orchestrators can restart
  });
