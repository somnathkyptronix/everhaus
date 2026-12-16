# EVERHAUS — Production Deployment Guide

## Build Verification

Run production builds for both backend and frontend:

```bash
npm run build
```

This compiles `server/src` to `server/dist/` and bundles `client/src` into `client/dist/`.

## Environment Checklist for Production

1. Set `NODE_ENV=production`.
2. Provide strong 32+ character `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
3. Set `COOKIE_SECURE=true` behind HTTPS and configure `CLIENT_URL` to your canonical domain.
4. Connect managed MongoDB Atlas (`MONGODB_URI`) with automated snapshots/backups enabled.
5. Configure `RESEND_API_KEY` and verified sending domain (`EMAIL_FROM`).
6. Configure Cloudinary credentials for persistent cloud media storage (ephemeral container disks should not rely solely on `server/uploads`).
7. Immediately change the seeded Super Admin password after initial deployment.

## Serving in Production

The Express app in `server/src/app.ts` automatically serves `client/dist` static files and SPA fallback routes when `NODE_ENV=production`:

```bash
npm run start --prefix server
```

## Database Backup Strategy

Schedule periodic `mongodump` snapshots or enable MongoDB Atlas continuous cloud backups prior to production traffic.
