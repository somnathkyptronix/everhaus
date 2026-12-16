import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPortfolioItem extends Document {
  title: string;
  slug: string;
  category: 'Residential' | 'Bespoke' | 'Hospitality' | 'Commercial' | 'Modular developments';
  location: string;
  floorAreaSqm: number;
  summary: string;
  architecturalConcept: string;
  specifications: { label: string; value: string }[];
  heroImage: string;
  galleryImages: string[];
  constructionImages: string[];
  isDemonstration: boolean;
  disclaimerLabel: string;
  featured: boolean;
  status: 'published' | 'draft';
}

const PortfolioSchema = new Schema<IPortfolioItem>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      enum: ['Residential', 'Bespoke', 'Hospitality', 'Commercial', 'Modular developments'],
      required: true,
    },
    location: { type: String, required: true },
    floorAreaSqm: { type: Number, required: true },
    summary: { type: String, required: true },
    architecturalConcept: { type: String, required: true },
    specifications: [{ label: String, value: String }],
    heroImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    constructionImages: [{ type: String }],
    isDemonstration: { type: Boolean, default: true },
    disclaimerLabel: {
      type: String,
      default: 'Demonstration Architectural Concept — Illustrative Portfolio Visualization',
    },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
  },
  { timestamps: true, collection: 'portfolio' }
);

export const PortfolioModel = mongoose.model<IPortfolioItem>('PortfolioItem', PortfolioSchema);

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readingTimeMinutes: number;
  publishedAt: Date;
  status: 'published' | 'draft';
  seo: { title: string; description: string };
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, required: true },
    authorName: { type: String, default: 'Passivhaus Micro Homes Architectural Editorial' },
    readingTimeMinutes: { type: Number, default: 5 },
    publishedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'blogPosts' }
);

export const BlogPostModel = mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);

export interface IMediaAsset extends Document {
  title: string;
  kind: 'image' | 'video' | 'model3d' | 'floorplan' | 'document';
  url: string;
  publicId?: string;
  mimeType: string;
  sizeBytes: number;
  altText?: string;
  tags: string[];
  uploadedById?: Types.ObjectId;
}

const MediaSchema = new Schema<IMediaAsset>(
  {
    title: { type: String, required: true },
    kind: {
      type: String,
      enum: ['image', 'video', 'model3d', 'floorplan', 'document'],
      default: 'image',
    },
    url: { type: String, required: true },
    publicId: { type: String },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    altText: { type: String },
    tags: [{ type: String }],
    uploadedById: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'media' }
);

export const MediaModel = mongoose.model<IMediaAsset>('MediaAsset', MediaSchema);

export interface ITranslation extends Document {
  locale: 'en' | 'da' | 'de';
  namespace: string;
  key: string;
  value: string;
}

const TranslationSchema = new Schema<ITranslation>(
  {
    locale: { type: String, enum: ['en', 'da', 'de'], required: true },
    namespace: { type: String, required: true, default: 'common' },
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { timestamps: true, collection: 'translations' }
);

TranslationSchema.index({ locale: 1, namespace: 1, key: 1 }, { unique: true });

export const TranslationModel = mongoose.model<ITranslation>('Translation', TranslationSchema);

export interface ISiteSettings extends Document {
  key: string;
  brandName: string;
  tagline: string;
  alternativeHeadline: string;
  contactEmail: string;
  contactPhone: string;
  studioLocation: string;
  businessHours: string;
  socialLinks: { label: string; url: string }[];
  enabledLanguages: ('en' | 'da' | 'de')[];
  enabledCurrencies: ('GBP' | 'EUR' | 'DKK')[];
  exchangeRatesFromGBP: {
    GBP: number;
    EUR: number;
    DKK: number;
  };
  seoDefaults: {
    siteTitle: string;
    metaDescription: string;
    ogImage: string;
  };
  emailTemplates: {
    key: string;
    subject: string;
    introText: string;
  }[];
  homepageContent: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    introHeadline: string;
    introBody: string;
  };
}

const SettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, unique: true, default: 'global' },
    brandName: { type: String, default: 'Passivhaus Micro Homes' },
    tagline: { type: String, default: 'Designed for Life. Built for Tomorrow.' },
    alternativeHeadline: {
      type: String,
      default: 'A Better Way to Build. A Beautiful Way to Live.',
    },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    studioLocation: { type: String, default: '' },
    businessHours: { type: String, default: 'By architectural studio appointment' },
    socialLinks: [{ label: String, url: String }],
    enabledLanguages: [{ type: String, enum: ['en', 'da', 'de'] }],
    enabledCurrencies: [{ type: String, enum: ['GBP', 'EUR', 'DKK'] }],
    exchangeRatesFromGBP: {
      GBP: { type: Number, default: 1 },
      EUR: { type: Number, default: 1.18 },
      DKK: { type: Number, default: 8.8 },
    },
    seoDefaults: {
      siteTitle: { type: String, default: 'Passivhaus Micro Homes — Premium Modular Homes' },
      metaDescription: {
        type: String,
        default:
          'Contemporary Scandinavian-inspired modular architecture. Designed for Life. Built for Tomorrow.',
      },
      ogImage: { type: String, default: '/assets/images/hero-twilight.webp' },
    },
    emailTemplates: [
      {
        key: String,
        subject: String,
        introText: String,
      },
    ],
    homepageContent: {
      heroEyebrow: { type: String, default: 'A NEW STANDARD IN MODULAR LIVING' },
      heroTitle: { type: String, default: 'Designed for Life.\nBuilt for Tomorrow.' },
      heroSubtitle: {
        type: String,
        default:
          'Discover thoughtfully designed modular homes that bring contemporary architecture, intelligent construction and everyday comfort together.',
      },
      introHeadline: { type: String, default: 'Less Complexity. More Possibility.' },
      introBody: {
        type: String,
        default:
          'Passivhaus Micro Homes brings a more considered approach to modern living. Our modular home concept combines architectural design, efficient construction and flexible spaces designed around the way people live.',
      },
    },
  },
  { timestamps: true, collection: 'settings' }
);

export const SiteSettingsModel = mongoose.model<ISiteSettings>('SiteSettings', SettingsSchema);

export interface IAuditLog extends Document {
  actorId?: Types.ObjectId;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    actorEmail: { type: String },
    actorRole: { type: String },
    action: { type: String, required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String },
    details: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
  },
  { timestamps: true, collection: 'auditLogs' }
);

export const AuditLogModel = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
