import { supabase, supabaseAuth } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { isProduction, supabaseAdminConfigured } from '../config/index.js';
import { mapUser } from '../utils/transformers.js';
import { sendWelcomeEmail } from '../utils/sendEmail.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});

const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, cookieOptions());
};

// Upsert a profile row for a Supabase Auth user
const ensureProfile = async (userId, { name, email, mobile, role = 'customer' }) => {
  const { data, error } = await supabase
    .from('users')
    .upsert({ id: userId, name, email, mobile, role }, { onConflict: 'id' })
    .select('*')
    .single();
  if (error) throw error;
  return data;
};

const getProfileRow = async (userId) => {
  const { data } = await supabase.from('users').select('*').eq('id', userId).maybeSingle();
  return data;
};

const sendAuthResponse = async (session, res, statusCode = 200) => {
  const profile = await getProfileRow(session.user.id);
  setRefreshCookie(res, session.refresh_token);
  res.status(statusCode).json({
    success: true,
    accessToken: session.access_token,
    user: mapUser(profile),
  });
};

// ---------------------------------------------------------------- Register
export const register = asyncHandler(async (req, res, next) => {
  if (!supabaseAdminConfigured) {
    return next(
      new AppError(
        'Registration is unavailable — add SUPABASE_SERVICE_ROLE_KEY to server/.env (Supabase Dashboard → Project Settings → API Keys → service_role).',
        503
      )
    );
  }

  const { name, email, mobile, password } = req.body;

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, mobile },
  });

  if (createError) {
    if (/already registered|already been registered/i.test(createError.message)) {
      return next(new AppError('An account with this email already exists. Please log in.', 409));
    }
    return next(new AppError(createError.message, 400));
  }

  await ensureProfile(created.user.id, { name, email, mobile });

  // Every user gets an empty cart + wishlist
  await supabase.from('carts').insert({ user_id: created.user.id });
  await supabase.from('wishlists').insert({ user_id: created.user.id });

  sendWelcomeEmail(email, name);

  const { data: session, error: signInError } = await supabaseAuth.auth.signInWithPassword({ email, password });
  if (signInError) return next(new AppError(signInError.message, 400));

  await sendAuthResponse(session, res, 201);
});

// ---------------------------------------------------------------- Login
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const { data, error } = await supabaseAuth.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    return next(new AppError('Invalid email or password.', 401));
  }

  let profile = await getProfileRow(data.user.id);
  if (!profile) {
    profile = await ensureProfile(data.user.id, {
      name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
      email: data.user.email,
      mobile: data.user.user_metadata?.mobile || '',
    });
  }
  if (!profile.is_active) {
    return next(new AppError('Your account has been deactivated. Contact support.', 403));
  }

  await sendAuthResponse(data.session, res);
});

// ---------------------------------------------------------------- Refresh
export const refresh = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) throw new AppError('No refresh token provided.', 401);

  const { data, error } = await supabaseAuth.auth.refreshSession({ refresh_token: token });
  if (error || !data.session) {
    return next(new AppError('Invalid or expired refresh token. Please log in again.', 401));
  }

  await sendAuthResponse(data.session, res);
});

// ---------------------------------------------------------------- Logout
export const logout = asyncHandler(async (req, res) => {
  if (req.token) {
    await supabase.auth.admin.signOut(req.token);
  }
  res.clearCookie('refreshToken', cookieOptions());
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// ---------------------------------------------------------------- Profile
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: mapUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, mobile, avatar } = req.body;
  const patch = {};
  if (name) patch.name = name;
  if (mobile) patch.mobile = mobile;
  if (avatar !== undefined) patch.avatar = avatar;

  if (Object.keys(patch).length) {
    const { data, error } = await supabase
      .from('users')
      .update(patch)
      .eq('id', req.user.id)
      .select('*')
      .single();
    if (error) return next(new AppError('Could not update profile.', 400));
    return res.status(200).json({ success: true, user: mapUser(data) });
  }

  res.status(200).json({ success: true, user: mapUser(req.user) });
});

// ---------------------------------------------------------------- Password
export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new AppError('Current and new password are required.', 400);
  }
  if (newPassword.length < 8) {
    throw new AppError('New password must be at least 8 characters long.', 400);
  }

  // Verify the current password first
  const { error: verifyError } = await supabaseAuth.auth.signInWithPassword({
    email: req.user.email,
    password: currentPassword,
  });
  if (verifyError) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  const { error } = await supabase.auth.admin.updateUserById(req.user.id, { password: newPassword });
  if (error) return next(new AppError(error.message, 400));

  res.clearCookie('refreshToken', cookieOptions());
  res.status(200).json({ success: true, message: 'Password updated successfully. Please log in again.' });
});
