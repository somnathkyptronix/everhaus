import React from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../stores/useAppStore';

export const CookieBanner: React.FC = () => {
  const cookieConsent = useAppStore((s) => s.cookieConsent);
  const setCookieConsent = useAppStore((s) => s.setCookieConsent);

  if (cookieConsent !== 'pending') return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-50 bg-forest text-ivory border border-oak/30 p-5 shadow-2xl">
      <p className="text-[11px] uppercase tracking-[0.18em] text-oak mb-2">
        Privacy & Preferences
      </p>
      <p className="text-xs leading-relaxed text-ivory/85 mb-4">
        Passivhaus Micro Homes uses essential authentication and preference cookies (language and currency).
        Read our{' '}
        <Link to="/cookie-policy" className="underline text-oak hover:text-ivory">
          Cookie Policy
        </Link>{' '}
        for details.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCookieConsent('accepted')}
          className="px-4 py-2 bg-ivory text-forest text-xs font-medium tracking-wider uppercase hover:bg-oak transition-colors"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => setCookieConsent('essential')}
          className="px-4 py-2 border border-ivory/30 text-ivory text-xs font-medium tracking-wider uppercase hover:border-ivory transition-colors"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
};
