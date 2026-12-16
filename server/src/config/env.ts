import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, fallback to root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const inferredVercelOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : '';

const rawSameSite = (process.env.COOKIE_SAME_SITE || 'lax').trim().toLowerCase();
const normalizedSameSite: 'lax' | 'strict' | 'none' =
  rawSameSite === 'strict' || rawSameSite === 'none' ? rawSameSite : 'lax';

export const env = {
  nodeEnv: (process.env.NODE_ENV || 'development').trim(),
  isVercel: process.env.VERCEL === '1',
  port: Number(process.env.PORT || 5000),
  clientUrl: (process.env.CLIENT_URL || inferredVercelOrigin || 'http://localhost:5173').trim(),
  mongodbUri: (
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/passivhaus_micro_homes'
  ).trim(),
  jwtAccessSecret:
    (process.env.JWT_ACCESS_SECRET || 'passivhaus-dev-access-secret-key-min-32-chars').trim(),
  jwtRefreshSecret:
    (process.env.JWT_REFRESH_SECRET || 'passivhaus-dev-refresh-secret-key-min-32-chars').trim(),
  jwtAccessExpires: (process.env.JWT_ACCESS_EXPIRES || '15m').trim(),
  jwtRefreshExpires: (process.env.JWT_REFRESH_EXPIRES || '7d').trim(),
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE.trim().toLowerCase() === 'true'
    : process.env.VERCEL === '1' || process.env.NODE_ENV === 'production',
  cookieSameSite: normalizedSameSite,
  adminSeedEmail: (process.env.ADMIN_SEED_EMAIL || 'admin@passivhausmicrohomes.example').trim(),
  adminSeedPassword: (process.env.ADMIN_SEED_PASSWORD || 'ChangeMeNow!2026').trim(),
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'Passivhaus Micro Homes <noreply@passivhausmicrohomes.example>',
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'studio@passivhausmicrohomes.example',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 10),
  exchangeRateApiUrl: process.env.EXCHANGE_RATE_API_URL || '',
  defaultCurrency: (process.env.DEFAULT_CURRENCY as 'GBP' | 'EUR' | 'DKK') || 'GBP',
  defaultLocale: (process.env.DEFAULT_LOCALE as 'en' | 'da' | 'de') || 'en',
};
