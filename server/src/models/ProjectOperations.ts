import mongoose, { Schema, Document, Types } from 'mongoose';

export type ProjectStage =
  | 'Enquiry received'
  | 'Consultation'
  | 'Site assessment'
  | 'Design development'
  | 'Approvals'
  | 'Manufacturing'
  | 'Delivery'
  | 'Installation'
  | 'Handover';

export interface IProject extends Document {
  projectRef: string;
  title: string;
  userId: Types.ObjectId;
  assignedManagerId?: Types.ObjectId;
  homeModelName: string;
  homeModelSlug: string;
  siteLocation: string;
  country: string;
  status: ProjectStage;
  progressPercent: number;
  targetWindowLabel?: string;
  summary: string;
  projectPhotos: { url: string; caption: string; takenAt: string }[];
}

const ProjectSchema = new Schema<IProject>(
  {
    projectRef: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedManagerId: { type: Schema.Types.ObjectId, ref: 'User' },
    homeModelName: { type: String, required: true },
    homeModelSlug: { type: String, required: true },
    siteLocation: { type: String, required: true },
    country: { type: String, required: true },
    status: {
      type: String,
      enum: [
        'Enquiry received',
        'Consultation',
        'Site assessment',
        'Design development',
        'Approvals',
        'Manufacturing',
        'Delivery',
        'Installation',
        'Handover',
      ],
      default: 'Enquiry received',
    },
    progressPercent: { type: Number, min: 0, max: 100, default: 10 },
    targetWindowLabel: { type: String },
    summary: { type: String, required: true },
    projectPhotos: [
      {
        url: String,
        caption: String,
        takenAt: String,
      },
    ],
  },
  { timestamps: true, collection: 'projects' }
);

export const ProjectModel = mongoose.model<IProject>('Project', ProjectSchema);

export interface IProjectMilestone extends Document {
  projectId: Types.ObjectId;
  orderIndex: number;
  phase: ProjectStage;
  title: string;
  description: string;
  startWeek: number;
  durationWeeks: number;
  status: 'completed' | 'in_progress' | 'upcoming';
  deliverableNote?: string;
}

const ProjectMilestoneSchema = new Schema<IProjectMilestone>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    orderIndex: { type: Number, required: true },
    phase: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    startWeek: { type: Number, required: true },
    durationWeeks: { type: Number, required: true },
    status: {
      type: String,
      enum: ['completed', 'in_progress', 'upcoming'],
      default: 'upcoming',
    },
    deliverableNote: { type: String },
  },
  { timestamps: true, collection: 'projectMilestones' }
);

export const ProjectMilestoneModel = mongoose.model<IProjectMilestone>(
  'ProjectMilestone',
  ProjectMilestoneSchema
);

export interface IInvoice extends Document {
  invoiceNumber: string;
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  milestoneLabel: string;
  currency: 'GBP' | 'EUR' | 'DKK';
  amount: number;
  taxAmount: number;
  totalAmount: number;
  dueDate: Date;
  paidAt?: Date;
  status: 'draft' | 'issued' | 'paid' | 'overdue';
  isIllustrative?: boolean;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    milestoneLabel: { type: String, required: true },
    currency: { type: String, enum: ['GBP', 'EUR', 'DKK'], default: 'GBP' },
    amount: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    paidAt: { type: Date },
    status: {
      type: String,
      enum: ['draft', 'issued', 'paid', 'overdue'],
      default: 'issued',
    },
    isIllustrative: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'invoices' }
);

export const InvoiceModel = mongoose.model<IInvoice>('Invoice', InvoiceSchema);

export interface IDocumentRecord extends Document {
  projectId?: Types.ObjectId;
  userId: Types.ObjectId;
  uploadedById: Types.ObjectId;
  title: string;
  category:
    | 'architectural_drawing'
    | 'site_assessment'
    | 'specification'
    | 'contract'
    | 'invoice'
    | 'other';
  fileUrl: string;
  mimeType: string;
  sizeBytes: number;
  versionLabel: string;
  isConfidential: boolean;
}

const DocumentSchema = new Schema<IDocumentRecord>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    uploadedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'architectural_drawing',
        'site_assessment',
        'specification',
        'contract',
        'invoice',
        'other',
      ],
      default: 'other',
    },
    fileUrl: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    versionLabel: { type: String, default: 'v1.0' },
    isConfidential: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'documents' }
);

export const DocumentModel = mongoose.model<IDocumentRecord>('DocumentRecord', DocumentSchema);

export interface IMessage extends Document {
  projectId?: Types.ObjectId;
  customerId: Types.ObjectId;
  senderId: Types.ObjectId;
  senderName: string;
  senderRole: string;
  body: string;
  readByCustomer: boolean;
  readByStaff: boolean;
}

const MessageSchema = new Schema<IMessage>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, required: true },
    body: { type: String, required: true, maxlength: 4000 },
    readByCustomer: { type: Boolean, default: false },
    readByStaff: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'messages' }
);

export const MessageModel = mongoose.model<IMessage>('Message', MessageSchema);

export interface INotification extends Document {
  userId: Types.ObjectId;
  title: string;
  body: string;
  category: 'project' | 'quotation' | 'assessment' | 'message' | 'system';
  linkUrl?: string;
  isRead: boolean;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    category: {
      type: String,
      enum: ['project', 'quotation', 'assessment', 'message', 'system'],
      default: 'system',
    },
    linkUrl: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'notifications' }
);

export const NotificationModel = mongoose.model<INotification>(
  'Notification',
  NotificationSchema
);
