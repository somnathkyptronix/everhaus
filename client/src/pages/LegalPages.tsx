import React from 'react';
import { SeoHead } from '../components/common/SeoHead';

export const LegalPage: React.FC<{ mode: 'privacy' | 'cookies' | 'terms' }> = ({ mode }) => {
  const titles = {
    privacy: 'Privacy Policy',
    cookies: 'Cookie Policy',
    terms: 'Terms and Conditions',
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead title={titles[mode]} canonicalPath={`/${mode === 'privacy' ? 'privacy-policy' : mode === 'cookies' ? 'cookie-policy' : 'terms'}`} />
      <div className="max-w-3xl mx-auto px-5 md:px-10 space-y-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-oak">Passivhaus Micro Homes Legal</p>
        <h1 className="font-heading text-4xl font-light text-forest">{titles[mode]}</h1>

        {mode === 'privacy' && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed bg-pure border border-charcoal/15 p-8">
            <p>
              Passivhaus Micro Homes processes enquiry records, site feasibility uploads, saved 3D configurations, and Client Portal accounts strictly to deliver requested architectural appraisals, estimates, and project management workflows.
            </p>
            <p>
              Authentication uses encrypted password hashing and HTTP-only cookies. Uploaded land deeds and drawings are stored privately and restricted to authorized Passivhaus Micro Homes project personnel and the owning client account.
            </p>
          </div>
        )}

        {mode === 'cookies' && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed bg-pure border border-charcoal/15 p-8">
            <p>
              Essential HTTP-only session cookies (`passivhaus_access`, `passivhaus_refresh`) secure your Client Portal and Admin Dashboard sessions. Local storage preserves your selected language (`EN`/`DA`/`DE`), currency (`GBP`/`EUR`/`DKK`), and home comparison queue.
            </p>
          </div>
        )}

        {mode === 'terms' && (
          <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed bg-pure border border-charcoal/15 p-8">
            <p>
              All 3D models, conceptual floor plans, indicative cost calculations, and portfolio concepts displayed on this website are illustrative visualizations until confirmed in a formal written Passivhaus Micro Homes design and supply agreement.
            </p>
            <p>
              Site appraisals do not constitute statutory planning permission, structural certification, or financial advice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
