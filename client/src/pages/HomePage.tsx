import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  Compass,
  Home,
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { useT } from '../i18n/translations';
import { formatMoney } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { featuredHomes, portfolioHighlights, blogHighlights, currency } = useAppStore();
  const t = useT();

  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const introSectionRef = useRef<HTMLDivElement>(null);
  const introImageRef = useRef<HTMLDivElement>(null);
  const showcaseTrackRef = useRef<HTMLDivElement>(null);

  const [prefersReduced, setPrefersReduced] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Interactive embedded mini-calculator state
  const [miniInterior, setMiniInterior] = useState<'std' | 'oak' | 'lux'>('std');
  const [miniSolar, setMiniSolar] = useState(false);
  const [miniDeck, setMiniDeck] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(reduced);
    setIsMobile(window.innerWidth < 768);

    if (reduced) return;

    const ctx = gsap.context(() => {
      if (heroTitleRef.current) {
        const split = new SplitType(heroTitleRef.current, { types: 'lines,words' });
        gsap.from(split.words, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.06,
          ease: 'power3.out',
          delay: 0.15,
        });
      }

      if (introImageRef.current && introSectionRef.current) {
        gsap.fromTo(
          introImageRef.current,
          { y: 36, scale: 1.04 },
          {
            y: -24,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: introSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const living60 =
    featuredHomes.find((h) => h.slug === 'living-60') || featuredHomes[0];
  const baseLivingGBP = living60?.pricingByCurrency?.[currency] ?? 108000;
  const interiorMultipliers = { std: 0, oak: 12000, lux: 25000 };
  const scaleFactor = currency === 'EUR' ? 1.18 : currency === 'DKK' ? 8.8 : 1;
  const interiorAddon = Math.round(interiorMultipliers[miniInterior] * scaleFactor);
  const featuresAddon =
    (miniSolar ? Math.round(6500 * scaleFactor) : 0) +
    (miniDeck ? Math.round(4500 * scaleFactor) : 0);
  const deliveryApprox = Math.round(4000 * scaleFactor);
  const miniTotal =
    (typeof baseLivingGBP === 'number' ? baseLivingGBP : 108000) +
    interiorAddon +
    featuresAddon +
    deliveryApprox;

  const scrollShowcase = (dir: -1 | 1) => {
    if (!showcaseTrackRef.current) return;
    showcaseTrackRef.current.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <div className="bg-ivory text-charcoal">
      <SeoHead
        title="Passivhaus Micro Homes — Premium Scandinavian Modular Homes"
        description="Contemporary architecture, intelligent modular timber construction, and considered living. Designed for Life. Built for Tomorrow."
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Passivhaus Micro Homes',
          slogan: 'Designed for Life. Built for Tomorrow.',
        }}
      />

      {/* 1. CINEMATIC ARCHITECTURAL HERO */}
      <section className="relative min-h-screen w-full overflow-hidden bg-forest text-ivory flex items-end">
        <div className="absolute inset-0">
          {!prefersReduced && !isMobile ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster="/assets/images/background-poster.webp"
              className="w-full h-full object-cover opacity-85"
            >
              <source src="/assets/video/background.mp4" type="video/mp4" />
            </video>
          ) : (
            <img
              src="/assets/images/background-poster.webp"
              alt="Passivhaus Micro Homes modular timber home architecture"
              className="w-full h-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/35 to-forest/55" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 md:px-10 pt-36 pb-16 md:pb-24">
          <div className="max-w-4xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-oak mb-5 font-medium">
              {t('hero.eyebrow')}
            </p>
            <h1
              ref={heroTitleRef}
              className="font-heading text-4xl sm:text-6xl lg:text-[74px] font-light leading-[1.03] tracking-[-0.025em] text-ivory mb-6"
            >
              {t('hero.title1')}
              <br />
              <span className="font-editorial italic font-normal text-oak">
                {t('hero.title2')}
              </span>
            </h1>
            <p className="max-w-2xl text-base md:text-lg text-ivory/85 leading-relaxed mb-10 font-light">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/homes"
                className="px-7 py-4 bg-ivory text-forest text-xs uppercase tracking-[0.18em] font-medium inline-flex items-center gap-2.5 hover:bg-oak transition-colors"
              >
                <span>{t('hero.ctaPrimary')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/configurator"
                className="px-7 py-4 border border-ivory/45 text-ivory text-xs uppercase tracking-[0.18em] font-medium inline-flex items-center gap-2.5 hover:bg-ivory hover:text-forest transition-colors"
              >
                <span>{t('hero.ctaSecondary')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <a
            href="#quick-actions"
            aria-label="Scroll to navigation"
            className="hidden md:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-ivory/75 hover:text-oak absolute right-10 bottom-16"
          >
            <span>Scroll</span>
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </a>
        </div>
      </section>

      {/* 2. QUICK-ACTION ARCHITECTURAL STRIP */}
      <section
        id="quick-actions"
        className="bg-pure border-b border-charcoal/12"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-charcoal/12">
          {[
            {
              icon: Home,
              title: t('quick.exploreTitle'),
              desc: t('quick.exploreDesc'),
              to: '/homes',
            },
            {
              icon: Calculator,
              title: t('quick.calcTitle'),
              desc: t('quick.calcDesc'),
              to: '/cost-calculator',
            },
            {
              icon: Compass,
              title: t('quick.siteTitle'),
              desc: t('quick.siteDesc'),
              to: '/check-my-site',
            },
            {
              icon: Calendar,
              title: t('quick.consultTitle'),
              desc: t('quick.consultDesc'),
              to: '/contact?tab=consultation',
            },
          ].map((block) => {
            const Icon = block.icon;
            return (
              <Link
                key={block.to}
                to={block.to}
                className="group p-8 md:p-10 flex flex-col justify-between gap-6 hover:bg-ivory/70 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-forest stroke-[1.5]" />
                  <ArrowUpRight className="w-4 h-4 text-oak transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-medium text-forest mb-1.5">
                    {block.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-charcoal/70">{block.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. BRAND INTRODUCTION SPLIT-SCREEN */}
      <section
        ref={introSectionRef}
        className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-8 gsap-reveal">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-4">
                The Passivhaus Micro Homes Philosophy
              </p>
              <h2 className="font-heading text-3xl md:text-5xl font-light text-forest leading-[1.12] mb-6">
                {t('intro.headline')}
              </h2>
              <p className="text-base md:text-lg text-charcoal/80 leading-relaxed">
                Passivhaus Micro Homes brings a more considered approach to modern living. Our modular home
                concept combines architectural design, efficient construction and flexible spaces
                designed around the way people live.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-charcoal/12">
              {[
                {
                  title: 'Thoughtful Architecture',
                  text: 'Calm proportions, generous glazing, and natural materials crafted to belong in Nordic and European landscapes.',
                },
                {
                  title: 'Intelligent Construction',
                  text: 'Controlled indoor timber fabrication engineered for predictable build quality and streamlined installation.',
                },
                {
                  title: 'Flexible Living',
                  text: 'Adaptable modular plans spanning 25 m² studio retreats to 120 m² multi-bedroom family residences.',
                },
                {
                  title: 'Responsible Design',
                  text: 'Material-conscious timber engineering designed for longevity, maintenance clarity, and low-impact foundations.',
                },
              ].map((pillar) => (
                <div key={pillar.title} className="space-y-2">
                  <h3 className="font-heading text-sm uppercase tracking-[0.14em] text-forest font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-charcoal/75">{pillar.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden">
            <div ref={introImageRef} className="relative aspect-[4/3] bg-forest/10 overflow-hidden">
              <img
                src="/assets/images/living-60.webp"
                alt="Passivhaus Micro Homes modular residence exterior in Nordic woodland clearing"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-4 left-4 bg-ivory/92 text-forest text-[10px] uppercase tracking-[0.18em] px-3 py-1.5">
                Conceptual Architectural Visualization
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MODULAR HOME COLLECTION SHOWCASE */}
      <section className="bg-forest text-ivory py-24 md:py-32 border-y border-oak/20">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 gsap-reveal">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-oak mb-3">
                The Passivhaus Micro Homes Collection
              </p>
              <h2 className="font-heading text-3xl md:text-5xl font-light text-ivory">
                Find your perfect space.
              </h2>
              <p className="text-xs text-ivory/65 mt-2">
                Illustrative modular archetypes — dimensions, layouts &amp; specifications adjustable via studio consultation.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollShowcase(-1)}
                className="px-4 py-2.5 border border-ivory/25 text-xs uppercase tracking-wider hover:border-oak hover:text-oak transition-colors"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => scrollShowcase(1)}
                className="px-4 py-2.5 border border-ivory/25 text-xs uppercase tracking-wider hover:border-oak hover:text-oak transition-colors"
              >
                Next
              </button>
              <Link
                to="/homes"
                className="px-5 py-2.5 bg-ivory text-forest text-xs uppercase tracking-wider font-medium hover:bg-oak transition-colors"
              >
                All Models
              </Link>
            </div>
          </div>

          {/* Horizontal Scrolling Cards */}
          <div
            ref={showcaseTrackRef}
            className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scroll-smooth"
          >
            {featuredHomes.map((home) => (
              <div
                key={home.slug}
                className="min-w-[84vw] sm:min-w-[380px] md:min-w-[420px] snap-start bg-[#1E3128] border border-ivory/15 flex flex-col group"
              >
                <Link to={`/homes/${home.slug}`} className="aspect-[16/10] overflow-hidden block">
                  <img
                    src={home.heroImage}
                    alt={home.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-oak mb-2">
                      <span>{home.category}</span>
                      <span>{home.floorAreaSqm} m²</span>
                    </div>
                    <h3 className="font-heading text-2xl font-light text-ivory mb-2">
                      {home.name}
                    </h3>
                    <p className="text-xs text-ivory/70 leading-relaxed line-clamp-2">
                      {home.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-ivory/15 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-ivory/50">
                        {home.pricingByCurrency?.[currency] ? 'Illustrative From' : 'Custom Scope'}
                      </div>
                      <div className="text-sm font-medium text-ivory">
                        {formatMoney(home.pricingByCurrency?.[currency], currency)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/homes/${home.slug}`}
                        className="px-3.5 py-2 border border-ivory/25 text-[11px] uppercase tracking-wider hover:border-oak hover:text-oak transition-colors"
                      >
                        Explore
                      </Link>
                      <Link
                        to={`/configurator?model=${home.slug}`}
                        className="px-3.5 py-2 bg-oak text-forest text-[11px] uppercase tracking-wider font-medium hover:bg-ivory transition-colors"
                      >
                        Configure
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE QUICK COST PREVIEW + MAKE IT YOURS */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative aspect-[4/3] overflow-hidden bg-forest/10 gsap-reveal">
            <img
              src="/assets/images/interior-living.webp"
              alt="Minimalist Scandinavian oak interior in Passivhaus Micro Homes modular home"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-forest/90 text-ivory text-[10px] uppercase tracking-[0.18em] px-3 py-1.5">
              Natural Oak Interior Study (Illustrative)
            </div>
          </div>

          <div className="lg:col-span-6 bg-pure border border-charcoal/15 p-8 md:p-10 gsap-reveal">
            <div className="text-[11px] uppercase tracking-[0.22em] text-oak font-medium mb-2">
              Interactive Demonstration — Illustrative Pricing Only
            </div>
            <h2 className="font-heading text-3xl font-light text-forest mb-6">
              Make it yours.
            </h2>

            <div className="space-y-5">
              <div>
                <div className="text-xs uppercase tracking-wider text-charcoal/65 mb-2">
                  Selected Archetype: <strong className="text-forest">Living 60 — 60 m²</strong>
                </div>
                <div className="text-xs uppercase tracking-wider text-charcoal/65 mb-2">
                  Interior Finish Package
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'std', label: 'Scandinavian Standard', delta: 'Included' },
                    { id: 'oak', label: 'Natural Oak', delta: `+${formatMoney(12000 * scaleFactor, currency)}` },
                    { id: 'lux', label: 'Contemporary Luxury', delta: `+${formatMoney(25000 * scaleFactor, currency)}` },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMiniInterior(opt.id as 'std' | 'oak' | 'lux')}
                      className={`p-3 border text-left transition-colors ${
                        miniInterior === opt.id
                          ? 'bg-forest text-ivory border-forest'
                          : 'bg-ivory/60 border-charcoal/15 text-charcoal hover:border-oak'
                      }`}
                    >
                      <div className="text-xs font-medium">{opt.label}</div>
                      <div className="text-[11px] opacity-75 mt-1">{opt.delta}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setMiniSolar(!miniSolar)}
                  className={`px-4 py-2 border text-xs transition-colors ${
                    miniSolar
                      ? 'bg-forest text-ivory border-forest'
                      : 'border-charcoal/20 hover:border-oak'
                  }`}
                >
                  Solar Panel Package (+{formatMoney(6500 * scaleFactor, currency)})
                </button>
                <button
                  type="button"
                  onClick={() => setMiniDeck(!miniDeck)}
                  className={`px-4 py-2 border text-xs transition-colors ${
                    miniDeck
                      ? 'bg-forest text-ivory border-forest'
                      : 'border-charcoal/20 hover:border-oak'
                  }`}
                >
                  Outdoor Decking (+{formatMoney(4500 * scaleFactor, currency)})
                </button>
              </div>

              <div className="pt-5 border-t border-charcoal/12 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-charcoal/60">
                    Illustrative Subtotal (Excl. Site &amp; Tax)
                  </div>
                  <div className="font-heading text-3xl font-medium text-forest">
                    {formatMoney(miniTotal, currency)}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link
                    to="/cost-calculator"
                    className="px-5 py-3 border border-forest text-forest text-xs uppercase tracking-wider hover:bg-forest hover:text-ivory transition-colors"
                  >
                    Full Calculator
                  </Link>
                  <Link
                    to="/configurator?model=living-60"
                    className="px-5 py-3 bg-forest text-ivory text-xs uppercase tracking-wider hover:bg-oak hover:text-forest transition-colors inline-flex items-center gap-2"
                  >
                    <span>3D Configurator</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <p className="text-[11px] text-charcoal/60">
                Excludes land acquisition, foundations, installation, utilities, and applicable regional taxes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PORTFOLIO & ARCHITECTURAL INSIGHTS */}
      <section className="bg-pure border-t border-charcoal/12 py-24">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-20">
          <div>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
                  Demonstration Concepts
                </p>
                <h2 className="font-heading text-3xl md:text-4xl font-light text-forest">
                  Architectural Studies &amp; Developments
                </h2>
              </div>
              <Link
                to="/projects"
                className="text-xs uppercase tracking-wider text-forest hover:text-oak inline-flex items-center gap-1"
              >
                <span>Explore Portfolio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {portfolioHighlights.slice(0, 2).map((proj) => (
                <Link
                  key={proj.slug}
                  to={`/projects/${proj.slug}`}
                  className="group block border border-charcoal/12 bg-ivory/40 hover:border-oak transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img
                      src={proj.heroImage}
                      alt={proj.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 bg-forest/90 text-ivory text-[10px] uppercase tracking-wider px-2.5 py-1">
                      Demonstration Concept
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-oak uppercase tracking-wider mb-1">
                      {proj.category} · {proj.floorAreaSqm} m²
                    </div>
                    <h3 className="font-heading text-xl font-medium text-forest mb-2">
                      {proj.title}
                    </h3>
                    <p className="text-sm text-charcoal/75 line-clamp-2">{proj.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Editorial Insights */}
          <div>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
                  Passivhaus Micro Homes Journal
                </p>
                <h2 className="font-heading text-3xl font-light text-forest">
                  Insights &amp; Material Notes
                </h2>
              </div>
              <Link
                to="/insights"
                className="text-xs uppercase tracking-wider text-forest hover:text-oak inline-flex items-center gap-1"
              >
                <span>All Articles</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {blogHighlights.slice(0, 3).map((post) => (
                <Link
                  key={post.slug}
                  to={`/insights/${post.slug}`}
                  className="group block border border-charcoal/12 bg-ivory/30 hover:border-oak transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-oak mb-2">
                      {post.category} · {post.readingTimeMinutes} min read
                    </div>
                    <h3 className="font-heading text-lg font-medium text-forest mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-charcoal/75 line-clamp-3">{post.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
