# Passivhaus Micro Homes — Premium Modular Homes Platform

**Designed for Life. Built for Tomorrow.**

A full-stack modular housing web platform combining Scandinavian architectural storytelling with a filterable home catalogue, interactive 3D home configurator, dynamic project cost calculator, land suitability appraisal (`Check My Site`), B2B developer feasibility calculator, authenticated Client Portal, and role-based Admin Studio.

## Technology Stack

- **Frontend (`client/`)**: React 18, TypeScript, Vite, Tailwind CSS, GSAP + ScrollTrigger, Lenis smooth scrolling, Framer Motion, SplitType, Three.js (`@react-three/fiber` + `@react-three/drei`), Leaflet map picker, React Router, Zustand, React Hook Form + Zod, Lucide Icons, jsPDF.
- **Backend (`server/`)**: Node.js, Express.js, TypeScript, MongoDB with Mongoose (24 collections), JWT HTTP-only cookies, bcryptjs, Helmet, Rate Limiting, Multer file upload validation, PDFKit server PDF generation, Resend email integration (with safe local dev preview logging), Cloudinary / local disk upload support.

## Brand Identity & Design System

- **Forest**: `#182820`
- **Ivory**: `#F5F3EE`
- **Oak**: `#C1AD91`
- **Charcoal**: `#242424`
- **White**: `#FFFFFF`
- **Typography**: `Manrope` (Headings), `DM Sans` (Body), `Cormorant Garamond` (Editorial)

## Key Routes

- `/` — Animated architectural landing page
- `/homes` — Filterable modular home catalogue with up to 3-model comparison
- `/homes/:slug` — Model details, interactive SVG floor plan viewer, 3D preview, 360° interior panorama, PDF brochure
- `/configurator` — 8-step interactive Three.js 3D home configurator
- `/cost-calculator` — Dynamic GBP / EUR / DKK regional project cost calculator with PDF export
- `/check-my-site` — Multi-step land feasibility submission with OpenStreetMap coordinate picker and file uploads
- `/bespoke`, `/how-it-works`, `/whats-included`, `/technology`, `/sustainability`, `/projects`, `/developers`, `/finance`, `/about`, `/insights`, `/contact`
- `/portal` — Authenticated Client Portal (Project overview, Gantt schedule, quotations, invoices, documents, messages)
- `/admin` — RBAC-protected Admin Studio (Analytics, Models, Pricing, Assessments, Projects, CMS, i18n, Users)

## Seeded Demonstration Accounts

- **Super Admin**: `admin@passivhausmicrohomes.example` / `ChangeMeNow!2026`
- **Sales Manager**: `sales@passivhausmicrohomes.example` / `PassivhausStaff!2026`
- **Demo Client**: `claire.henderson@passivhausmicrohomes.example` / `PassivhausClient!2026`

> Note: All model dimensions, pricing figures, conceptual floor plans, 3D geometry, and portfolio entries in the seeded dataset are clearly marked as illustrative demonstration concepts until configured and approved via Admin Studio.
