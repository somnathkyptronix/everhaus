import React from 'react';
import { ExplodedDiagram } from '../components/interactive/ExplodedDiagram';
import { SeoHead } from '../components/common/SeoHead';

const SYSTEMS = [
  {
    title: 'Cross-Laminated Timber (CLT)',
    text: 'Cross-bonded structural spruce lamellas create stiff, precision-milled load-bearing wall, floor, and roof panels capable of clean architectural cantilevers and exposed natural wood interiors.',
  },
  {
    title: 'Engineered Timber Frames',
    text: 'Kiln-dried glulam beams and engineered joists minimize shrinkage, twisting, and dimensional movement across shifting coastal and northern European humidity cycles.',
  },
  {
    title: 'Thermally Modified Timber',
    text: 'Heat-and-steam treated Nordic softwoods enhance external decay resistance and dimensional stability naturally, reducing dependence on chemical preservatives.',
  },
  {
    title: 'Continuous Insulation Systems',
    text: 'Wood-fibre and dense mineral thermal layers wrap the structural envelope to reduce thermal bridging and support acoustic tranquility inside.',
  },
  {
    title: 'High-Performance Glazing',
    text: 'Architectural triple-glazed aluminium-clad timber window assemblies combine generous natural daylight with low heat loss and slim sightlines.',
  },
  {
    title: 'Heating & Ventilation',
    text: 'Designed around low-temperature hydronic underfloor heating, high-efficiency heat pumps, and quiet heat-recovery ventilation concepts.',
  },
  {
    title: 'Factory Manufacturing',
    text: 'Controlled indoor assembly protects timber moisture profiles from rain during build phases while streamlining MEP routing and millwork alignment.',
  },
  {
    title: 'Quality Control & Standards',
    text: 'Documented multi-stage factory inspections verify airtightness taping, structural fixings, glazing seals, and electrical/plumbing pressure checks prior to dispatch.',
  },
];

export const TechnologyAndMaterialsPage: React.FC = () => {
  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Technology & Materials"
        description="Explore Passivhaus Micro Homes modular construction concepts including cross-laminated timber (CLT), thermally modified cladding, glazing, and factory QA."
        canonicalPath="/technology"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-16">
        <div className="pb-10 border-b border-charcoal/15 max-w-4xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Intelligent Construction Systems
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest mb-5">
            Precision Timber Engineering.
          </h1>
          <p className="text-sm md:text-base text-charcoal/75 leading-relaxed">
            Below is an architectural overview of potential Passivhaus Micro Homes modular systems and material assemblies. Final technical specifications are tailored and approved per project jurisdiction during engineering development.
          </p>
        </div>

        {/* Interactive Exploded-View Component */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl md:text-3xl font-light text-forest">
            Exploded Modular Envelope
          </h2>
          <ExplodedDiagram />
        </section>

        {/* Material Systems Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SYSTEMS.map((sys, idx) => (
            <div key={sys.title} className="bg-pure border border-charcoal/15 p-6 space-y-3">
              <div className="font-mono text-xs text-oak">0{idx + 1}</div>
              <h3 className="font-heading text-lg font-medium text-forest">{sys.title}</h3>
              <p className="text-xs text-charcoal/75 leading-relaxed">{sys.text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
