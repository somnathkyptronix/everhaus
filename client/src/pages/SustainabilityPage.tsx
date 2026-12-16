import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';

const PILLARS = [
  {
    title: 'Efficient Use of Materials',
    text: 'Digital CNC nesting of cross-laminated timber panels allows structural elements to be milled close to final dimensions, supporting material conservation across standard modules.',
  },
  {
    title: 'Responsible Timber Sourcing',
    text: 'Passivhaus Micro Homes prioritizes timber sourced from responsibly managed European and Nordic forestry supply chains where chain-of-custody documentation is requested per build specification.',
  },
  {
    title: 'Reduced Site Disruption & Waste',
    text: 'Controlled indoor prefabrication consolidates offcuts for recycling at factory level and significantly reduces noisy deliveries, wet-trade waste, and ground disturbance on your land.',
  },
  {
    title: 'Energy-Conscious Architecture',
    text: 'High-insulation building envelopes, triple glazing, passive solar orientation studies, and heat-pump readiness form the baseline of our architectural design intent.',
  },
  {
    title: 'Flexible Spaces Built to Adapt',
    text: 'Modular geometry allows homes to evolve—whether beginning as a 40 m² studio and expanding, or adapting internal partitions for multi-generational living or work.',
  },
  {
    title: 'Long-Term Maintenance & Renewables',
    text: 'Replaceable ventilated cladding, durable architectural detailing, and solar-ready roof framing are planned to support low-effort upkeep and clean energy integration.',
  },
];

export const SustainabilityPage: React.FC = () => {
  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Sustainability — Environmental Design Approach"
        description="Discover how Passivhaus Micro Homes approaches responsible timber sourcing, reduced construction waste, flexible lifespans, and energy-conscious modular architecture."
        canonicalPath="/sustainability"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-12 border-b border-charcoal/15">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium">
              Environmental Responsibility
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-light text-forest leading-tight">
              Quiet Architecture That Respects Its Ground.
            </h1>
            <p className="text-sm md:text-base text-charcoal/75 leading-relaxed">
              Sustainability at Passivhaus Micro Homes begins with thoughtful restraint: building only the spatial footprint you genuinely need, detailing durable timber envelopes, and minimizing disturbance to natural landscapes.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden border border-charcoal/15">
            <img
              src="/assets/images/studio-25.webp"
              alt="Passivhaus Micro Homes modular home sitting lightly among Nordic silver birch trees"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {PILLARS.map((p, idx) => (
            <div key={p.title} className="bg-pure border border-charcoal/15 p-7 space-y-3">
              <div className="font-mono text-xs text-oak">0{idx + 1}</div>
              <h2 className="font-heading text-xl font-medium text-forest">{p.title}</h2>
              <p className="text-xs leading-relaxed text-charcoal/80">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-forest text-ivory p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-[10px] uppercase tracking-[0.2em] text-oak">
              Transparent Engineering
            </div>
            <p className="text-sm text-ivory/85 leading-relaxed">
              Project-specific energy calculations (such as regional EPC / SAP / Danish BR18 assessments) are completed individually during Stage 04 Technical Development based on plot orientation and chosen mechanical packages.
            </p>
          </div>
          <Link
            to="/technology"
            className="px-6 py-3 bg-oak text-forest text-xs uppercase tracking-wider font-medium shrink-0 hover:bg-ivory transition-colors"
          >
            Explore Building Systems
          </Link>
        </div>
      </div>
    </div>
  );
};
