import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { PortfolioProject } from '../types';
import { SeoHead } from '../components/common/SeoHead';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [related, setRelated] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    apiRequest<{ project: PortfolioProject; related: PortfolioProject[] }>(
      `/public/portfolio/${slug}`
    )
      .then((res) => {
        setProject(res.project);
        setRelated(res.related);
      })
      .catch(() => setProject(null));
  }, [slug]);

  if (!project) {
    return (
      <div className="pt-36 pb-24 text-center">
        <p className="font-heading text-2xl text-forest mb-4">Project not found</p>
        <Link to="/projects" className="px-5 py-2.5 bg-forest text-ivory text-xs uppercase">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-24 bg-ivory min-h-screen">
      <SeoHead title={project.title} description={project.summary} canonicalPath={`/projects/${project.slug}`} />

      <div className="relative h-[60vh] min-h-[400px] bg-forest text-ivory flex items-end">
        <img
          src={project.heroImage}
          alt={project.title}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-transparent" />
        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 md:px-10 pb-12">
          <div className="text-[11px] uppercase tracking-[0.2em] text-oak mb-3">
            {project.category} · {project.disclaimerLabel}
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-light">{project.title}</h1>
          <p className="text-sm text-ivory/80 mt-2">
            {project.location} · {project.floorAreaSqm} m²
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-heading text-3xl font-light text-forest">Architectural Concept</h2>
            <p className="text-sm leading-relaxed text-charcoal/80">{project.summary}</p>
            <p className="text-sm leading-relaxed text-charcoal/80">
              {project.architecturalConcept}
            </p>
          </div>
          <div className="lg:col-span-5 bg-pure border border-charcoal/15 p-7 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.2em] text-oak">Project Specifications</h3>
            <dl className="divide-y divide-charcoal/10 text-sm">
              {project.specifications.map((s) => (
                <div key={s.label} className="py-3 flex justify-between gap-4">
                  <dt className="text-charcoal/65">{s.label}</dt>
                  <dd className="font-medium text-forest text-right">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-light text-forest">Exterior &amp; Interior Views</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {project.galleryImages.map((img, i) => (
              <div key={i} className="aspect-[16/10] border border-charcoal/15 overflow-hidden">
                <img src={img} alt={`${project.title} ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-charcoal/12">
            <h2 className="font-heading text-2xl font-light text-forest">Related Concepts</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.slug} to={`/projects/${r.slug}`} className="bg-pure border border-charcoal/15 block">
                  <img src={r.heroImage} alt={r.title} className="w-full aspect-[16/10] object-cover" />
                  <div className="p-4">
                    <div className="font-heading text-base text-forest">{r.title}</div>
                    <div className="text-xs text-charcoal/65">{r.category} · {r.floorAreaSqm} m²</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
