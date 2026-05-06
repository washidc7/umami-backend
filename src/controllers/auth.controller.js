const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/env');

/**
 * POST /api/auth/login
 *
 * The frontend logs into THIS backend using a shared secret / API key.
 * On success, receives a JWT to use on all subsequent analytics requests.
 *
 * This keeps the Umami credentials 100% server-side.
 */
function login(req, res) {
  const { apiKey } = req.body;

  // Simple API key check — set your key in .env as API_KEY
  const validApiKey = process.env.API_KEY || 'changeme';

  if (!apiKey || apiKey !== validApiKey) {
    return res.status(401).json({
      success: false,
      message: 'Invalid API key',
    });
  }

  const token = jwt.sign(
    { client: 'analytics-dashboard' },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );

  res.json({
    success: true,
    token,
    expiresIn: jwtConfig.expiresIn,
  });
}

module.exports = { login };
