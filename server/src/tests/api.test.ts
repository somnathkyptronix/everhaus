import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabaseIfEmpty } from '../seed/seedDatabase.js';

const app = createApp();

describe('Passivhaus Micro Homes API Integration Suite', () => {
  beforeAll(async () => {
    await connectDatabase();
    await seedDatabaseIfEmpty();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns health status and XML sitemap', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.brand).toBe('Passivhaus Micro Homes');

    const sitemapRes = await request(app).get('/sitemap.xml');
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.text).toContain('<urlset');
  });

  it('returns seeded modular homes catalogue and individual detail', async () => {
    const listRes = await request(app).get('/api/homes');
    expect(listRes.status).toBe(200);
    expect(listRes.body.homes.length).toBeGreaterThanOrEqual(7);

    const detailRes = await request(app).get('/api/homes/living-60');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.home.name).toBe('Passivhaus Micro Homes Living 60');
    expect(detailRes.body.floorPlans.length).toBeGreaterThanOrEqual(1);
  });

  it('computes indicative project costs in GBP, EUR, and DKK', async () => {
    const res = await request(app).post('/api/calculator/calculate').send({
      homeSlug: 'living-60',
      countryCode: 'UK',
      currency: 'GBP',
      exteriorFinishCode: 'ext_dark_timber',
      interiorPackageCode: 'int_natural_oak',
      additionalFeatureCodes: ['feat_solar'],
      foundationType: 'screw_piles',
      deliveryDistanceKm: 100,
      installationPackage: 'crane_and_weathertight',
      includeUtilities: true,
      includeSitePrep: true,
    });
    expect(res.status).toBe(200);
    expect(res.body.breakdown.baseHomeCost).toBe(108000);
    expect(res.body.breakdown.totalEstimatedCost).toBeGreaterThan(108000);
  });

  it('rejects unauthenticated access to client portal and admin dashboard', async () => {
    const portalRes = await request(app).get('/api/portal/overview');
    expect(portalRes.status).toBe(401);

    const adminRes = await request(app).get('/api/admin/analytics');
    expect(adminRes.status).toBe(401);
  });

  it('enforces RBAC: demo customer accesses portal but is blocked from admin', async () => {
    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'claire.henderson@passivhausmicrohomes.example',
      password: 'PassivhausClient!2026',
    });
    expect(loginRes.status).toBe(200);

    const portalRes = await agent.get('/api/portal/overview');
    expect(portalRes.status).toBe(200);
    expect(portalRes.body.projects.length).toBeGreaterThanOrEqual(1);

    const adminRes = await agent.get('/api/admin/analytics');
    expect(adminRes.status).toBe(403);
  });

  it('allows Super Admin login and analytics read', async () => {
    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'admin@passivhausmicrohomes.example',
      password: 'ChangeMeNow!2026',
    });
    expect(loginRes.status).toBe(200);

    const adminRes = await agent.get('/api/admin/analytics');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.metrics.homesCount).toBeGreaterThanOrEqual(7);
  });

  it('saves enquiry and returns reference number', async () => {
    const res = await request(app).post('/api/public/enquiries').send({
      type: 'general',
      fullName: 'Automated Test Client',
      email: 'test-client@passivhausmicrohomes.example',
      country: 'Denmark',
      message: 'Testing architectural enquiry flow.',
    });
    expect(res.status).toBe(201);
    expect(res.body.enquiry.referenceNumber).toMatch(/^EVH-ENQ-/);
  });
});
