const mongoose = require('mongoose');
const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

// Maps known error types to an HTTP status and a safe, consistent message.
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err instanceof ZodError) {
    return ApiError.badRequest('Validation failed', formatZodIssues(err));
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return ApiError.badRequest('Validation failed', errors);
  }
  if (err instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for ${err.path}`);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return ApiError.conflict(`A record with this ${field} already exists`);
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Invalid or expired token');
  }
  if (err.type === 'entity.parse.failed') {
    return ApiError.badRequest('Malformed JSON body');
  }
  return null;
}

// Express identifies error middleware by its 4 arguments, so _next must stay.
function errorHandler(err, _req, res, _next) {
  const apiError = normalizeError(err);

  if (!apiError) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      ...(env.nodeEnv === 'development' && { stack: err.stack }),
    });
  }

  return res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    ...(apiError.errors && { errors: apiError.errors }),
  });
}

module.exports = { notFound, errorHandler };
