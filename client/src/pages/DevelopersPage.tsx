import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { formatMoney } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

export const DevelopersPage: React.FC = () => {
  const { currency } = useAppStore();

  // Interactive User-Assumption Feasibility Model
  const [units, setUnits] = useState(8);
  const [landCost, setLandCost] = useState(450000);
  const [constructionCostPerUnit, setConstructionCostPerUnit] = useState(115000);
  const [monthlyRentPerUnit, setMonthlyRentPerUnit] = useState(1450);
  const [occupancyPercent, setOccupancyPercent] = useState(92);
  const [opexPercent, setOpexPercent] = useState(22);

  const totalConstruction = units * constructionCostPerUnit;
  const totalCapex = landCost + totalConstruction;
  const annualGrossRent = units * monthlyRentPerUnit * 12 * (occupancyPercent / 100);
  const annualOpex = annualGrossRent * (opexPercent / 100);
  const annualNetIncome = annualGrossRent - annualOpex;
  const grossYield = totalCapex > 0 ? (annualGrossRent / totalCapex) * 100 : 0;
  const netYield = totalCapex > 0 ? (annualNetIncome / totalCapex) * 100 : 0;
  const paybackYears = annualNetIncome > 0 ? totalCapex / annualNetIncome : 0;

  // B2B Enquiry Form
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Denmark');
  const [message, setMessage] = useState('');
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ enquiry: { referenceNumber: string } }>('/public/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        type: 'developer',
        fullName,
        companyName,
        email,
        country,
        projectUnits: units,
        message,
        metadata: {
          landCost,
          constructionCostPerUnit,
          monthlyRentPerUnit,
          occupancyPercent,
          opexPercent,
          computedNetYield: netYield.toFixed(2),
        },
      }),
    });
    setRefCode(res.enquiry.referenceNumber);
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Developers & Investors — Commercial Modular Solutions"
        description="Scalable Nordic modular timber architecture for residential developments, hospitality resorts, student living, and commercial estates."
        canonicalPath="/developers"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-16">
        <div className="pb-12 border-b border-charcoal/15 max-w-4xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            B2B Modular Development
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest mb-5">
            Scalable Architecture for Developers &amp; Institutions.
          </h1>
          <p className="text-sm md:text-base text-charcoal/75 leading-relaxed">
            Built around repeatable structural interfaces and factory quality assurance, Passivhaus Micro Homes partners with property developers, holiday park operators, hospitality groups, housing organizations, and commercial landowners.
          </p>
        </div>

        {/* Target Solutions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            ['Multi-Unit Residential', 'Cohesive terrace or courtyard neighbourhoods using standardized 60–100 m² archetypes.'],
            ['Modular Resorts & Holiday Parks', 'Low-impact 25–60 m² timber cabins engineered for coastal, woodland, or rural retreats.'],
            ['Student & Senior Living', 'Repeatable accessible modules supporting phased delivery and acoustic privacy.'],
          ].map(([title, desc], idx) => (
            <div key={title} className="bg-pure border border-charcoal/15 p-7 space-y-2">
              <div className="font-mono text-xs text-oak">0{idx + 1}</div>
              <h2 className="font-heading text-xl text-forest">{title}</h2>
              <p className="text-xs text-charcoal/75 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* User-Assumption Investment Calculator */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-pure border border-charcoal/15 p-6 md:p-10">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-oak mb-1">
                User-Assumption Modelling Tool
              </div>
              <h2 className="font-heading text-2xl md:text-3xl font-light text-forest">
                Development Feasibility Calculator
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Number of Modular Units
                </label>
                <input
                  type="number"
                  min={1}
                  max={250}
                  value={units}
                  onChange={(e) => setUnits(Math.max(1, Number(e.target.value)))}
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Total Land Acquisition Cost ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={landCost}
                  onChange={(e) => setLandCost(Math.max(0, Number(e.target.value)))}
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Assumed Build &amp; Site Cost / Unit ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={constructionCostPerUnit}
                  onChange={(e) => setConstructionCostPerUnit(Math.max(0, Number(e.target.value)))}
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Assumed Monthly Rental Income / Unit ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={monthlyRentPerUnit}
                  onChange={(e) => setMonthlyRentPerUnit(Math.max(0, Number(e.target.value)))}
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Occupancy Assumption ({occupancyPercent}%)
                </label>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={occupancyPercent}
                  onChange={(e) => setOccupancyPercent(Number(e.target.value))}
                  className="w-full accent-[#182820]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-charcoal/65 mb-1.5">
                  Operating Expenses ({opexPercent}% of Gross)
                </label>
                <input
                  type="range"
                  min={5}
                  max={50}
                  value={opexPercent}
                  onChange={(e) => setOpexPercent(Number(e.target.value))}
                  className="w-full accent-[#182820]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-forest text-ivory p-7 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-[10px] uppercase tracking-[0.2em] text-oak">
                Calculated Outputs (Based Solely on Your Inputs)
              </div>
              <div className="grid grid-cols-2 gap-4 border-y border-ivory/15 py-5">
                <div>
                  <div className="text-xs text-ivory/65">Total Project Capex</div>
                  <div className="font-heading text-xl">{formatMoney(totalCapex, currency)}</div>
                </div>
                <div>
                  <div className="text-xs text-ivory/65">Annual Net Income</div>
                  <div className="font-heading text-xl">
                    {formatMoney(annualNetIncome, currency)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-ivory/65">Indicative Gross Yield</div>
                  <div className="font-heading text-2xl text-oak">{grossYield.toFixed(2)}%</div>
                </div>
                <div>
                  <div className="text-xs text-ivory/65">Indicative Net Yield</div>
                  <div className="font-heading text-2xl text-oak">{netYield.toFixed(2)}%</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-ivory/65">Simple Unlevered Payback Period</div>
                <div className="font-heading text-2xl">
                  {paybackYears > 0 ? `${paybackYears.toFixed(1)} years` : '—'}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-ivory/65 leading-relaxed">
              Disclaimer: Calculations reflect mathematical outputs from user-entered assumptions only. Passivhaus Micro Homes does not guarantee investment returns, occupancy, financing terms, or offer regulated financial advice.
            </p>
          </div>
        </section>

        {/* Development Feasibility Enquiry */}
        <section className="bg-pure border border-charcoal/15 p-8 md:p-10">
          <h2 className="font-heading text-2xl md:text-3xl font-light text-forest mb-6">
            Development Feasibility Enquiry
          </h2>
          {refCode ? (
            <div className="p-6 bg-forest text-ivory text-sm flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-oak" />
              <span>B2B Feasibility Enquiry Recorded — Reference: <strong>{refCode}</strong></span>
            </div>
          ) : (
            <form onSubmit={handleEnquiry} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contact Name *"
                className="border border-charcoal/20 px-4 py-3 text-sm"
              />
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Organization / Developer Name *"
                className="border border-charcoal/20 px-4 py-3 text-sm"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Business Email *"
                className="border border-charcoal/20 px-4 py-3 text-sm"
              />
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Target Country / Region"
                className="border border-charcoal/20 px-4 py-3 text-sm"
              />
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Outline site scale, target modular typology, and development timeline..."
                className="md:col-span-2 border border-charcoal/20 px-4 py-3 text-sm"
              />
              <div>
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider hover:bg-oak hover:text-forest transition-colors"
                >
                  Request Commercial Feasibility Discussion
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
