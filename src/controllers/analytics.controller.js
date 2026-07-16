const analyticsService = require("../services/analytics.service");

// ── Websites ─────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/websites
 * Returns all websites tracked on this Umami instance.
 */
async function getWebsites(req, res) {
  const data = await analyticsService.getWebsites();
  res.json({ success: true, data });
}

// ── Stats ────────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/stats/:websiteId
 * Query params: days (default 30), country, browser, os, device, path, referrer
 */
async function getStats(req, res) {
  const { websiteId } = req.params;
  const { days = 30, ...filters } = req.query;

  const data = await analyticsService.getStats(
    websiteId,
    Number(days),
    filters,
  );
  res.json({ success: true, data });
}

// ── Pageviews ────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/pageviews/:websiteId
 * Query params: days (default 30), unit (default 'day'), timezone (default 'Asia/Kolkata')
 */
async function getPageviews(req, res) {
  const { websiteId } = req.params;

  const {
    days = 30,
    unit = "day",
    timezone = "Asia/Kolkata",
    hostname,
  } = req.query;
  console.log("hotsname", hostname);
  const data = await analyticsService.getPageviews(
    websiteId,
    Number(days),
    unit,
    timezone,
    hostname,
  );

  res.json({ success: true, data });
}

// ── Metrics ──────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/metrics/:websiteId
 * Query params: type (default 'browser'), days (default 30), + any filter params
 */
async function getMetrics(req, res) {
  const { websiteId } = req.params;
  const { days = 30, type = "browser", ...filters } = req.query;

  const data = await analyticsService.getMetrics(
    websiteId,
    type,
    Number(days),
    filters,
  );
  res.json({ success: true, data });
}

/**
 * GET /api/analytics/metrics/:websiteId/expanded
 * Returns detailed metrics with bounce rate and time on page.
 * Query params: type (default 'browser'), days (default 30)
 */
async function getMetricsExpanded(req, res) {
  const { websiteId } = req.params;
  const { days = 30, type = "browser" } = req.query;

  const data = await analyticsService.getMetricsExpanded(
    websiteId,
    type,
    Number(days),
  );
  res.json({ success: true, data });
}

// ── Active Visitors ──────────────────────────────────────────────────────────

/**
 * GET /api/analytics/active/:websiteId
 * Returns count of visitors in the last 5 minutes.
 */
async function getActiveVisitors(req, res) {
  const { websiteId } = req.params;

  const data = await analyticsService.getActiveVisitors(websiteId);
  res.json({ success: true, data });
}

// ── Sessions ─────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/sessions/:websiteId
 * Query params: days (default 30), page (default 1), pageSize (default 20)
 */
async function getSessions(req, res) {
  const { websiteId } = req.params;
  const { days = 30, page = 1, pageSize = 20 } = req.query;

  const data = await analyticsService.getSessions(
    websiteId,
    Number(days),
    Number(page),
    Number(pageSize),
  );
  res.json({ success: true, data });
}

// ── Events ───────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/events/:websiteId
 * Query params: days (default 30), unit (default 'day')
 */
async function getEventSeries(req, res) {
  const { websiteId } = req.params;
  const { days = 30, unit = "day" } = req.query;

  const data = await analyticsService.getEventSeries(
    websiteId,
    Number(days),
    unit,
  );
  res.json({ success: true, data });
}

module.exports = {
  getWebsites,
  getStats,
  getPageviews,
  getMetrics,
  getMetricsExpanded,
  getActiveVisitors,
  getSessions,
  getEventSeries,
};
