class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    data: null,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  // Handle malformed JSON payloads from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Invalid JSON payload.',
    });
  }

  // Handle common PostgreSQL constraint/input errors
  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Invalid input syntax.',
    });
  }

  if (err.code === '23514') {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Input violates database constraints.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    err.isOperational || statusCode < 500
      ? err.message
      : 'An unexpected internal server error occurred.';

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[Server Error]:', err);
  }

  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
