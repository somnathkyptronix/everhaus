# Passivhaus Micro Homes — Testing & Verification Report

## 1. Environment & Database Seeding
- **MongoDB**: Verified local connection to `mongodb://127.0.0.1:27017/passivhaus_micro_homes`.
- **Database Seeding (`npm run seed`)**: Executed `tsx src/seed/seedDatabase.ts` cleanly (exit code `0`), populating roles, demo accounts, 7 home models (`Studio 25` to `Bespoke`), specifications, conceptual floor plans, configuration options, regional pricing rules (`UK`, `DK`, `DE`, `IE`), portfolio concepts, insights, translations (`en`, `da`, `de`), and a complete Client Portal demo project (`PRJ-DEMO60`).

## 2. Production Builds (`npm run build`)
- **Backend TypeScript (`tsc -p tsconfig.json`)**: Passed with exit code `0`.
- **Frontend TypeScript & Vite (`tsc -b && vite build`)**: Passed with exit code `0` (`2929 modules transformed`, lazy route chunks generated cleanly).

## 3. Automated Test Suites (`npm run test`)
- **Server API Integration (`server/src/tests/api.test.ts`, Vitest + Supertest)**: **7 / 7 passed**:
  - Health endpoint check (`GET /api/health`)
  - Modular home catalog & detail retrieval (`GET /api/homes`, `GET /api/homes/living-60`)
  - Regional cost estimation calculation (`POST /api/calculator/calculate`)
  - Auth protection blocking unauthenticated `/api/portal/overview` & `/api/admin/analytics` (`401`)
  - RBAC enforcement allowing `Customer` access to `/api/portal/overview` (`200`) and denying `/api/admin/analytics` (`403`)
  - `Super Admin` login and `/api/admin/analytics` access (`200`)
  - Public enquiry persistence with generated reference (`POST /api/public/enquiries`)
- **Client Unit Test (`client/src/tests/formatters.test.ts`, Vitest)**: **1 / 1 passed** (currency formatting across `GBP`, `EUR`, `DKK`, and null fallback `Request Pricing`).

## 4. Live Production Server Smoke Verification
Started `server/dist/server.js` in `NODE_ENV=production` on port `5055` and verified:
- `GET /api/health` → `200` (`ok`, `Passivhaus Micro Homes`)
- `GET /api/public/bootstrap?locale=en` → `200` (`6` featured homes returned)
- `GET /api/homes` → `200` (`7` home models returned)
- `GET /` → `200` (`1894` bytes HTML SPA served)
- `GET /api/homes/living-60/brochure.pdf` → `200` (`2587` bytes PDF stream)
- `GET /sitemap.xml` → `200` (`1898` bytes XML)

## 5. Known Scope & Verification Notes
- Browser-subagent live inspection of `micro-homes.co.uk` and `ittaouilgroup.dk` did not connect because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host; public structural analysis was supplemented via web search and the user's provided specification.
- Visual browser UI rendering was not exercised end-to-end inside headless Chrome in this session; runtime behavior was verified via TypeScript compilation, Vite bundling, Vitest API integration tests, and live HTTP server smoke probes.
- External services (`RESEND_API_KEY`, `CLOUDINARY_*`) gracefully default to local development console logging and `server/uploads/` disk storage until configured in `server/.env`.
