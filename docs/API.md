# Passivhaus Micro Homes — REST API Documentation

Base URL: `/api`

## Authentication (`/api/auth`)
- `POST /auth/register` — Register customer account, sets HTTP-only JWT cookies
- `POST /auth/login` — Authenticate user, sets `passivhaus_access` & `passivhaus_refresh` HTTP-only cookies
- `POST /auth/logout` — Clear auth cookies
- `GET /auth/me` — Fetch authenticated profile (`requireAuth`)
- `PATCH /auth/preferences` — Update language, currency, or phone (`requireAuth`)

## Modular Homes (`/api/homes`)
- `GET /homes` — Filterable list (`minArea`, `maxArea`, `bedrooms`, `bathrooms`, `category`, `storeys`, `useType`, `maxBudgetGbp`)
- `GET /homes/:slug` — Individual model + specification + conceptual floor plans + related models
- `GET /homes/:slug/brochure.pdf` — Stream generated PDF architectural dossier

## Configurator & Cost Calculator (`/api/configurator`, `/api/calculator`)
- `GET /configurator/options` — Active configurator options, regional pricing rules, published homes
- `POST /calculator/calculate` — Compute regional breakdown (GBP/EUR/DKK) from DB pricing rules
- `POST /configurator/save-configuration` — Save 3D configuration (and optional quotation + email trigger)
- `POST /calculator/estimate-pdf` — Stream itemized PDF estimate

## Public Journey (`/api/public`)
- `GET /public/bootstrap?locale=en|da|de` — Global settings, translations, featured homes, portfolio, blog highlights
- `GET /public/translations/:locale` — Fetch locale dictionary overrides
- `GET /public/portfolio`, `GET /public/portfolio/:slug` — Architectural portfolio endpoints
- `GET /public/blog`, `GET /public/blog/:slug` — Architectural Insights articles
- `POST /public/site-assessments` — Multipart land assessment submission (`sitePhotos`, `landDocuments`, `sitePlans`, `planningDocuments`)
- `POST /public/enquiries` — Unified rate-limited submission (`general`, `consultation`, `callback`, `quotation`, `bespoke`, `developer`, `newsletter`)
- `GET /public/sitemap.xml` — Dynamic XML sitemap

## Client Portal (`/api/portal`) — Protected (`requireAuth`)
- `GET /portal/overview` — Client projects, Gantt milestones, configurations, quotations, invoices, documents, site assessments, consultations, messages, notifications
- `POST /portal/messages` — Send message to studio team
- `POST /portal/documents` — Upload private client document
- `PATCH /portal/notifications/:id/read` — Mark notification read
- `POST /portal/consultations` — Book studio consultation
- `GET /portal/quotations/:id/pdf` — Download personal quotation PDF

## Admin Studio (`/api/admin`) — Protected (`Super Admin`, `Sales Manager`, `Project Manager`, `Content Manager`)
- `GET /admin/analytics` — Operational metrics and recent audit logs
- `GET|POST|PATCH|DELETE /admin/homes` & `/admin/homes/:homeId/specification` & `/admin/floor-plans`
- `GET|POST|PATCH /admin/pricing-and-options`, `/admin/config-options/:id`, `/admin/pricing-rules/:id`
- `GET|PATCH /admin/enquiries`, `/admin/site-assessments/:id`, `/admin/consultations/:id`
- `GET|POST|PATCH /admin/projects`, `/admin/milestones/:id`, `/admin/quotations`, `/admin/invoices`, `/admin/documents`, `/admin/messages/reply`
- `GET|POST|PATCH|PUT /admin/content`, `/admin/portfolio`, `/admin/blog`, `/admin/media/upload`, `/admin/translations`, `/admin/settings`
- `GET|POST|PATCH /admin/users` (`Super Admin` only for create/update)
