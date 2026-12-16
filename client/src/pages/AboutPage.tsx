import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';

export const AboutPage: React.FC = () => {
  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="About Passivhaus Micro Homes"
        description="Passivhaus Micro Homes combines Scandinavian architectural simplicity with precision modular timber engineering. Designed for Life. Built for Tomorrow."
        canonicalPath="/about"
      />
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pb-14 border-b border-charcoal/15">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium">
              Our Studio &amp; Ethos
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-light text-forest leading-tight">
              A Better Way to Build. A Beautiful Way to Live.
            </h1>
            <p className="text-sm md:text-base text-charcoal/80 leading-relaxed">
              Passivhaus Micro Homes was conceived to bridge the divide between bespoke European residential architecture and the precision of modern timber manufacturing. Rather than forcing homeowners and developers through opaque, weather-exposed building sites, we focus on calm design, upfront spatial clarity, and digital transparency from first sketch to handover.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden border border-charcoal/15">
            <img
              src="/assets/images/hero-twilight.webp"
              alt="Passivhaus Micro Homes Scandinavian modular home architecture"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            ['Architectural Restraint', 'Spaces proportioned around daylight, quiet acoustics, natural timber, and direct views into the surrounding landscape.'],
            ['Guided Digital Tools', 'Interactive 3D configuration, regional cost estimation, land feasibility intake, and real-time Client Portal tracking.'],
            ['Flexible Scale', 'Serving private self-builders, coastal retreats, hospitality operators, and multi-unit timber developers alike.'],
          ].map(([t, d]) => (
            <div key={t} className="bg-pure border border-charcoal/15 p-8 space-y-3">
              <h2 className="font-heading text-2xl font-light text-forest">{t}</h2>
              <p className="text-sm text-charcoal/75 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/homes" className="px-7 py-4 bg-forest text-ivory text-xs uppercase tracking-wider">
            Explore Our Homes
          </Link>
          <Link to="/contact" className="px-7 py-4 border border-forest text-forest text-xs uppercase tracking-wider">
            Speak With Our Studio
          </Link>
        </div>
      </div>
    </div>
  );
};
