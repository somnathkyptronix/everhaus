import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, Eye, GitCompare, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../services/api';
import { HomeModel } from '../types';
import { useAppStore } from '../stores/useAppStore';
import { formatMoney } from '../utils/formatters';
import { CompareBar } from '../components/common/CompareBar';
import { SeoHead } from '../components/common/SeoHead';

export const HomesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { currency, compareSlugs, toggleCompareSlug } = useAppStore();

  const [homes, setHomes] = useState<HomeModel[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState<string>(searchParams.get('category') || 'All');
  const [minArea, setMinArea] = useState<string>('');
  const [maxArea, setMaxArea] = useState<string>('');
  const [bedrooms, setBedrooms] = useState<string>('');
  const [bathrooms, setBathrooms] = useState<string>('');
  const [storeys, setStoreys] = useState<string>('All');
  const [useType, setUseType] = useState<string>('All');
  const [maxBudgetGbp, setMaxBudgetGbp] = useState<string>('');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const q = new URLSearchParams();
      if (category !== 'All') q.set('category', category);
      if (minArea) q.set('minArea', minArea);
      if (maxArea) q.set('maxArea', maxArea);
      if (bedrooms) q.set('bedrooms', bedrooms);
      if (bathrooms) q.set('bathrooms', bathrooms);
      if (storeys !== 'All') q.set('storeys', storeys);
      if (useType !== 'All') q.set('useType', useType);
      if (maxBudgetGbp) q.set('maxBudgetGbp', maxBudgetGbp);

      try {
        const res = await apiRequest<{ homes: HomeModel[] }>(`/homes?${q.toString()}`);
        if (active) setHomes(res.homes);
      } catch {
        if (active) setHomes([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [category, minArea, maxArea, bedrooms, bathrooms, storeys, useType, maxBudgetGbp]);

  const resetFilters = () => {
    setCategory('All');
    setMinArea('');
    setMaxArea('');
    setBedrooms('');
    setBathrooms('');
    setStoreys('All');
    setUseType('All');
    setMaxBudgetGbp('');
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Our Homes — Modular Architecture Collection"
        description="Explore Passivhaus Micro Homes Scandinavian-inspired modular homes from 25 m² compact studios to 120 m² multi-bedroom residences."
        canonicalPath="/homes"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-12 border-b border-charcoal/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
              Modular Architectural Catalogue
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-light text-forest">
              Our Homes
            </h1>
          </div>
          <p className="max-w-xl text-sm text-charcoal/75 leading-relaxed">
            Every Passivhaus Micro Homes model represents a refined modular archetype. Dimensions, spatial configurations, and pricing shown are illustrative concepts editable by our architectural studio prior to formal quotation.
          </p>
        </div>

        {/* Multi-Attribute Filters */}
        <div className="py-8 border-b border-charcoal/12">
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-forest font-medium">
              <SlidersHorizontal className="w-4 h-4 text-oak" />
              Filter Architectural Collection
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-charcoal/65 hover:text-forest underline"
            >
              Reset all filters
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="All">All Categories</option>
              <option value="Compact">Compact (25–40 m²)</option>
              <option value="Living">Living (60 m²)</option>
              <option value="Family">Family (80 m²)</option>
              <option value="Signature">Signature (100–120 m²)</option>
              <option value="Bespoke">Bespoke</option>
            </select>

            <input
              type="number"
              placeholder="Min m²"
              value={minArea}
              onChange={(e) => setMinArea(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            />
            <input
              type="number"
              placeholder="Max m²"
              value={maxArea}
              onChange={(e) => setMaxArea(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            />

            <select
              aria-label="Minimum Bedrooms"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="">Any Bedrooms</option>
              <option value="1">1+ Bedroom</option>
              <option value="2">2+ Bedrooms</option>
              <option value="3">3+ Bedrooms</option>
              <option value="4">4+ Bedrooms</option>
            </select>

            <select
              aria-label="Minimum Bathrooms"
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="">Any Bathrooms</option>
              <option value="1">1+ Bathroom</option>
              <option value="2">2+ Bathrooms</option>
            </select>

            <select
              aria-label="Storeys"
              value={storeys}
              onChange={(e) => setStoreys(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="All">Single &amp; Multi-Storey</option>
              <option value="1">Single-Storey</option>
              <option value="2">Multi-Storey (2)</option>
            </select>

            <select
              aria-label="Use Type"
              value={useType}
              onChange={(e) => setUseType(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="All">Residential &amp; Commercial</option>
              <option value="residential">Residential Use</option>
              <option value="commercial">Commercial / Hospitality</option>
            </select>

            <select
              aria-label="Budget"
              value={maxBudgetGbp}
              onChange={(e) => setMaxBudgetGbp(e.target.value)}
              className="bg-pure border border-charcoal/15 px-3 py-2.5 text-xs focus:outline-none focus:border-forest"
            >
              <option value="">Any Budget</option>
              <option value="90000">Up to £90k (equiv.)</option>
              <option value="150000">Up to £150k (equiv.)</option>
              <option value="250000">Up to £250k (equiv.)</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-12">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 bg-pure/60 animate-pulse border border-charcoal/10" />
            ))}
          </div>
        ) : homes.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <p className="font-heading text-2xl text-forest">
              No modular models match these exact filter thresholds.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider"
            >
              Show All Models
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-12">
            {homes.map((home) => {
              const isCompared = compareSlugs.includes(home.slug);
              const priceVal = home.pricingByCurrency?.[currency];
              return (
                <article
                  key={home.slug}
                  className="bg-pure border border-charcoal/15 flex flex-col justify-between group hover:border-oak transition-colors"
                >
                  <div>
                    <Link
                      to={`/homes/${home.slug}`}
                      className="block aspect-[16/10] overflow-hidden relative bg-forest/10"
                    >
                      <img
                        src={home.heroImage}
                        alt={home.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <span className="absolute top-3 left-3 bg-forest/90 text-ivory text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                        {home.category} · {home.floorAreaSqm} m²
                      </span>
                      <span className="absolute bottom-3 right-3 bg-ivory/92 text-forest text-[10px] uppercase tracking-wider px-2.5 py-1">
                        Illustrative Concept
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-baseline justify-between gap-3 mb-2">
                        <h2 className="font-heading text-2xl font-normal text-forest">
                          {home.name}
                        </h2>
                        <span className="text-xs font-medium text-oak whitespace-nowrap">
                          {home.storeys === 2 ? '2 Storeys' : 'Single-Storey'}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal/75 leading-relaxed mb-5">
                        {home.summary}
                      </p>

                      <div className="grid grid-cols-3 gap-2 py-3 border-y border-charcoal/10 text-xs">
                        <div>
                          <div className="text-[10px] uppercase text-charcoal/55">Area</div>
                          <div className="font-medium text-forest">{home.floorAreaSqm} m²</div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-charcoal/55">Bedrooms</div>
                          <div className="font-medium text-forest">{home.bedrooms}</div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-charcoal/55">Bathrooms</div>
                          <div className="font-medium text-forest">{home.bathrooms}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] uppercase tracking-wider text-charcoal/60">
                        {home.isApprovedPricing ? 'Approved Guide' : 'Illustrative Estimate'}
                      </span>
                      <span className="font-heading text-lg font-medium text-forest">
                        {priceVal ? formatMoney(priceVal, currency) : 'Request Pricing'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to={`/homes/${home.slug}`}
                        className="py-2.5 bg-forest text-ivory text-xs uppercase tracking-wider text-center inline-flex items-center justify-center gap-1.5 hover:bg-oak hover:text-forest transition-colors"
                      >
                        <span>Explore Home</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to={`/homes/${home.slug}#floor-plan`}
                        className="py-2.5 border border-forest/30 text-forest text-xs uppercase tracking-wider text-center inline-flex items-center justify-center gap-1.5 hover:border-forest transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Floor Plan</span>
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCompareSlug(home.slug)}
                      className={`w-full py-2 border text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors ${
                        isCompared
                          ? 'bg-oak/25 border-oak text-forest font-medium'
                          : 'border-charcoal/15 text-charcoal/75 hover:border-oak'
                      }`}
                    >
                      {isCompared ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                      <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <CompareBar allHomes={homes} />
    </div>
  );
};
