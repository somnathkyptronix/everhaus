import { ConfigurationOption, HomeModel } from '../types';

const NOTE =
  'Illustrative catalog data shown because live backend API is currently unreachable. Dimensions, pricing and specifications are non-contractual previews.';

interface CompactHomeSeed {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  category: HomeModel['category'];
  useType: HomeModel['useType'];
  storeys: 1 | 2;
  floorAreaSqm: number;
  footprintDimensions: string;
  bedrooms: number;
  bathrooms: number;
  pricingByCurrency: HomeModel['pricingByCurrency'];
  heroImage: string;
  dimensions3D: HomeModel['dimensions3D'];
  displayOrder: number;
}

const HOME_SEEDS: CompactHomeSeed[] = [
  {
    slug: 'studio-25',
    name: 'Passivhaus Micro Homes Studio 25',
    tagline: 'Quiet sanctuary in a compact 25 m² footprint.',
    summary: 'Architectural single-module retreat suited to studios or minimalist living.',
    category: 'Compact',
    useType: 'both',
    storeys: 1,
    floorAreaSqm: 25,
    footprintDimensions: '6.8 m × 3.7 m',
    bedrooms: 1,
    bathrooms: 1,
    pricingByCurrency: { GBP: 58000, EUR: 68400, DKK: 510400 },
    heroImage: '/assets/images/studio-25.webp',
    dimensions3D: { width: 6.8, depth: 3.7, height: 3.2, modules: 1, lShaped: false },
    displayOrder: 1,
  },
  {
    slug: 'compact-40',
    name: 'Passivhaus Micro Homes Compact 40',
    tagline: 'Considered one-bedroom living for coastal or rural plots.',
    summary: 'Single-bedroom residence with acoustic partition and seamless deck extension.',
    category: 'Compact',
    useType: 'both',
    storeys: 1,
    floorAreaSqm: 40,
    footprintDimensions: '10.0 m × 4.0 m',
    bedrooms: 1,
    bathrooms: 1,
    pricingByCurrency: { GBP: 82000, EUR: 96800, DKK: 721600 },
    heroImage: '/assets/images/compact-40.webp',
    dimensions3D: { width: 10.0, depth: 4.0, height: 3.3, modules: 1, lShaped: false },
    displayOrder: 2,
  },
  {
    slug: 'living-60',
    name: 'Passivhaus Micro Homes Living 60',
    tagline: 'Balanced dual-module proportions for everyday residential life.',
    summary: 'Two-bedroom contemporary residence combining natural light and Nordic timber craft.',
    category: 'Living',
    useType: 'residential',
    storeys: 1,
    floorAreaSqm: 60,
    footprintDimensions: '10.5 m × 5.7 m',
    bedrooms: 2,
    bathrooms: 1,
    pricingByCurrency: { GBP: 108000, EUR: 127400, DKK: 950400 },
    heroImage: '/assets/images/living-60.webp',
    dimensions3D: { width: 10.5, depth: 5.7, height: 3.4, modules: 2, lShaped: false },
    displayOrder: 3,
  },
  {
    slug: 'family-80',
    name: 'Passivhaus Micro Homes Family 80',
    tagline: 'Three bedrooms, dual bathrooms, and effortless circulation.',
    summary: 'Zoned 80 m² family residence with dedicated utility core and en-suite suite.',
    category: 'Family',
    useType: 'residential',
    storeys: 1,
    floorAreaSqm: 80,
    footprintDimensions: '12.5 m × 6.4 m',
    bedrooms: 3,
    bathrooms: 2,
    pricingByCurrency: { GBP: 144000, EUR: 169900, DKK: 1267200 },
    heroImage: '/assets/images/family-80.webp',
    dimensions3D: { width: 12.5, depth: 6.4, height: 3.5, modules: 2, lShaped: false },
    displayOrder: 4,
  },
  {
    slug: 'signature-100',
    name: 'Passivhaus Micro Homes Signature 100',
    tagline: 'Architectural L-form framing a sheltered private courtyard.',
    summary: '100 m² three-bedroom pavilion layout wrapping around a sunlit oak courtyard.',
    category: 'Signature',
    useType: 'residential',
    storeys: 1,
    floorAreaSqm: 100,
    footprintDimensions: '14.0 m × 9.5 m (L-Plan)',
    bedrooms: 3,
    bathrooms: 2,
    pricingByCurrency: { GBP: 184000, EUR: 217100, DKK: 1619200 },
    heroImage: '/assets/images/signature-100.webp',
    dimensions3D: { width: 14.0, depth: 8.5, height: 3.6, modules: 3, lShaped: true },
    displayOrder: 5,
  },
  {
    slug: 'grand-120',
    name: 'Passivhaus Micro Homes Grand 120',
    tagline: 'Flagship multi-volume Nordic architecture at 120 m².',
    summary: 'Four-bedroom flagship designed in spacious two-storey architectural form.',
    category: 'Signature',
    useType: 'both',
    storeys: 2,
    floorAreaSqm: 120,
    footprintDimensions: '15.0 m × 8.0 m',
    bedrooms: 4,
    bathrooms: 2,
    pricingByCurrency: { GBP: 228000, EUR: 269000, DKK: 2006400 },
    heroImage: '/assets/images/grand-120.webp',
    dimensions3D: { width: 14.5, depth: 7.5, height: 5.4, modules: 4, lShaped: false },
    displayOrder: 6,
  },
  {
    slug: 'bespoke',
    name: 'Passivhaus Micro Homes Bespoke',
    tagline: 'Tailored modular architecture shaped to your site and ambition.',
    summary: 'Custom multi-module residences designed with our architectural studio.',
    category: 'Bespoke',
    useType: 'both',
    storeys: 2,
    floorAreaSqm: 150,
    footprintDimensions: 'Custom Site-Specific',
    bedrooms: 4,
    bathrooms: 3,
    pricingByCurrency: { GBP: null, EUR: null, DKK: null },
    heroImage: '/assets/images/hero-twilight.webp',
    dimensions3D: { width: 16.0, depth: 9.0, height: 5.2, modules: 4, lShaped: true },
    displayOrder: 7,
  },
];

export const FALLBACK_HOMES: HomeModel[] = HOME_SEEDS.map((seed) => ({
  ...seed,
  _id: `preview-${seed.slug}`,
  description: seed.summary,
  isApprovedPricing: false,
  illustrativeNote: NOTE,
  galleryImages: [seed.heroImage, '/assets/images/interior-living.webp'],
  hasConceptual3D: true,
  featured: true,
}));

const opt = (
  stepGroup: ConfigurationOption['stepGroup'],
  code: string,
  name: string,
  description: string,
  gbp: number,
  eur: number,
  dkk: number,
  swatchHex?: string,
  supportedCategories: string[] = ['All']
): ConfigurationOption => ({
  _id: `preview-${code}`,
  stepGroup,
  code,
  name,
  description,
  swatchHex,
  priceDelta: { GBP: gbp, EUR: eur, DKK: dkk },
  supportedCategories,
});

export const FALLBACK_OPTIONS: ConfigurationOption[] = [
  opt('exterior_finish', 'ext_natural_timber', 'Natural Timber', 'Untreated Nordic larch cladding designed to weather gracefully.', 0, 0, 0, '#B6956F'),
  opt('exterior_finish', 'ext_dark_timber', 'Dark Timber', 'Thermally modified pine stained in deep Nordic forest umber.', 3200, 3800, 28000, '#332B26'),
  opt('exterior_finish', 'ext_charcoal_cladding', 'Charcoal Cladding', 'Brushed charred-effect vertical timber facade with shadow gaps.', 4400, 5200, 38500, '#242424'),
  opt('exterior_finish', 'ext_light_timber', 'Light Timber', 'Pale Nordic spruce finish reflecting soft coastal daylight.', 1800, 2150, 16000, '#D8C7AE'),
  opt('exterior_finish', 'ext_neutral_mineral', 'Contemporary Neutral Finish', 'Warm stone matte mineral facade with natural oak soffit.', 5100, 6000, 45000, '#B8B3A8'),
  opt('roof_design', 'roof_flat', 'Flat Architectural Roof', 'Overhanging eaves with concealed drainage and solar-ready plane.', 0, 0, 0, '#182820'),
  opt('roof_design', 'roof_gabled', 'Nordic Gabled Roof', 'Pitched architectural silhouette suited to rural planning contexts.', 4500, 5300, 39500, '#2C2C2C', ['Living', 'Family', 'Signature']),
  opt('roof_design', 'roof_sedum', 'Living Sedum Roof', 'Biodiverse shallow sedum green roof layer.', 5800, 6850, 51000, '#4F624D', ['Compact', 'Living', 'Family', 'Signature']),
  opt('windows_doors', 'win_charcoal_alu', 'Triple-Glazed Charcoal Aluminium-Timber', 'Slimline black aluminum exterior over lacquered interior timber.', 0, 0, 0, '#242424'),
  opt('windows_doors', 'win_panoramic_slider', 'Full-Span Panoramic Sliding Glazing', 'Corner glazing and lift-and-slide terrace doors.', 6200, 7300, 54500, '#182820'),
  opt('windows_doors', 'win_warm_bronze', 'Anodized Bronze Architectural Frames', 'Champagne-bronze external window mullions harmonizing with oak.', 3900, 4600, 34000, '#7A6852'),
  opt('interior_package', 'int_scandi_minimal', 'Scandinavian Minimal', 'Soft ivory acoustic surfaces and brushed birch joinery.', 0, 0, 0, '#F5F3EE'),
  opt('interior_package', 'int_natural_oak', 'Natural Oak', 'Wide-plank European oak flooring and integrated oak cabinetry.', 12000, 14160, 105600, '#C1AD91'),
  opt('interior_package', 'int_contemp_luxury', 'Contemporary Luxury', 'Smoked oak millwork, stone kitchen island, and concealed lighting.', 25000, 29500, 220000, '#4E443B'),
  opt('additional_feature', 'feat_decking', 'Outdoor Decking', 'Cantilevered thermally modified timber deck integrated flush with living threshold.', 4500, 5300, 39600),
  opt('additional_feature', 'feat_solar', 'Solar Panels', 'Flush matte-black roof-integrated photovoltaic array.', 6500, 7670, 57200),
  opt('additional_feature', 'feat_heat_pump', 'Heat Pump', 'High-efficiency air-source heat pump engineered for Nordic climates.', 5200, 6140, 45800),
  opt('additional_feature', 'feat_underfloor', 'Underfloor Heating', 'Hydronic zoned underfloor heating beneath solid timber surfaces.', 3800, 4480, 33400),
  opt('additional_feature', 'feat_smart_home', 'Smart Home System', 'Centralized lighting scenes, climate scheduling, and sensors.', 3400, 4000, 29900),
  opt('additional_feature', 'feat_storage', 'Additional Storage', 'Architectural exterior utility locker and full-height wardrobe wall.', 2900, 3420, 25500),
  opt('additional_feature', 'feat_furniture', 'Curated Furniture Package', 'Studio-selected Scandinavian dining, lounge seating, and oak beds.', 9800, 11560, 86200),
];
