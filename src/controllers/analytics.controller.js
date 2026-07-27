const analyticsService = require("../services/analytics.service");

// ── User Activity ─────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/user-activity/:websiteId/:userId
 *
 * Query params:
 *   days        {number} - Look-back window in days (default: 90)
 *   page        {number} - Page number (default: 1)
 *   pageSize    {number} - Results per page (default: 20)
 *   userPropKey {string} - Custom property key holding userId (default: 'user')
 *   eventNames  {string} - Comma-separated event names (optional — auto-discovers if not given)
 *   startAt     {number} - Epoch ms — exact range start
 *   endAt       {number} - Epoch ms — exact range end
 *   from        {string} - Human date YYYY-MM-DD — range start (IST midnight). Overrides startAt/days.
 *   to          {string} - Human date YYYY-MM-DD — range end   (IST 23:59:59). Overrides endAt/days.
 *
 * DATE PRIORITY (highest → lowest):
 *   1. from + to   (human readable, e.g. ?from=2026-07-15&to=2026-07-19)
 *   2. startAt + endAt  (epoch ms, e.g. ?startAt=1784140200000&endAt=1784572199000)
 *   3. days        (relative, e.g. ?days=7)
 *
 * Examples:
 *   ?from=2026-07-15&to=2026-07-19   → 15 July to 19 July (IST)
 *   ?days=2                           → last 2 days
 *   ?startAt=1784140200000&endAt=1784572199000  → epoch ms range
 */
async function getUserActivity(req, res) {
  const { websiteId, userId } = req.params;
  const {
    days        = 90,
    page        = 1,
    pageSize    = 20,
    userPropKey = "user",
    eventNames,
    startAt,
    endAt,
    from,
    to,
  } = req.query;

  if (!userId || userId.trim() === "") {
    return res.status(400).json({ success: false, message: "userId is required." });
  }

  // ── Validation: from aur to dono saath chahiye ────────────────────────────
  if ((from && !to) || (!from && to)) {
    return res.status(400).json({
      success: false,
      message: "Both 'from' and 'to' must be provided together. Format: YYYY-MM-DD",
    });
  }

  // ── Validation: startAt aur endAt dono saath chahiye ─────────────────────
  if ((startAt && !endAt) || (!startAt && endAt)) {
    return res.status(400).json({
      success: false,
      message: "Both 'startAt' and 'endAt' must be provided together.",
    });
  }

  // ── Date Resolution: from/to → epoch ms ──────────────────────────────────
  // from/to highest priority, phir startAt/endAt, phir days
  let resolvedStartAt = null;
  let resolvedEndAt   = null;

  if (from && to) {
    // "2026-07-15" → 15 July 2026 00:00:00 IST (UTC+5:30)
    const startDate = new Date(`${from}T00:00:00+05:30`);
    const endDate   = new Date(`${to}T23:59:59+05:30`);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD (e.g. 2026-07-15).",
      });
    }

    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        message: "'from' date cannot be after 'to' date.",
      });
    }

    resolvedStartAt = String(startDate.getTime());
    resolvedEndAt   = String(endDate.getTime());

  } else if (startAt && endAt) {
    resolvedStartAt = String(startAt);
    resolvedEndAt   = String(endAt);
  }
  // else: days will be used inside service

  const parsedEventNames = eventNames
    ? eventNames.split(",").map((e) => e.trim()).filter(Boolean)
    : null;

  const data = await analyticsService.getUserActivity(
    websiteId,
    userId.trim(),
    Number(days),
    Number(page),
    Number(pageSize),
    userPropKey,
    parsedEventNames,
    resolvedStartAt,
    resolvedEndAt,
  );

  res.json({ success: true, data });
}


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
 * Query params: days (default 30), hostname (optional), country, browser, os, device, path, referrer
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com        → sirf a1 ka stats
 *   ?hostname=mywebsite.com           → pura domain
 *   (no hostname)                     → saare hostnames ka combined
 */
async function getStats(req, res) {
  const { websiteId } = req.params;
  const { days = 30, ...filters } = req.query;
  // hostname is already inside filters via spread — Umami handles it natively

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
 * Query params: days (default 30), unit (default 'day'), timezone (default 'Asia/Kolkata'), hostname (optional)
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com        → sirf a1 ka pageviews
 *   (no hostname)                     → saare subdomains ka combined
 */
async function getPageviews(req, res) {
  const { websiteId } = req.params;

  const {
    days = 30,
    unit = "day",
    timezone = "Asia/Kolkata",
    hostname,
  } = req.query;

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
 * Query params: type (default 'browser'), days (default 30), hostname (optional), + any filter params
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com&type=browser  → a1 ke browser breakdown
 *   ?hostname=a1.mywebsite.com&type=country  → a1 ke country breakdown
 *   (no hostname)                             → saare subdomains ka combined
 */
async function getMetrics(req, res) {
  const { websiteId } = req.params;
  const { days = 30, type = "browser", ...filters } = req.query;
  // hostname is inside filters via spread — Umami handles it natively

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
 * Query params: type (default 'browser'), days (default 30), hostname (optional)
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com  → a1 ka expanded metrics
 *   (no hostname)               → saare subdomains ka combined
 */
async function getMetricsExpanded(req, res) {
  const { websiteId } = req.params;
  const { days = 30, type = "browser", hostname } = req.query;

  const data = await analyticsService.getMetricsExpanded(
    websiteId,
    type,
    Number(days),
    hostname,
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
 * Query params: days (default 30), page (default 1), pageSize (default 20), hostname (optional)
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com  → sirf a1 ke sessions
 *   (no hostname)               → saare subdomains ke sessions
 */
async function getSessions(req, res) {
  const { websiteId } = req.params;
  const { days = 30, page = 1, pageSize = 20, hostname } = req.query;

  const data = await analyticsService.getSessions(
    websiteId,
    Number(days),
    Number(page),
    Number(pageSize),
    hostname,
  );
  res.json({ success: true, data });
}

// ── Events ───────────────────────────────────────────────────────────────────

/**
 * GET /api/analytics/events/:websiteId
 * Query params: days (default 30), unit (default 'day'), hostname (optional)
 *
 * hostname examples:
 *   ?hostname=a1.mywebsite.com  → sirf a1 ke events timeline
 *   (no hostname)               → saare subdomains ke events
 */
async function getEventSeries(req, res) {
  const { websiteId } = req.params;
  const { days = 30, unit = "day", hostname } = req.query;

  const data = await analyticsService.getEventSeries(
    websiteId,
    Number(days),
    unit,
    hostname,
  );
  res.json({ success: true, data });
}

module.exports = {
  getUserActivity,
  getWebsites,
  getStats,
  getPageviews,
  getMetrics,
  getMetricsExpanded,
  getActiveVisitors,
  getSessions,
  getEventSeries,
};
