import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, fallback to root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/everhaus',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || 'everhaus-dev-access-secret-key-min-32-chars',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || 'everhaus-dev-refresh-secret-key-min-32-chars',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  cookieSameSite: (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none') || 'lax',
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL || 'admin@everhaus.example',
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || 'ChangeMeNow!2026',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'EVERHAUS <noreply@everhaus.example>',
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'studio@everhaus.example',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 10),
  exchangeRateApiUrl: process.env.EXCHANGE_RATE_API_URL || '',
  defaultCurrency: (process.env.DEFAULT_CURRENCY as 'GBP' | 'EUR' | 'DKK') || 'GBP',
  defaultLocale: (process.env.DEFAULT_LOCALE as 'en' | 'da' | 'de') || 'en',
};
