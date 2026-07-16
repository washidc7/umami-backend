const { umamiGet } = require("./umamiClient.service");

// ── Helper ──────────────────────────────────────────────────────────────────

/**
 * Returns startAt and endAt timestamps for the last N days.
 * @param {number} days
 */
function getDateRange(days = 30) {
  const endAt = Date.now();
  const startAt = endAt - days * 24 * 60 * 60 * 1000;
  return { startAt: String(startAt), endAt: String(endAt) };
}

// ── Service Methods ─────────────────────────────────────────────────────────

/**
 * Get all websites tracked by this Umami instance.
 */
async function getWebsites() {
  return umamiGet("/api/websites");
}

/**
 * Get summary stats for a website.
 * @param {string} websiteId
 * @param {number} days
 * @param {object} filters  - Optional: { country, browser, os, device, path, referrer }
 */
async function getStats(websiteId, days = 30, filters = {}) {
  const { startAt, endAt } = getDateRange(days);
  return umamiGet(`/api/websites/${websiteId}/stats`, {
    startAt,
    endAt,
    ...filters,
  });
}

/**
 * Get time-series pageviews and sessions.
 * @param {string} websiteId
 * @param {number} days
 * @param {string} unit     - 'minute' | 'hour' | 'day' | 'month' | 'year'
 * @param {string} timezone - e.g. 'Asia/Kolkata'
 */
async function getPageviews(
  websiteId,
  days = 30,
  unit = "day",
  timezone = "Asia/Kolkata",
  hostname,
) {
  const { startAt, endAt } = getDateRange(days);

  const params = {
    startAt,
    endAt,
    unit,
    timezone,
  };

  // hostname filter
  if (hostname) {
    params.hostname = hostname;
  }

  return umamiGet(`/api/websites/${websiteId}/pageviews`, params);
}

/**
 * Get metric breakdown (browser, country, device, etc.)
 * @param {string} websiteId
 * @param {string} type     - 'browser'|'os'|'device'|'country'|'city'|'language'|'referrer'|'path'|'screen'|'event'
 * @param {number} days
 * @param {object} filters
 */
async function getMetrics(
  websiteId,
  type = "browser",
  days = 30,
  filters = {},
) {
  const { startAt, endAt } = getDateRange(days);
  return umamiGet(`/api/websites/${websiteId}/metrics`, {
    startAt,
    endAt,
    type,
    ...filters,
  });
}

/**
 * Get count of visitors currently active (last 5 minutes).
 * @param {string} websiteId
 */
async function getActiveVisitors(websiteId) {
  return umamiGet(`/api/websites/${websiteId}/active`);
}

/**
 * Get paginated sessions list.
 * @param {string} websiteId
 * @param {number} days
 * @param {number} page
 * @param {number} pageSize
 */
async function getSessions(websiteId, days = 30, page = 1, pageSize = 20) {
  const { startAt, endAt } = getDateRange(days);
  return umamiGet(`/api/websites/${websiteId}/sessions`, {
    startAt,
    endAt,
    page,
    pageSize,
  });
}

/**
 * Get detailed metrics with bounce rate and time data.
 * @param {string} websiteId
 * @param {string} type
 * @param {number} days
 */
async function getMetricsExpanded(websiteId, type = "browser", days = 30) {
  const { startAt, endAt } = getDateRange(days);
  return umamiGet(`/api/websites/${websiteId}/metrics/expanded`, {
    startAt,
    endAt,
    type,
  });
}

/**
 * Get custom event counts over time.
 * @param {string} websiteId
 * @param {number} days
 * @param {string} unit
 */
async function getEventSeries(websiteId, days = 30, unit = "day") {
  const { startAt, endAt } = getDateRange(days);
  return umamiGet(`/api/websites/${websiteId}/events/series`, {
    startAt,
    endAt,
    unit,
  });
}

module.exports = {
  getWebsites,
  getStats,
  getPageviews,
  getMetrics,
  getActiveVisitors,
  getSessions,
  getMetricsExpanded,
  getEventSeries,
};
