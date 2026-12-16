# Passivhaus Micro Homes — Local Setup Guide

## Prerequisites

- Node.js 20+ (verified on v26.13.1)
- npm 10+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

## 1. Environment Configuration

Copy `.env.example` into `server/.env` and customize secrets as required:

```bash
cp .env.example server/.env
```

Optional external integrations:
- `RESEND_API_KEY`: Enables live email delivery via Resend. When empty, formatted emails log cleanly to server console.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Enables Cloudinary uploads. When empty, validated uploads store locally under `server/uploads/`.

## 2. Install Dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

## 3. Seed MongoDB Database

```bash
npm run seed
```

To wipe and re-seed illustrative data:

```bash
npm run seed -- --reset
```

## 4. Run Development Servers

```bash
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API (Express): `http://localhost:5000/api`
