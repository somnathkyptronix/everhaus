import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { PortfolioProject } from '../types';
import { SeoHead } from '../components/common/SeoHead';

const CATEGORIES = [
  'All',
  'Residential',
  'Bespoke',
  'Hospitality',
  'Commercial',
  'Modular developments',
];

export const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    apiRequest<{ projects: PortfolioProject[] }>(`/public/portfolio${q}`)
      .then((res) => setProjects(res.projects))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Projects & Architectural Portfolio"
        description="Explore Passivhaus Micro Homes architectural portfolio studies across residential, bespoke, hospitality, and modular developments."
        canonicalPath="/projects"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-12">
        <div className="pb-10 border-b border-charcoal/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
              Architectural Portfolio
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-light text-forest">
              Projects &amp; Studies
            </h1>
          </div>
          <p className="max-w-lg text-xs text-charcoal/70 leading-relaxed">
            Portfolio entries below illustrate Passivhaus Micro Homes demonstration concepts and generated architectural visualizations rather than completed private client homes unless explicitly designated.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
                category === c
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-pure border-charcoal/15 text-charcoal hover:border-oak'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-96 bg-pure/60 animate-pulse" />
            <div className="h-96 bg-pure/60 animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((p) => (
              <Link
                key={p.slug}
                to={`/projects/${p.slug}`}
                className="group bg-pure border border-charcoal/15 hover:border-oak transition-colors block"
              >
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img
                    src={p.heroImage}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {p.isDemonstration && (
                    <span className="absolute top-3 left-3 bg-forest/90 text-ivory text-[10px] uppercase tracking-wider px-2.5 py-1">
                      Demonstration Concept
                    </span>
                  )}
                </div>
                <div className="p-7 space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-oak">
                    {p.category} · {p.floorAreaSqm} m² · {p.location}
                  </div>
                  <h2 className="font-heading text-2xl font-light text-forest">{p.title}</h2>
                  <p className="text-sm text-charcoal/75">{p.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
