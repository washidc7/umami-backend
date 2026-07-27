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
 * @param {object} filters  - Optional: { country, browser, os, device, path, referrer, hostname }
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
 * @param {object} filters  - Optional: { hostname, country, browser, os, device, path, referrer }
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
 * @param {string} hostname - Optional: filter by subdomain e.g. 'a1.mywebsite.com'
 */
async function getSessions(websiteId, days = 30, page = 1, pageSize = 20, hostname) {
  const { startAt, endAt } = getDateRange(days);

  const params = { startAt, endAt, page, pageSize };
  if (hostname) params.hostname = hostname;

  return umamiGet(`/api/websites/${websiteId}/sessions`, params);
}

/**
 * Get detailed metrics with bounce rate and time data.
 * @param {string} websiteId
 * @param {string} type
 * @param {number} days
 * @param {string} hostname - Optional: filter by subdomain e.g. 'a1.mywebsite.com'
 */
async function getMetricsExpanded(websiteId, type = "browser", days = 30, hostname) {
  const { startAt, endAt } = getDateRange(days);

  const params = { startAt, endAt, type };
  if (hostname) params.hostname = hostname;

  return umamiGet(`/api/websites/${websiteId}/metrics/expanded`, params);
}

/**
 * Get custom event counts over time.
 * @param {string} websiteId
 * @param {number} days
 * @param {string} unit
 * @param {string} hostname - Optional: filter by subdomain e.g. 'a1.mywebsite.com'
 */
async function getEventSeries(websiteId, days = 30, unit = "day", hostname) {
  const { startAt, endAt } = getDateRange(days);

  const params = { startAt, endAt, unit };
  if (hostname) params.hostname = hostname;

  return umamiGet(`/api/websites/${websiteId}/events/series`, params);
}

/**
 * Get all activities for a specific user using Umami's `distinctId` filter.
 *
 * PREREQUISITE (frontend):
 *   At login → await identifyUser(userId)  then  trackEvent(...)
 *   This ensures distinctId is attached to all events in that session.
 *
 * DATE RANGE PRIORITY:
 *   1. If customStartAt + customEndAt are provided → use them directly (exact range).
 *   2. Otherwise → calculate from `days` (last N days from now).
 *   This means you can fetch only "last 2 days" or "1 July–5 July" without
 *   pulling months of historical data.
 *
 * @param {string} websiteId
 * @param {string} userId        - The distinctId set via umami.identify() at login
 * @param {number} days          - Look-back window in days (default 90) — used only if no custom dates
 * @param {number} page          - Page number (default 1)
 * @param {number} pageSize      - Results per page (default 20)
 * @param {string} userPropKey   - Custom property key holding userId (default 'user')
 * @param {string[]|null} eventNames - Specific event names to search (auto-discovers if null)
 * @param {string|null} customStartAt - Epoch ms string for range start (overrides days)
 * @param {string|null} customEndAt   - Epoch ms string for range end (overrides days)
 */
async function getUserActivity(
  websiteId,
  userId,
  days          = 90,
  page          = 1,
  pageSize      = 20,
  userPropKey   = "user",
  eventNames    = null,
  customStartAt = null,
  customEndAt   = null,
) {
  // ── Date Range Resolution ─────────────────────────────────────────────────
  // Custom dates take priority → avoids fetching months of unwanted history.
  const { startAt, endAt } = (customStartAt && customEndAt)
    ? { startAt: String(customStartAt), endAt: String(customEndAt) }
    : getDateRange(days);

  // ── Step 1: Resolve which event names to search ───────────────────────────────
  let resolvedEventNames = eventNames;

  if (!resolvedEventNames || resolvedEventNames.length === 0) {
    // Auto-discover via metrics?type=event → [{ x: "Logout", y: 45 }, ...]
    const metricsData = await umamiGet(
      `/api/websites/${websiteId}/metrics`,
      { startAt, endAt, type: "event" },
    ).catch(() => []);

    const rows = Array.isArray(metricsData) ? metricsData : metricsData?.data ?? [];
    resolvedEventNames = rows.map((row) => row.x).filter(Boolean);

    if (resolvedEventNames.length === 0) {
      return { userId, page, pageSize, totalCount: 0, lookbackDays: days, activities: [] };
    }
  }

  // ── Step 2: Fetch each event type in parallel (100 records each) ──────────────
  const results = await Promise.all(
    resolvedEventNames.map((eventName) =>
      umamiGet(`/api/websites/${websiteId}/event-data-pivot`, {
        startAt, endAt, eventName, pageSize: 100,
      }).catch(() => ({ data: [] })),
    ),
  );

  // ── Step 3: Combine + filter by userId custom property ────────────────────────
  let allRecords = [];
  results.forEach((r) => { allRecords = allRecords.concat(r?.data ?? []); });

  const matched = allRecords.filter((record) => {
    const keys = record.propertyKeys   ?? [];
    const vals = record.propertyValues ?? [];
    const idx  = keys.indexOf(userPropKey);
    return idx !== -1 && vals[idx] === userId;
  });

  matched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // ── Step 4: Paginate + shape ──────────────────────────────────────────────────
  const start     = (page - 1) * pageSize;
  const paginated = matched.slice(start, start + pageSize);

  const activities = paginated.map((record) => {
    const keys = record.propertyKeys   ?? [];
    const vals = record.propertyValues ?? [];
    const properties = {};
    keys.forEach((k, i) => { properties[k] = vals[i]; });

    return {
      eventId:   record.eventId,
      sessionId: record.sessionId,
      eventName: record.eventName,
      createdAt: record.createdAt,
      properties,
    };
  });

  return {
    userId,
    page,
    pageSize,
    totalCount:    matched.length,
    lookbackDays:  days,
    searchedEvents: resolvedEventNames,
    activities,
  };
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
  getUserActivity,
};
