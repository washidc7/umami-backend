const express = require("express");
const { verifyToken } = require("../middlewares/auth.middleware");
const {
  getWebsites,
  getStats,
  getPageviews,
  getMetrics,
  getMetricsExpanded,
  getActiveVisitors,
  getSessions,
  getEventSeries,
} = require("../controllers/analytics.controller");

const router = express.Router();

// All analytics routes are protected — JWT required
router.use(verifyToken);
router.get("/websites", getWebsites);
router.get("/stats/:websiteId", getStats);
router.get("/pageviews/:websiteId", getPageviews);
router.get("/metrics/:websiteId", getMetrics);
router.get("/metrics/:websiteId/expanded", getMetricsExpanded);
router.get("/active/:websiteId", getActiveVisitors);
router.get("/sessions/:websiteId", getSessions);
router.get("/events/:websiteId", getEventSeries);

module.exports = router;
