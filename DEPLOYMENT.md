# Passivhaus Micro Homes — Production Deployment Guide

## Build Verification

Run production builds for both backend and frontend:

```bash
npm run build
```

This typechecks `server/src` and bundles `client/src` into `client/dist/`. (For standalone Node.js hosting, run `npm run compile:server` first to emit `server/dist/`.)

## Environment Checklist for Production

1. Set `NODE_ENV=production`.
2. Provide strong 32+ character `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
3. Set `COOKIE_SECURE=true` behind HTTPS and configure `CLIENT_URL` to your canonical domain.
4. Connect managed MongoDB Atlas (`MONGODB_URI`) with automated snapshots/backups enabled.
5. Configure `RESEND_API_KEY` and verified sending domain (`EMAIL_FROM`).
6. Configure Cloudinary credentials for persistent cloud media storage (ephemeral container disks should not rely solely on `server/uploads`).
7. Immediately change the seeded Super Admin password after initial deployment.

## Deploying on Vercel (Multi-Service Project)

Root [vercel.json](vercel.json) configures two Vercel Services under a single domain:
- `client` (`root: "client"`, `framework: "vite"`) — public SPA served on `/(.*)` with SPA history fallback.
- `server` (`root: "server"`, `framework: "express"`, `entrypoint: "src/index.ts"`) — public API & dynamic endpoints routed on `/api/(.*)`, `/uploads/(.*)`, and `/sitemap.xml`.

### Vercel Environment Variables
Configure the following in your Vercel Project Settings before deploying:
- `MONGODB_URI` (MongoDB Atlas connection string — required for serverless runtime)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (32+ char secrets)
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (recommended for persistent uploads, as `/tmp/uploads` is ephemeral in serverless)
- `VITE_API_URL=/api` (default; ensures same-origin routing via `vercel.json` rewrites)

Test all services together locally using:

```bash
vercel dev
```

## Serving in Production (Single-Server Mode)

The Express app in `server/src/app.ts` automatically serves `client/dist` static files and SPA fallback routes when `NODE_ENV=production`:

```bash
npm run start --prefix server
```

## Database Backup Strategy

Schedule periodic `mongodump` snapshots or enable MongoDB Atlas continuous cloud backups prior to production traffic.
