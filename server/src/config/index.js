import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'ShopSphere <no-reply@shopsphere.app>',
  },
};

export const isProduction = config.env === 'production';
// Configured when we have a URL and at least one usable key. The service_role
// (secret) key is required for auth admin ops + RLS-bypassing writes; when only
// the anon key is present we fall back to it so public reads still work.
export const supabaseConfigured = Boolean(
  config.supabase.url && (config.supabase.serviceRoleKey || config.supabase.anonKey)
);
export const supabaseAdminConfigured = Boolean(config.supabase.url && config.supabase.serviceRoleKey);
export const razorpayConfigured = Boolean(config.razorpay.keyId && config.razorpay.keySecret);
export const cloudinaryConfigured = Boolean(
  config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret
);
