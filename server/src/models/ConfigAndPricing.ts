import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IConfigurationOption extends Document {
  stepGroup:
    | 'exterior_finish'
    | 'roof_design'
    | 'windows_doors'
    | 'interior_package'
    | 'additional_feature';
  code: string;
  name: string;
  description: string;
  swatchHex?: string;
  textureNotes?: string;
  priceDelta: {
    GBP: number;
    EUR: number;
    DKK: number;
  };
  supportedCategories: string[];
  isActive: boolean;
  displayOrder: number;
}

const ConfigurationOptionSchema = new Schema<IConfigurationOption>(
  {
    stepGroup: {
      type: String,
      required: true,
      enum: [
        'exterior_finish',
        'roof_design',
        'windows_doors',
        'interior_package',
        'additional_feature',
      ],
      index: true,
    },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    swatchHex: { type: String },
    textureNotes: { type: String },
    priceDelta: {
      GBP: { type: Number, default: 0 },
      EUR: { type: Number, default: 0 },
      DKK: { type: Number, default: 0 },
    },
    supportedCategories: [{ type: String }],
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 1 },
  },
  { timestamps: true, collection: 'configurationOptions' }
);

export const ConfigurationOptionModel = mongoose.model<IConfigurationOption>(
  'ConfigurationOption',
  ConfigurationOptionSchema
);

export interface IConfiguration extends Document {
  userId?: Types.ObjectId;
  referenceCode: string;
  homeId: Types.ObjectId;
  homeName: string;
  homeSlug: string;
  exteriorFinish: string;
  roofDesign: string;
  windowsAndDoors: string;
  interiorPackage: string;
  additionalFeatures: string[];
  projectLocation: {
    country: string;
    cityOrRegion?: string;
    postalCode?: string;
    deliveryNotes?: string;
  };
  currency: 'GBP' | 'EUR' | 'DKK';
  estimatedBreakdown: {
    basePrice: number;
    optionsPrice: number;
    estimatedTotal: number;
    isIllustrative: boolean;
  };
  customerEmail?: string;
  customerName?: string;
  status: 'saved' | 'quotation_requested' | 'archived';
}

const ConfigurationSchema = new Schema<IConfiguration>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    referenceCode: { type: String, required: true, unique: true },
    homeId: { type: Schema.Types.ObjectId, ref: 'Home', required: true },
    homeName: { type: String, required: true },
    homeSlug: { type: String, required: true },
    exteriorFinish: { type: String, required: true },
    roofDesign: { type: String, required: true },
    windowsAndDoors: { type: String, required: true },
    interiorPackage: { type: String, required: true },
    additionalFeatures: [{ type: String }],
    projectLocation: {
      country: { type: String, required: true },
      cityOrRegion: { type: String },
      postalCode: { type: String },
      deliveryNotes: { type: String },
    },
    currency: { type: String, enum: ['GBP', 'EUR', 'DKK'], default: 'GBP' },
    estimatedBreakdown: {
      basePrice: { type: Number, required: true },
      optionsPrice: { type: Number, required: true },
      estimatedTotal: { type: Number, required: true },
      isIllustrative: { type: Boolean, default: true },
    },
    customerEmail: { type: String, lowercase: true, trim: true },
    customerName: { type: String, trim: true },
    status: {
      type: String,
      enum: ['saved', 'quotation_requested', 'archived'],
      default: 'saved',
    },
  },
  { timestamps: true, collection: 'configurations' }
);

export const ConfigurationModel = mongoose.model<IConfiguration>(
  'Configuration',
  ConfigurationSchema
);

export interface IPricingRule extends Document {
  countryCode: string;
  countryName: string;
  currency: 'GBP' | 'EUR' | 'DKK';
  vatRatePercent: number;
  baseDeliveryFee: number;
  perKmDeliveryRate: number;
  foundationRates: {
    screw_piles: number;
    concrete_slab: number;
    client_provided: number;
  };
  installationPackages: {
    supply_only: number;
    crane_and_weathertight: number;
    turnkey_completion: number;
  };
  utilityConnectionAllowance: number;
  sitePreparationAllowance: number;
  mode: 'illustrative' | 'approved';
  disclaimer: string;
  isActive: boolean;
}

const PricingRuleSchema = new Schema<IPricingRule>(
  {
    countryCode: { type: String, required: true, unique: true, uppercase: true },
    countryName: { type: String, required: true },
    currency: { type: String, required: true, enum: ['GBP', 'EUR', 'DKK'] },
    vatRatePercent: { type: Number, required: true, min: 0, max: 35 },
    baseDeliveryFee: { type: Number, required: true, min: 0 },
    perKmDeliveryRate: { type: Number, required: true, min: 0 },
    foundationRates: {
      screw_piles: { type: Number, default: 11500 },
      concrete_slab: { type: Number, default: 16500 },
      client_provided: { type: Number, default: 0 },
    },
    installationPackages: {
      supply_only: { type: Number, default: 0 },
      crane_and_weathertight: { type: Number, default: 8500 },
      turnkey_completion: { type: Number, default: 21000 },
    },
    utilityConnectionAllowance: { type: Number, default: 6500 },
    sitePreparationAllowance: { type: Number, default: 5000 },
    mode: { type: String, enum: ['illustrative', 'approved'], default: 'illustrative' },
    disclaimer: {
      type: String,
      default:
        'All figures shown are indicative demonstration estimates excluding land acquisition and subject to site survey, technical specification, and formal quotation.',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'pricingRules' }
);

export const PricingRuleModel = mongoose.model<IPricingRule>('PricingRule', PricingRuleSchema);
