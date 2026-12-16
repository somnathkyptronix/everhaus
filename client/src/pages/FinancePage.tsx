import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';

export const FinancePage: React.FC = () => {
  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Finance — Self-Build & Project Financing Overview"
        description="Understand staged modular payment milestones, self-build mortgage considerations, and development finance documentation."
        canonicalPath="/finance"
      />
      <div className="max-w-[1140px] mx-auto px-5 md:px-10 space-y-12">
        <div className="pb-10 border-b border-charcoal/15">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Financing Information
          </p>
          <h1 className="font-heading text-4xl md:text-5xl font-light text-forest mb-4">
            Planning Your Modular Build Budget
          </h1>
          <p className="text-sm text-charcoal/75 leading-relaxed max-w-2xl">
            Unlike traditional multi-year builds, factory-built modular housing concentrates material procurement and off-site fabrication into clear milestones. Below is general structural guidance for private self-builders and commercial developers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-pure border border-charcoal/15 p-8 space-y-4">
            <h2 className="font-heading text-2xl font-light text-forest">
              Private Self-Build Finance
            </h2>
            <p className="text-sm text-charcoal/80 leading-relaxed">
              Specialized self-build lenders typically assess land ownership, planning status, fixed-price manufacturing schedules, and staged drawdowns. Because off-site fabrication requires stage payments prior to on-site installation, we structure transparent project documentation packages to assist discussions with your chosen lender or broker.
            </p>
          </div>

          <div className="bg-pure border border-charcoal/15 p-8 space-y-4">
            <h2 className="font-heading text-2xl font-light text-forest">
              Commercial &amp; Development Advisory
            </h2>
            <p className="text-sm text-charcoal/80 leading-relaxed">
              For multi-unit developments, holiday parks, or institutional portfolios, predictable module pricing and parallel groundworks-plus-factory execution help simplify capital deployment schedules when underwriting development facilities.
            </p>
          </div>
        </div>

        <div className="bg-pure border-l-2 border-oak p-6 text-xs text-charcoal/75 leading-relaxed">
          Regulatory Notice: Information on this page is general educational guidance only. Passivhaus Micro Homes does not act as a regulated credit broker, mortgage lender, or financial adviser. Always seek independent financial advice appropriate to your jurisdiction.
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/cost-calculator" className="px-6 py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider">
            Open Cost Calculator
          </Link>
          <Link to="/contact?tab=consultation" className="px-6 py-3.5 border border-forest text-forest text-xs uppercase tracking-wider">
            Request Documentation Discussion
          </Link>
        </div>
      </div>
    </div>
  );
};
