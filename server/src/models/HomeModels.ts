import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IHome extends Document {
  name: string;
  slug: string;
  tagline: string;
  summary: string;
  description: string;
  category: 'Compact' | 'Living' | 'Family' | 'Signature' | 'Commercial' | 'Bespoke';
  useType: 'residential' | 'commercial' | 'both';
  storeys: 1 | 2;
  floorAreaSqm: number;
  footprintDimensions: string;
  bedrooms: number;
  bathrooms: number;
  isApprovedPricing: boolean;
  pricingByCurrency: {
    GBP?: number | null;
    EUR?: number | null;
    DKK?: number | null;
  };
  illustrativeNote: string;
  heroImage: string;
  galleryImages: string[];
  virtualTourUrl?: string;
  model3dUrl?: string;
  hasConceptual3D: boolean;
  dimensions3D: {
    width: number;
    depth: number;
    height: number;
    modules: number;
    lShaped?: boolean;
  };
  brochureTitle: string;
  featured: boolean;
  displayOrder: number;
  status: 'published' | 'draft';
  seo: {
    title: string;
    description: string;
  };
}

const HomeSchema = new Schema<IHome>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, required: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Compact', 'Living', 'Family', 'Signature', 'Commercial', 'Bespoke'],
    },
    useType: { type: String, enum: ['residential', 'commercial', 'both'], default: 'residential' },
    storeys: { type: Number, enum: [1, 2], default: 1 },
    floorAreaSqm: { type: Number, required: true, min: 10 },
    footprintDimensions: { type: String, required: true },
    bedrooms: { type: Number, required: true, min: 0 },
    bathrooms: { type: Number, required: true, min: 0 },
    isApprovedPricing: { type: Boolean, default: false },
    pricingByCurrency: {
      GBP: { type: Number, default: null },
      EUR: { type: Number, default: null },
      DKK: { type: Number, default: null },
    },
    illustrativeNote: {
      type: String,
      default:
        'Illustrative concept specification and demonstration estimate. Final architectural specifications and project pricing are subject to site assessment and design approval.',
    },
    heroImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    virtualTourUrl: { type: String },
    model3dUrl: { type: String },
    hasConceptual3D: { type: Boolean, default: true },
    dimensions3D: {
      width: { type: Number, default: 8 },
      depth: { type: Number, default: 5 },
      height: { type: Number, default: 3.4 },
      modules: { type: Number, default: 1 },
      lShaped: { type: Boolean, default: false },
    },
    brochureTitle: { type: String, default: 'Architectural Concept Specification' },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 1 },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'homes' }
);

HomeSchema.index({ status: 1, displayOrder: 1 });
HomeSchema.index({ floorAreaSqm: 1, bedrooms: 1, category: 1 });

export const HomeModel = mongoose.model<IHome>('Home', HomeSchema);

export interface IHomeSpecification extends Document {
  homeId: Types.ObjectId;
  structuralSystem: string;
  exteriorFinishes: string[];
  interiorFinishes: string[];
  glazingSystem: string;
  heatingAndVentilation: string;
  roofSystem: string;
  availableUpgrades: { name: string; code: string; description: string }[];
  technicalMetrics: { label: string; value: string; statusNote: string }[];
  isIllustrative: boolean;
}

const HomeSpecificationSchema = new Schema<IHomeSpecification>(
  {
    homeId: { type: Schema.Types.ObjectId, ref: 'Home', required: true, unique: true },
    structuralSystem: { type: String, required: true },
    exteriorFinishes: [{ type: String }],
    interiorFinishes: [{ type: String }],
    glazingSystem: { type: String, required: true },
    heatingAndVentilation: { type: String, required: true },
    roofSystem: { type: String, required: true },
    availableUpgrades: [
      {
        name: { type: String, required: true },
        code: { type: String, required: true },
        description: { type: String, required: true },
      },
    ],
    technicalMetrics: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
        statusNote: { type: String, default: 'Illustrative concept target' },
      },
    ],
    isIllustrative: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'homeSpecifications' }
);

export const HomeSpecificationModel = mongoose.model<IHomeSpecification>(
  'HomeSpecification',
  HomeSpecificationSchema
);

export interface IFloorPlan extends Document {
  homeId: Types.ObjectId;
  title: string;
  variantName: string;
  totalAreaSqm: number;
  externalLengthM: number;
  externalWidthM: number;
  svgImageUrl?: string;
  rooms: {
    name: string;
    areaSqm: number;
    dimensions: string;
    x: number;
    y: number;
    w: number;
    h: number;
    zone: 'living' | 'sleeping' | 'utility' | 'terrace';
  }[];
  disclaimer: string;
  isConceptual: boolean;
}

const FloorPlanSchema = new Schema<IFloorPlan>(
  {
    homeId: { type: Schema.Types.ObjectId, ref: 'Home', required: true, index: true },
    title: { type: String, required: true },
    variantName: { type: String, default: 'Standard Layout' },
    totalAreaSqm: { type: Number, required: true },
    externalLengthM: { type: Number, required: true },
    externalWidthM: { type: Number, required: true },
    svgImageUrl: { type: String },
    rooms: [
      {
        name: { type: String, required: true },
        areaSqm: { type: Number, required: true },
        dimensions: { type: String, required: true },
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        w: { type: Number, required: true },
        h: { type: Number, required: true },
        zone: {
          type: String,
          enum: ['living', 'sleeping', 'utility', 'terrace'],
          default: 'living',
        },
      },
    ],
    disclaimer: {
      type: String,
      default:
        'Conceptual layout illustration only — not a certified structural or building control drawing.',
    },
    isConceptual: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'floorPlans' }
);

export const FloorPlanModel = mongoose.model<IFloorPlan>('FloorPlan', FloorPlanSchema);
