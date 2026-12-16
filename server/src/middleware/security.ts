import { Request, Response, NextFunction } from 'express';
import * as rateLimitModule from 'express-rate-limit';
import type { Options as RateLimitOptions, RateLimitRequestHandler } from 'express-rate-limit';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

// Configure Cloudinary if credentials exist
if (env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });
}

// Local uploads directory (uses writable /tmp on Vercel serverless runtime)
export const UPLOAD_DIR = env.isVercel
  ? '/tmp/uploads'
  : path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Sanitize recursive payload against Mongo operator injection ($ / leading dots)
function cleanObject(input: unknown): unknown {
  if (Array.isArray(input)) {
    return input.map(cleanObject);
  }
  if (input && typeof input === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('__proto__') || key.includes('constructor')) {
        continue;
      }
      const safeKey = key.replace(/\./g, '_');
      cleaned[safeKey] = cleanObject(val);
    }
    return cleaned;
  }
  return input;
}

export function sanitizeInputs(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = cleanObject(req.query) as Request['query'];
  }
  next();
}

// CSRF / Origin validation for state-changing requests with cookies
export function isAllowedOrigin(origin: string | undefined, req?: Request): boolean {
  if (!origin) return true;
  if (
    origin === env.clientUrl ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    return true;
  }
  const reqHost = (req?.headers['x-forwarded-host'] || req?.headers.host) as string | undefined;
  if (reqHost && (origin === `https://${reqHost}` || origin === `http://${reqHost}`)) {
    return true;
  }
  if (
    (process.env.VERCEL_URL && origin === `https://${process.env.VERCEL_URL}`) ||
    (process.env.VERCEL_BRANCH_URL && origin === `https://${process.env.VERCEL_BRANCH_URL}`) ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
      origin === `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  ) {
    return true;
  }
  return false;
}

export function csrfOriginCheck(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (origin && !isAllowedOrigin(origin, req)) {
    res.status(403).json({ error: 'Cross-origin request rejected by CSRF protection' });
    return;
  }
  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOrigin(refOrigin, req)) {
        res.status(403).json({ error: 'Invalid referer header' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid referer header' });
      return;
    }
  }
  next();
}

type RateLimitFn = (options?: Partial<RateLimitOptions>) => RateLimitRequestHandler;
const rateLimit: RateLimitFn =
  typeof (rateLimitModule as unknown as { default?: unknown }).default === 'function'
    ? (rateLimitModule as unknown as { default: RateLimitFn }).default
    : (rateLimitModule as unknown as RateLimitFn);

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again shortly.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please wait 15 minutes.' },
});

export const formSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Submission rate limit reached, please wait before submitting again.' },
});

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'model/gltf-binary',
  'model/gltf+json',
  'application/octet-stream',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.svg',
  '.pdf',
  '.glb',
  '.gltf',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`);
  },
});

export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: env.maxUploadSizeMb * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new Error(
          `Unsupported file format (${file.originalname}). Allowed: JPG, PNG, WebP, SVG, PDF, GLB, GLTF.`
        )
      );
      return;
    }
    cb(null, true);
  },
});

export async function persistUploadedFile(file: Express.Multer.File): Promise<{
  url: string;
  publicId?: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}> {
  if (env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'passivhaus-uploads',
        resource_type: 'auto',
      });
      fs.unlink(file.path, () => undefined);
      return {
        url: result.secure_url,
        publicId: result.public_id,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        originalName: file.originalname,
      };
    } catch (err) {
      console.warn('[Upload] Cloudinary fallback to local storage:', (err as Error).message);
    }
  }

  return {
    url: `/uploads/${file.filename}`,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    originalName: file.originalname,
  };
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[API Error]', err);
  if (err instanceof multer.MulterError) {
    res.status(400).json({ error: `File upload error: ${err.message}` });
    return;
  }
  const status = (err as { status?: number }).status || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
}
