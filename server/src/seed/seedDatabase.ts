import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'url';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { RoleModel, RoleName, UserModel } from '../models/UserAndRole.js';
import {
  FloorPlanModel,
  HomeModel,
  HomeSpecificationModel,
} from '../models/HomeModels.js';
import {
  ConfigurationModel,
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
  BlogPostModel,
  MediaModel,
  PortfolioModel,
  SiteSettingsModel,
  TranslationModel,
} from '../models/ContentAndSystem.js';

export async function seedDatabase(forceReset = false): Promise<void> {
  if (forceReset) {
    await Promise.all([
      RoleModel.deleteMany({}),
      UserModel.deleteMany({}),
      HomeModel.deleteMany({}),
      HomeSpecificationModel.deleteMany({}),
      FloorPlanModel.deleteMany({}),
      ConfigurationOptionModel.deleteMany({}),
      PricingRuleModel.deleteMany({}),
      PortfolioModel.deleteMany({}),
      BlogPostModel.deleteMany({}),
      SiteSettingsModel.deleteMany({}),
      TranslationModel.deleteMany({}),
    ]);
  }

  // 1. Seed Roles
  const rolesData: { name: RoleName; description: string; permissions: string[] }[] = [
    {
      name: 'Super Admin',
      description: 'Full administrative control over models, pricing, users, settings, and operations.',
      permissions: ['*'],
    },
    {
      name: 'Sales Manager',
      description: 'Manage enquiries, quotations, pricing rules, configurator options, and customers.',
      permissions: ['enquiries:*', 'quotations:*', 'pricing:*', 'assessments:read'],
    },
    {
      name: 'Project Manager',
      description: 'Manage client projects, Gantt milestones, site assessments, and documents.',
      permissions: ['projects:*', 'milestones:*', 'documents:*', 'assessments:*'],
    },
    {
      name: 'Content Manager',
      description: 'Manage home catalog descriptions, portfolio projects, blog insights, translations, and SEO.',
      permissions: ['homes:content', 'portfolio:*', 'blog:*', 'translations:*', 'media:*'],
    },
    {
      name: 'Customer',
      description: 'Private client portal access for configurations, assessments, projects, and documents.',
      permissions: ['portal:own'],
    },
  ];

  const roleMap = new Map<RoleName, unknown>();
  for (const r of rolesData) {
    const doc = await RoleModel.findOneAndUpdate({ name: r.name }, r, {
      upsert: true,
      new: true,
    });
    roleMap.set(r.name, doc._id);
  }

  // 2. Seed Users
  const adminEmail = env.adminSeedEmail.toLowerCase();
  const existingAdmin = await UserModel.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await UserModel.create({
      fullName: 'Henrik Lindqvist (Studio Admin)',
      email: adminEmail,
      passwordHash: await bcrypt.hash(env.adminSeedPassword, 12),
      roleName: 'Super Admin',
      roleRef: roleMap.get('Super Admin'),
      country: 'Denmark',
      preferredLanguage: 'en',
      preferredCurrency: 'EUR',
    });
  }

  let demoCustomer = await UserModel.findOne({ email: 'claire.henderson@passivhausmicrohomes.example' });
  if (!demoCustomer) {
    demoCustomer = await UserModel.create({
      fullName: 'Claire Henderson',
      email: 'claire.henderson@passivhausmicrohomes.example',
      passwordHash: await bcrypt.hash('PassivhausClient!2026', 12),
      phone: '+44 0000 000000',
      country: 'United Kingdom',
      roleName: 'Customer',
      roleRef: roleMap.get('Customer'),
      preferredLanguage: 'en',
      preferredCurrency: 'GBP',
    });
  }

  const staffDemo = await UserModel.findOne({ email: 'sales@passivhausmicrohomes.example' });
  if (!staffDemo) {
    await UserModel.create({
      fullName: 'Astrid Møller (Client Lead)',
      email: 'sales@passivhausmicrohomes.example',
      passwordHash: await bcrypt.hash('PassivhausStaff!2026', 12),
      roleName: 'Sales Manager',
      roleRef: roleMap.get('Sales Manager'),
      country: 'Denmark',
      preferredLanguage: 'da',
      preferredCurrency: 'DKK',
    });
  }

  // 3. Seed Global Settings
  await SiteSettingsModel.findOneAndUpdate(
    { key: 'global' },
    {
      $setOnInsert: {
        key: 'global',
        brandName: 'Passivhaus Micro Homes',
        tagline: 'Designed for Life. Built for Tomorrow.',
        alternativeHeadline: 'A Better Way to Build. A Beautiful Way to Live.',
        contactEmail: '',
        contactPhone: '',
        studioLocation: '',
        businessHours: 'Private architectural consultations by appointment',
        socialLinks: [
          { label: 'Instagram', url: 'https://instagram.com' },
          { label: 'LinkedIn', url: 'https://linkedin.com' },
          { label: 'Pinterest', url: 'https://pinterest.com' },
        ],
        enabledLanguages: ['en', 'da', 'de'],
        enabledCurrencies: ['GBP', 'EUR', 'DKK'],
        exchangeRatesFromGBP: { GBP: 1, EUR: 1.18, DKK: 8.8 },
        seoDefaults: {
          siteTitle: 'Passivhaus Micro Homes — Premium Scandinavian Modular Homes',
          metaDescription:
            'Contemporary modular architecture, intelligent timber engineering, and sustainable living. Designed for Life. Built for Tomorrow.',
          ogImage: '/assets/images/hero-twilight.webp',
        },
        emailTemplates: [
          {
            key: 'site_assessment_confirmation',
            subject: 'Passivhaus Micro Homes Site Feasibility Assessment Received',
            introText: 'Thank you for sharing your plot details for initial architectural appraisal.',
          },
          {
            key: 'quotation_summary',
            subject: 'Your Passivhaus Micro Homes Indicative Estimate',
            introText: 'Below is your indicative project configuration summary.',
          },
        ],
        homepageContent: {
          heroEyebrow: 'A NEW STANDARD IN MODULAR LIVING',
          heroTitle: 'Designed for Life.\nBuilt for Tomorrow.',
          heroSubtitle:
            'Discover thoughtfully designed modular homes that bring contemporary architecture, intelligent construction and everyday comfort together.',
          introHeadline: 'Less Complexity. More Possibility.',
          introBody:
            'Passivhaus Micro Homes brings a more considered approach to modern living. Our modular home concept combines architectural design, efficient construction and flexible spaces designed around the way people live.',
        },
      },
    },
    { upsert: true }
  );

  // 4. Seed Regional Pricing Rules
  const pricingRules = [
    {
      countryCode: 'UK',
      countryName: 'United Kingdom',
      currency: 'GBP',
      vatRatePercent: 0,
      baseDeliveryFee: 2400,
      perKmDeliveryRate: 16,
      foundationRates: { screw_piles: 11500, concrete_slab: 16500, client_provided: 0 },
      installationPackages: {
        supply_only: 0,
        crane_and_weathertight: 8500,
        turnkey_completion: 22500,
      },
      utilityConnectionAllowance: 6500,
      sitePreparationAllowance: 5200,
      mode: 'illustrative',
    },
    {
      countryCode: 'DK',
      countryName: 'Denmark',
      currency: 'DKK',
      vatRatePercent: 25,
      baseDeliveryFee: 18500,
      perKmDeliveryRate: 95,
      foundationRates: { screw_piles: 88000, concrete_slab: 132000, client_provided: 0 },
      installationPackages: {
        supply_only: 0,
        crane_and_weathertight: 68000,
        turnkey_completion: 175000,
      },
      utilityConnectionAllowance: 52000,
      sitePreparationAllowance: 42000,
      mode: 'illustrative',
    },
    {
      countryCode: 'DE',
      countryName: 'Germany',
      currency: 'EUR',
      vatRatePercent: 19,
      baseDeliveryFee: 2900,
      perKmDeliveryRate: 18,
      foundationRates: { screw_piles: 13500, concrete_slab: 19500, client_provided: 0 },
      installationPackages: {
        supply_only: 0,
        crane_and_weathertight: 9800,
        turnkey_completion: 26000,
      },
      utilityConnectionAllowance: 7800,
      sitePreparationAllowance: 6000,
      mode: 'illustrative',
    },
    {
      countryCode: 'IE',
      countryName: 'Ireland',
      currency: 'EUR',
      vatRatePercent: 13.5,
      baseDeliveryFee: 3800,
      perKmDeliveryRate: 19,
      foundationRates: { screw_piles: 13800, concrete_slab: 19000, client_provided: 0 },
      installationPackages: {
        supply_only: 0,
        crane_and_weathertight: 10200,
        turnkey_completion: 25500,
      },
      utilityConnectionAllowance: 7400,
      sitePreparationAllowance: 5800,
      mode: 'illustrative',
    },
  ];

  for (const rule of pricingRules) {
    await PricingRuleModel.findOneAndUpdate(
      { countryCode: rule.countryCode },
      { $setOnInsert: rule },
      { upsert: true }
    );
  }

  // 5. Seed Configuration Options
  const configOptions = [
    {
      stepGroup: 'exterior_finish',
      code: 'ext_natural_timber',
      name: 'Natural Timber',
      description: 'Untreated Nordic larch cladding designed to weather gracefully into silver-grey patina.',
      swatchHex: '#B6956F',
      priceDelta: { GBP: 0, EUR: 0, DKK: 0 },
      supportedCategories: ['All'],
      displayOrder: 1,
    },
    {
      stepGroup: 'exterior_finish',
      code: 'ext_dark_timber',
      name: 'Dark Timber',
      description: 'Thermally modified pine stained in deep Nordic forest umber for quiet landscape integration.',
      swatchHex: '#332B26',
      priceDelta: { GBP: 3200, EUR: 3800, DKK: 28000 },
      supportedCategories: ['All'],
      displayOrder: 2,
    },
    {
      stepGroup: 'exterior_finish',
      code: 'ext_charcoal_cladding',
      name: 'Charcoal Cladding',
      description: 'Brushed charred-effect vertical timber facade paired with concealed shadow-gap detailing.',
      swatchHex: '#242424',
      priceDelta: { GBP: 4400, EUR: 5200, DKK: 38500 },
      supportedCategories: ['All'],
      displayOrder: 3,
    },
    {
      stepGroup: 'exterior_finish',
      code: 'ext_light_timber',
      name: 'Light Timber',
      description: 'Kiln-finished pale Nordic spruce treatment reflecting soft coastal and meadow daylight.',
      swatchHex: '#D8C7AE',
      priceDelta: { GBP: 1800, EUR: 2150, DKK: 16000 },
      supportedCategories: ['All'],
      displayOrder: 4,
    },
    {
      stepGroup: 'exterior_finish',
      code: 'ext_neutral_mineral',
      name: 'Contemporary Neutral Finish',
      description: 'Architectural warm stone matte mineral facade panel with natural oak soffit accents.',
      swatchHex: '#B8B3A8',
      priceDelta: { GBP: 5100, EUR: 6000, DKK: 45000 },
      supportedCategories: ['All'],
      displayOrder: 5,
    },
    {
      stepGroup: 'roof_design',
      code: 'roof_flat',
      name: 'Flat Architectural Roof',
      description: 'Minimalist overhanging eaves with concealed drainage and solar-ready flat plane.',
      swatchHex: '#182820',
      priceDelta: { GBP: 0, EUR: 0, DKK: 0 },
      supportedCategories: ['All'],
      displayOrder: 1,
    },
    {
      stepGroup: 'roof_design',
      code: 'roof_gabled',
      name: 'Nordic Gabled Roof',
      description: 'Clean-lined pitched architectural silhouette suited to rural planning contexts.',
      swatchHex: '#2C2C2C',
      priceDelta: { GBP: 4500, EUR: 5300, DKK: 39500 },
      supportedCategories: ['Living', 'Family', 'Signature'],
      displayOrder: 2,
    },
    {
      stepGroup: 'roof_design',
      code: 'roof_sedum',
      name: 'Living Sedum Roof',
      description: 'Biodiverse shallow sedum green roof layer enhancing visual softness and water retention.',
      swatchHex: '#4F624D',
      priceDelta: { GBP: 5800, EUR: 6850, DKK: 51000 },
      supportedCategories: ['Compact', 'Living', 'Family', 'Signature'],
      displayOrder: 3,
    },
    {
      stepGroup: 'windows_doors',
      code: 'win_charcoal_alu',
      name: 'Triple-Glazed Charcoal Aluminium-Timber',
      description: 'Slimline black anodized aluminum exterior over warm clear-lacquered interior timber.',
      swatchHex: '#242424',
      priceDelta: { GBP: 0, EUR: 0, DKK: 0 },
      supportedCategories: ['All'],
      displayOrder: 1,
    },
    {
      stepGroup: 'windows_doors',
      code: 'win_panoramic_slider',
      name: 'Full-Span Panoramic Sliding Glazing',
      description: 'Ultra-slim corner glazing and lift-and-slide terrace aperture for seamless outdoor continuity.',
      swatchHex: '#182820',
      priceDelta: { GBP: 6200, EUR: 7300, DKK: 54500 },
      supportedCategories: ['All'],
      displayOrder: 2,
    },
    {
      stepGroup: 'windows_doors',
      code: 'win_warm_bronze',
      name: 'Anodized Bronze Architectural Frames',
      description: 'Muted champagne-bronze external window mullions harmonizing with natural oak facades.',
      swatchHex: '#7A6852',
      priceDelta: { GBP: 3900, EUR: 4600, DKK: 34000 },
      supportedCategories: ['All'],
      displayOrder: 3,
    },
    {
      stepGroup: 'interior_package',
      code: 'int_scandi_minimal',
      name: 'Scandinavian Minimal',
      description: 'Soft ivory acoustic surfaces, brushed birch joinery, and matte limestone-tone wetroom tiles.',
      swatchHex: '#F5F3EE',
      priceDelta: { GBP: 0, EUR: 0, DKK: 0 },
      supportedCategories: ['All'],
      displayOrder: 1,
    },
    {
      stepGroup: 'interior_package',
      code: 'int_natural_oak',
      name: 'Natural Oak',
      description: 'Wide-plank European oak flooring, slatted acoustic timber ceilings, and integrated oak cabinetry.',
      swatchHex: '#C1AD91',
      priceDelta: { GBP: 12000, EUR: 14160, DKK: 105600 },
      supportedCategories: ['All'],
      displayOrder: 2,
    },
    {
      stepGroup: 'interior_package',
      code: 'int_contemp_luxury',
      name: 'Contemporary Luxury',
      description: 'Smoked oak millwork, honed natural stone kitchen island, and concealed architectural lighting.',
      swatchHex: '#4E443B',
      priceDelta: { GBP: 25000, EUR: 29500, DKK: 220000 },
      supportedCategories: ['All'],
      displayOrder: 3,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_decking',
      name: 'Outdoor Decking',
      description: 'Cantilevered thermally modified timber deck integrated flush with living room thresholds.',
      priceDelta: { GBP: 4500, EUR: 5300, DKK: 39600 },
      supportedCategories: ['All'],
      displayOrder: 1,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_solar',
      name: 'Solar Panels',
      description: 'Flush matte-black roof-integrated photovoltaic array with hybrid inverter readiness.',
      priceDelta: { GBP: 6500, EUR: 7670, DKK: 57200 },
      supportedCategories: ['All'],
      displayOrder: 2,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_heat_pump',
      name: 'Heat Pump',
      description: 'High-efficiency air-source heat pump unit engineered for quiet Nordic climates.',
      priceDelta: { GBP: 5200, EUR: 6140, DKK: 45800 },
      supportedCategories: ['All'],
      displayOrder: 3,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_underfloor',
      name: 'Underfloor Heating',
      description: 'Hydronic zoned underfloor heating beneath solid timber and stone surfaces.',
      priceDelta: { GBP: 3800, EUR: 4480, DKK: 33400 },
      supportedCategories: ['All'],
      displayOrder: 4,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_smart_home',
      name: 'Smart Home System',
      description: 'Centralized lighting scenes, climate scheduling, and discreet perimeter sensors.',
      priceDelta: { GBP: 3400, EUR: 4000, DKK: 29900 },
      supportedCategories: ['All'],
      displayOrder: 5,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_storage',
      name: 'Additional Storage',
      description: 'Architectural exterior utility locker and floor-to-ceiling internal wardrobe wall.',
      priceDelta: { GBP: 2900, EUR: 3420, DKK: 25500 },
      supportedCategories: ['All'],
      displayOrder: 6,
    },
    {
      stepGroup: 'additional_feature',
      code: 'feat_furniture',
      name: 'Curated Furniture Package',
      description: 'Studio-selected Scandinavian dining, linen lounge seating, and custom oak beds.',
      priceDelta: { GBP: 9800, EUR: 11560, DKK: 86200 },
      supportedCategories: ['All'],
      displayOrder: 7,
    },
  ];

  for (const opt of configOptions) {
    await ConfigurationOptionModel.findOneAndUpdate(
      { code: opt.code },
      { $setOnInsert: opt },
      { upsert: true }
    );
  }

  // 6. Seed Modular Homes Collection
  const homesData = [
    {
      name: 'Passivhaus Micro Homes Studio 25',
      slug: 'studio-25',
      tagline: 'Quiet sanctuary in a compact 25 m² footprint.',
      summary:
        'An architectural single-module retreat suited to garden studios, boutique hospitality suites, or private minimalist living.',
      description:
        'Passivhaus Micro Homes Studio 25 distills Scandinavian residential craft into 25 square meters of serene volume. Anchored by panoramic triple-glazed corner apertures and a recessed oak threshold, the interior accommodates an open living-sleeping lounge, compact galley kitchen, and full architectural wetroom.',
      category: 'Compact',
      useType: 'both',
      storeys: 1,
      floorAreaSqm: 25,
      footprintDimensions: '6.8 m × 3.7 m',
      bedrooms: 1,
      bathrooms: 1,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 58000, EUR: 68400, DKK: 510400 },
      heroImage: '/assets/images/studio-25.webp',
      galleryImages: [
        '/assets/images/studio-25.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/hero-twilight.webp',
      ],
      dimensions3D: { width: 6.8, depth: 3.7, height: 3.2, modules: 1, lShaped: false },
      featured: true,
      displayOrder: 1,
      rooms: [
        { name: 'Living & Sleeping Studio', areaSqm: 15.5, dimensions: '4.4m × 3.5m', x: 10, y: 12, w: 56, h: 72, zone: 'living' },
        { name: 'Galley Kitchenette', areaSqm: 4.5, dimensions: '2.2m × 2.1m', x: 66, y: 12, w: 24, h: 36, zone: 'utility' },
        { name: 'Architectural Wetroom', areaSqm: 5.0, dimensions: '2.2m × 2.2m', x: 66, y: 48, w: 24, h: 36, zone: 'utility' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Compact 40',
      slug: 'compact-40',
      tagline: 'Considered one-bedroom living for coastal or rural plots.',
      summary:
        'A single-bedroom modular residence featuring separated bedroom privacy, panoramic kitchen-dining, and seamless timber deck extension.',
      description:
        'Designed for permanent minimalist living or high-spec holiday escapes, Compact 40 introduces an acoustic timber partition separating the serene double bedroom from the sunlit open-plan living zone and architectural kitchen.',
      category: 'Compact',
      useType: 'both',
      storeys: 1,
      floorAreaSqm: 40,
      footprintDimensions: '10.0 m × 4.0 m',
      bedrooms: 1,
      bathrooms: 1,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 82000, EUR: 96800, DKK: 721600 },
      heroImage: '/assets/images/compact-40.webp',
      galleryImages: [
        '/assets/images/compact-40.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/studio-25.webp',
      ],
      dimensions3D: { width: 10.0, depth: 4.0, height: 3.3, modules: 1, lShaped: false },
      featured: true,
      displayOrder: 2,
      rooms: [
        { name: 'Open Living & Kitchen', areaSqm: 20.5, dimensions: '5.3m × 3.8m', x: 8, y: 14, w: 46, h: 70, zone: 'living' },
        { name: 'Utility & Bathroom', areaSqm: 6.5, dimensions: '2.0m × 3.2m', x: 54, y: 14, w: 14, h: 70, zone: 'utility' },
        { name: 'Private Bedroom', areaSqm: 13.0, dimensions: '3.4m × 3.8m', x: 68, y: 14, w: 24, h: 70, zone: 'sleeping' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Living 60',
      slug: 'living-60',
      tagline: 'Balanced dual-module proportions for everyday residential life.',
      summary:
        'Two-bedroom contemporary residence combining generous natural light, a central social kitchen, and refined Nordic timber detailing.',
      description:
        'Passivhaus Micro Homes Living 60 is our benchmark two-bedroom modular home. Two precision factory modules join seamlessly on site to create an expansive 60 m² layout with distinct private sleeping wings, dedicated storage, and floor-to-ceiling garden elevation glazing.',
      category: 'Living',
      useType: 'residential',
      storeys: 1,
      floorAreaSqm: 60,
      footprintDimensions: '10.5 m × 5.7 m',
      bedrooms: 2,
      bathrooms: 1,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 108000, EUR: 127400, DKK: 950400 },
      heroImage: '/assets/images/living-60.webp',
      galleryImages: [
        '/assets/images/living-60.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/hero-twilight.webp',
      ],
      dimensions3D: { width: 10.5, depth: 5.7, height: 3.4, modules: 2, lShaped: false },
      featured: true,
      displayOrder: 3,
      rooms: [
        { name: 'Living & Dining Pavilion', areaSqm: 26.0, dimensions: '5.5m × 4.7m', x: 8, y: 12, w: 46, h: 76, zone: 'living' },
        { name: 'Principal Bedroom', areaSqm: 13.5, dimensions: '3.8m × 3.5m', x: 54, y: 12, w: 38, h: 38, zone: 'sleeping' },
        { name: 'Guest / Study Room', areaSqm: 11.5, dimensions: '3.4m × 3.4m', x: 54, y: 50, w: 24, h: 38, zone: 'sleeping' },
        { name: 'Bath & Plant Core', areaSqm: 9.0, dimensions: '2.4m × 3.7m', x: 78, y: 50, w: 14, h: 38, zone: 'utility' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Family 80',
      slug: 'family-80',
      tagline: 'Three bedrooms, dual bathrooms, and effortless circulation.',
      summary:
        'Thoughtfully zoned 80 m² family residence offering acoustic privacy, generous kitchen island entertaining, and wide covered terrace overhangs.',
      description:
        'Built for growing households or multi-generational countryside retreats, Family 80 elevates spatial calm with 2.8m internal ceiling heights, dedicated utility laundry core, en-suite principal suite, and two flexible secondary bedrooms.',
      category: 'Family',
      useType: 'residential',
      storeys: 1,
      floorAreaSqm: 80,
      footprintDimensions: '12.5 m × 6.4 m',
      bedrooms: 3,
      bathrooms: 2,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 144000, EUR: 169900, DKK: 1267200 },
      heroImage: '/assets/images/family-80.webp',
      galleryImages: [
        '/assets/images/family-80.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/living-60.webp',
      ],
      dimensions3D: { width: 12.5, depth: 6.4, height: 3.5, modules: 2, lShaped: false },
      featured: true,
      displayOrder: 4,
      rooms: [
        { name: 'Kitchen, Dining & Lounge', areaSqm: 34.0, dimensions: '6.2m × 5.5m', x: 8, y: 12, w: 42, h: 76, zone: 'living' },
        { name: 'Master Suite + En-suite', areaSqm: 20.0, dimensions: '4.8m × 4.1m', x: 50, y: 12, w: 42, h: 38, zone: 'sleeping' },
        { name: 'Bedroom Two', areaSqm: 11.0, dimensions: '3.2m × 3.4m', x: 50, y: 50, w: 18, h: 38, zone: 'sleeping' },
        { name: 'Bedroom Three', areaSqm: 10.0, dimensions: '3.0m × 3.3m', x: 68, y: 50, w: 14, h: 38, zone: 'sleeping' },
        { name: 'Family Bath & Utility', areaSqm: 5.0, dimensions: '2.0m × 2.5m', x: 82, y: 50, w: 10, h: 38, zone: 'utility' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Signature 100',
      slug: 'signature-100',
      tagline: 'Architectural L-form framing a sheltered private courtyard.',
      summary:
        'A 100 m² three-bedroom pavilion layout engineered to embrace sunlight while shielding outdoor terrace living from coastal breezes.',
      description:
        'Passivhaus Micro Homes Signature 100 introduces an L-shaped architectural plan with distinct day and night wings wrapped around a sun-drenched oak courtyard. Dual-aspect floor-to-ceiling glazing brings nature into every corridor.',
      category: 'Signature',
      useType: 'residential',
      storeys: 1,
      floorAreaSqm: 100,
      footprintDimensions: '14.0 m × 9.5 m (L-Plan)',
      bedrooms: 3,
      bathrooms: 2,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 184000, EUR: 217100, DKK: 1619200 },
      heroImage: '/assets/images/signature-100.webp',
      galleryImages: [
        '/assets/images/signature-100.webp',
        '/assets/images/hero-twilight.webp',
        '/assets/images/interior-living.webp',
      ],
      dimensions3D: { width: 14.0, depth: 8.5, height: 3.6, modules: 3, lShaped: true },
      featured: true,
      displayOrder: 5,
      rooms: [
        { name: 'Courtyard Living & Kitchen Wing', areaSqm: 44.0, dimensions: '8.5m × 5.2m', x: 8, y: 12, w: 56, h: 38, zone: 'living' },
        { name: 'Sheltered Oak Courtyard Deck', areaSqm: 22.0, dimensions: '5.5m × 4.0m', x: 8, y: 50, w: 36, h: 38, zone: 'terrace' },
        { name: 'Principal Wing + Dressing', areaSqm: 24.0, dimensions: '5.0m × 4.8m', x: 64, y: 12, w: 28, h: 46, zone: 'sleeping' },
        { name: 'Guest Wing & Second Bath', areaSqm: 32.0, dimensions: '6.8m × 4.7m', x: 44, y: 58, w: 48, h: 30, zone: 'sleeping' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Grand 120',
      slug: 'grand-120',
      tagline: 'Flagship multi-volume Nordic architecture at 120 m².',
      summary:
        'Four-bedroom architectural flagship designed in single or two-storey arrangements for spacious permanent residence.',
      description:
        'Grand 120 showcases the pinnacle of modular spatial freedom. Featuring an atmospheric gallery entrance, double-aspect entertaining hall, private studio office, utility boot room, and four bedrooms.',
      category: 'Signature',
      useType: 'both',
      storeys: 2,
      floorAreaSqm: 120,
      footprintDimensions: '15.0 m × 8.0 m',
      bedrooms: 4,
      bathrooms: 2,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: 228000, EUR: 269000, DKK: 2006400 },
      heroImage: '/assets/images/grand-120.webp',
      galleryImages: [
        '/assets/images/grand-120.webp',
        '/assets/images/hero-twilight.webp',
        '/assets/images/interior-living.webp',
      ],
      dimensions3D: { width: 14.5, depth: 7.5, height: 5.4, modules: 4, lShaped: false },
      featured: true,
      displayOrder: 6,
      rooms: [
        { name: 'Architectural Living Hall', areaSqm: 48.0, dimensions: '8.0m × 6.0m', x: 8, y: 12, w: 48, h: 76, zone: 'living' },
        { name: 'Principal Suite & Gallery', areaSqm: 28.0, dimensions: '5.6m × 5.0m', x: 56, y: 12, w: 36, h: 42, zone: 'sleeping' },
        { name: 'Bedrooms 2–4 & Study', areaSqm: 32.0, dimensions: '6.4m × 5.0m', x: 56, y: 54, w: 36, h: 34, zone: 'sleeping' },
      ],
    },
    {
      name: 'Passivhaus Micro Homes Bespoke',
      slug: 'bespoke',
      tagline: 'Tailored modular architecture shaped to your site and ambition.',
      summary:
        'Custom multi-module residences, hospitality pavilions, and commercial spaces designed in collaboration with our architectural studio.',
      description:
        'When a landscape demands an individualized orientation, sloped-terrain stepping, or bespoke spatial program, Passivhaus Micro Homes Bespoke translates your architectural vision into factory-engineered precision modules.',
      category: 'Bespoke',
      useType: 'both',
      storeys: 2,
      floorAreaSqm: 150,
      footprintDimensions: 'Custom Site-Specific',
      bedrooms: 4,
      bathrooms: 3,
      isApprovedPricing: false,
      pricingByCurrency: { GBP: null, EUR: null, DKK: null },
      heroImage: '/assets/images/hero-twilight.webp',
      galleryImages: [
        '/assets/images/hero-twilight.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/signature-100.webp',
      ],
      dimensions3D: { width: 16.0, depth: 9.0, height: 5.2, modules: 4, lShaped: true },
      featured: true,
      displayOrder: 7,
      rooms: [
        { name: 'Bespoke Living & Gallery', areaSqm: 65.0, dimensions: 'Site-led', x: 10, y: 15, w: 45, h: 70, zone: 'living' },
        { name: 'Custom Private Wings', areaSqm: 60.0, dimensions: 'Site-led', x: 55, y: 15, w: 35, h: 70, zone: 'sleeping' },
      ],
    },
  ];

  for (const h of homesData) {
    const { rooms, ...homeFields } = h;
    const homeDoc = await HomeModel.findOneAndUpdate(
      { slug: homeFields.slug },
      { $setOnInsert: homeFields },
      { upsert: true, new: true }
    );

    await HomeSpecificationModel.findOneAndUpdate(
      { homeId: homeDoc._id },
      {
        $setOnInsert: {
          homeId: homeDoc._id,
          structuralSystem:
            'Concept Cross-Laminated Timber (CLT) wall & roof cassettes engineered for factory precision',
          exteriorFinishes: [
            'Natural Nordic Larch',
            'Thermally Modified Dark Timber',
            'Charcoal Vertical Cladding',
          ],
          interiorFinishes: [
            'Scandinavian Minimal Matte Surfaces',
            'Natural European Oak Millwork',
            'Contemporary Luxury Stone & Smoked Oak',
          ],
          glazingSystem: 'Triple-glazed low-emissivity architectural timber-aluminium units',
          heatingAndVentilation:
            'Heat-pump ready radiant underfloor concept with mechanical ventilation heat recovery (MVHR)',
          roofSystem: 'Insulated single-ply architectural membrane or optional living sedum layer',
          availableUpgrades: [
            {
              name: 'Cantilevered Timber Decking',
              code: 'feat_decking',
              description: 'Flush outdoor terrace crafted in thermally modified timber.',
            },
            {
              name: 'Integrated Solar Array',
              code: 'feat_solar',
              description: 'Low-profile matte photovoltaic roof modules.',
            },
            {
              name: 'Smart Architectural Lighting & Climate',
              code: 'feat_smart_home',
              description: 'Scene-based dimming and remote thermal zoning.',
            },
          ],
          technicalMetrics: [
            { label: 'Floor Area', value: `${homeFields.floorAreaSqm} m²`, statusNote: 'Illustrative gross internal area' },
            { label: 'Structural System', value: 'CLT + Engineered Timber', statusNote: 'Concept specification' },
            { label: 'Glazing Profile', value: 'Triple-Glazed Architectural', statusNote: 'Concept specification' },
            { label: 'Approval Status', value: 'Illustrative Concept', statusNote: 'Subject to project design sign-off' },
          ],
          isIllustrative: true,
        },
      },
      { upsert: true }
    );

    const existingFp = await FloorPlanModel.findOne({ homeId: homeDoc._id });
    if (!existingFp) {
      const [lenStr, widStr] = homeFields.footprintDimensions.split('×');
      await FloorPlanModel.create({
        homeId: homeDoc._id,
        title: `${homeFields.name} — Conceptual Spatial Plan`,
        variantName: 'Primary Conceptual Arrangement',
        totalAreaSqm: homeFields.floorAreaSqm,
        externalLengthM: parseFloat(lenStr) || 10,
        externalWidthM: parseFloat(widStr) || 5,
        rooms,
        isConceptual: true,
      });
    }
  }

  // 7. Seed Portfolio (Clearly labelled Demonstration Projects)
  const portfolioData = [
    {
      title: 'Fjord Meadow Concept Residence',
      slug: 'fjord-meadow-concept',
      category: 'Residential',
      location: 'Nordic Coastal Meadow (Illustrative Concept)',
      floorAreaSqm: 100,
      summary:
        'Architectural visualization exploring how dark charred timber and deep oak overhangs sit quietly within wind-swept coastal terrain.',
      architecturalConcept:
        'Arranged around a sheltered L-shaped courtyard deck, this demonstration concept illustrates minimal ground disturbance via helical screw-pile foundations and full-height glazing framing horizon views.',
      specifications: [
        { label: 'Concept Basis', value: 'Passivhaus Micro Homes Signature 100' },
        { label: 'Envelope Concept', value: 'Dark ThermoWood & Triple Glazing' },
        { label: 'Status', value: 'Demonstration Architectural Visualization' },
      ],
      heroImage: '/assets/images/hero-twilight.webp',
      galleryImages: [
        '/assets/images/hero-twilight.webp',
        '/assets/images/interior-living.webp',
        '/assets/images/signature-100.webp',
      ],
      constructionImages: ['/assets/images/studio-25.webp', '/assets/images/living-60.webp'],
      isDemonstration: true,
      featured: true,
    },
    {
      title: 'Birch Clearing Studio Retreat',
      slug: 'birch-clearing-studio',
      category: 'Hospitality',
      location: 'Woodland Sanctuary (Illustrative Concept)',
      floorAreaSqm: 25,
      summary:
        'A cluster concept of low-footprint boutique cabins designed for eco-hospitality retreats and forest immersion.',
      architecturalConcept:
        'Positioned delicately between mature silver birches, the 25 m² unit maximizes visual connection through corner glazing while keeping site works minimal.',
      specifications: [
        { label: 'Concept Basis', value: 'Passivhaus Micro Homes Studio 25' },
        { label: 'Foundation Concept', value: 'Elevated Helical Piles' },
        { label: 'Status', value: 'Demonstration Architectural Visualization' },
      ],
      heroImage: '/assets/images/studio-25.webp',
      galleryImages: ['/assets/images/studio-25.webp', '/assets/images/interior-living.webp'],
      constructionImages: ['/assets/images/compact-40.webp'],
      isDemonstration: true,
      featured: true,
    },
    {
      title: 'Highland Courtyard Pavilion',
      slug: 'highland-courtyard-pavilion',
      category: 'Bespoke',
      location: 'Northern Uplands (Illustrative Concept)',
      floorAreaSqm: 120,
      summary:
        'Multi-module residential pavilion demonstrating exposed natural oak interiors paired with weather-resilient dark vertical timber.',
      architecturalConcept:
        'Two parallel CLT volumes bridged by a glazed gallery atrium capture southern light throughout shifting seasonal weather.',
      specifications: [
        { label: 'Concept Basis', value: 'Passivhaus Micro Homes Grand 120 Bespoke' },
        { label: 'Interior Package', value: 'Natural Oak & Limestone' },
        { label: 'Status', value: 'Demonstration Architectural Visualization' },
      ],
      heroImage: '/assets/images/living-60.webp',
      galleryImages: ['/assets/images/living-60.webp', '/assets/images/hero-twilight.webp'],
      constructionImages: ['/assets/images/interior-living.webp'],
      isDemonstration: true,
      featured: true,
    },
    {
      title: 'Nordic Timber Quarter — Multi-Unit Concept',
      slug: 'nordic-timber-quarter',
      category: 'Modular developments',
      location: 'Peri-Urban Cluster (Illustrative Concept)',
      floorAreaSqm: 480,
      summary:
        'A 6-unit repeatable residential development concept engineered for predictable factory delivery and cohesive streetscape rhythm.',
      architecturalConcept:
        'Combining Living 60 and Family 80 modular archetypes along shared landscaped walkways, demonstrating how standardized modules create bespoke architectural variety.',
      specifications: [
        { label: 'Development Scope', value: '6 Modular Units (Concept)' },
        { label: 'Target Use', value: 'Build-to-Rent / Residential Cluster' },
        { label: 'Status', value: 'Demonstration Architectural Visualization' },
      ],
      heroImage: '/assets/images/family-80.webp',
      galleryImages: ['/assets/images/family-80.webp', '/assets/images/grand-120.webp'],
      constructionImages: ['/assets/images/living-60.webp'],
      isDemonstration: true,
      featured: false,
    },
  ];

  for (const item of portfolioData) {
    await PortfolioModel.findOneAndUpdate(
      { slug: item.slug },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  // 8. Seed Editorial Insights / Blog
  const blogData = [
    {
      title: 'Designing Calm: Why Precision Timber Changes How Homes Feel',
      slug: 'designing-calm-precision-timber',
      category: 'Architecture',
      excerpt:
        'Exploring how acoustic proportions, natural daylight orientation, and clean CLT joinery create tranquil modern spaces.',
      content:
        'Scandinavian architectural restraint is rarely about minimalism for its own sake—it is about removing visual noise so material warmth and surrounding landscapes take center stage.\n\nIn modular design, factory-controlled precision allows narrow shadow gaps, continuous ceiling planes, and exact window alignment with woodland or coastal horizons. Rather than treating modular systems as rigid boxes, Passivhaus Micro Homes approaches each module as a finely tuned architectural instrument.\n\nNote: Technical details discussed represent Passivhaus Micro Homes architectural design philosophy and conceptual systems.',
      coverImage: '/assets/images/interior-living.webp',
      readingTimeMinutes: 5,
    },
    {
      title: 'Evaluating Land Before You Build: Five Questions Every Plot Deserves',
      slug: 'evaluating-land-before-you-build',
      category: 'Land & Planning',
      excerpt:
        'From crane access widths to topography, utility proximity, and local planning context—what makes a site modular-ready.',
      content:
        'Selecting the right plot is often the most pivotal step in a self-build or development journey. Before committing to purchase, assessing physical delivery access, ground bearing conditions, drainage routes, and utility connection feasibility protects both timeline and budget.\n\nThrough our Check My Site appraisal workflow, clients can map coordinates, attach preliminary site photos or deeds, and initiate a structured feasibility conversation prior to formal technical engineering.',
      coverImage: '/assets/images/hero-twilight.webp',
      readingTimeMinutes: 6,
    },
    {
      title: 'CLT and Thermally Modified Timber: A Material Guide',
      slug: 'clt-and-thermally-modified-timber-guide',
      category: 'Technology',
      excerpt:
        'Understanding cross-laminated timber structures and natural thermal wood preservation without harsh chemical treatments.',
      content:
        'Cross-laminated timber (CLT) bonds kiln-dried timber lamellas in alternating grain directions to produce dimensionally stable structural panels. Combined with thermally modified exterior timber cladding—heated in controlled steam chambers to increase moisture stability—modern modular envelopes achieve remarkable architectural longevity.\n\nAll structural specifications are tailored and verified per jurisdiction during Stage 04 Technical Development.',
      coverImage: '/assets/images/studio-25.webp',
      readingTimeMinutes: 4,
    },
  ];

  for (const post of blogData) {
    await BlogPostModel.findOneAndUpdate(
      { slug: post.slug },
      { $setOnInsert: post },
      { upsert: true }
    );
  }

  // 9. Seed Multilingual Translations (EN / DA / DE)
  const translations: { locale: 'en' | 'da' | 'de'; key: string; value: string }[] = [
    { locale: 'en', key: 'nav.homes', value: 'Our Homes' },
    { locale: 'en', key: 'nav.bespoke', value: 'Bespoke' },
    { locale: 'en', key: 'nav.howItWorks', value: 'How It Works' },
    { locale: 'en', key: 'nav.technology', value: 'Technology' },
    { locale: 'en', key: 'nav.projects', value: 'Projects' },
    { locale: 'en', key: 'nav.about', value: 'About' },
    { locale: 'en', key: 'nav.login', value: 'Client Login' },
    { locale: 'en', key: 'nav.buildHome', value: 'Build Your Home' },
    { locale: 'en', key: 'hero.eyebrow', value: 'A NEW STANDARD IN MODULAR LIVING' },
    { locale: 'en', key: 'hero.ctaPrimary', value: 'Explore Our Homes' },
    { locale: 'en', key: 'hero.ctaSecondary', value: 'Configure Your Home' },

    { locale: 'da', key: 'nav.homes', value: 'Vores Huse' },
    { locale: 'da', key: 'nav.bespoke', value: 'Skræddersyet' },
    { locale: 'da', key: 'nav.howItWorks', value: 'Processen' },
    { locale: 'da', key: 'nav.technology', value: 'Teknologi' },
    { locale: 'da', key: 'nav.projects', value: 'Projekter' },
    { locale: 'da', key: 'nav.about', value: 'Om Os' },
    { locale: 'da', key: 'nav.login', value: 'Kundeportal' },
    { locale: 'da', key: 'nav.buildHome', value: 'Byg Dit Hjem' },
    { locale: 'da', key: 'hero.eyebrow', value: 'EN NY STANDARD FOR MODULÆRT BYGGERI' },
    { locale: 'da', key: 'hero.ctaPrimary', value: 'Udforsk Modeller' },
    { locale: 'da', key: 'hero.ctaSecondary', value: 'Konfigurer Dit Hjem' },

    { locale: 'de', key: 'nav.homes', value: 'Unsere Häuser' },
    { locale: 'de', key: 'nav.bespoke', value: 'Maßgeschneidert' },
    { locale: 'de', key: 'nav.howItWorks', value: 'Ablauf' },
    { locale: 'de', key: 'nav.technology', value: 'Technologie' },
    { locale: 'de', key: 'nav.projects', value: 'Projekte' },
    { locale: 'de', key: 'nav.about', value: 'Über Uns' },
    { locale: 'de', key: 'nav.login', value: 'Kundenportal' },
    { locale: 'de', key: 'nav.buildHome', value: 'Haus Konfigurieren' },
    { locale: 'de', key: 'hero.eyebrow', value: 'EIN NEUER STANDARD IM MODULAREN WOHNEN' },
    { locale: 'de', key: 'hero.ctaPrimary', value: 'Modelle Entdecken' },
    { locale: 'de', key: 'hero.ctaSecondary', value: 'Haus Konfigurieren' },
  ];

  for (const t of translations) {
    await TranslationModel.findOneAndUpdate(
      { locale: t.locale, namespace: 'common', key: t.key },
      { $setOnInsert: { ...t, namespace: 'common' } },
      { upsert: true }
    );
  }

  // 10. Seed Demo Customer Project, Milestones, Invoices, Documents & Portal Activity
  const existingDemoProject = await ProjectModel.findOne({ projectRef: 'PRJ-DEMO60' });
  if (!existingDemoProject && demoCustomer) {
    const livingHome = await HomeModel.findOne({ slug: 'living-60' });
    const project = await ProjectModel.create({
      projectRef: 'PRJ-DEMO60',
      title: 'Lochside Living 60 Residence (Demo Client Record)',
      userId: demoCustomer._id,
      homeModelName: 'Passivhaus Micro Homes Living 60',
      homeModelSlug: 'living-60',
      siteLocation: 'Perthshire Countryside Plot (Illustrative)',
      country: 'United Kingdom',
      status: 'Design development',
      progressPercent: 42,
      targetWindowLabel: 'Scheduled post-approval confirmation',
      summary:
        'Two-module Living 60 residence with Dark Timber exterior cladding, Natural Oak interior package, and cantilevered decking.',
      projectPhotos: [
        {
          url: '/assets/images/living-60.webp',
          caption: 'Architectural elevation study — Living 60 concept',
          takenAt: '2026-11-18',
        },
        {
          url: '/assets/images/interior-living.webp',
          caption: 'Natural Oak interior millwork specification study',
          takenAt: '2026-12-01',
        },
      ],
    });

    const stageList = [
      { phase: 'Enquiry received', status: 'completed', startWeek: 1, durationWeeks: 1 },
      { phase: 'Consultation', status: 'completed', startWeek: 2, durationWeeks: 1 },
      { phase: 'Site assessment', status: 'completed', startWeek: 3, durationWeeks: 2 },
      { phase: 'Design development', status: 'in_progress', startWeek: 5, durationWeeks: 3 },
      { phase: 'Approvals', status: 'upcoming', startWeek: 8, durationWeeks: 4 },
      { phase: 'Manufacturing', status: 'upcoming', startWeek: 12, durationWeeks: 6 },
      { phase: 'Delivery', status: 'upcoming', startWeek: 18, durationWeeks: 1 },
      { phase: 'Installation', status: 'upcoming', startWeek: 19, durationWeeks: 1 },
      { phase: 'Handover', status: 'upcoming', startWeek: 20, durationWeeks: 1 },
    ];

    await ProjectMilestoneModel.insertMany(
      stageList.map((s, idx) => ({
        projectId: project._id,
        orderIndex: idx + 1,
        phase: s.phase,
        title: s.phase,
        description: `Stage 0${idx + 1}: ${s.phase} — illustrative workflow milestone`,
        startWeek: s.startWeek,
        durationWeeks: s.durationWeeks,
        status: s.status,
      }))
    );

    if (livingHome) {
      const cfg = await ConfigurationModel.create({
        userId: demoCustomer._id,
        referenceCode: 'CFG-DEMO60',
        homeId: livingHome._id,
        homeName: livingHome.name,
        homeSlug: livingHome.slug,
        exteriorFinish: 'ext_dark_timber',
        roofDesign: 'roof_flat',
        windowsAndDoors: 'win_panoramic_slider',
        interiorPackage: 'int_natural_oak',
        additionalFeatures: ['feat_decking', 'feat_heat_pump'],
        projectLocation: {
          country: 'United Kingdom',
          cityOrRegion: 'Perthshire',
          postalCode: 'PH1',
        },
        currency: 'GBP',
        estimatedBreakdown: {
          basePrice: 108000,
          optionsPrice: 31100,
          estimatedTotal: 139100,
          isIllustrative: true,
        },
        customerEmail: demoCustomer.email,
        customerName: demoCustomer.fullName,
        status: 'quotation_requested',
      });

      await QuotationModel.create({
        quotationNumber: 'QUO-DEMO60',
        userId: demoCustomer._id,
        projectId: project._id,
        configurationId: cfg._id,
        customerName: demoCustomer.fullName,
        customerEmail: demoCustomer.email,
        country: 'United Kingdom',
        homeModelName: 'Passivhaus Micro Homes Living 60',
        homeModelSlug: 'living-60',
        currency: 'GBP',
        lineItems: [
          { label: 'Passivhaus Micro Homes Living 60 Base Unit', category: 'Base Home', amount: 108000 },
          { label: 'Dark Timber Cladding', category: 'Exterior Finish', amount: 3200 },
          { label: 'Panoramic Sliding Glazing', category: 'Windows & Doors', amount: 6200 },
          { label: 'Natural Oak Interior Package', category: 'Interior Package', amount: 12000 },
          { label: 'Cantilevered Decking & Heat Pump', category: 'Upgrades', amount: 9700 },
        ],
        subtotal: 139100,
        taxAmount: 0,
        totalEstimate: 139100,
        isIllustrative: true,
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    }

    await InvoiceModel.insertMany([
      {
        invoiceNumber: 'INV-DEMO-01',
        projectId: project._id,
        userId: demoCustomer._id,
        milestoneLabel: 'Stage 1 — Architectural Design & Feasibility Deposit (Demo)',
        currency: 'GBP',
        amount: 3500,
        taxAmount: 0,
        totalAmount: 3500,
        dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        paidAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        status: 'paid',
        isIllustrative: true,
      },
      {
        invoiceNumber: 'INV-DEMO-02',
        projectId: project._id,
        userId: demoCustomer._id,
        milestoneLabel: 'Stage 2 — Technical Development Package (Demo)',
        currency: 'GBP',
        amount: 6500,
        taxAmount: 0,
        totalAmount: 6500,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        status: 'issued',
        isIllustrative: true,
      },
    ]);

    await DocumentModel.insertMany([
      {
        projectId: project._id,
        userId: demoCustomer._id,
        uploadedById: demoCustomer._id,
        title: 'Living 60 — Conceptual Elevation & Floor Plan Study',
        category: 'architectural_drawing',
        fileUrl: '/api/homes/living-60/brochure.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 245000,
        versionLabel: 'Rev B (Concept)',
      },
      {
        projectId: project._id,
        userId: demoCustomer._id,
        uploadedById: demoCustomer._id,
        title: 'Preliminary Site Access Checklist',
        category: 'site_assessment',
        fileUrl: '/api/homes/living-60/brochure.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 180000,
        versionLabel: 'v1.0',
      },
    ]);

    await SiteAssessmentModel.create({
      referenceNumber: 'EVH-SITE-DEMO1',
      userId: demoCustomer._id,
      fullName: demoCustomer.fullName,
      email: demoCustomer.email,
      phone: '+44 0000 000000',
      country: 'United Kingdom',
      siteAddress: 'North Meadow Plot, Perthshire',
      postalCode: 'PH1 4AA',
      coordinates: { lat: 56.395, lng: -3.43 },
      plotSizeSqm: '1250',
      landOwnershipStatus: 'Owned by applicant',
      planningPermissionStatus: 'Pre-application stage',
      siteAccessDetails: 'Single-track surfaced lane, 4.2m gate width',
      utilityAvailability: ['Electricity nearby', 'Mains water'],
      preferredHomeModel: 'Passivhaus Micro Homes Living 60',
      projectBudget: '£120,000 – £180,000',
      assessmentStatus: 'report_ready',
      reviewerNotes: 'Good preliminary road clearance; verify turning radius for 14m crane loader.',
    });

    await ConsultationModel.create({
      referenceNumber: 'CON-DEMO1',
      userId: demoCustomer._id,
      fullName: demoCustomer.fullName,
      email: demoCustomer.email,
      country: 'United Kingdom',
      consultationType: 'architectural',
      preferredDate: '2026-12-22',
      preferredTimeSlot: '11:00',
      meetingFormat: 'video',
      topicSummary: 'Review Living 60 orientation and oak terrace overhang details.',
      status: 'confirmed',
    });

    await EnquiryModel.create({
      referenceNumber: 'EVH-ENQ-DEMO1',
      type: 'general',
      fullName: demoCustomer.fullName,
      email: demoCustomer.email,
      country: 'United Kingdom',
      preferredHomeModel: 'Passivhaus Micro Homes Living 60',
      message: 'Interested in screw-pile foundation options and Dark Timber cladding finish.',
      userId: demoCustomer._id,
      status: 'responded',
    });

    await MessageModel.insertMany([
      {
        projectId: project._id,
        customerId: demoCustomer._id,
        senderId: demoCustomer._id,
        senderName: demoCustomer.fullName,
        senderRole: 'Customer',
        body: 'Hello team — we have uploaded our site access notes and would like to confirm crane clearance for Living 60.',
        readByCustomer: true,
        readByStaff: true,
      },
      {
        projectId: project._id,
        customerId: demoCustomer._id,
        senderId: demoCustomer._id,
        senderName: 'Henrik Lindqvist (Studio Admin)',
        senderRole: 'Super Admin',
        body: 'Welcome to your Passivhaus Micro Homes portal, Claire. We have reviewed your preliminary dimensions and prepared the conceptual elevation pack for your review.',
        readByCustomer: false,
        readByStaff: true,
      },
    ]);

    await NotificationModel.insertMany([
      {
        userId: demoCustomer._id,
        title: 'Conceptual Elevation Pack Ready',
        body: 'Living 60 Rev B architectural concept dossier is available in Documents.',
        category: 'project',
        linkUrl: '/portal',
      },
      {
        userId: demoCustomer._id,
        title: 'Site Assessment Updated',
        body: 'EVH-SITE-DEMO1 has moved to Report Ready status.',
        category: 'assessment',
        linkUrl: '/portal',
      },
    ]);
  }

  // Seed Media library items
  const mediaCount = await MediaModel.countDocuments();
  if (mediaCount === 0) {
    await MediaModel.insertMany([
      {
        title: 'Passivhaus Micro Homes Twilight Hero Residence',
        kind: 'image',
        url: '/assets/images/hero-twilight.webp',
        mimeType: 'image/webp',
        altText: 'Contemporary Scandinavian modular home illuminated at twilight',
        tags: ['hero', 'twilight', 'exterior'],
      },
      {
        title: 'Passivhaus Micro Homes Studio 25 Birch Clearing',
        kind: 'image',
        url: '/assets/images/studio-25.webp',
        mimeType: 'image/webp',
        altText: '25 square meter dark timber modular studio home in birch forest',
        tags: ['studio-25', 'compact', 'exterior'],
      },
      {
        title: 'Passivhaus Micro Homes Living 60 Meadow Elevation',
        kind: 'image',
        url: '/assets/images/living-60.webp',
        mimeType: 'image/webp',
        altText: '60 square meter modular timber home in Nordic meadow',
        tags: ['living-60', 'exterior'],
      },
      {
        title: 'Passivhaus Micro Homes Natural Oak Interior',
        kind: 'image',
        url: '/assets/images/interior-living.webp',
        mimeType: 'image/webp',
        altText: 'Minimalist Scandinavian interior with oak ceiling slats and panoramic forest view',
        tags: ['interior', 'oak', 'living'],
      },
    ]);
  }
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  const count = await HomeModel.countDocuments();
  if (count === 0) {
    console.log('[Seed] Database empty — seeding Passivhaus Micro Homes demonstration dataset...');
    await seedDatabase(false);
    console.log('[Seed] Seeding completed.');
  }
}

const isCliRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCliRun) {
  connectDatabase()
    .then(() => seedDatabase(process.argv.includes('--reset')))
    .then(() => {
      console.log('[Seed] Done.');
      return disconnectDatabase();
    })
    .catch((err) => {
      console.error('[Seed] Error:', err);
      process.exit(1);
    });
}
