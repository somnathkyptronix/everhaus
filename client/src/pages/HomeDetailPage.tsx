import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, Box, Compass, Download, FileText } from 'lucide-react';
import { apiRequest, getApiBase } from '../services/api';
import { FloorPlan, HomeModel, HomeSpecification } from '../types';
import { useAppStore } from '../stores/useAppStore';
import { formatMoney } from '../utils/formatters';
import { FloorPlanViewer } from '../components/interactive/FloorPlanViewer';
import { PanoramicViewer } from '../components/interactive/PanoramicViewer';
import { ModularHome3D } from '../components/interactive/ModularHome3D';
import { SeoHead } from '../components/common/SeoHead';

export const HomeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { currency } = useAppStore();

  const [home, setHome] = useState<HomeModel | null>(null);
  const [spec, setSpec] = useState<HomeSpecification | null>(null);
  const [floorPlans, setFloorPlans] = useState<FloorPlan[]>([]);
  const [related, setRelated] = useState<HomeModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [visualMode, setVisualMode] = useState<'gallery' | '3d' | '360'>('gallery');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiRequest<{
          home: HomeModel;
          specification: HomeSpecification;
          floorPlans: FloorPlan[];
          related: HomeModel[];
        }>(`/homes/${slug}`);
        if (active) {
          setHome(res.home);
          setSpec(res.specification);
          setFloorPlans(res.floorPlans);
          setRelated(res.related);
          setActiveGalleryIdx(0);
        }
      } catch {
        if (active) setHome(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-[460px] bg-pure/60 animate-pulse border border-charcoal/10" />
      </div>
    );
  }

  if (!home) {
    return (
      <div className="pt-36 pb-24 text-center px-6">
        <h1 className="font-heading text-3xl text-forest mb-4">Home Model Not Found</h1>
        <Link to="/homes" className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider">
          Return to Our Homes
        </Link>
      </div>
    );
  }

  const gallery = home.galleryImages?.length ? home.galleryImages : [home.heroImage];
  const priceVal = home.pricingByCurrency?.[currency];

  return (
    <div className="bg-ivory min-h-screen pt-20">
      <SeoHead
        title={`${home.name} (${home.floorAreaSqm} m²)`}
        description={home.summary}
        canonicalPath={`/homes/${home.slug}`}
      />

      {/* Full-Width Architectural Hero */}
      <section className="relative h-[68vh] min-h-[460px] bg-forest text-ivory overflow-hidden flex items-end">
        <img
          src={home.heroImage}
          alt={home.name}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-transparent" />
        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 md:px-10 pb-14">
          <div className="text-xs text-ivory/75 mb-4 flex items-center gap-2">
            <Link to="/" className="hover:text-oak">Home</Link>
            <span>/</span>
            <Link to="/homes" className="hover:text-oak">Our Homes</Link>
            <span>/</span>
            <span className="text-oak">{home.name}</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="inline-block bg-ivory/15 border border-ivory/25 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-oak mb-4">
                {home.category} · Illustrative Architectural Concept
              </span>
              <h1 className="font-heading text-4xl md:text-6xl font-light text-ivory mb-3">
                {home.name}
              </h1>
              <p className="text-lg text-ivory/85 max-w-2xl font-light">{home.tagline}</p>
            </div>
            <div className="bg-forest/90 backdrop-blur-sm border border-oak/30 p-6 min-w-[270px]">
              <div className="text-[10px] uppercase tracking-[0.2em] text-oak mb-1">
                {home.isApprovedPricing ? 'Approved Starting Price' : 'Illustrative Starting Estimate'}
              </div>
              <div className="font-heading text-3xl text-ivory mb-4">
                {priceVal ? formatMoney(priceVal, currency) : 'Request Pricing'}
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  to={`/configurator?model=${home.slug}`}
                  className="py-3 bg-oak text-forest text-xs uppercase tracking-wider font-medium text-center hover:bg-ivory transition-colors"
                >
                  Configure This Home
                </Link>
                <Link
                  to={`/contact?tab=quotation&model=${encodeURIComponent(home.name)}`}
                  className="py-3 border border-ivory/35 text-ivory text-xs uppercase tracking-wider text-center hover:bg-ivory hover:text-forest transition-colors"
                >
                  Request a Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 space-y-20">
        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 p-8 bg-pure border border-charcoal/15">
          {[
            ['Floor Area', `${home.floorAreaSqm} m²`],
            ['Footprint', home.footprintDimensions],
            ['Bedrooms', `${home.bedrooms}`],
            ['Bathrooms', `${home.bathrooms}`],
            ['Storeys', home.storeys === 2 ? '2 Storeys' : 'Single-Storey'],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-[10px] uppercase tracking-[0.18em] text-oak mb-1">{k}</div>
              <div className="font-heading text-xl text-forest">{v}</div>
            </div>
          ))}
        </div>

        {/* Overview & Interactive Visual Explorer (Gallery / 3D / 360) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-heading text-3xl font-light text-forest">
              Spatial Character &amp; Architecture
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/80">{home.description}</p>
            <div className="p-4 bg-pure border-l-2 border-oak text-xs text-charcoal/75 leading-relaxed">
              {home.illustrativeNote}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`${getApiBase()}/homes/${home.slug}/brochure.pdf`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 bg-forest text-ivory text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:bg-oak hover:text-forest transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Spec Brochure (PDF)</span>
              </a>
              <Link
                to="/check-my-site"
                className="px-5 py-3 border border-forest/30 text-forest text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:border-forest"
              >
                <span>Check Land Suitability</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setVisualMode('gallery')}
                className={`px-4 py-2 text-xs uppercase tracking-wider border ${
                  visualMode === 'gallery'
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-pure border-charcoal/15 text-forest'
                }`}
              >
                Exterior &amp; Interior Gallery
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('3d')}
                className={`px-4 py-2 text-xs uppercase tracking-wider border inline-flex items-center gap-1.5 ${
                  visualMode === '3d'
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-pure border-charcoal/15 text-forest'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Interactive 3D Model</span>
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('360')}
                className={`px-4 py-2 text-xs uppercase tracking-wider border inline-flex items-center gap-1.5 ${
                  visualMode === '360'
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-pure border-charcoal/15 text-forest'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>360° Interior Panorama</span>
              </button>
            </div>

            {visualMode === 'gallery' && (
              <div className="space-y-3">
                <div className="aspect-[16/10] bg-forest/10 border border-charcoal/15 overflow-hidden">
                  <img
                    src={gallery[activeGalleryIdx]}
                    alt={`${home.name} view ${activeGalleryIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {gallery.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveGalleryIdx(i)}
                      className={`aspect-[16/10] overflow-hidden border-2 transition-colors ${
                        activeGalleryIdx === i ? 'border-oak' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visualMode === '3d' && (
              <div className="h-[460px]">
                <ModularHome3D
                  homeName={home.name}
                  dimensions={home.dimensions3D}
                  exteriorFinishCode="ext_charcoal_cladding"
                  roofDesignCode="roof_flat"
                  windowsCode="win_panoramic_slider"
                  interiorPackageCode="int_natural_oak"
                  additionalFeatures={['feat_decking']}
                  fallbackImage={home.heroImage}
                />
              </div>
            )}

            {visualMode === '360' && (
              <PanoramicViewer
                imageUrl="/assets/images/interior-living.webp"
                title={home.name}
              />
            )}
          </div>
        </section>

        {/* Interactive Floor Plan */}
        {floorPlans[0] && (
          <section id="floor-plan" className="space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
                Spatial Organization
              </p>
              <h2 className="font-heading text-3xl font-light text-forest">
                Interactive Conceptual Floor Plan
              </h2>
            </div>
            <FloorPlanViewer plan={floorPlans[0]} homeName={home.name} />
          </section>
        )}

        {/* Technical Specifications & Finishes */}
        {spec && (
          <section className="bg-pure border border-charcoal/15 p-8 md:p-12 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-charcoal/12 pb-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
                  Illustrative Specification Sheet
                </p>
                <h2 className="font-heading text-3xl font-light text-forest">
                  Materials, Envelope &amp; Upgrades
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 text-xs bg-ivory px-3 py-1.5 border border-charcoal/15">
                <FileText className="w-3.5 h-3.5 text-oak" />
                Illustrative until formal sign-off
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-1">
                    Structural System
                  </h3>
                  <p className="text-charcoal/85">{spec.structuralSystem}</p>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-1">
                    Glazing &amp; Apertures
                  </h3>
                  <p className="text-charcoal/85">{spec.glazingSystem}</p>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-1">
                    Heating &amp; Ventilation Concept
                  </h3>
                  <p className="text-charcoal/85">{spec.heatingAndVentilation}</p>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-1">Roof System</h3>
                  <p className="text-charcoal/85">{spec.roofSystem}</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-2">
                    Exterior Finishes
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {spec.exteriorFinishes.map((f) => (
                      <span key={f} className="px-3 py-1.5 bg-ivory border border-charcoal/12 text-xs">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-2">
                    Interior Finishes
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {spec.interiorFinishes.map((f) => (
                      <span key={f} className="px-3 py-1.5 bg-ivory border border-charcoal/12 text-xs">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-wider text-oak mb-2">
                    Available Upgrades
                  </h3>
                  <ul className="space-y-2">
                    {spec.availableUpgrades.map((u) => (
                      <li key={u.code} className="text-xs text-charcoal/80">
                        <strong className="text-forest">{u.name}:</strong> {u.description}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Related Homes */}
        {related.length > 0 && (
          <section className="space-y-8">
            <h2 className="font-heading text-3xl font-light text-forest">
              Related Modular Models
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/homes/${r.slug}`}
                  className="bg-pure border border-charcoal/15 group hover:border-oak transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={r.heroImage}
                      alt={r.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-5 flex items-baseline justify-between">
                    <div>
                      <div className="font-heading text-lg text-forest">{r.name}</div>
                      <div className="text-xs text-charcoal/65">
                        {r.floorAreaSqm} m² · {r.bedrooms} Bed
                      </div>
                    </div>
                    <span className="text-xs font-medium text-forest">
                      {formatMoney(r.pricingByCurrency?.[currency], currency)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
