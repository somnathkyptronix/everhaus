import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  BlogPostModel,
  PortfolioModel,
  SiteSettingsModel,
  TranslationModel,
} from '../models/ContentAndSystem.js';
import {
  ConsultationModel,
  EnquiryModel,
  QuotationModel,
  SiteAssessmentModel,
} from '../models/CustomerJourney.js';
import { HomeModel } from '../models/HomeModels.js';
import { NotificationModel } from '../models/ProjectOperations.js';
import { UserModel } from '../models/UserAndRole.js';
import { AuthenticatedRequest, optionalAuth } from '../middleware/auth.js';
import {
  formSubmissionLimiter,
  persistUploadedFile,
  uploadMiddleware,
} from '../middleware/security.js';
import { buildBrandedEmailHtml, sendEmailNotification } from '../services/emailService.js';
import { env } from '../config/env.js';
import { recordAudit } from '../services/auditService.js';

const router = Router();

function makeRef(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${ts}-${rnd}`;
}

router.get('/bootstrap', async (req: Request, res: Response) => {
  const locale = (req.query.locale as 'en' | 'da' | 'de') || 'en';
  const [settings, translations, featuredHomes, portfolio, blogPosts] = await Promise.all([
    SiteSettingsModel.findOne({ key: 'global' }).lean(),
    TranslationModel.find({ locale }).lean(),
    HomeModel.find({ status: 'published', featured: true })
      .sort({ displayOrder: 1 })
      .limit(6)
      .lean(),
    PortfolioModel.find({ status: 'published' }).sort({ createdAt: -1 }).limit(4).lean(),
    BlogPostModel.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(3).lean(),
  ]);

  res.json({ settings, translations, featuredHomes, portfolio, blogPosts });
});

router.get('/translations/:locale', async (req: Request, res: Response) => {
  const locale = req.params.locale as 'en' | 'da' | 'de';
  if (!['en', 'da', 'de'].includes(locale)) {
    res.status(400).json({ error: 'Unsupported locale' });
    return;
  }
  const items = await TranslationModel.find({ locale }).lean();
  res.json({ translations: items });
});

router.get('/portfolio', async (req: Request, res: Response) => {
  const category = req.query.category as string | undefined;
  const filter: Record<string, unknown> = { status: 'published' };
  if (category && category !== 'All') {
    filter.category = category;
  }
  const projects = await PortfolioModel.find(filter).sort({ featured: -1, createdAt: -1 }).lean();
  res.json({ projects });
});

router.get('/portfolio/:slug', async (req: Request, res: Response) => {
  const project = await PortfolioModel.findOne({
    slug: req.params.slug,
    status: 'published',
  }).lean();
  if (!project) {
    res.status(404).json({ error: 'Portfolio project not found' });
    return;
  }
  const related = await PortfolioModel.find({
    _id: { $ne: project._id },
    status: 'published',
  })
    .limit(3)
    .lean();
  res.json({ project, related });
});

router.get('/blog', async (req: Request, res: Response) => {
  const category = req.query.category as string | undefined;
  const filter: Record<string, unknown> = { status: 'published' };
  if (category && category !== 'All') {
    filter.category = category;
  }
  const posts = await BlogPostModel.find(filter).sort({ publishedAt: -1 }).lean();
  res.json({ posts });
});

router.get('/blog/:slug', async (req: Request, res: Response) => {
  const post = await BlogPostModel.findOne({
    slug: req.params.slug,
    status: 'published',
  }).lean();
  if (!post) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  const related = await BlogPostModel.find({
    _id: { $ne: post._id },
    status: 'published',
  })
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();
  res.json({ post, related });
});

const siteAssessmentSchema = z.object({
  fullName: z.string().min(2).max(140),
  email: z.string().email(),
  phone: z.string().min(5).max(40),
  country: z.string().min(2).max(80),
  siteAddress: z.string().min(3).max(300),
  postalCode: z.string().min(2).max(30),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  plotSizeSqm: z.string().max(60).optional(),
  landOwnershipStatus: z.string().min(2),
  planningPermissionStatus: z.string().min(2),
  siteAccessDetails: z.string().min(2),
  utilityAvailability: z.union([z.array(z.string()), z.string()]).optional(),
  preferredHomeModel: z.string().min(2),
  projectBudget: z.string().min(2),
  preferredCompletionDate: z.string().optional(),
  additionalInformation: z.string().max(4000).optional(),
  website_trap: z.string().optional(),
});

router.post(
  '/site-assessments',
  optionalAuth,
  formSubmissionLimiter,
  uploadMiddleware.fields([
    { name: 'sitePhotos', maxCount: 5 },
    { name: 'landDocuments', maxCount: 4 },
    { name: 'sitePlans', maxCount: 4 },
    { name: 'planningDocuments', maxCount: 4 },
  ]),
  async (req: AuthenticatedRequest, res: Response) => {
    if (req.body.website_trap) {
      res.status(400).json({ error: 'Spam check failed' });
      return;
    }

    const parsed = siteAssessmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please complete all required site assessment fields',
        details: parsed.error.flatten(),
      });
      return;
    }

    const filesMap = (req.files || {}) as Record<string, Express.Multer.File[]>;
    const uploads: {
      category: 'site_photo' | 'land_document' | 'site_plan' | 'planning_document';
      originalName: string;
      url: string;
      mimeType: string;
      sizeBytes: number;
    }[] = [];

    const categoryMapping: [string, 'site_photo' | 'land_document' | 'site_plan' | 'planning_document'][] = [
      ['sitePhotos', 'site_photo'],
      ['landDocuments', 'land_document'],
      ['sitePlans', 'site_plan'],
      ['planningDocuments', 'planning_document'],
    ];

    for (const [field, cat] of categoryMapping) {
      for (const file of filesMap[field] || []) {
        const stored = await persistUploadedFile(file);
        uploads.push({
          category: cat,
          originalName: stored.originalName,
          url: stored.url,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
        });
      }
    }

    const utilityList = Array.isArray(parsed.data.utilityAvailability)
      ? parsed.data.utilityAvailability
      : typeof parsed.data.utilityAvailability === 'string' && parsed.data.utilityAvailability
        ? parsed.data.utilityAvailability.split(',').map((s) => s.trim())
        : [];

    let matchedUserId = req.user?.sub;
    if (!matchedUserId) {
      const existingUser = await UserModel.findOne({
        email: parsed.data.email.toLowerCase(),
      }).lean();
      if (existingUser) matchedUserId = String(existingUser._id);
    }

    const referenceNumber = makeRef('EVH-SITE');
    const assessment = await SiteAssessmentModel.create({
      referenceNumber,
      userId: matchedUserId,
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      country: parsed.data.country,
      siteAddress: parsed.data.siteAddress,
      postalCode: parsed.data.postalCode,
      coordinates:
        parsed.data.lat !== undefined && parsed.data.lng !== undefined
          ? { lat: parsed.data.lat, lng: parsed.data.lng }
          : undefined,
      plotSizeSqm: parsed.data.plotSizeSqm,
      landOwnershipStatus: parsed.data.landOwnershipStatus,
      planningPermissionStatus: parsed.data.planningPermissionStatus,
      siteAccessDetails: parsed.data.siteAccessDetails,
      utilityAvailability: utilityList,
      preferredHomeModel: parsed.data.preferredHomeModel,
      projectBudget: parsed.data.projectBudget,
      preferredCompletionDate: parsed.data.preferredCompletionDate,
      additionalInformation: parsed.data.additionalInformation,
      uploads,
      assessmentStatus: 'submitted',
    });

    await Promise.all([
      sendEmailNotification({
        to: parsed.data.email,
        subject: `Passivhaus Micro Homes Site Assessment Received (${referenceNumber})`,
        text: `Thank you ${parsed.data.fullName}. Your site assessment enquiry ${referenceNumber} for ${parsed.data.siteAddress} has been logged for architectural review.`,
        html: buildBrandedEmailHtml(
          'Site Feasibility Assessment Submitted',
          [
            `Dear ${parsed.data.fullName},`,
            `Thank you for submitting your plot details at ${parsed.data.siteAddress}, ${parsed.data.postalCode} (${parsed.data.country}).`,
            `Our architectural and technical team will review access, utilities, and planning parameters prior to consultation. Submission does not imply planning approval or guarantee land suitability.`,
          ],
          referenceNumber
        ),
      }),
      sendEmailNotification({
        to: env.adminNotificationEmail,
        subject: `New Site Assessment: ${referenceNumber}`,
        text: `${parsed.data.fullName} (${parsed.data.country}) submitted site assessment for ${parsed.data.preferredHomeModel}.`,
        html: buildBrandedEmailHtml(
          'New Land Assessment Submission',
          [
            `Applicant: ${parsed.data.fullName} (${parsed.data.email})`,
            `Location: ${parsed.data.siteAddress}, ${parsed.data.country}`,
            `Preferred Home: ${parsed.data.preferredHomeModel}`,
            `Files uploaded: ${uploads.length}`,
          ],
          referenceNumber
        ),
      }),
    ]);

    if (matchedUserId) {
      await NotificationModel.create({
        userId: matchedUserId,
        title: `Site Assessment ${referenceNumber} Received`,
        body: `We are reviewing your site details for ${parsed.data.siteAddress}.`,
        category: 'assessment',
        linkUrl: '/portal',
      });
    }

    await recordAudit(req, 'site_assessment_submitted', 'siteAssessments', String(assessment._id), {
      referenceNumber,
    });

    res.status(201).json({ assessment });
  }
);

const enquirySchema = z.object({
  type: z.enum([
    'general',
    'consultation',
    'callback',
    'quotation',
    'bespoke',
    'developer',
    'newsletter',
  ]),
  fullName: z.string().min(1).max(140).default('Subscriber'),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
  preferredHomeModel: z.string().max(120).optional(),
  budgetRange: z.string().max(120).optional(),
  message: z.string().max(5000).optional(),
  companyName: z.string().max(140).optional(),
  projectUnits: z.coerce.number().optional(),
  preferredDate: z.string().optional(),
  preferredTimeSlot: z.string().optional(),
  meetingFormat: z.enum(['video', 'studio', 'phone']).optional(),
  consultationType: z
    .enum(['architectural', 'site_feasibility', 'developer_b2b', 'finance'])
    .optional(),
  metadata: z.union([z.record(z.unknown()), z.string()]).optional(),
  website_trap: z.string().optional(),
});

router.post(
  '/enquiries',
  optionalAuth,
  formSubmissionLimiter,
  uploadMiddleware.array('attachments', 6),
  async (req: AuthenticatedRequest, res: Response) => {
    if (req.body.website_trap) {
      res.status(400).json({ error: 'Spam check failed' });
      return;
    }

    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid enquiry payload', details: parsed.error.flatten() });
      return;
    }

    const files = (req.files || []) as Express.Multer.File[];
    const attachments: { filename: string; url: string; mimeType: string; sizeBytes: number }[] = [];
    for (const f of files) {
      const stored = await persistUploadedFile(f);
      attachments.push({
        filename: stored.originalName,
        url: stored.url,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      });
    }

    let parsedMeta: Record<string, unknown> | undefined;
    if (typeof parsed.data.metadata === 'string') {
      try {
        parsedMeta = JSON.parse(parsed.data.metadata);
      } catch {
        parsedMeta = { raw: parsed.data.metadata };
      }
    } else {
      parsedMeta = parsed.data.metadata;
    }

    let matchedUserId = req.user?.sub;
    if (!matchedUserId) {
      const u = await UserModel.findOne({ email: parsed.data.email.toLowerCase() }).lean();
      if (u) matchedUserId = String(u._id);
    }

    const referenceNumber = makeRef('EVH-ENQ');
    const enquiry = await EnquiryModel.create({
      referenceNumber,
      type: parsed.data.type,
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      country: parsed.data.country,
      preferredHomeModel: parsed.data.preferredHomeModel,
      budgetRange: parsed.data.budgetRange,
      message: parsed.data.message,
      companyName: parsed.data.companyName,
      projectUnits: parsed.data.projectUnits,
      attachments,
      metadata: parsedMeta,
      userId: matchedUserId,
    });

    if (parsed.data.type === 'consultation' && parsed.data.preferredDate) {
      await ConsultationModel.create({
        referenceNumber: makeRef('CON'),
        userId: matchedUserId,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        country: parsed.data.country,
        consultationType: parsed.data.consultationType || 'architectural',
        preferredDate: parsed.data.preferredDate,
        preferredTimeSlot: parsed.data.preferredTimeSlot || '10:00',
        meetingFormat: parsed.data.meetingFormat || 'video',
        topicSummary: parsed.data.message,
      });
    }

    if (parsed.data.type === 'quotation' && parsed.data.preferredHomeModel) {
      await QuotationModel.create({
        quotationNumber: makeRef('QUO'),
        userId: matchedUserId,
        customerName: parsed.data.fullName,
        customerEmail: parsed.data.email.toLowerCase(),
        country: parsed.data.country || 'United Kingdom',
        homeModelName: parsed.data.preferredHomeModel,
        homeModelSlug: parsed.data.preferredHomeModel.toLowerCase().replace(/\s+/g, '-'),
        currency: 'GBP',
        lineItems: [{ label: `${parsed.data.preferredHomeModel} Quotation Request`, category: 'Enquiry', amount: 0 }],
        subtotal: 0,
        taxAmount: 0,
        totalEstimate: 0,
        isIllustrative: true,
        notes: parsed.data.message,
        status: 'draft',
      });
    }

    await sendEmailNotification({
      to: parsed.data.email,
      subject:
        parsed.data.type === 'newsletter'
          ? 'Welcome to Passivhaus Micro Homes Architectural Journal'
          : `Passivhaus Micro Homes Enquiry Confirmation (${referenceNumber})`,
      text: `Thank you ${parsed.data.fullName}. Reference ${referenceNumber}.`,
      html: buildBrandedEmailHtml(
        parsed.data.type === 'newsletter'
          ? 'Subscribed to Passivhaus Micro Homes Journal'
          : 'Enquiry Received by Passivhaus Micro Homes',
        [
          `Dear ${parsed.data.fullName},`,
          parsed.data.type === 'newsletter'
            ? 'Thank you for subscribing to Passivhaus Micro Homes architectural stories and modular living updates.'
            : `We have received your ${parsed.data.type} enquiry. A specialist will review your notes and follow up promptly.`,
        ],
        referenceNumber
      ),
    });

    await sendEmailNotification({
      to: env.adminNotificationEmail,
      subject: `New ${parsed.data.type} enquiry (${referenceNumber})`,
      text: `${parsed.data.fullName} (${parsed.data.email}): ${parsed.data.message || ''}`,
      html: buildBrandedEmailHtml(
        `New ${parsed.data.type.toUpperCase()} Submission`,
        [
          `From: ${parsed.data.fullName} (${parsed.data.email})`,
          `Country: ${parsed.data.country || 'Not specified'}`,
          `Message: ${parsed.data.message || 'N/A'}`,
        ],
        referenceNumber
      ),
    });

    res.status(201).json({ enquiry });
  }
);

router.get('/sitemap.xml', async (req: Request, res: Response) => {
  const [homes, projects, posts] = await Promise.all([
    HomeModel.find({ status: 'published' }).select('slug updatedAt').lean(),
    PortfolioModel.find({ status: 'published' }).select('slug updatedAt').lean(),
    BlogPostModel.find({ status: 'published' }).select('slug updatedAt').lean(),
  ]);

  const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const base = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.replace(/\/$/, '')
    : forwardedHost
      ? `${proto}://${forwardedHost}`
      : env.clientUrl.replace(/\/$/, '');
  const staticPaths = [
    '/',
    '/homes',
    '/bespoke',
    '/configurator',
    '/cost-calculator',
    '/how-it-works',
    '/whats-included',
    '/check-my-site',
    '/technology',
    '/sustainability',
    '/projects',
    '/developers',
    '/finance',
    '/about',
    '/insights',
    '/contact',
  ];

  const urls = [
    ...staticPaths.map((p) => `<url><loc>${base}${p}</loc><changefreq>weekly</changefreq></url>`),
    ...homes.map((h) => `<url><loc>${base}/homes/${h.slug}</loc><changefreq>weekly</changefreq></url>`),
    ...projects.map((p) => `<url><loc>${base}/projects/${p.slug}</loc><changefreq>monthly</changefreq></url>`),
    ...posts.map((b) => `<url><loc>${base}/insights/${b.slug}</loc><changefreq>monthly</changefreq></url>`),
  ].join('');

  res.setHeader('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
});

export default router;
