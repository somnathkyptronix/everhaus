import { create } from 'zustand';
import {
  BlogPost,
  CurrencyCode,
  HomeModel,
  LocaleCode,
  PortfolioProject,
  SiteSettings,
  UserProfile,
} from '../types';
import { apiRequest } from '../services/api';

interface AppState {
  user: UserProfile | null;
  authChecked: boolean;
  locale: LocaleCode;
  currency: CurrencyCode;
  settings: SiteSettings | null;
  serverTranslations: Record<string, string>;
  featuredHomes: HomeModel[];
  portfolioHighlights: PortfolioProject[];
  blogHighlights: BlogPost[];
  compareSlugs: string[];
  megaMenuOpen: boolean;
  mobileMenuOpen: boolean;
  cookieConsent: 'pending' | 'accepted' | 'essential';
  setLocale: (locale: LocaleCode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setUser: (user: UserProfile | null) => void;
  setMegaMenuOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleCompareSlug: (slug: string) => void;
  clearCompare: () => void;
  setCookieConsent: (status: 'accepted' | 'essential') => void;
  bootstrap: () => Promise<void>;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const storedLocale = (localStorage.getItem('passivhaus_locale') as LocaleCode) || 'en';
const storedCurrency = (localStorage.getItem('passivhaus_currency') as CurrencyCode) || 'GBP';
const storedCompare = JSON.parse(localStorage.getItem('passivhaus_compare') || '[]') as string[];
const storedConsent =
  (localStorage.getItem('passivhaus_cookie_consent') as 'pending' | 'accepted' | 'essential') ||
  'pending';

let authEpoch = 0;

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authChecked: false,
  locale: ['en', 'da', 'de'].includes(storedLocale) ? storedLocale : 'en',
  currency: ['GBP', 'EUR', 'DKK'].includes(storedCurrency) ? storedCurrency : 'GBP',
  settings: null,
  serverTranslations: {},
  featuredHomes: [],
  portfolioHighlights: [],
  blogHighlights: [],
  compareSlugs: Array.isArray(storedCompare) ? storedCompare.slice(0, 3) : [],
  megaMenuOpen: false,
  mobileMenuOpen: false,
  cookieConsent: storedConsent,

  setLocale: async (locale) => {
    localStorage.setItem('passivhaus_locale', locale);
    set({ locale });
    try {
      const res = await apiRequest<{ translations: { key: string; value: string }[] }>(
        `/public/translations/${locale}`
      );
      const map: Record<string, string> = {};
      for (const t of res.translations) map[t.key] = t.value;
      set({ serverTranslations: map });
    } catch {
      // Fallback to local dictionary
    }
  },

  setCurrency: (currency) => {
    localStorage.setItem('passivhaus_currency', currency);
    set({ currency });
  },

  setUser: (user) => {
    authEpoch += 1;
    set({ user, authChecked: true });
  },
  setMegaMenuOpen: (megaMenuOpen) => set({ megaMenuOpen }),
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),

  toggleCompareSlug: (slug) => {
    const current = get().compareSlugs;
    let next: string[];
    if (current.includes(slug)) {
      next = current.filter((s) => s !== slug);
    } else if (current.length < 3) {
      next = [...current, slug];
    } else {
      next = [...current.slice(1), slug];
    }
    localStorage.setItem('passivhaus_compare', JSON.stringify(next));
    set({ compareSlugs: next });
  },

  clearCompare: () => {
    localStorage.setItem('passivhaus_compare', '[]');
    set({ compareSlugs: [] });
  },

  setCookieConsent: (status) => {
    localStorage.setItem('passivhaus_cookie_consent', status);
    set({ cookieConsent: status });
  },

  bootstrap: async () => {
    const locale = get().locale;
    try {
      const data = await apiRequest<{
        settings: SiteSettings;
        translations: { key: string; value: string }[];
        featuredHomes: HomeModel[];
        portfolio: PortfolioProject[];
        blogPosts: BlogPost[];
      }>(`/public/bootstrap?locale=${locale}`);

      const map: Record<string, string> = {};
      for (const t of data.translations || []) map[t.key] = t.value;

      set({
        settings: data.settings || null,
        serverTranslations: map,
        featuredHomes: data.featuredHomes || [],
        portfolioHighlights: data.portfolio || [],
        blogHighlights: data.blogPosts || [],
      });
    } catch {
      // Graceful offline/initial fallback
    }
  },

  checkAuth: async () => {
    const startEpoch = authEpoch;
    try {
      const data = await apiRequest<{ user: UserProfile }>('/auth/me');
      if (authEpoch === startEpoch) {
        set({ user: data.user, authChecked: true });
      }
    } catch {
      if (authEpoch === startEpoch) {
        set({ user: null, authChecked: true });
      }
    }
  },

  logout: async () => {
    authEpoch += 1;
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore
    }
    set({ user: null, authChecked: true });
  },
}));
