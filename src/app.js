require('express-async-errors');
const express = require('express');
const cors    = require('cors');
const { port, corsOrigin } = require('./config/env');

const authRoutes      = require('./routes/auth.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// ── Global Middlewares ───────────────────────────────────────────────────────
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/analytics', analyticsRoutes);

// ── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Global Error Handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────────────────────
app.listen(port, () => {
  console.log(`\n🚀 Umami Analytics Backend running on http://localhost:${port}`);
  console.log(`   Health check → http://localhost:${port}/health\n`);
});
