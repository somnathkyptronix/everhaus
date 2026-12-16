import { Router, Request, Response } from 'express';
import { HomeModel, HomeSpecificationModel, FloorPlanModel } from '../models/HomeModels.js';
import { streamHomeBrochurePdf } from '../services/pdfService.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const {
    minArea,
    maxArea,
    bedrooms,
    bathrooms,
    category,
    storeys,
    useType,
    maxBudgetGbp,
    featured,
  } = req.query;

  const filter: Record<string, unknown> = { status: 'published' };

  if (minArea || maxArea) {
    filter.floorAreaSqm = {};
    if (minArea) (filter.floorAreaSqm as Record<string, number>).$gte = Number(minArea);
    if (maxArea) (filter.floorAreaSqm as Record<string, number>).$lte = Number(maxArea);
  }
  if (bedrooms !== undefined && bedrooms !== '') {
    filter.bedrooms = { $gte: Number(bedrooms) };
  }
  if (bathrooms !== undefined && bathrooms !== '') {
    filter.bathrooms = { $gte: Number(bathrooms) };
  }
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (storeys && storeys !== 'All') {
    filter.storeys = Number(storeys);
  }
  if (useType && useType !== 'All') {
    filter.$or = [{ useType }, { useType: 'both' }];
  }
  if (maxBudgetGbp) {
    filter['pricingByCurrency.GBP'] = { $lte: Number(maxBudgetGbp) };
  }
  if (featured === 'true') {
    filter.featured = true;
  }

  const homes = await HomeModel.find(filter).sort({ displayOrder: 1, floorAreaSqm: 1 }).lean();
  const homeIds = homes.map((h) => h._id);
  const floorPlans = await FloorPlanModel.find({ homeId: { $in: homeIds } }).lean();

  const planByHome = new Map<string, (typeof floorPlans)[number][]>();
  for (const fp of floorPlans) {
    const key = String(fp.homeId);
    planByHome.set(key, [...(planByHome.get(key) || []), fp]);
  }

  const enriched = homes.map((h) => ({
    ...h,
    floorPlans: planByHome.get(String(h._id)) || [],
  }));

  res.json({ homes: enriched });
});

router.get('/:slug', async (req: Request, res: Response) => {
  const home = await HomeModel.findOne({ slug: req.params.slug, status: 'published' }).lean();
  if (!home) {
    res.status(404).json({ error: 'Home model not found' });
    return;
  }

  const [specification, floorPlans, related] = await Promise.all([
    HomeSpecificationModel.findOne({ homeId: home._id }).lean(),
    FloorPlanModel.find({ homeId: home._id }).lean(),
    HomeModel.find({
      _id: { $ne: home._id },
      status: 'published',
    })
      .sort({ displayOrder: 1 })
      .limit(3)
      .lean(),
  ]);

  res.json({ home, specification, floorPlans, related });
});

router.get('/:slug/brochure.pdf', async (req: Request, res: Response) => {
  const home = await HomeModel.findOne({ slug: req.params.slug, status: 'published' }).lean();
  if (!home) {
    res.status(404).json({ error: 'Home model not found' });
    return;
  }
  const spec = await HomeSpecificationModel.findOne({ homeId: home._id }).lean();

  streamHomeBrochurePdf(res, {
    name: home.name,
    tagline: home.tagline,
    summary: home.summary,
    description: home.description,
    floorAreaSqm: home.floorAreaSqm,
    footprintDimensions: home.footprintDimensions,
    bedrooms: home.bedrooms,
    bathrooms: home.bathrooms,
    category: home.category,
    illustrativeNote: home.illustrativeNote,
    structuralSystem: spec?.structuralSystem,
    glazingSystem: spec?.glazingSystem,
    heatingAndVentilation: spec?.heatingAndVentilation,
    roofSystem: spec?.roofSystem,
  });
});

export default router;
