import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  ADMIN_ROLES,
  AuthenticatedRequest,
  requireAuth,
  requireRoles,
} from '../middleware/auth.js';
import { persistUploadedFile, uploadMiddleware } from '../middleware/security.js';
import { recordAudit } from '../services/auditService.js';
import {
  FloorPlanModel,
  HomeModel,
  HomeSpecificationModel,
} from '../models/HomeModels.js';
import {
  ConfigurationOptionModel,
  PricingRuleModel,
} from '../models/ConfigAndPricing.js';
import {
  ConsultationModel,
  EnquiryModel,
  QuotationModel,
  SiteAssessmentModel,
} from '../models/CustomerJourney.js';
import {
  DocumentModel,
  InvoiceModel,
  MessageModel,
  NotificationModel,
  ProjectMilestoneModel,
  ProjectModel,
} from '../models/ProjectOperations.js';
import {
  AuditLogModel,
  BlogPostModel,
  MediaModel,
  PortfolioModel,
  SiteSettingsModel,
  TranslationModel,
} from '../models/ContentAndSystem.js';
import { RoleModel, UserModel } from '../models/UserAndRole.js';

const router = Router();
router.use(requireAuth, requireRoles(...ADMIN_ROLES));

// --- Analytics & Overview ---
router.get('/analytics', async (_req: AuthenticatedRequest, res: Response) => {
  const [
    homesCount,
    enquiriesCount,
    assessmentsCount,
    projectsCount,
    quotationsCount,
    customersCount,
    recentEnquiries,
    recentAssessments,
    auditLogs,
  ] = await Promise.all([
    HomeModel.countDocuments(),
    EnquiryModel.countDocuments(),
    SiteAssessmentModel.countDocuments(),
    ProjectModel.countDocuments(),
    QuotationModel.countDocuments(),
    UserModel.countDocuments({ roleName: 'Customer' }),
    EnquiryModel.find().sort({ createdAt: -1 }).limit(6).lean(),
    SiteAssessmentModel.find().sort({ createdAt: -1 }).limit(6).lean(),
    AuditLogModel.find().sort({ createdAt: -1 }).limit(15).lean(),
  ]);

  res.json({
    metrics: {
      homesCount,
      enquiriesCount,
      assessmentsCount,
      projectsCount,
      quotationsCount,
      customersCount,
    },
    recentEnquiries,
    recentAssessments,
    auditLogs,
  });
});

// --- Homes, Specs & Floor Plans ---
router.get('/homes', async (_req: AuthenticatedRequest, res: Response) => {
  const [homes, specs, floorPlans] = await Promise.all([
    HomeModel.find().sort({ displayOrder: 1 }).lean(),
    HomeSpecificationModel.find().lean(),
    FloorPlanModel.find().lean(),
  ]);
  res.json({ homes, specs, floorPlans });
});

router.post(
  '/homes',
  requireRoles('Super Admin', 'Content Manager', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const home = await HomeModel.create(req.body);
    await recordAudit(req, 'create_home', 'homes', String(home._id), { name: home.name });
    res.status(201).json({ home });
  }
);

router.patch(
  '/homes/:id',
  requireRoles('Super Admin', 'Content Manager', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const home = await HomeModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    if (!home) {
      res.status(404).json({ error: 'Home not found' });
      return;
    }
    await recordAudit(req, 'update_home', 'homes', req.params.id);
    res.json({ home });
  }
);

router.delete(
  '/homes/:id',
  requireRoles('Super Admin'),
  async (req: AuthenticatedRequest, res: Response) => {
    await HomeModel.findByIdAndDelete(req.params.id);
    await recordAudit(req, 'delete_home', 'homes', req.params.id);
    res.json({ ok: true });
  }
);

router.put(
  '/homes/:homeId/specification',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const spec = await HomeSpecificationModel.findOneAndUpdate(
      { homeId: req.params.homeId },
      { $set: { ...req.body, homeId: req.params.homeId } },
      { upsert: true, new: true }
    ).lean();
    await recordAudit(req, 'upsert_specification', 'homeSpecifications', String(spec._id));
    res.json({ specification: spec });
  }
);

router.post(
  '/floor-plans',
  requireRoles('Super Admin', 'Content Manager', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const fp = await FloorPlanModel.create(req.body);
    await recordAudit(req, 'create_floor_plan', 'floorPlans', String(fp._id));
    res.status(201).json({ floorPlan: fp });
  }
);

router.patch(
  '/floor-plans/:id',
  requireRoles('Super Admin', 'Content Manager', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const fp = await FloorPlanModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    res.json({ floorPlan: fp });
  }
);

// --- Configurator Options & Pricing Rules ---
router.get('/pricing-and-options', async (_req: AuthenticatedRequest, res: Response) => {
  const [options, rules] = await Promise.all([
    ConfigurationOptionModel.find().sort({ stepGroup: 1, displayOrder: 1 }).lean(),
    PricingRuleModel.find().sort({ countryName: 1 }).lean(),
  ]);
  res.json({ options, rules });
});

router.post(
  '/config-options',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const opt = await ConfigurationOptionModel.create(req.body);
    await recordAudit(req, 'create_config_option', 'configurationOptions', String(opt._id));
    res.status(201).json({ option: opt });
  }
);

router.patch(
  '/config-options/:id',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const opt = await ConfigurationOptionModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    await recordAudit(req, 'update_config_option', 'configurationOptions', req.params.id);
    res.json({ option: opt });
  }
);

router.patch(
  '/pricing-rules/:id',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const rule = await PricingRuleModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    await recordAudit(req, 'update_pricing_rule', 'pricingRules', req.params.id);
    res.json({ rule });
  }
);

// --- Enquiries, Consultations & Site Assessments ---
router.get('/enquiries', async (_req: AuthenticatedRequest, res: Response) => {
  const [enquiries, consultations, assessments] = await Promise.all([
    EnquiryModel.find().sort({ createdAt: -1 }).lean(),
    ConsultationModel.find().sort({ createdAt: -1 }).lean(),
    SiteAssessmentModel.find().sort({ createdAt: -1 }).lean(),
  ]);
  res.json({ enquiries, consultations, assessments });
});

router.patch(
  '/enquiries/:id',
  requireRoles('Super Admin', 'Sales Manager', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const updated = await EnquiryModel.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true }
    ).lean();
    await recordAudit(req, 'update_enquiry', 'enquiries', req.params.id);
    res.json({ enquiry: updated });
  }
);

router.patch(
  '/site-assessments/:id',
  requireRoles('Super Admin', 'Sales Manager', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const updated = await SiteAssessmentModel.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          assessmentStatus: req.body.assessmentStatus,
          reviewerNotes: req.body.reviewerNotes,
        },
      },
      { new: true }
    ).lean();
    if (updated?.userId) {
      await NotificationModel.create({
        userId: updated.userId,
        title: `Site Assessment ${updated.referenceNumber} Updated`,
        body: `Status updated to ${updated.assessmentStatus.replace(/_/g, ' ')}.`,
        category: 'assessment',
        linkUrl: '/portal',
      });
    }
    await recordAudit(req, 'update_site_assessment', 'siteAssessments', req.params.id);
    res.json({ assessment: updated });
  }
);

router.patch(
  '/consultations/:id',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const updated = await ConsultationModel.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true }
    ).lean();
    res.json({ consultation: updated });
  }
);

// --- Projects, Milestones, Quotations, Invoices, Documents & Messages ---
router.get('/projects', async (_req: AuthenticatedRequest, res: Response) => {
  const [projects, milestones, quotations, invoices, documents, messages] = await Promise.all([
    ProjectModel.find().populate('userId', 'fullName email').sort({ createdAt: -1 }).lean(),
    ProjectMilestoneModel.find().sort({ orderIndex: 1 }).lean(),
    QuotationModel.find().sort({ createdAt: -1 }).lean(),
    InvoiceModel.find().sort({ createdAt: -1 }).lean(),
    DocumentModel.find().sort({ createdAt: -1 }).lean(),
    MessageModel.find().sort({ createdAt: -1 }).limit(50).lean(),
  ]);
  res.json({ projects, milestones, quotations, invoices, documents, messages });
});

router.post(
  '/projects',
  requireRoles('Super Admin', 'Project Manager', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const projectRef = `PRJ-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const project = await ProjectModel.create({ ...req.body, projectRef });

    // Create default 9-stage milestone plan
    const stages = [
      'Enquiry received',
      'Consultation',
      'Site assessment',
      'Design development',
      'Approvals',
      'Manufacturing',
      'Delivery',
      'Installation',
      'Handover',
    ];
    await ProjectMilestoneModel.insertMany(
      stages.map((phase, i) => ({
        projectId: project._id,
        orderIndex: i + 1,
        phase,
        title: phase,
        description: `Passivhaus Micro Homes milestone phase: ${phase}`,
        startWeek: i * 2 + 1,
        durationWeeks: 2,
        status: i === 0 ? 'completed' : i === 1 ? 'in_progress' : 'upcoming',
      }))
    );

    await NotificationModel.create({
      userId: project.userId,
      title: `New Project Created (${projectRef})`,
      body: `Your project "${project.title}" is now active in the Client Portal.`,
      category: 'project',
      linkUrl: '/portal',
    });

    await recordAudit(req, 'create_project', 'projects', String(project._id));
    res.status(201).json({ project });
  }
);

router.patch(
  '/projects/:id',
  requireRoles('Super Admin', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const project = await ProjectModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    if (project) {
      await NotificationModel.create({
        userId: project.userId,
        title: `Project ${project.projectRef} Status: ${project.status}`,
        body: `Overall progress is now ${project.progressPercent}%.`,
        category: 'project',
        linkUrl: '/portal',
      });
    }
    await recordAudit(req, 'update_project', 'projects', req.params.id);
    res.json({ project });
  }
);

router.patch(
  '/milestones/:id',
  requireRoles('Super Admin', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const milestone = await ProjectMilestoneModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    await recordAudit(req, 'update_milestone', 'projectMilestones', req.params.id);
    res.json({ milestone });
  }
);

router.post(
  '/quotations',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const quotationNumber = `QUO-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const quotation = await QuotationModel.create({ ...req.body, quotationNumber });
    await recordAudit(req, 'create_quotation', 'quotations', String(quotation._id));
    res.status(201).json({ quotation });
  }
);

router.post(
  '/invoices',
  requireRoles('Super Admin', 'Sales Manager', 'Project Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const invoiceNumber = `INV-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const invoice = await InvoiceModel.create({ ...req.body, invoiceNumber });
    await recordAudit(req, 'create_invoice', 'invoices', String(invoice._id));
    res.status(201).json({ invoice });
  }
);

router.patch(
  '/invoices/:id',
  requireRoles('Super Admin', 'Sales Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const invoice = await InvoiceModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    res.json({ invoice });
  }
);

router.post(
  '/documents',
  requireRoles('Super Admin', 'Project Manager', 'Sales Manager'),
  uploadMiddleware.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'File required' });
      return;
    }
    const stored = await persistUploadedFile(req.file);
    const doc = await DocumentModel.create({
      projectId: req.body.projectId,
      userId: req.body.userId,
      uploadedById: req.user!.sub,
      title: req.body.title || stored.originalName,
      category: req.body.category || 'architectural_drawing',
      fileUrl: stored.url,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      versionLabel: req.body.versionLabel || 'v1.0',
    });
    await recordAudit(req, 'upload_client_document', 'documents', String(doc._id));
    res.status(201).json({ document: doc });
  }
);

router.post('/messages/reply', async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    customerId: z.string(),
    projectId: z.string().optional(),
    body: z.string().min(1).max(4000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid reply' });
    return;
  }
  const message = await MessageModel.create({
    customerId: parsed.data.customerId,
    projectId: parsed.data.projectId,
    senderId: req.user!.sub,
    senderName: req.user!.fullName,
    senderRole: req.user!.role,
    body: parsed.data.body,
    readByCustomer: false,
    readByStaff: true,
  });
  await NotificationModel.create({
    userId: parsed.data.customerId,
    title: 'New Message from Passivhaus Micro Homes Studio',
    body: parsed.data.body.slice(0, 120),
    category: 'message',
    linkUrl: '/portal',
  });
  res.status(201).json({ message });
});

// --- Portfolio & Blog CMS ---
router.get('/content', async (_req: AuthenticatedRequest, res: Response) => {
  const [portfolio, blogPosts, media, translations, settings] = await Promise.all([
    PortfolioModel.find().sort({ createdAt: -1 }).lean(),
    BlogPostModel.find().sort({ publishedAt: -1 }).lean(),
    MediaModel.find().sort({ createdAt: -1 }).lean(),
    TranslationModel.find().sort({ locale: 1, key: 1 }).lean(),
    SiteSettingsModel.findOne({ key: 'global' }).lean(),
  ]);
  res.json({ portfolio, blogPosts, media, translations, settings });
});

router.post(
  '/portfolio',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await PortfolioModel.create(req.body);
    await recordAudit(req, 'create_portfolio', 'portfolio', String(item._id));
    res.status(201).json({ item });
  }
);

router.patch(
  '/portfolio/:id',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const item = await PortfolioModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    res.json({ item });
  }
);

router.post(
  '/blog',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const post = await BlogPostModel.create(req.body);
    await recordAudit(req, 'create_blog_post', 'blogPosts', String(post._id));
    res.status(201).json({ post });
  }
);

router.patch(
  '/blog/:id',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const post = await BlogPostModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).lean();
    res.json({ post });
  }
);

router.post(
  '/media/upload',
  requireRoles('Super Admin', 'Content Manager', 'Project Manager'),
  uploadMiddleware.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No media file attached' });
      return;
    }
    const stored = await persistUploadedFile(req.file);
    const asset = await MediaModel.create({
      title: req.body.title || stored.originalName,
      kind: req.body.kind || 'image',
      url: stored.url,
      publicId: stored.publicId,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      altText: req.body.altText || '',
      uploadedById: req.user!.sub,
    });
    await recordAudit(req, 'upload_media', 'media', String(asset._id));
    res.status(201).json({ asset });
  }
);

router.put(
  '/translations',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const schema = z.object({
      locale: z.enum(['en', 'da', 'de']),
      namespace: z.string().default('common'),
      key: z.string().min(1),
      value: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid translation entry' });
      return;
    }
    const item = await TranslationModel.findOneAndUpdate(
      { locale: parsed.data.locale, namespace: parsed.data.namespace, key: parsed.data.key },
      { $set: { value: parsed.data.value } },
      { upsert: true, new: true }
    ).lean();
    res.json({ translation: item });
  }
);

router.put(
  '/settings',
  requireRoles('Super Admin', 'Content Manager'),
  async (req: AuthenticatedRequest, res: Response) => {
    const settings = await SiteSettingsModel.findOneAndUpdate(
      { key: 'global' },
      { $set: req.body },
      { upsert: true, new: true }
    ).lean();
    await recordAudit(req, 'update_settings', 'settings', 'global');
    res.json({ settings });
  }
);

// --- Users & Roles (Super Admin) ---
router.get('/users', async (_req: AuthenticatedRequest, res: Response) => {
  const [users, roles] = await Promise.all([
    UserModel.find().sort({ createdAt: -1 }).lean(),
    RoleModel.find().lean(),
  ]);
  res.json({ users, roles });
});

router.post(
  '/users',
  requireRoles('Super Admin'),
  async (req: AuthenticatedRequest, res: Response) => {
    const schema = z.object({
      fullName: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(8),
      roleName: z.enum([
        'Super Admin',
        'Sales Manager',
        'Project Manager',
        'Content Manager',
        'Customer',
      ]),
      country: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid user details' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const roleDoc = await RoleModel.findOne({ name: parsed.data.roleName });
    const user = await UserModel.create({
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      roleName: parsed.data.roleName,
      roleRef: roleDoc?._id,
      country: parsed.data.country,
    });
    await recordAudit(req, 'create_user', 'users', String(user._id), {
      role: user.roleName,
    });
    res.status(201).json({ user });
  }
);

router.patch(
  '/users/:id',
  requireRoles('Super Admin'),
  async (req: AuthenticatedRequest, res: Response) => {
    const update: Record<string, unknown> = {};
    if (req.body.roleName) update.roleName = req.body.roleName;
    if (typeof req.body.isActive === 'boolean') update.isActive = req.body.isActive;
    const user = await UserModel.findByIdAndUpdate(req.params.id, { $set: update }, { new: true }).lean();
    await recordAudit(req, 'update_user', 'users', req.params.id, update);
    res.json({ user });
  }
);

export default router;
