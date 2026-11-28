const env = require('../config/env');

function errorHandler(error, req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected error occurred. Please try again.';

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 400;
    message = 'Request body is too large.';
  } else if (!error.isOperational) {
    statusCode = 500;
    message = 'An unexpected error occurred. Please try again.';
  }

  if (!env.isTest) {
    console.error(`[error] ${req.method} ${req.originalUrl} -> ${statusCode}: ${error.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(error.code ? { code: error.code } : {})
  });
}

module.exports = errorHandler;
