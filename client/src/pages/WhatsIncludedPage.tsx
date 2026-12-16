import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';

const GROUPS = [
  {
    title: 'Architectural & Structural Core',
    items: [
      'Cross-laminated timber (CLT) / engineered structural cassette assembly (concept scope)',
      'Vapour-open continuous thermal envelope insulation',
      'Weatherproof architectural roof membrane with concealed perimeter detailing',
      'Triple-glazed timber-aluminium windows & terrace doors',
      'Ventilated exterior timber cladding in selected finish package',
    ],
  },
  {
    title: 'Interior Craft & Installations',
    items: [
      'Integrated Scandinavian kitchen millwork & honed worktops',
      'Finished architectural bathroom with sanitaryware & concealed fittings',
      'Wide-plank timber or mineral flooring throughout living zones',
      'Concealed electrical distribution, dimmable LED architectural lighting',
      'Pre-plumbed climate & heat-recovery ventilation readiness',
    ],
  },
  {
    title: 'Studio Support & Pre-Build Documentation',
    items: [
      'Initial Check My Site logistics and access appraisal',
      'Project-specific architectural CAD package & specification schedule',
      'Client Portal progress tracking, milestone schedule & document vault',
      'Transport & crane coordination guidance',
    ],
  },
  {
    title: 'Project-Specific Exclusions / Optional Allowances',
    items: [
      'Land acquisition, legal fees & local municipal planning authority fees',
      'Site clearance, excavation & foundation installation (quoted via site survey)',
      'External mains trenching (water, power, drainage / treatment plant)',
      'Optional upgrades: solar panels, outdoor decking, furniture, heat pump',
    ],
  },
];

export const WhatsIncludedPage: React.FC = () => {
  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="What's Included — Materials, Services & Scope"
        description="Transparent breakdown of Passivhaus Micro Homes modular home inclusions, interior fit-out scope, studio documentation, and site allowances."
        canonicalPath="/whats-included"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-14">
        <div className="pb-10 border-b border-charcoal/15 max-w-3xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Scope Clarity
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest mb-4">
            What&apos;s Included
          </h1>
          <p className="text-sm text-charcoal/75 leading-relaxed">
            Clear delineation between factory-built modular scope, studio coordination, and site-dependent civil works—so there are no surprises between concept and handover.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {GROUPS.map((g) => (
            <div key={g.title} className="bg-pure border border-charcoal/15 p-8 space-y-5">
              <h2 className="font-heading text-2xl font-light text-forest border-b border-charcoal/10 pb-4">
                {g.title}
              </h2>
              <ul className="space-y-3">
                {g.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-charcoal/80">
                    <Check className="w-4 h-4 text-oak shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <Link
            to="/cost-calculator"
            className="px-6 py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider"
          >
            Estimate Total Project Cost
          </Link>
          <Link
            to="/homes"
            className="px-6 py-3.5 border border-forest text-forest text-xs uppercase tracking-wider"
          >
            Browse Modular Models
          </Link>
        </div>
      </div>
    </div>
  );
};
