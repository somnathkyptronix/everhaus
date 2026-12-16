import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, User, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAppStore } from '../../stores/useAppStore';
import { useT } from '../../i18n/translations';
import { CurrencyCode, LocaleCode } from '../../types';
import { formatMoney } from '../../utils/formatters';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  const {
    user,
    locale,
    currency,
    setLocale,
    setCurrency,
    featuredHomes,
    megaMenuOpen,
    setMegaMenuOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useAppStore();

  const t = useT();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, setMegaMenuOpen, setMobileMenuOpen]);

  const useTransparent = isHomePage && !scrolled && !megaMenuOpen && !mobileMenuOpen;
  const isAdmin = user && user.roleName !== 'Customer';

  const navItems = [
    { label: t('nav.bespoke'), to: '/bespoke' },
    { label: t('nav.howItWorks'), to: '/how-it-works' },
    { label: t('nav.technology'), to: '/technology' },
    { label: t('nav.projects'), to: '/projects' },
    { label: t('nav.about'), to: '/about' },
  ];

  return (
    <>
      <header
        onMouseLeave={() => setMegaMenuOpen(false)}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          useTransparent
            ? 'bg-transparent text-ivory border-b border-ivory/15'
            : 'bg-ivory/95 backdrop-blur-md text-forest border-b border-charcoal/12'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-20 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <Link to="/" aria-label="Passivhaus Micro Homes Home">
            <BrandLogo light={useTransparent} />
          </Link>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] tracking-[0.06em] font-medium">
            <button
              type="button"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onClick={() => setMegaMenuOpen(!megaMenuOpen)}
              className="inline-flex items-center gap-1.5 py-2 hover:text-oak transition-colors"
            >
              <span>{t('nav.homes')}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  megaMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-2 transition-colors hover:text-oak ${
                  location.pathname === item.to ? 'text-oak' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Utilities & CTAs */}
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs border-r pr-4 border-current/20">
              <select
                aria-label="Select Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                className="bg-transparent cursor-pointer focus:outline-none uppercase tracking-wider"
              >
                <option value="en" className="text-charcoal bg-ivory">
                  EN
                </option>
                <option value="da" className="text-charcoal bg-ivory">
                  DA
                </option>
                <option value="de" className="text-charcoal bg-ivory">
                  DE
                </option>
              </select>
              <span className="opacity-30">/</span>
              <select
                aria-label="Select Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent cursor-pointer focus:outline-none uppercase tracking-wider"
              >
                <option value="GBP" className="text-charcoal bg-ivory">
                  GBP
                </option>
                <option value="EUR" className="text-charcoal bg-ivory">
                  EUR
                </option>
                <option value="DKK" className="text-charcoal bg-ivory">
                  DKK
                </option>
              </select>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/portal"
                  className="inline-flex items-center gap-1.5 text-xs tracking-wider uppercase hover:text-oak transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t('nav.portal')}</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-[11px] px-2.5 py-1 border border-oak text-oak uppercase tracking-wider hover:bg-oak hover:text-forest transition-colors"
                  >
                    {t('nav.admin')}
                  </Link>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs tracking-wider uppercase hover:text-oak transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>{t('nav.login')}</span>
              </Link>
            )}

            <Link
              to="/configurator"
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-[0.14em] uppercase font-medium transition-colors ${
                useTransparent
                  ? 'bg-ivory text-forest hover:bg-oak'
                  : 'bg-forest text-ivory hover:bg-oak hover:text-forest'
              }`}
            >
              <span>{t('nav.buildHome')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Full-Width Mega Menu for Our Homes */}
        <AnimatePresence>
          {megaMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="hidden lg:block bg-ivory text-forest border-t border-charcoal/12 border-b border-charcoal/15 shadow-2xl"
            >
              <div className="max-w-[1440px] mx-auto px-10 py-10 grid grid-cols-12 gap-8">
                <div className="col-span-3 border-r border-charcoal/12 pr-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-oak font-medium mb-4">
                      Modular Collection
                    </p>
                    <ul className="space-y-2.5 text-sm">
                      <li>
                        <Link to="/homes" className="hover:text-oak font-medium">
                          All Modular Homes
                        </Link>
                      </li>
                      <li>
                        <Link to="/homes?category=Compact" className="hover:text-oak">
                          Compact Studios (25–40 m²)
                        </Link>
                      </li>
                      <li>
                        <Link to="/homes?category=Living" className="hover:text-oak">
                          Everyday Living (60 m²)
                        </Link>
                      </li>
                      <li>
                        <Link to="/homes?category=Family" className="hover:text-oak">
                          Family Residences (80 m²)
                        </Link>
                      </li>
                      <li>
                        <Link to="/homes?category=Signature" className="hover:text-oak">
                          Signature Pavilions (100–120 m²)
                        </Link>
                      </li>
                      <li>
                        <Link to="/bespoke" className="hover:text-oak">
                          Passivhaus Micro Homes Bespoke Architecture
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-6 border-t border-charcoal/10 space-y-2 text-xs">
                    <Link
                      to="/cost-calculator"
                      className="flex items-center justify-between py-1 hover:text-oak"
                    >
                      <span>Project Cost Calculator</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/check-my-site"
                      className="flex items-center justify-between py-1 hover:text-oak"
                    >
                      <span>Check My Site Assessment</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/whats-included"
                      className="flex items-center justify-between py-1 hover:text-oak"
                    >
                      <span>What&apos;s Included</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="col-span-9">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
                      Illustrative Architectural Models
                    </p>
                    <Link
                      to="/homes"
                      className="text-xs uppercase tracking-wider text-forest hover:text-oak inline-flex items-center gap-1"
                    >
                      <span>View Full Catalogue</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-5">
                    {featuredHomes.slice(0, 6).map((home) => (
                      <Link
                        key={home.slug}
                        to={`/homes/${home.slug}`}
                        className="group block border border-charcoal/10 bg-pure hover:border-oak transition-colors"
                      >
                        <div className="aspect-[16/10] overflow-hidden bg-forest/10">
                          <img
                            src={home.heroImage}
                            alt={home.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                        <div className="p-3.5 flex items-baseline justify-between gap-2">
                          <div>
                            <div className="font-heading text-sm font-medium text-forest">
                              {home.name}
                            </div>
                            <div className="text-xs text-charcoal/65">
                              {home.floorAreaSqm} m² · {home.bedrooms} Bed
                            </div>
                          </div>
                          <div className="text-xs font-medium text-forest">
                            {home.pricingByCurrency?.[currency]
                              ? `From ${formatMoney(home.pricingByCurrency[currency], currency)}`
                              : 'Request Pricing'}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-Screen Animated Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-forest text-ivory pt-24 pb-8 px-6 overflow-y-auto lg:hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              {[
                { label: t('nav.homes'), to: '/homes' },
                { label: t('nav.bespoke'), to: '/bespoke' },
                { label: '3D Configurator', to: '/configurator' },
                { label: 'Cost Calculator', to: '/cost-calculator' },
                { label: 'Check My Site', to: '/check-my-site' },
                { label: t('nav.howItWorks'), to: '/how-it-works' },
                { label: t('nav.technology'), to: '/technology' },
                { label: 'Sustainability', to: '/sustainability' },
                { label: t('nav.projects'), to: '/projects' },
                { label: 'Developers & Investors', to: '/developers' },
                { label: 'Finance', to: '/finance' },
                { label: t('nav.about'), to: '/about' },
                { label: 'Insights', to: '/insights' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block font-heading text-2xl font-light border-b border-ivory/10 pb-3 hover:text-oak"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-8 space-y-4">
              <div className="flex gap-3">
                <select
                  aria-label="Mobile Language"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as LocaleCode)}
                  className="bg-forest border border-ivory/25 px-3 py-2 text-xs uppercase"
                >
                  <option value="en">English (EN)</option>
                  <option value="da">Dansk (DA)</option>
                  <option value="de">Deutsch (DE)</option>
                </select>
                <select
                  aria-label="Mobile Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="bg-forest border border-ivory/25 px-3 py-2 text-xs uppercase"
                >
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="DKK">DKK (kr)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to={user ? '/portal' : '/login'}
                  className="text-center py-3 border border-ivory/30 text-xs uppercase tracking-wider"
                >
                  {user ? t('nav.portal') : t('nav.login')}
                </Link>
                <Link
                  to="/configurator"
                  className="text-center py-3 bg-ivory text-forest text-xs uppercase tracking-wider font-medium"
                >
                  {t('nav.buildHome')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
