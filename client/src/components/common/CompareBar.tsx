import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X } from 'lucide-react';
import { HomeModel } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { formatMoney } from '../../utils/formatters';

interface CompareBarProps {
  allHomes: HomeModel[];
}

export const CompareBar: React.FC<CompareBarProps> = ({ allHomes }) => {
  const { compareSlugs, toggleCompareSlug, clearCompare, currency } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);

  const selectedHomes = allHomes.filter((h) => compareSlugs.includes(h.slug));
  if (selectedHomes.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-4xl bg-forest text-ivory border border-oak/40 px-5 py-4 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[11px] uppercase tracking-[0.18em] text-oak font-medium">
            Compare ({selectedHomes.length}/3)
          </span>
          {selectedHomes.map((h) => (
            <span
              key={h.slug}
              className="inline-flex items-center gap-2 bg-ivory/10 border border-ivory/20 px-3 py-1 text-xs"
            >
              <span>{h.name.replace('Passivhaus Micro Homes ', '')}</span>
              <button
                type="button"
                onClick={() => toggleCompareSlug(h.slug)}
                aria-label={`Remove ${h.name} from comparison`}
              >
                <X className="w-3.5 h-3.5 text-oak hover:text-ivory" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-ivory/70 hover:text-ivory underline"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-oak text-forest text-xs uppercase tracking-wider font-medium inline-flex items-center gap-2 hover:bg-ivory transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Compare Models</span>
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[70] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-ivory text-charcoal w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-charcoal/20 p-6 md:p-10">
            <div className="flex items-center justify-between pb-6 border-b border-charcoal/15">
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-oak">
                  Side-by-Side Specification
                </div>
                <h3 className="font-heading text-2xl font-medium text-forest">
                  Modular Home Comparison
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 border border-charcoal/15 hover:bg-forest hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-charcoal/15">
                    <th className="text-left py-3 pr-4 text-xs uppercase tracking-wider text-charcoal/60 w-44">
                      Attribute
                    </th>
                    {selectedHomes.map((h) => (
                      <th key={h.slug} className="text-left py-3 px-4 min-w-[200px]">
                        <img
                          src={h.heroImage}
                          alt={h.name}
                          className="w-full aspect-[16/10] object-cover mb-3"
                        />
                        <div className="font-heading text-base font-medium text-forest">
                          {h.name}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/10">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Floor Area</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4">
                        {h.floorAreaSqm} m²
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Footprint</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4">
                        {h.footprintDimensions}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Bedrooms / Baths</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4">
                        {h.bedrooms} Bed · {h.bathrooms} Bath
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Storeys</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4">
                        {h.storeys === 1 ? 'Single-storey' : 'Multi-storey (2)'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Usage</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4 capitalize">
                        {h.useType === 'both' ? 'Residential & Commercial' : h.useType}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-forest">Illustrative Price</td>
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-3 px-4 font-medium text-forest">
                        {formatMoney(h.pricingByCurrency?.[currency], currency)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4" />
                    {selectedHomes.map((h) => (
                      <td key={h.slug} className="py-4 px-4 space-y-2">
                        <Link
                          to={`/homes/${h.slug}`}
                          onClick={() => setModalOpen(false)}
                          className="block text-center py-2.5 bg-forest text-ivory text-xs uppercase tracking-wider hover:bg-oak hover:text-forest transition-colors"
                        >
                          Explore Home
                        </Link>
                        <Link
                          to={`/configurator?model=${h.slug}`}
                          onClick={() => setModalOpen(false)}
                          className="block text-center py-2.5 border border-forest text-forest text-xs uppercase tracking-wider hover:bg-forest hover:text-ivory transition-colors"
                        >
                          Configure
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
