import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { supabase, supabaseAuth } from '../config/supabase.js';

/**
 * Verifies the Bearer token against Supabase Auth and loads the profile row.
 * Attaches req.user (DB row, snake_case) and req.token.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('You are not logged in. Please log in to continue.', 401);
  }

  // supabase.auth.getUser verifies the JWT against the project's Auth service.
  // It's a network call per request — fine for this scale; Supabase handles
  // session revocation itself (replaces the old passwordChangedAt check).
  let authUserId;
  try {
    const { data, error } = await supabaseAuth.auth.getUser(token);
    if (error || !data?.user) throw new Error('invalid token');
    authUserId = data.user.id;
  } catch {
    throw new AppError('Session expired or invalid. Please log in again.', 401);
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUserId)
    .maybeSingle();

  if (error || !user) {
    throw new AppError('The user belonging to this token no longer exists.', 401);
  }
  if (!user.is_active) {
    throw new AppError('Your account has been deactivated. Contact support.', 403);
  }

  req.user = { ...user, _id: user.id };
  req.token = token;
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return next(new AppError('You do not have permission to access this resource.', 403));
  }
  next();
};
