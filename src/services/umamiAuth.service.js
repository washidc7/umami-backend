const axios = require('axios');
const { umami } = require('../config/env');

// Cached token state — lives in memory for the process lifetime
let cachedToken = null;
let tokenExpiry  = null;

/**
 * Returns a valid Umami Bearer token.
 * Re-authenticates automatically when the token has expired.
 */
async function getToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }
  return refreshToken();
}

async function refreshToken() {
  const response = await axios.post(`${umami.baseUrl}/api/auth/login`, {
    username: umami.username,
    password: umami.password,
  });

  cachedToken = response.data.token;
  // Umami tokens are valid for 24h — we refresh after 23h to be safe
  tokenExpiry = Date.now() + 23 * 60 * 60 * 1000;

  console.log('[UmamiAuth] Token refreshed successfully');
  return cachedToken;
}

module.exports = { getToken };
