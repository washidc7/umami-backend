/**
 * Global error handler — catches all errors thrown in controllers/services.
 * Must be registered LAST in app.js after all routes.
 */
function errorHandler(err, req, res, next) {
  console.error(`[Error] ${err.message}`);

  // Axios errors from Umami API calls
  if (err.response) {
    return res.status(err.response.status).json({
      success: false,
      message: 'Umami API error',
      details: err.response.data,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: err.message,
    });
  }

  // Default 500
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}

module.exports = { errorHandler };
