import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEnquiry extends Document {
  referenceNumber: string;
  type:
    | 'general'
    | 'consultation'
    | 'callback'
    | 'quotation'
    | 'bespoke'
    | 'developer'
    | 'newsletter';
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  preferredHomeModel?: string;
  budgetRange?: string;
  message?: string;
  companyName?: string;
  projectUnits?: number;
  attachments?: { filename: string; url: string; mimeType: string; sizeBytes: number }[];
  metadata?: Record<string, unknown>;
  userId?: Types.ObjectId;
  status: 'new' | 'in_review' | 'responded' | 'archived';
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    type: {
      type: String,
      required: true,
      enum: [
        'general',
        'consultation',
        'callback',
        'quotation',
        'bespoke',
        'developer',
        'newsletter',
      ],
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 40 },
    country: { type: String, trim: true, maxlength: 80 },
    preferredHomeModel: { type: String, trim: true },
    budgetRange: { type: String, trim: true },
    message: { type: String, maxlength: 5000 },
    companyName: { type: String, trim: true },
    projectUnits: { type: Number },
    attachments: [
      {
        filename: String,
        url: String,
        mimeType: String,
        sizeBytes: Number,
      },
    ],
    metadata: { type: Schema.Types.Mixed },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    status: {
      type: String,
      enum: ['new', 'in_review', 'responded', 'archived'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true, collection: 'enquiries' }
);

export const EnquiryModel = mongoose.model<IEnquiry>('Enquiry', EnquirySchema);

export interface ISiteAssessment extends Document {
  referenceNumber: string;
  userId?: Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  siteAddress: string;
  postalCode: string;
  coordinates?: { lat: number; lng: number };
  plotSizeSqm?: string;
  landOwnershipStatus: string;
  planningPermissionStatus: string;
  siteAccessDetails: string;
  utilityAvailability: string[];
  preferredHomeModel: string;
  projectBudget: string;
  preferredCompletionDate?: string;
  additionalInformation?: string;
  uploads: {
    category: 'site_photo' | 'land_document' | 'site_plan' | 'planning_document';
    originalName: string;
    url: string;
    mimeType: string;
    sizeBytes: number;
  }[];
  assessmentStatus:
    | 'submitted'
    | 'initial_review'
    | 'technical_check'
    | 'report_ready'
    | 'consultation_booked';
  reviewerNotes?: string;
}

const SiteAssessmentSchema = new Schema<ISiteAssessment>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    siteAddress: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    plotSizeSqm: { type: String },
    landOwnershipStatus: { type: String, required: true },
    planningPermissionStatus: { type: String, required: true },
    siteAccessDetails: { type: String, required: true },
    utilityAvailability: [{ type: String }],
    preferredHomeModel: { type: String, required: true },
    projectBudget: { type: String, required: true },
    preferredCompletionDate: { type: String },
    additionalInformation: { type: String },
    uploads: [
      {
        category: {
          type: String,
          enum: ['site_photo', 'land_document', 'site_plan', 'planning_document'],
        },
        originalName: String,
        url: String,
        mimeType: String,
        sizeBytes: Number,
      },
    ],
    assessmentStatus: {
      type: String,
      enum: [
        'submitted',
        'initial_review',
        'technical_check',
        'report_ready',
        'consultation_booked',
      ],
      default: 'submitted',
      index: true,
    },
    reviewerNotes: { type: String },
  },
  { timestamps: true, collection: 'siteAssessments' }
);

export const SiteAssessmentModel = mongoose.model<ISiteAssessment>(
  'SiteAssessment',
  SiteAssessmentSchema
);

export interface IQuotation extends Document {
  quotationNumber: string;
  userId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  configurationId?: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  country: string;
  homeModelName: string;
  homeModelSlug: string;
  currency: 'GBP' | 'EUR' | 'DKK';
  lineItems: { label: string; category: string; amount: number }[];
  subtotal: number;
  taxAmount: number;
  totalEstimate: number;
  isIllustrative: boolean;
  validUntil?: Date;
  notes?: string;
  status: 'draft' | 'issued' | 'accepted' | 'expired';
}

const QuotationSchema = new Schema<IQuotation>(
  {
    quotationNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    configurationId: { type: Schema.Types.ObjectId, ref: 'Configuration' },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    country: { type: String, required: true },
    homeModelName: { type: String, required: true },
    homeModelSlug: { type: String, required: true },
    currency: { type: String, enum: ['GBP', 'EUR', 'DKK'], default: 'GBP' },
    lineItems: [
      {
        label: { type: String, required: true },
        category: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    totalEstimate: { type: Number, required: true },
    isIllustrative: { type: Boolean, default: true },
    validUntil: { type: Date },
    notes: { type: String },
    status: {
      type: String,
      enum: ['draft', 'issued', 'accepted', 'expired'],
      default: 'issued',
    },
  },
  { timestamps: true, collection: 'quotations' }
);

export const QuotationModel = mongoose.model<IQuotation>('Quotation', QuotationSchema);

export interface IConsultation extends Document {
  referenceNumber: string;
  userId?: Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  consultationType: 'architectural' | 'site_feasibility' | 'developer_b2b' | 'finance';
  preferredDate: string;
  preferredTimeSlot: string;
  meetingFormat: 'video' | 'studio' | 'phone';
  topicSummary?: string;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
}

const ConsultationSchema = new Schema<IConsultation>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String },
    country: { type: String },
    consultationType: {
      type: String,
      enum: ['architectural', 'site_feasibility', 'developer_b2b', 'finance'],
      default: 'architectural',
    },
    preferredDate: { type: String, required: true },
    preferredTimeSlot: { type: String, required: true },
    meetingFormat: { type: String, enum: ['video', 'studio', 'phone'], default: 'video' },
    topicSummary: { type: String },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'completed', 'cancelled'],
      default: 'requested',
    },
  },
  { timestamps: true, collection: 'consultations' }
);

export const ConsultationModel = mongoose.model<IConsultation>(
  'Consultation',
  ConsultationSchema
);
