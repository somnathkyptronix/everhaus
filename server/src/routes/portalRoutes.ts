import { Router, Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { persistUploadedFile, uploadMiddleware } from '../middleware/security.js';
import {
  ProjectModel,
  ProjectMilestoneModel,
  InvoiceModel,
  DocumentModel,
  MessageModel,
  NotificationModel,
} from '../models/ProjectOperations.js';
import {
  ConsultationModel,
  QuotationModel,
  SiteAssessmentModel,
} from '../models/CustomerJourney.js';
import { ConfigurationModel } from '../models/ConfigAndPricing.js';
import { streamQuotationPdf } from '../services/pdfService.js';

const router = Router();
router.use(requireAuth);

router.get('/overview', async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.sub;
  const email = req.user!.email;

  const [
    projects,
    configurations,
    quotations,
    invoices,
    documents,
    siteAssessments,
    consultations,
    messages,
    notifications,
  ] = await Promise.all([
    ProjectModel.find({ userId }).sort({ createdAt: -1 }).lean(),
    ConfigurationModel.find({ $or: [{ userId }, { customerEmail: email }] })
      .sort({ createdAt: -1 })
      .lean(),
    QuotationModel.find({ $or: [{ userId }, { customerEmail: email }] })
      .sort({ createdAt: -1 })
      .lean(),
    InvoiceModel.find({ userId }).sort({ dueDate: 1 }).lean(),
    DocumentModel.find({ userId }).sort({ createdAt: -1 }).lean(),
    SiteAssessmentModel.find({ $or: [{ userId }, { email }] })
      .sort({ createdAt: -1 })
      .lean(),
    ConsultationModel.find({ $or: [{ userId }, { email }] })
      .sort({ createdAt: -1 })
      .lean(),
    MessageModel.find({ customerId: userId }).sort({ createdAt: 1 }).lean(),
    NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  const projectIds = projects.map((p) => p._id);
  const milestones = await ProjectMilestoneModel.find({ projectId: { $in: projectIds } })
    .sort({ orderIndex: 1 })
    .lean();

  res.json({
    projects,
    milestones,
    configurations,
    quotations,
    invoices,
    documents,
    siteAssessments,
    consultations,
    messages,
    notifications,
  });
});

router.post('/messages', async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    projectId: z.string().optional(),
    body: z.string().min(1).max(4000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Message body is required' });
    return;
  }

  const msg = await MessageModel.create({
    projectId: parsed.data.projectId || undefined,
    customerId: req.user!.sub,
    senderId: req.user!.sub,
    senderName: req.user!.fullName,
    senderRole: req.user!.role,
    body: parsed.data.body,
    readByCustomer: true,
    readByStaff: false,
  });

  res.status(201).json({ message: msg });
});

router.post(
  '/documents',
  uploadMiddleware.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No file attached' });
      return;
    }
    const stored = await persistUploadedFile(req.file);
    const doc = await DocumentModel.create({
      projectId: req.body.projectId || undefined,
      userId: req.user!.sub,
      uploadedById: req.user!.sub,
      title: req.body.title || stored.originalName,
      category: req.body.category || 'other',
      fileUrl: stored.url,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      versionLabel: 'Client Upload',
    });

    res.status(201).json({ document: doc });
  }
);

router.patch('/notifications/:id/read', async (req: AuthenticatedRequest, res: Response) => {
  await NotificationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.sub },
    { $set: { isRead: true } }
  );
  res.json({ ok: true });
});

router.post('/consultations', async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    consultationType: z.enum(['architectural', 'site_feasibility', 'developer_b2b', 'finance']),
    preferredDate: z.string().min(4),
    preferredTimeSlot: z.string().min(2),
    meetingFormat: z.enum(['video', 'studio', 'phone']),
    topicSummary: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid consultation request' });
    return;
  }

  const ref = `CON-${Date.now().toString(36).toUpperCase().slice(-5)}`;
  const consultation = await ConsultationModel.create({
    referenceNumber: ref,
    userId: req.user!.sub,
    fullName: req.user!.fullName,
    email: req.user!.email,
    ...parsed.data,
  });

  res.status(201).json({ consultation });
});

router.get('/quotations/:id/pdf', async (req: AuthenticatedRequest, res: Response) => {
  const quote = await QuotationModel.findOne({
    _id: req.params.id,
    $or: [{ userId: req.user!.sub }, { customerEmail: req.user!.email }],
  }).lean();

  if (!quote) {
    res.status(404).json({ error: 'Quotation not found' });
    return;
  }

  streamQuotationPdf(res, {
    referenceNumber: quote.quotationNumber,
    customerName: quote.customerName,
    customerEmail: quote.customerEmail,
    country: quote.country,
    homeModelName: quote.homeModelName,
    currency: quote.currency,
    lineItems: quote.lineItems,
    subtotal: quote.subtotal,
    taxAmount: quote.taxAmount,
    totalEstimate: quote.totalEstimate,
    disclaimer:
      'Indicative project quotation subject to site inspection and final technical specification.',
  });
});

export default router;
