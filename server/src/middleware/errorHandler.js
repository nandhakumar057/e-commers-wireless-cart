import AppError from '../utils/AppError.js';
import { isProduction } from '../config/index.js';

const handleCastError = (err) => new AppError(`Invalid value for ${err.path}: ${err.value}`, 400);
const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return new AppError(`Duplicate value for ${field}. Please use a different value.`, 409);
};
const handleValidationError = (err) => {
  const messages = Object.values(err.errors || {}).map((e) => e.message);
  return new AppError(messages.join(' | '), 400);
};
const handleJWTError = () => new AppError('Invalid token. Please log in again.', 401);
const handleJWTExpired = () => new AppError('Your token has expired. Please log in again.', 401);

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;
  error.details = err.details || null;

  if (err.name === 'CastError') error = handleCastError(err);
  if (err.code === 11000) error = handleDuplicateKey(err);
  if (err.name === 'ValidationError') error = handleValidationError(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpired();
  if (err.type === 'entity.parse.failed') error = new AppError('Invalid JSON payload.', 400);

  if (!isProduction) {
    console.error('💥 ERROR:', err);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    statusCode: error.statusCode,
    ...(error.details ? { details: error.details } : {}),
    ...(!isProduction ? { stack: err.stack } : {}),
  });
};
