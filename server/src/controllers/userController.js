import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapAddress, mapNotification } from '../utils/transformers.js';

const ensureSingleDefault = async (userId, keepId) => {
  await supabase
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', userId)
    .neq('id', keepId || '00000000-0000-0000-0000-000000000000');
};

// ---------------------------------------------------------------- Addresses
export const getAddresses = asyncHandler(async (req, res) => {
  const { data } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', req.user.id)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  res.json({ success: true, addresses: (data || []).map(mapAddress) });
});

export const addAddress = asyncHandler(async (req, res, next) => {
  const body = req.body;
  const isDefault = Boolean(body.isDefault);
  if (isDefault) await ensureSingleDefault(req.user.id, null);

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: req.user.id,
      full_name: body.fullName,
      mobile: body.mobile,
      line1: body.line1,
      line2: body.line2 || '',
      city: body.city,
      state: body.state,
      country: body.country || 'India',
      postal_code: body.postalCode,
      is_default: isDefault,
      label: body.label || 'Home',
    })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  if (data.is_default) {
    await supabase.from('users').update({ default_address_id: data.id }).eq('id', req.user.id);
  }
  res.status(201).json({ success: true, address: mapAddress(data) });
});

export const updateAddress = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('addresses')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing || existing.user_id !== req.user.id) {
    return next(new AppError('Address not found.', 404));
  }

  const body = req.body;
  const { isDefault, ...rest } = body;
  const patch = {};
  if (rest.fullName !== undefined) patch.full_name = rest.fullName;
  if (rest.mobile !== undefined) patch.mobile = rest.mobile;
  if (rest.line1 !== undefined) patch.line1 = rest.line1;
  if (rest.line2 !== undefined) patch.line2 = rest.line2;
  if (rest.city !== undefined) patch.city = rest.city;
  if (rest.state !== undefined) patch.state = rest.state;
  if (rest.country !== undefined) patch.country = rest.country;
  if (rest.postalCode !== undefined) patch.postal_code = rest.postalCode;
  if (rest.label !== undefined) patch.label = rest.label;

  const finalDefault = isDefault !== undefined ? Boolean(isDefault) : existing.is_default;
  if (finalDefault) await ensureSingleDefault(req.user.id, existing.id);
  if (!finalDefault && existing.is_default) {
    await supabase.from('users').update({ default_address_id: null }).eq('id', req.user.id);
  }
  patch.is_default = finalDefault;

  const { data, error } = await supabase
    .from('addresses')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  if (data.is_default) {
    await supabase.from('users').update({ default_address_id: data.id }).eq('id', req.user.id);
  }
  res.json({ success: true, address: mapAddress(data) });
});

export const deleteAddress = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('addresses')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing || existing.user_id !== req.user.id) {
    return next(new AppError('Address not found.', 404));
  }

  await supabase.from('addresses').delete().eq('id', req.params.id);

  if (existing.is_default) {
    const { data: nextDefault } = await supabase
      .from('addresses')
      .select('id')
      .eq('user_id', req.user.id)
      .limit(1)
      .maybeSingle();
    await supabase
      .from('users')
      .update({ default_address_id: nextDefault?.id || null })
      .eq('id', req.user.id);
  }
  res.json({ success: true, message: 'Address deleted.' });
});

export const setDefaultAddress = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('addresses')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing || existing.user_id !== req.user.id) {
    return next(new AppError('Address not found.', 404));
  }

  await ensureSingleDefault(req.user.id, existing.id);
  await supabase.from('addresses').update({ is_default: true }).eq('id', existing.id);
  await supabase.from('users').update({ default_address_id: existing.id }).eq('id', req.user.id);
  res.json({ success: true, message: 'Default address set.' });
});

// ---------------------------------------------------------------- Notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .limit(30);
  res.json({ success: true, notifications: (data || []).map(mapNotification) });
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', req.user.id)
    .eq('is_read', false);
  res.json({ success: true, message: 'Notifications marked as read.' });
});
