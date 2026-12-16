import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  ConfigurationModel,
  ConfigurationOptionModel,
  PricingRuleModel,
} from '../models/ConfigAndPricing.js';
import { HomeModel } from '../models/HomeModels.js';
import { QuotationModel } from '../models/CustomerJourney.js';
import { NotificationModel } from '../models/ProjectOperations.js';
import { AuthenticatedRequest, optionalAuth } from '../middleware/auth.js';
import { formSubmissionLimiter } from '../middleware/security.js';
import { buildBrandedEmailHtml, sendEmailNotification } from '../services/emailService.js';
import { streamQuotationPdf } from '../services/pdfService.js';
import { env } from '../config/env.js';

const router = Router();

function makeRef(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${ts}-${rnd}`;
}

router.get('/options', async (_req: Request, res: Response) => {
  const [options, pricingRules, homes] = await Promise.all([
    ConfigurationOptionModel.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
    PricingRuleModel.find({ isActive: true }).sort({ countryName: 1 }).lean(),
    HomeModel.find({ status: 'published' }).sort({ displayOrder: 1 }).lean(),
  ]);

  res.json({ options, pricingRules, homes });
});

const calculateSchema = z.object({
  homeSlug: z.string(),
  countryCode: z.string().default('UK'),
  currency: z.enum(['GBP', 'EUR', 'DKK']).default('GBP'),
  exteriorFinishCode: z.string().optional(),
  roofDesignCode: z.string().optional(),
  windowsCode: z.string().optional(),
  interiorPackageCode: z.string().optional(),
  additionalFeatureCodes: z.array(z.string()).default([]),
  foundationType: z
    .enum(['screw_piles', 'concrete_slab', 'client_provided'])
    .default('screw_piles'),
  deliveryDistanceKm: z.number().min(0).max(3000).default(100),
  installationPackage: z
    .enum(['supply_only', 'crane_and_weathertight', 'turnkey_completion'])
    .default('crane_and_weathertight'),
  includeUtilities: z.boolean().default(true),
  includeSitePrep: z.boolean().default(true),
});

async function computeProjectCost(input: z.infer<typeof calculateSchema>) {
  const [home, rule, options] = await Promise.all([
    HomeModel.findOne({ slug: input.homeSlug }).lean(),
    PricingRuleModel.findOne({ countryCode: input.countryCode.toUpperCase() }).lean(),
    ConfigurationOptionModel.find({ isActive: true }).lean(),
  ]);

  if (!home) {
    throw Object.assign(new Error('Home model not found'), { status: 404 });
  }

  const activeRule =
    rule ||
    (await PricingRuleModel.findOne({ isActive: true }).lean()) || {
      countryCode: 'UK',
      countryName: 'United Kingdom',
      currency: input.currency,
      vatRatePercent: 20,
      baseDeliveryFee: 2500,
      perKmDeliveryRate: 14,
      foundationRates: { screw_piles: 11500, concrete_slab: 16500, client_provided: 0 },
      installationPackages: {
        supply_only: 0,
        crane_and_weathertight: 8500,
        turnkey_completion: 21000,
      },
      utilityConnectionAllowance: 6500,
      sitePreparationAllowance: 5000,
      mode: 'illustrative' as const,
      disclaimer:
        'Indicative demonstration estimate only. Subject to site survey, engineering specification, and formal quotation.',
    };

  const currency = input.currency;
  const optMap = new Map(options.map((o) => [o.code, o]));

  // Conversion factor relative to rule's native currency when custom currency selected
  const rateRelative: Record<'GBP' | 'EUR' | 'DKK', number> = {
    GBP: 1,
    EUR: 1.18,
    DKK: 8.8,
  };
  const scaleFromRule =
    rateRelative[currency] / rateRelative[activeRule.currency as 'GBP' | 'EUR' | 'DKK'];

  const basePrice = home.pricingByCurrency?.[currency] ?? null;

  const selectedCodes = [
    input.exteriorFinishCode,
    input.roofDesignCode,
    input.windowsCode,
    input.interiorPackageCode,
    ...input.additionalFeatureCodes,
  ].filter(Boolean) as string[];

  const lineItems: { label: string; category: string; amount: number }[] = [];

  if (basePrice !== null && basePrice !== undefined) {
    lineItems.push({
      label: `${home.name} (${home.floorAreaSqm} m²) — Base Modular Unit`,
      category: 'Base Home',
      amount: Math.round(basePrice),
    });
  }

  let customisationCost = 0;
  for (const code of selectedCodes) {
    const opt = optMap.get(code);
    if (opt) {
      const delta = Math.round(opt.priceDelta[currency] || 0);
      customisationCost += delta;
      lineItems.push({
        label: opt.name,
        category: opt.stepGroup.replace('_', ' '),
        amount: delta,
      });
    }
  }

  const deliveryCost = Math.round(
    (activeRule.baseDeliveryFee + input.deliveryDistanceKm * activeRule.perKmDeliveryRate) *
      scaleFromRule
  );
  const installationCost = Math.round(
    (activeRule.installationPackages[input.installationPackage] || 0) * scaleFromRule
  );
  const foundationCost = Math.round(
    (activeRule.foundationRates[input.foundationType] || 0) * scaleFromRule
  );
  const utilityCost = input.includeUtilities
    ? Math.round(activeRule.utilityConnectionAllowance * scaleFromRule)
    : 0;
  const sitePrepCost = input.includeSitePrep
    ? Math.round(activeRule.sitePreparationAllowance * scaleFromRule)
    : 0;

  lineItems.push(
    {
      label: `Modular Delivery (${input.deliveryDistanceKm} km allowance)`,
      category: 'Logistics',
      amount: deliveryCost,
    },
    {
      label: `Installation (${input.installationPackage.replace(/_/g, ' ')})`,
      category: 'Installation',
      amount: installationCost,
    },
    {
      label: `Foundation (${input.foundationType.replace(/_/g, ' ')})`,
      category: 'Site Works',
      amount: foundationCost,
    }
  );

  if (sitePrepCost > 0) {
    lineItems.push({
      label: 'Site Preparation & Groundworks Allowance',
      category: 'Site Works',
      amount: sitePrepCost,
    });
  }
  if (utilityCost > 0) {
    lineItems.push({
      label: 'Utility Connection Allowance',
      category: 'Utilities',
      amount: utilityCost,
    });
  }

  const additionalCosts = foundationCost + utilityCost + sitePrepCost;
  const subtotal =
    (basePrice ?? 0) + customisationCost + deliveryCost + installationCost + additionalCosts;
  const estimatedTax = Math.round(subtotal * (activeRule.vatRatePercent / 100));
  const totalEstimatedCost = subtotal + estimatedTax;

  return {
    homeName: home.name,
    homeSlug: home.slug,
    isApprovedPricing: home.isApprovedPricing,
    isPricingRequestOnly: basePrice === null,
    currency,
    countryName: activeRule.countryName,
    vatRatePercent: activeRule.vatRatePercent,
    breakdown: {
      baseHomeCost: basePrice ?? 0,
      customisationCost,
      deliveryEstimate: deliveryCost,
      installationEstimate: installationCost,
      foundationEstimate: foundationCost,
      sitePrepEstimate: sitePrepCost,
      utilitiesEstimate: utilityCost,
      additionalCosts,
      subtotal,
      estimatedTax,
      totalEstimatedCost,
    },
    lineItems,
    mode: home.isApprovedPricing && activeRule.mode === 'approved' ? 'approved' : 'illustrative',
    disclaimer: activeRule.disclaimer,
  };
}

router.post('/calculate', async (req: Request, res: Response) => {
  const parsed = calculateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid calculation inputs', details: parsed.error.flatten() });
    return;
  }

  const estimate = await computeProjectCost(parsed.data);
  res.json(estimate);
});

const saveConfigSchema = z.object({
  homeSlug: z.string(),
  exteriorFinish: z.string(),
  roofDesign: z.string(),
  windowsAndDoors: z.string(),
  interiorPackage: z.string(),
  additionalFeatures: z.array(z.string()).default([]),
  projectLocation: z.object({
    country: z.string().min(1),
    cityOrRegion: z.string().optional(),
    postalCode: z.string().optional(),
    deliveryNotes: z.string().optional(),
  }),
  currency: z.enum(['GBP', 'EUR', 'DKK']).default('GBP'),
  customerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  requestQuotation: z.boolean().default(false),
});

router.post(
  '/save-configuration',
  optionalAuth,
  formSubmissionLimiter,
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = saveConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid configuration data', details: parsed.error.flatten() });
      return;
    }

    const home = await HomeModel.findOne({ slug: parsed.data.homeSlug }).lean();
    if (!home) {
      res.status(404).json({ error: 'Home model not found' });
      return;
    }

    const options = await ConfigurationOptionModel.find({
      code: {
        $in: [
          parsed.data.exteriorFinish,
          parsed.data.roofDesign,
          parsed.data.windowsAndDoors,
          parsed.data.interiorPackage,
          ...parsed.data.additionalFeatures,
        ],
      },
    }).lean();

    const basePrice = home.pricingByCurrency?.[parsed.data.currency] ?? 0;
    const optionsPrice = options.reduce(
      (sum, o) => sum + (o.priceDelta[parsed.data.currency] || 0),
      0
    );

    const referenceCode = makeRef('CFG');
    const saved = await ConfigurationModel.create({
      userId: req.user?.sub,
      referenceCode,
      homeId: home._id,
      homeName: home.name,
      homeSlug: home.slug,
      exteriorFinish: parsed.data.exteriorFinish,
      roofDesign: parsed.data.roofDesign,
      windowsAndDoors: parsed.data.windowsAndDoors,
      interiorPackage: parsed.data.interiorPackage,
      additionalFeatures: parsed.data.additionalFeatures,
      projectLocation: parsed.data.projectLocation,
      currency: parsed.data.currency,
      estimatedBreakdown: {
        basePrice,
        optionsPrice,
        estimatedTotal: basePrice + optionsPrice,
        isIllustrative: !home.isApprovedPricing,
      },
      customerEmail: parsed.data.customerEmail || req.user?.email,
      customerName: parsed.data.customerName || req.user?.fullName,
      status: parsed.data.requestQuotation ? 'quotation_requested' : 'saved',
    });

    let quotation = null;
    if (parsed.data.requestQuotation) {
      const emailTo = parsed.data.customerEmail || req.user?.email;
      const nameTo = parsed.data.customerName || req.user?.fullName || 'Prospective Client';
      if (emailTo) {
        const qNum = makeRef('QUO');
        const lineItems = [
          { label: `${home.name} Base Concept`, category: 'Base Home', amount: basePrice },
          ...options.map((o) => ({
            label: o.name,
            category: o.stepGroup.replace('_', ' '),
            amount: o.priceDelta[parsed.data.currency] || 0,
          })),
        ];

        quotation = await QuotationModel.create({
          quotationNumber: qNum,
          userId: req.user?.sub,
          configurationId: saved._id,
          customerName: nameTo,
          customerEmail: emailTo,
          country: parsed.data.projectLocation.country,
          homeModelName: home.name,
          homeModelSlug: home.slug,
          currency: parsed.data.currency,
          lineItems,
          subtotal: basePrice + optionsPrice,
          taxAmount: 0,
          totalEstimate: basePrice + optionsPrice,
          isIllustrative: true,
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          notes: parsed.data.projectLocation.deliveryNotes,
        });

        await sendEmailNotification({
          to: emailTo,
          subject: `Passivhaus Micro Homes Configuration & Estimate (${referenceCode})`,
          text: `Thank you ${nameTo}. Your Passivhaus Micro Homes ${home.name} configuration (${referenceCode}) has been recorded.`,
          html: buildBrandedEmailHtml(
            'Your Passivhaus Micro Homes Configuration Summary',
            [
              `Dear ${nameTo},`,
              `We have saved your ${home.name} architectural configuration and recorded quotation reference ${qNum}.`,
              `Indicative subtotal: ${parsed.data.currency} ${(basePrice + optionsPrice).toLocaleString('en-GB')} (illustrative demonstration pricing subject to site assessment).`,
            ],
            referenceCode
          ),
        });

        await sendEmailNotification({
          to: env.adminNotificationEmail,
          subject: `New Passivhaus Micro Homes Quotation Request (${qNum})`,
          text: `Customer ${nameTo} (${emailTo}) requested quotation for ${home.name}.`,
          html: buildBrandedEmailHtml(
            'New Studio Configuration Quotation Request',
            [`Client: ${nameTo} (${emailTo})`, `Model: ${home.name}`, `Location: ${parsed.data.projectLocation.country}`],
            qNum
          ),
        });

        if (req.user?.sub) {
          await NotificationModel.create({
            userId: req.user.sub,
            title: `Configuration ${referenceCode} saved`,
            body: `Your ${home.name} configuration and illustrative quotation ${qNum} are available in your Client Portal.`,
            category: 'quotation',
            linkUrl: '/portal',
          });
        }
      }
    }

    res.status(201).json({ configuration: saved, quotation });
  }
);

router.post('/estimate-pdf', async (req: Request, res: Response) => {
  const schema = calculateSchema.extend({
    customerName: z.string().default('Passivhaus Micro Homes Visitor'),
    customerEmail: z.string().default('—'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid PDF estimate parameters' });
    return;
  }

  const estimate = await computeProjectCost(parsed.data);
  const ref = makeRef('EST');

  streamQuotationPdf(res, {
    referenceNumber: ref,
    customerName: parsed.data.customerName,
    customerEmail: parsed.data.customerEmail,
    country: estimate.countryName,
    homeModelName: estimate.homeName,
    currency: estimate.currency,
    lineItems: estimate.lineItems,
    subtotal: estimate.breakdown.subtotal,
    taxAmount: estimate.breakdown.estimatedTax,
    totalEstimate: estimate.breakdown.totalEstimatedCost,
    disclaimer: estimate.disclaimer,
  });
});

export default router;
