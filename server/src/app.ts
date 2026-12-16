import express from 'express';
import cors from 'cors';
import * as helmetModule from 'helmet';
import type { HelmetOptions } from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedDatabase.js';
import {
  csrfOriginCheck,
  errorHandler,
  generalApiLimiter,
  isAllowedOrigin,
  sanitizeInputs,
  UPLOAD_DIR,
} from './middleware/security.js';
import authRoutes from './routes/authRoutes.js';
import homesRoutes from './routes/homesRoutes.js';
import configAndCalcRoutes from './routes/configAndCalcRoutes.js';
import publicJourneyRoutes from './routes/publicJourneyRoutes.js';
import portalRoutes from './routes/portalRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  type HelmetFn = (options?: Readonly<HelmetOptions>) => express.RequestHandler;
  const helmetMiddleware: HelmetFn =
    typeof (helmetModule as unknown as { default?: unknown }).default === 'function'
      ? (helmetModule as unknown as { default: HelmetFn }).default
      : (helmetModule as unknown as HelmetFn);

  app.use(
    helmetMiddleware({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          isAllowedOrigin(origin) ||
          (origin && origin.endsWith('.vercel.app') && env.isVercel)
        ) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  let dbInitPromise: Promise<void> | null = null;
  const ensureDbReady: express.RequestHandler = async (_req, _res, next) => {
    try {
      if (!dbInitPromise) {
        dbInitPromise = connectDatabase().then(() => seedDatabaseIfEmpty());
      }
      await dbInitPromise;
      next();
    } catch (err) {
      dbInitPromise = null;
      next(err);
    }
  };

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(sanitizeInputs);

  // Rewrite top-level /sitemap.xml before /api middleware and routes
  app.use((req, _res, next) => {
    if (req.url === '/sitemap.xml') {
      req.url = '/api/public/sitemap.xml';
    }
    next();
  });

  app.use('/api', ensureDbReady, generalApiLimiter, csrfOriginCheck);

  app.use('/uploads', express.static(UPLOAD_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      brand: 'Passivhaus Micro Homes',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/homes', homesRoutes);
  app.use('/api/configurator', configAndCalcRoutes);
  app.use('/api/calculator', configAndCalcRoutes);
  app.use('/api/public', publicJourneyRoutes);
  app.use('/api/portal', portalRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Serve built client bundle if available (non-Vercel single-server preview/hosting)
  const clientDist = path.resolve(process.cwd(), '../client/dist');
  if (!env.isVercel && fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
