import React, { useEffect, useMemo, useState } from 'react';
import { Download, Send } from 'lucide-react';
import { apiRequest, getApiBase } from '../services/api';
import { ConfigurationOption, HomeModel, PricingRule } from '../types';
import { useAppStore } from '../stores/useAppStore';
import { formatMoney } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

interface EstimateResponse {
  homeName: string;
  homeSlug: string;
  isApprovedPricing: boolean;
  isPricingRequestOnly: boolean;
  currency: 'GBP' | 'EUR' | 'DKK';
  countryName: string;
  vatRatePercent: number;
  breakdown: {
    baseHomeCost: number;
    customisationCost: number;
    deliveryEstimate: number;
    installationEstimate: number;
    foundationEstimate: number;
    sitePrepEstimate: number;
    utilitiesEstimate: number;
    additionalCosts: number;
    subtotal: number;
    estimatedTax: number;
    totalEstimatedCost: number;
  };
  lineItems: { label: string; category: string; amount: number }[];
  mode: string;
  disclaimer: string;
}

export const CostCalculatorPage: React.FC = () => {
  const { currency, setCurrency, user } = useAppStore();

  const [homes, setHomes] = useState<HomeModel[]>([]);
  const [options, setOptions] = useState<ConfigurationOption[]>([]);
  const [rules, setRules] = useState<PricingRule[]>([]);

  const [countryCode, setCountryCode] = useState('UK');
  const [homeSlug, setHomeSlug] = useState('living-60');
  const [exteriorFinishCode, setExteriorFinishCode] = useState('ext_natural_timber');
  const [interiorPackageCode, setInteriorPackageCode] = useState('int_scandi_minimal');
  const [foundationType, setFoundationType] = useState<
    'screw_piles' | 'concrete_slab' | 'client_provided'
  >('screw_piles');
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState(120);
  const [installationPackage, setInstallationPackage] = useState<
    'supply_only' | 'crane_and_weathertight' | 'turnkey_completion'
  >('crane_and_weathertight');
  const [includeUtilities, setIncludeUtilities] = useState(true);
  const [includeSitePrep, setIncludeSitePrep] = useState(true);
  const [upgradeCodes, setUpgradeCodes] = useState<string[]>([]);

  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [quoteSent, setQuoteSent] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{
      homes: HomeModel[];
      options: ConfigurationOption[];
      pricingRules: PricingRule[];
    }>('/calculator/options')
      .then((res) => {
        setHomes(res.homes);
        setOptions(res.options);
        setRules(res.pricingRules);
        setLoadError(null);
      })
      .catch((err) => {
        setLoadError(
          (err as Error).message || 'Could not load calculator pricing options from backend.'
        );
      });
  }, []);

  const payload = useMemo(
    () => ({
      homeSlug,
      countryCode,
      currency,
      exteriorFinishCode,
      interiorPackageCode,
      additionalFeatureCodes: upgradeCodes,
      foundationType,
      deliveryDistanceKm,
      installationPackage,
      includeUtilities,
      includeSitePrep,
    }),
    [
      homeSlug,
      countryCode,
      currency,
      exteriorFinishCode,
      interiorPackageCode,
      upgradeCodes,
      foundationType,
      deliveryDistanceKm,
      installationPackage,
      includeUtilities,
      includeSitePrep,
    ]
  );

  useEffect(() => {
    let active = true;
    apiRequest<EstimateResponse>('/calculator/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
      .then((res) => active && setEstimate(res))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [payload]);

  const exteriorOpts = options.filter((o) => o.stepGroup === 'exterior_finish');
  const interiorOpts = options.filter((o) => o.stepGroup === 'interior_package');
  const extraOpts = options.filter((o) => o.stepGroup === 'additional_feature');
  const selectedHome = homes.find((h) => h.slug === homeSlug);

  const toggleUpgrade = (code: string) => {
    setUpgradeCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleDownloadPdf = async () => {
    const res = await fetch(`${getApiBase()}/calculator/estimate-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        ...payload,
        customerName: customerName || 'Passivhaus Micro Homes Client',
        customerEmail: customerEmail || '—',
      }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Passivhaus-Micro-Homes-${homeSlug}-Estimate.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRequestEmailQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail) return;
    const res = await apiRequest<{ enquiry: { referenceNumber: string } }>('/public/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        type: 'quotation',
        fullName: customerName,
        email: customerEmail,
        country: estimate?.countryName || countryCode,
        preferredHomeModel: estimate?.homeName || homeSlug,
        message: `Cost calculator request (${currency}): Indicative total ${formatMoney(
          estimate?.breakdown.totalEstimatedCost,
          currency
        )}`,
        metadata: payload,
      }),
    });
    setQuoteSent(res.enquiry.referenceNumber);
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Project Cost Calculator"
        description="Estimate your indicative modular building project budget across home model, cladding, interior package, foundation, delivery distance, installation, and taxes."
        canonicalPath="/cost-calculator"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="pb-10 border-b border-charcoal/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
              Indicative Project Estimation
            </p>
            <h1 className="font-heading text-4xl md:text-5xl font-light text-forest">
              Project Cost Calculator
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-charcoal/65">Currency:</span>
            {(['GBP', 'EUR', 'DKK'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-4 py-2 text-xs uppercase tracking-wider border ${
                  currency === c
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-pure border-charcoal/15 text-charcoal'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loadError && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-300/70 text-xs text-forest">
            Unable to load live regional pricing from `/api/calculator/options` ({loadError}). Check backend &amp; database connectivity and refresh.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-7 bg-pure border border-charcoal/15 p-6 md:p-10 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Country &amp; Regional Rules
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => {
                    const nextCode = e.target.value;
                    setCountryCode(nextCode);
                    const matchedRule = rules.find((r) => r.countryCode === nextCode);
                    if (matchedRule) setCurrency(matchedRule.currency);
                  }}
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm bg-ivory/40"
                >
                  {rules.map((r) => (
                    <option key={r.countryCode} value={r.countryCode}>
                      {r.countryName} ({r.currency} · {r.vatRatePercent}% tax rule)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Preferred Home Model
                </label>
                <select
                  value={homeSlug}
                  onChange={(e) => setHomeSlug(e.target.value)}
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm bg-ivory/40"
                >
                  {homes.map((h) => (
                    <option key={h.slug} value={h.slug}>
                      {h.name} — {h.floorAreaSqm} m²
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedHome && (
              <div className="p-4 bg-ivory/60 border border-charcoal/10 flex flex-wrap items-center justify-between gap-4 text-xs">
                <span>
                  Floor Area: <strong className="text-forest">{selectedHome.floorAreaSqm} m²</strong> ·{' '}
                  {selectedHome.bedrooms} Bedrooms · {selectedHome.bathrooms} Bathrooms
                </span>
                <span className="text-oak uppercase tracking-wider">Illustrative Concept</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Exterior Cladding Package
                </label>
                <select
                  value={exteriorFinishCode}
                  onChange={(e) => setExteriorFinishCode(e.target.value)}
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm"
                >
                  {exteriorOpts.map((o) => (
                    <option key={o.code} value={o.code}>
                      {o.name} ({o.priceDelta[currency] ? `+${formatMoney(o.priceDelta[currency], currency)}` : 'Included'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Interior Finish Package
                </label>
                <select
                  value={interiorPackageCode}
                  onChange={(e) => setInteriorPackageCode(e.target.value)}
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm"
                >
                  {interiorOpts.map((o) => (
                    <option key={o.code} value={o.code}>
                      {o.name} ({o.priceDelta[currency] ? `+${formatMoney(o.priceDelta[currency], currency)}` : 'Included'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Foundation System
                </label>
                <select
                  value={foundationType}
                  onChange={(e) =>
                    setFoundationType(
                      e.target.value as 'screw_piles' | 'concrete_slab' | 'client_provided'
                    )
                  }
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm"
                >
                  <option value="screw_piles">Helical Screw Piles (Low-Impact)</option>
                  <option value="concrete_slab">Insulated Concrete Slab</option>
                  <option value="client_provided">Prepared by Client Contractor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Installation Route
                </label>
                <select
                  value={installationPackage}
                  onChange={(e) =>
                    setInstallationPackage(
                      e.target.value as
                        | 'supply_only'
                        | 'crane_and_weathertight'
                        | 'turnkey_completion'
                    )
                  }
                  className="w-full border border-charcoal/20 px-3 py-3 text-sm"
                >
                  <option value="supply_only">Factory Supply Only</option>
                  <option value="crane_and_weathertight">Crane &amp; Weathertight Assembly</option>
                  <option value="turnkey_completion">Turnkey On-Site Completion</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                <span>Estimated Delivery Distance</span>
                <strong className="text-forest">{deliveryDistanceKm} km</strong>
              </div>
              <input
                type="range"
                min={20}
                max={1200}
                step={20}
                value={deliveryDistanceKm}
                onChange={(e) => setDeliveryDistanceKm(Number(e.target.value))}
                className="w-full accent-[#182820]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 p-3.5 border border-charcoal/15 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSitePrep}
                  onChange={(e) => setIncludeSitePrep(e.target.checked)}
                  className="accent-[#182820]"
                />
                <span>Include Site Preparation Allowance</span>
              </label>
              <label className="flex items-center gap-3 p-3.5 border border-charcoal/15 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeUtilities}
                  onChange={(e) => setIncludeUtilities(e.target.checked)}
                  className="accent-[#182820]"
                />
                <span>Include Utility Connection Allowance</span>
              </label>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-charcoal/70 mb-3">
                Optional Upgrades
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {extraOpts.map((u) => (
                  <label
                    key={u.code}
                    className={`flex items-center justify-between p-3 border text-xs cursor-pointer transition-colors ${
                      upgradeCodes.includes(u.code)
                        ? 'bg-forest text-ivory border-forest'
                        : 'border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={upgradeCodes.includes(u.code)}
                        onChange={() => toggleUpgrade(u.code)}
                        className="accent-[#C1AD91]"
                      />
                      <span>{u.name}</span>
                    </span>
                    <span className="opacity-80">
                      +{formatMoney(u.priceDelta[currency], currency)}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right Cost Summary Panel */}
          <div className="lg:col-span-5 bg-forest text-ivory p-8 md:p-10 space-y-6 lg:sticky lg:top-28 border border-oak/25">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-oak mb-1">
                {estimate?.mode === 'approved'
                  ? 'Configured Regional Pricing'
                  : 'Demonstration Mode — Illustrative Estimate Only'}
              </div>
              <h2 className="font-heading text-2xl font-light text-ivory">
                {estimate?.homeName || 'Loading...'}
              </h2>
            </div>

            {estimate && (
              <>
                <div className="space-y-3 text-sm border-y border-ivory/15 py-5">
                  <div className="flex justify-between">
                    <span className="text-ivory/75">Base Home Cost</span>
                    <span>
                      {estimate.isPricingRequestOnly
                        ? 'Request Pricing'
                        : formatMoney(estimate.breakdown.baseHomeCost, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/75">Customisation &amp; Upgrades</span>
                    <span>{formatMoney(estimate.breakdown.customisationCost, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/75">Delivery Estimate</span>
                    <span>{formatMoney(estimate.breakdown.deliveryEstimate, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/75">Installation Estimate</span>
                    <span>{formatMoney(estimate.breakdown.installationEstimate, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/75">Foundation, Site &amp; Utilities</span>
                    <span>{formatMoney(estimate.breakdown.additionalCosts, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory/75">
                      Estimated Tax ({estimate.vatRatePercent}%)
                    </span>
                    <span>{formatMoney(estimate.breakdown.estimatedTax, currency)}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-oak mb-1">
                    Total Indicative Project Estimate
                  </div>
                  <div className="font-heading text-4xl font-light text-ivory">
                    {estimate.isPricingRequestOnly
                      ? 'Custom Quotation'
                      : formatMoney(estimate.breakdown.totalEstimatedCost, currency)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full py-3.5 bg-ivory text-forest text-xs uppercase tracking-wider font-medium inline-flex items-center justify-center gap-2 hover:bg-oak transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Estimate PDF</span>
                </button>

                <form onSubmit={handleRequestEmailQuote} className="space-y-3 pt-4 border-t border-ivory/15">
                  <div className="text-xs uppercase tracking-wider text-oak">
                    Email Formal Quotation Request
                  </div>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-ivory/10 border border-ivory/25 px-3 py-2.5 text-xs text-ivory placeholder:text-ivory/50"
                  />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-ivory/10 border border-ivory/25 px-3 py-2.5 text-xs text-ivory placeholder:text-ivory/50"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 bg-oak text-forest text-xs uppercase tracking-wider font-medium inline-flex items-center justify-center gap-2 hover:bg-ivory transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Estimate &amp; Request Quote</span>
                  </button>
                  {quoteSent && (
                    <p className="text-xs text-oak">
                      Request recorded under reference <strong>{quoteSent}</strong>.
                    </p>
                  )}
                </form>

                <p className="text-[11px] text-ivory/65 leading-relaxed">
                  {estimate.disclaimer}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
