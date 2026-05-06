const axios = require('axios');
const { umami } = require('../config/env');
const { getToken } = require('./umamiAuth.service');

/**
 * Makes an authenticated GET request to the Umami API.
 * @param {string} path     - API path e.g. '/api/websites'
 * @param {object} params   - Query parameters
 */
async function umamiGet(path, params = {}) {
  const token = await getToken();

  const response = await axios.get(`${umami.baseUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });

  return response.data;
}

/**
 * Makes an authenticated POST request to the Umami API.
 * @param {string} path   - API path
 * @param {object} body   - Request body
 */
async function umamiPost(path, body = {}) {
  const token = await getToken();

  const response = await axios.post(`${umami.baseUrl}${path}`, body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

module.exports = { umamiGet, umamiPost };
