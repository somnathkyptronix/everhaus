import { LocaleCode } from '../types';
import { useAppStore } from '../stores/useAppStore';

export const STATIC_DICTIONARY: Record<LocaleCode, Record<string, string>> = {
  en: {
    'nav.homes': 'Our Homes',
    'nav.bespoke': 'Bespoke',
    'nav.howItWorks': 'How It Works',
    'nav.technology': 'Technology',
    'nav.projects': 'Projects',
    'nav.about': 'About',
    'nav.login': 'Client Login',
    'nav.portal': 'Client Portal',
    'nav.admin': 'Admin',
    'nav.buildHome': 'Build Your Home',
    'hero.eyebrow': 'A NEW STANDARD IN MODULAR LIVING',
    'hero.title1': 'Designed for Life.',
    'hero.title2': 'Built for Tomorrow.',
    'hero.subtitle':
      'Discover thoughtfully designed modular homes that bring contemporary architecture, intelligent construction and everyday comfort together.',
    'hero.ctaPrimary': 'Explore Our Homes',
    'hero.ctaSecondary': 'Configure Your Home',
    'quick.exploreTitle': 'Explore Our Homes',
    'quick.exploreDesc': 'Browse compact studios to spacious 120 m² residences.',
    'quick.calcTitle': 'Calculate Your Cost',
    'quick.calcDesc': 'Build an indicative project budget in GBP, EUR, or DKK.',
    'quick.siteTitle': 'Check Your Land',
    'quick.siteDesc': 'Submit plot coordinates, access notes, and documents.',
    'quick.consultTitle': 'Book a Consultation',
    'quick.consultDesc': 'Speak with our architectural and modular team.',
    'intro.headline': 'Less Complexity. More Possibility.',
    'footer.headline': 'Your Future Starts at Home.',
    'footer.cta': "Let's Build Something Better.",
  },
  da: {
    'nav.homes': 'Vores Huse',
    'nav.bespoke': 'Skræddersyet',
    'nav.howItWorks': 'Processen',
    'nav.technology': 'Teknologi',
    'nav.projects': 'Projekter',
    'nav.about': 'Om Os',
    'nav.login': 'Kundeportal',
    'nav.portal': 'Kundeportal',
    'nav.admin': 'Admin',
    'nav.buildHome': 'Byg Dit Hjem',
    'hero.eyebrow': 'EN NY STANDARD FOR MODULÆRT BYGGERI',
    'hero.title1': 'Designet til Livet.',
    'hero.title2': 'Bygget til I Morgen.',
    'hero.subtitle':
      'Oplev gennemtænkte modulhuse, hvor skandinavisk arkitektur, intelligent konstruktion og hverdagskomfort mødes.',
    'hero.ctaPrimary': 'Udforsk Modeller',
    'hero.ctaSecondary': 'Konfigurer Dit Hjem',
    'quick.exploreTitle': 'Udforsk Vores Huse',
    'quick.exploreDesc': 'Fra kompakte 25 m² studier til 120 m² familieboliger.',
    'quick.calcTitle': 'Beregn Prisoverslag',
    'quick.calcDesc': 'Skab et vejledende projektbudget i DKK, EUR eller GBP.',
    'quick.siteTitle': 'Tjek Din Grund',
    'quick.siteDesc': 'Indsend kortplacering, adgangsforhold og dokumenter.',
    'quick.consultTitle': 'Book Rådgivning',
    'quick.consultDesc': 'Tal med vores arkitekt- og projektteam.',
    'intro.headline': 'Mindre Kompleksitet. Flere Muligheder.',
    'footer.headline': 'Din Fremtid Starter Hjemme.',
    'footer.cta': 'Lad Os Bygge Noget Bedre.',
  },
  de: {
    'nav.homes': 'Unsere Häuser',
    'nav.bespoke': 'Maßgeschneidert',
    'nav.howItWorks': 'Ablauf',
    'nav.technology': 'Technologie',
    'nav.projects': 'Projekte',
    'nav.about': 'Über Uns',
    'nav.login': 'Kundenportal',
    'nav.portal': 'Kundenportal',
    'nav.admin': 'Admin',
    'nav.buildHome': 'Haus Konfigurieren',
    'hero.eyebrow': 'EIN NEUER STANDARD IM MODULAREN WOHNEN',
    'hero.title1': 'Für das Leben entworfen.',
    'hero.title2': 'Für morgen gebaut.',
    'hero.subtitle':
      'Entdecken Sie durchdachte Modulhäuser, die zeitgenössische Architektur, intelligente Bauweise und Alltagskomfort verbinden.',
    'hero.ctaPrimary': 'Modelle Entdecken',
    'hero.ctaSecondary': 'Haus Konfigurieren',
    'quick.exploreTitle': 'Modelle Entdecken',
    'quick.exploreDesc': 'Von kompakten 25 m² Studios bis zu 120 m² Wohnhäusern.',
    'quick.calcTitle': 'Kosten Berechnen',
    'quick.calcDesc': 'Unverbindliche Kostenschätzung in EUR, GBP oder DKK.',
    'quick.siteTitle': 'Grundstück Prüfen',
    'quick.siteDesc': 'Standortdaten, Zufahrt und Unterlagen einreichen.',
    'quick.consultTitle': 'Beratung Buchen',
    'quick.consultDesc': 'Sprechen Sie mit unserem Architektur- und Bauteam.',
    'intro.headline': 'Weniger Komplexität. Mehr Möglichkeiten.',
    'footer.headline': 'Ihre Zukunft beginnt zu Hause.',
    'footer.cta': 'Lassen Sie uns etwas Besseres bauen.',
  },
};

export function useT() {
  const locale = useAppStore((s) => s.locale);
  const serverTranslations = useAppStore((s) => s.serverTranslations);

  return (key: string, fallback?: string): string => {
    return (
      serverTranslations[key] ||
      STATIC_DICTIONARY[locale]?.[key] ||
      STATIC_DICTIONARY.en[key] ||
      fallback ||
      key
    );
  };
}
