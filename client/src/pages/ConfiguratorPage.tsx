import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  RefreshCw,
  Save,
  Send,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { FALLBACK_HOMES, FALLBACK_OPTIONS } from '../data/illustrativeCatalog';
import { ConfigurationOption, HomeModel } from '../types';
import { useAppStore } from '../stores/useAppStore';
import { formatMoney } from '../utils/formatters';
import { downloadConfigurationPdf } from '../utils/pdfClient';
import { ModularHome3D } from '../components/interactive/ModularHome3D';
import { SeoHead } from '../components/common/SeoHead';

const STEPS = [
  { num: 1, label: 'Home Model' },
  { num: 2, label: 'Exterior Finish' },
  { num: 3, label: 'Roof Design' },
  { num: 4, label: 'Windows & Doors' },
  { num: 5, label: 'Interior Package' },
  { num: 6, label: 'Additional Features' },
  { num: 7, label: 'Project Location' },
  { num: 8, label: 'Review & Quote' },
];

export const ConfiguratorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, currency } = useAppStore();

  const [homes, setHomes] = useState<HomeModel[]>([]);
  const [options, setOptions] = useState<ConfigurationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [offlineNotice, setOfflineNotice] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [step, setStep] = useState(1);

  const [selectedSlug, setSelectedSlug] = useState(searchParams.get('model') || 'living-60');
  const [exteriorCode, setExteriorCode] = useState('ext_charcoal_cladding');
  const [roofCode, setRoofCode] = useState('roof_flat');
  const [windowsCode, setWindowsCode] = useState('win_panoramic_slider');
  const [interiorCode, setInteriorCode] = useState('int_natural_oak');
  const [features, setFeatures] = useState<string[]>(['feat_decking']);
  const [country, setCountry] = useState('United Kingdom');
  const [cityOrRegion, setCityOrRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');

  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ ref: string; quoted: boolean } | null>(null);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<{ homes: HomeModel[]; options: ConfigurationOption[] }>('/configurator/options')
      .then((res) => {
        if (!active) return;
        const loadedHomes = res.homes?.length ? res.homes : FALLBACK_HOMES;
        const loadedOptions = res.options?.length ? res.options : FALLBACK_OPTIONS;
        setHomes(loadedHomes);
        setOptions(loadedOptions);
        setOfflineNotice(
          res.homes?.length
            ? null
            : 'Live database returned no published home models. Showing illustrative preview catalog.'
        );
        const paramSlug = searchParams.get('model');
        if (paramSlug && loadedHomes.some((h) => h.slug === paramSlug)) {
          setSelectedSlug(paramSlug);
        } else if (loadedHomes[0] && !loadedHomes.some((h) => h.slug === selectedSlug)) {
          setSelectedSlug(loadedHomes[0].slug);
        }
      })
      .catch((err) => {
        if (!active) return;
        setHomes(FALLBACK_HOMES);
        setOptions(FALLBACK_OPTIONS);
        const msg = (err as Error).message || 'Live backend catalog unavailable';
        setOfflineNotice(
          `Backend catalog API could not be reached (${msg}). Showing interactive illustrative preview — saving or quoting requires database connectivity.`
        );
        const paramSlug = searchParams.get('model');
        if (paramSlug && FALLBACK_HOMES.some((h) => h.slug === paramSlug)) {
          setSelectedSlug(paramSlug);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [searchParams, reloadTick]);

  const currentHome = useMemo(
    () => homes.find((h) => h.slug === selectedSlug) || homes[0],
    [homes, selectedSlug]
  );

  const byGroup = useMemo(() => {
    const map: Record<string, ConfigurationOption[]> = {
      exterior_finish: [],
      roof_design: [],
      windows_doors: [],
      interior_package: [],
      additional_feature: [],
    };
    for (const o of options) {
      if (map[o.stepGroup]) map[o.stepGroup].push(o);
    }
    return map;
  }, [options]);

  const availableRoofs = useMemo(() => {
    if (!currentHome) return byGroup.roof_design;
    return byGroup.roof_design.filter(
      (r) =>
        r.supportedCategories.includes('All') ||
        r.supportedCategories.includes(currentHome.category)
    );
  }, [byGroup.roof_design, currentHome]);

  useEffect(() => {
    if (availableRoofs.length && !availableRoofs.some((r) => r.code === roofCode)) {
      setRoofCode(availableRoofs[0].code);
    }
  }, [availableRoofs, roofCode]);

  const findOpt = (code: string) => options.find((o) => o.code === code);

  const basePrice = currentHome?.pricingByCurrency?.[currency] ?? null;
  const optionsPrice = useMemo(() => {
    const codes = [exteriorCode, roofCode, windowsCode, interiorCode, ...features];
    return codes.reduce((acc, code) => {
      const opt = options.find((o) => o.code === code);
      return acc + (opt?.priceDelta?.[currency] || 0);
    }, 0);
  }, [exteriorCode, roofCode, windowsCode, interiorCode, features, options, currency]);

  const totalEstimate = basePrice !== null ? basePrice + optionsPrice : null;

  const toggleFeature = (code: string) => {
    setFeatures((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSaveOrQuote = async (requestQuotation: boolean) => {
    if (!currentHome) return;
    if (requestQuotation && (!customerName.trim() || !customerEmail.trim())) {
      setErrMsg('Please enter your name and email address to request a formal quotation.');
      return;
    }
    setSubmitting(true);
    setErrMsg('');
    try {
      const res = await apiRequest<{ configuration: { referenceCode: string } }>(
        '/configurator/save-configuration',
        {
          method: 'POST',
          body: JSON.stringify({
            homeSlug: currentHome.slug,
            exteriorFinish: exteriorCode,
            roofDesign: roofCode,
            windowsAndDoors: windowsCode,
            interiorPackage: interiorCode,
            additionalFeatures: features,
            projectLocation: { country, cityOrRegion, postalCode, deliveryNotes },
            currency,
            customerName: customerName || undefined,
            customerEmail: customerEmail || undefined,
            requestQuotation,
          }),
        }
      );
      setResultMsg({ ref: res.configuration.referenceCode, quoted: requestQuotation });
    } catch (err) {
      setErrMsg((err as Error).message || 'Could not save configuration');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!currentHome) return;
    downloadConfigurationPdf({
      referenceCode: resultMsg?.ref,
      homeName: currentHome.name,
      floorAreaSqm: currentHome.floorAreaSqm,
      exteriorFinish: findOpt(exteriorCode)?.name || exteriorCode,
      roofDesign: findOpt(roofCode)?.name || roofCode,
      windowsAndDoors: findOpt(windowsCode)?.name || windowsCode,
      interiorPackage: findOpt(interiorCode)?.name || interiorCode,
      additionalFeatures: features.map((f) => findOpt(f)?.name || f),
      country,
      currency,
      basePrice: basePrice ?? 0,
      optionsPrice,
      totalEstimate: totalEstimate ?? optionsPrice,
    });
  };

  if (loading || !currentHome) {
    return (
      <div className="pt-32 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-[580px] bg-pure/70 animate-pulse border border-charcoal/10" />
      </div>
    );
  }

  return (
    <div className="pt-20 pb-28 bg-ivory min-h-screen">
      <SeoHead
        title="3D Home Configurator"
        description="Configure your Passivhaus Micro Homes modular residence in interactive 3D: choose exterior cladding, roof geometry, glazing, interior packages, and sustainable upgrades."
        canonicalPath="/configurator"
      />

      {/* Step Progress Header */}
      <div className="bg-pure border-b border-charcoal/12">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-4 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {STEPS.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`px-3 py-1.5 text-xs transition-colors border ${
                  step === s.num
                    ? 'bg-forest text-ivory border-forest'
                    : step > s.num
                      ? 'bg-ivory border-oak text-forest'
                      : 'bg-pure border-charcoal/12 text-charcoal/60'
                }`}
              >
                <span className="font-mono mr-1.5">0{s.num}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Backend Connectivity Diagnostic Banner (only shown in offline fallback preview) */}
      {offlineNotice && (
        <div className="bg-amber-50 border-b border-amber-300/70 text-forest">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{offlineNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="px-3 py-1.5 bg-forest text-ivory uppercase tracking-wider text-[11px] inline-flex items-center gap-1.5 hover:bg-oak hover:text-forest transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry Live Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Controls */}
        <div className="lg:col-span-5 bg-pure border border-charcoal/15 p-6 md:p-8 flex flex-col justify-between min-h-[560px]">
          <div className="space-y-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-oak font-medium">
                Step 0{step} of 08
              </div>
              <h1 className="font-heading text-2xl md:text-3xl font-light text-forest mt-1">
                {STEPS[step - 1].label}
              </h1>
            </div>

            {step === 1 && (
              <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                {homes.map((h) => (
                  <button
                    key={h.slug}
                    type="button"
                    onClick={() => setSelectedSlug(h.slug)}
                    className={`w-full text-left p-4 border transition-colors flex items-center justify-between gap-4 ${
                      selectedSlug === h.slug
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory/50 border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <div>
                      <div className="font-heading text-base font-medium">{h.name}</div>
                      <div className="text-xs opacity-75">
                        {h.floorAreaSqm} m² · {h.bedrooms} Bed · {h.bathrooms} Bath
                      </div>
                    </div>
                    <div className="text-xs font-medium whitespace-nowrap">
                      {formatMoney(h.pricingByCurrency?.[currency], currency)}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                {byGroup.exterior_finish.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setExteriorCode(opt.code)}
                    className={`w-full text-left p-4 border transition-colors flex items-start gap-3.5 ${
                      exteriorCode === opt.code
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory/40 border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <span
                      className="w-7 h-7 shrink-0 border border-charcoal/20 mt-0.5"
                      style={{ backgroundColor: opt.swatchHex || '#C1AD91' }}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-medium text-sm">{opt.name}</span>
                        <span className="text-xs opacity-80">
                          {opt.priceDelta[currency]
                            ? `+${formatMoney(opt.priceDelta[currency], currency)}`
                            : 'Included'}
                        </span>
                      </div>
                      <p className="text-xs opacity-75 mt-1">{opt.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                {availableRoofs.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setRoofCode(opt.code)}
                    className={`w-full text-left p-4 border transition-colors ${
                      roofCode === opt.code
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory/40 border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <div className="flex justify-between items-baseline">
                      <span className="font-medium text-sm">{opt.name}</span>
                      <span className="text-xs opacity-80">
                        {opt.priceDelta[currency]
                          ? `+${formatMoney(opt.priceDelta[currency], currency)}`
                          : 'Included'}
                      </span>
                    </div>
                    <p className="text-xs opacity-75 mt-1">{opt.description}</p>
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                {byGroup.windows_doors.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setWindowsCode(opt.code)}
                    className={`w-full text-left p-4 border transition-colors ${
                      windowsCode === opt.code
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory/40 border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <div className="flex justify-between items-baseline">
                      <span className="font-medium text-sm">{opt.name}</span>
                      <span className="text-xs opacity-80">
                        {opt.priceDelta[currency]
                          ? `+${formatMoney(opt.priceDelta[currency], currency)}`
                          : 'Included'}
                      </span>
                    </div>
                    <p className="text-xs opacity-75 mt-1">{opt.description}</p>
                  </button>
                ))}
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3">
                {byGroup.interior_package.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setInteriorCode(opt.code)}
                    className={`w-full text-left p-4 border transition-colors flex items-start gap-3.5 ${
                      interiorCode === opt.code
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory/40 border-charcoal/15 hover:border-oak'
                    }`}
                  >
                    <span
                      className="w-7 h-7 shrink-0 border border-charcoal/20 mt-0.5"
                      style={{ backgroundColor: opt.swatchHex || '#EFECE4' }}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-medium text-sm">{opt.name}</span>
                        <span className="text-xs opacity-80">
                          {opt.priceDelta[currency]
                            ? `+${formatMoney(opt.priceDelta[currency], currency)}`
                            : 'Included'}
                        </span>
                      </div>
                      <p className="text-xs opacity-75 mt-1">{opt.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 6 && (
              <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                {byGroup.additional_feature.map((opt) => {
                  const active = features.includes(opt.code);
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => toggleFeature(opt.code)}
                      className={`w-full text-left p-3.5 border transition-colors flex items-start gap-3 ${
                        active
                          ? 'bg-forest text-ivory border-forest'
                          : 'bg-ivory/40 border-charcoal/15 hover:border-oak'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 shrink-0 border flex items-center justify-center mt-0.5 ${
                          active ? 'bg-oak border-oak text-forest' : 'border-charcoal/30'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline">
                          <span className="font-medium text-sm">{opt.name}</span>
                          <span className="text-xs opacity-80">
                            +{formatMoney(opt.priceDelta[currency], currency)}
                          </span>
                        </div>
                        <p className="text-xs opacity-75 mt-0.5">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Target Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full border border-charcoal/20 bg-ivory/40 px-3 py-2.5 text-sm"
                  >
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Denmark">Denmark</option>
                    <option value="Germany">Germany</option>
                    <option value="Ireland">Ireland</option>
                    <option value="Sweden">Sweden</option>
                    <option value="Norway">Norway</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                      Town / Region
                    </label>
                    <input
                      type="text"
                      value={cityOrRegion}
                      onChange={(e) => setCityOrRegion(e.target.value)}
                      placeholder="e.g. Aarhus / Perthshire"
                      className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="Postal / Zip"
                      className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Site Access &amp; Delivery Notes
                  </label>
                  <textarea
                    rows={4}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Lane width, slope, preferred installation timing, or planning context..."
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 8 && (
              <div className="space-y-4">
                <div className="bg-ivory/70 border border-charcoal/12 p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Model</span>
                    <strong className="text-forest">{currentHome.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Exterior</span>
                    <span>{findOpt(exteriorCode)?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Roof</span>
                    <span>{findOpt(roofCode)?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Glazing</span>
                    <span>{findOpt(windowsCode)?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Interior</span>
                    <span>{findOpt(interiorCode)?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Upgrades</span>
                    <span>{features.length} selected</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal/65">Location</span>
                    <span>{country}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name"
                    className="border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email for Quotation"
                    className="border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>

                {errMsg && <p className="text-xs text-red-700">{errMsg}</p>}
                {resultMsg && (
                  <div className="p-4 bg-forest text-ivory text-xs space-y-1">
                    <div className="text-oak uppercase tracking-wider">
                      {resultMsg.quoted ? 'Quotation Requested' : 'Configuration Saved'}
                    </div>
                    <div>Reference: <strong>{resultMsg.ref}</strong></div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveOrQuote(false)}
                    className="py-3 border border-forest text-forest text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:bg-forest hover:text-ivory transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{user ? 'Save to Portal' : 'Save Configuration'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveOrQuote(true)}
                    className="py-3 bg-forest text-ivory text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:bg-oak hover:text-forest transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Request Quotation</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full py-2.5 border border-charcoal/20 text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:border-forest"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Configuration Summary (PDF)</span>
                </button>
              </div>
            )}
          </div>

          <p className="text-[11px] text-charcoal/60 pt-6 border-t border-charcoal/10">
            Conceptual 3D visualization and illustrative pricing only. Not a structurally approved building control design.
          </p>
        </div>

        {/* Right Interactive 3D Viewport */}
        <div className="lg:col-span-7">
          <ModularHome3D
            homeName={currentHome.name}
            dimensions={currentHome.dimensions3D}
            exteriorFinishCode={exteriorCode}
            roofDesignCode={roofCode}
            windowsCode={windowsCode}
            interiorPackageCode={interiorCode}
            additionalFeatures={features}
            fallbackImage={currentHome.heroImage}
          />
        </div>
      </div>

      {/* Sticky Bottom Cost & Step Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-forest text-ivory border-t border-oak/30 px-5 md:px-10 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-oak">
                {currentHome.name} · Illustrative Build Estimate
              </div>
              <div className="font-heading text-xl md:text-2xl font-medium text-ivory">
                {totalEstimate !== null
                  ? formatMoney(totalEstimate, currency)
                  : `Options: +${formatMoney(optionsPrice, currency)} (Bespoke Base On Quote)`}
              </div>
            </div>
            <div className="hidden md:block text-xs text-ivory/65 border-l border-ivory/20 pl-6">
              Excludes site preparation, delivery, foundation &amp; taxes
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-4 py-2.5 border border-ivory/30 text-xs uppercase tracking-wider disabled:opacity-35 inline-flex items-center gap-1.5 hover:border-oak"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(8, s + 1))}
                className="px-5 py-2.5 bg-oak text-forest text-xs uppercase tracking-wider font-medium inline-flex items-center gap-1.5 hover:bg-ivory"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-5 py-2.5 bg-ivory text-forest text-xs uppercase tracking-wider font-medium inline-flex items-center gap-1.5 hover:bg-oak"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
