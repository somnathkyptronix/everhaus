export type LocaleCode = 'en' | 'da' | 'de';
export type CurrencyCode = 'GBP' | 'EUR' | 'DKK';
export type RoleName =
  | 'Super Admin'
  | 'Sales Manager'
  | 'Project Manager'
  | 'Content Manager'
  | 'Customer';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  roleName: RoleName;
  preferredLanguage: LocaleCode;
  preferredCurrency: CurrencyCode;
  country?: string;
  phone?: string;
}

export interface FloorPlanRoom {
  name: string;
  areaSqm: number;
  dimensions: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zone: 'living' | 'sleeping' | 'utility' | 'terrace';
}

export interface FloorPlan {
  _id: string;
  homeId: string;
  title: string;
  variantName: string;
  totalAreaSqm: number;
  externalLengthM: number;
  externalWidthM: number;
  svgImageUrl?: string;
  rooms: FloorPlanRoom[];
  disclaimer: string;
  isConceptual: boolean;
}

export interface HomeModel {
  _id: string;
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
  featured: boolean;
  displayOrder: number;
  floorPlans?: FloorPlan[];
  seo?: { title: string; description: string };
}

export interface HomeSpecification {
  _id: string;
  homeId: string;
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

export interface ConfigurationOption {
  _id: string;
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
  priceDelta: Record<CurrencyCode, number>;
  supportedCategories: string[];
}

export interface PricingRule {
  _id: string;
  countryCode: string;
  countryName: string;
  currency: CurrencyCode;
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
}

export interface PortfolioProject {
  _id: string;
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
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readingTimeMinutes: number;
  publishedAt: string;
  seo?: { title: string; description: string };
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  alternativeHeadline: string;
  contactEmail: string;
  contactPhone: string;
  studioLocation: string;
  businessHours: string;
  socialLinks: { label: string; url: string }[];
  enabledLanguages: LocaleCode[];
  enabledCurrencies: CurrencyCode[];
  seoDefaults: { siteTitle: string; metaDescription: string; ogImage: string };
  homepageContent: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    introHeadline: string;
    introBody: string;
  };
}
