import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';

const STAGES = [
  {
    num: '01',
    title: 'Discover',
    subtitle: 'Understanding your land, lifestyle, and brief',
    text: 'Every project begins by listening. We examine how you plan to live or operate within the space, discuss indicative budget parameters, and match your goals against either an existing Passivhaus Micro Homes archetype or a bespoke commission.',
    image: '/assets/images/interior-living.webp',
  },
  {
    num: '02',
    title: 'Design',
    subtitle: 'Selecting your model or developing a bespoke concept',
    text: 'Choose from our 25 m² to 120 m² modular residences—tailoring exterior cladding, aperture placement, roof geometry, and interior millwork—or initiate a bespoke multi-volume architectural layout.',
    image: '/assets/images/studio-25.webp',
  },
  {
    num: '03',
    title: 'Site Assessment',
    subtitle: 'Reviewing land, access, utilities, and approvals',
    text: 'Through our Check My Site appraisal, we review physical crane delivery corridors, terrain gradients, utility proximity, and local planning context before technical engineering begins.',
    image: '/assets/images/living-60.webp',
  },
  {
    num: '04',
    title: 'Technical Development',
    subtitle: 'Preparing structural drawings and project documentation',
    text: 'Licensed engineering and architectural packages translate your concept into site-specific structural calculations, foundation schematics, and regulatory submission packs.',
    image: '/assets/images/timber-detail.webp',
  },
  {
    num: '05',
    title: 'Manufacturing',
    subtitle: 'Indoor precision timber fabrication & quality control',
    text: 'Modules are constructed inside a climate-protected factory environment using engineered timber and cross-laminated timber cassettes, allowing continuous quality checkpoints away from seasonal weather delays.',
    image: '/assets/images/compact-40.webp',
  },
  {
    num: '06',
    title: 'Delivery & Installation',
    subtitle: 'Transport, site preparation, and crane assembly',
    text: 'Once foundations and service ducts are ready on site, finished architectural modules are transported and craned into position, sealed weathertight, and commissioned onto local utilities.',
    image: '/assets/images/family-80.webp',
  },
  {
    num: '07',
    title: 'Handover',
    subtitle: 'Final inspections, documentation, and keys',
    text: 'Following multi-point commissioning and walk-through inspections, you receive complete architectural manuals, maintenance guidance, and handover to begin living in your Passivhaus Micro Homes.',
    image: '/assets/images/hero-twilight.webp',
  },
];

export const HowItWorksPage: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="How It Works — 7-Stage Modular Journey"
        description="Follow the Passivhaus Micro Homes architectural workflow from Stage 01 Discover through precision factory manufacturing, site installation, and handover."
        canonicalPath="/how-it-works"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="pb-12 border-b border-charcoal/15 max-w-4xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Architectural Process
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest mb-5">
            A Considered Path From Land to Living.
          </h1>
          <p className="text-sm md:text-base text-charcoal/75 leading-relaxed">
            Our structured 7-stage process brings transparency across feasibility, technical development, factory production, and site installation. Specific schedules are confirmed individually per project scope and regulatory context.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-14 items-start">
          {/* Left Scrollable Stage Cards */}
          <div className="lg:col-span-6 space-y-6">
            {STAGES.map((stage, idx) => (
              <div
                key={stage.num}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`p-8 border cursor-pointer transition-all duration-300 ${
                  activeIdx === idx
                    ? 'bg-forest text-ivory border-forest shadow-lg'
                    : 'bg-pure border-charcoal/15 text-charcoal hover:border-oak'
                }`}
              >
                <div className="flex items-baseline justify-between mb-3">
                  <span className="font-mono text-xs tracking-widest text-oak">
                    STAGE {stage.num}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider opacity-70">
                    {stage.subtitle}
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-light mb-3">{stage.title}</h2>
                <p className="text-sm leading-relaxed opacity-85">{stage.text}</p>
              </div>
            ))}
          </div>

          {/* Right Sticky Visual Showcase */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-6">
            <div className="bg-pure border border-charcoal/15 overflow-hidden">
              <div className="aspect-[16/11] relative overflow-hidden">
                <img
                  src={STAGES[activeIdx].image}
                  alt={STAGES[activeIdx].title}
                  className="w-full h-full object-cover transition-all duration-700"
                />
                <div className="absolute top-4 left-4 bg-forest/90 text-ivory text-xs px-3 py-1.5 font-mono">
                  STAGE {STAGES[activeIdx].num} — {STAGES[activeIdx].title.toUpperCase()}
                </div>
              </div>
              <div className="p-6 flex items-center justify-between">
                <div>
                  <div className="text-xs text-oak uppercase tracking-wider mb-1">
                    Process Progress
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    {STAGES.map((s, i) => (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        aria-label={`Select Stage ${s.num}`}
                        className={`h-1.5 transition-all ${
                          i <= activeIdx ? 'w-8 bg-forest' : 'w-4 bg-charcoal/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <Link
                  to="/check-my-site"
                  className="px-5 py-3 bg-forest text-ivory text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:bg-oak hover:text-forest transition-colors"
                >
                  <span>Start Site Review</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
