import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { env } from './config/env.js';
import {
  csrfOriginCheck,
  errorHandler,
  generalApiLimiter,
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

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          origin === env.clientUrl ||
          origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:')
        ) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(sanitizeInputs);
  app.use('/api', generalApiLimiter, csrfOriginCheck);

  app.use('/uploads', express.static(UPLOAD_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      brand: 'EVERHAUS',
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

  // Dynamic XML sitemap convenience alias
  app.get('/sitemap.xml', (req, res, next) => {
    req.url = '/api/public/sitemap.xml';
    next();
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Serve built client bundle if available (production or local unified port 5000 preview)
  const clientDist = path.resolve(process.cwd(), '../client/dist');
  if (fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
