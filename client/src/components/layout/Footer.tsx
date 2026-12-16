import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useT } from '../../i18n/translations';
import { apiRequest } from '../../services/api';

export const Footer: React.FC = () => {
  const settings = useAppStore((s) => s.settings);
  const t = useT();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [errMsg, setErrMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setErrMsg('');
    try {
      await apiRequest('/public/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: 'newsletter',
          fullName: 'Journal Subscriber',
          email: email.trim(),
          message: 'Newsletter subscription from footer',
        }),
      });
      setStatus('done');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setErrMsg((err as Error).message || 'Could not subscribe');
    }
  };

  return (
    <footer className="bg-forest text-ivory pt-20 pb-10 border-t border-oak/20 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Top editorial hook */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-ivory/15 items-end">
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.26em] text-oak mb-4">
              Passivhaus Micro Homes Architectural Studio
            </p>
            <h2 className="font-editorial text-4xl md:text-6xl font-normal leading-tight text-ivory">
              {t('footer.headline')}
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-col lg:items-end gap-5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 px-7 py-4 bg-ivory text-forest text-xs uppercase tracking-[0.18em] font-medium hover:bg-oak transition-colors"
            >
              <span>{t('footer.cta')}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Navigation columns + Newsletter */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 py-16 border-b border-ivory/15">
          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-oak mb-5">Explore</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li>
                <Link to="/homes" className="hover:text-ivory transition-colors">
                  Our Homes
                </Link>
              </li>
              <li>
                <Link to="/bespoke" className="hover:text-ivory transition-colors">
                  Bespoke Homes
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-ivory transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/configurator" className="hover:text-ivory transition-colors">
                  3D Configurator
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-oak mb-5">Resources</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li>
                <Link to="/cost-calculator" className="hover:text-ivory transition-colors">
                  Cost Calculator
                </Link>
              </li>
              <li>
                <Link to="/check-my-site" className="hover:text-ivory transition-colors">
                  Check My Site
                </Link>
              </li>
              <li>
                <Link to="/technology" className="hover:text-ivory transition-colors">
                  Technology
                </Link>
              </li>
              <li>
                <Link to="/sustainability" className="hover:text-ivory transition-colors">
                  Sustainability
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-ivory transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/whats-included" className="hover:text-ivory transition-colors">
                  What&apos;s Included
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-oak mb-5">Company</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li>
                <Link to="/about" className="hover:text-ivory transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/developers" className="hover:text-ivory transition-colors">
                  Developers &amp; Investors
                </Link>
              </li>
              <li>
                <Link to="/finance" className="hover:text-ivory transition-colors">
                  Finance
                </Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-ivory transition-colors">
                  Insights
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-ivory transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-ivory transition-colors">
                  Client Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-oak mb-5">Legal</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li>
                <Link to="/privacy-policy" className="hover:text-ivory transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-ivory transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-ivory transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-oak mb-4">
              Architectural Journal
            </h3>
            <p className="text-xs text-ivory/75 leading-relaxed mb-4">
              Receive modular architecture case studies, seasonal technical notes, and land guidance.
            </p>
            <form onSubmit={handleSubscribe} className="flex border border-ivory/25">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 bg-transparent px-4 py-3 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="px-5 bg-oak text-forest text-xs uppercase tracking-widest font-medium hover:bg-ivory transition-colors"
              >
                {status === 'done' ? <Check className="w-4 h-4" /> : 'Subscribe'}
              </button>
            </form>
            {status === 'done' && (
              <p className="text-xs text-oak mt-2">Subscribed to the Passivhaus Micro Homes Journal.</p>
            )}
            {status === 'error' && <p className="text-xs text-red-300 mt-2">{errMsg}</p>}

            <div className="mt-6 flex flex-wrap gap-5 text-xs text-ivory/70">
              {(settings?.socialLinks || []).map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-oak transition-colors uppercase tracking-wider"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Oversized Passivhaus Micro Homes Architectural Wordmark */}
        <div className="py-10 select-none text-center">
          <div className="font-heading font-light text-[10.5vw] md:text-[9.2vw] leading-[0.88] tracking-[0.06em] text-ivory/95">
            PASSIVHAUS
          </div>
          <div className="font-heading text-xs md:text-base tracking-[0.45em] text-oak uppercase mt-3">
            MICRO HOMES
          </div>
        </div>

        <div className="pt-6 border-t border-ivory/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <div>
            © {new Date().getFullYear()} Passivhaus Micro Homes. Designed for Life. Built for Tomorrow.
          </div>
          <div>
            Illustrative specifications, conceptual imagery &amp; demonstration estimates until formal project approval.
          </div>
        </div>
      </div>
    </footer>
  );
};
