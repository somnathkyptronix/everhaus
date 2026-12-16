import React, { Component, ErrorInfo, ReactNode, Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { PageLoader } from './components/common/PageLoader';
import { CustomCursor } from './components/common/CustomCursor';
import { CookieBanner } from './components/common/CookieBanner';
import { useAppStore } from './stores/useAppStore';

// Eager HomePage + lazy route code splitting
import { HomePage } from './pages/HomePage';
const HomesPage = lazy(() => import('./pages/HomesPage').then((m) => ({ default: m.HomesPage })));
const HomeDetailPage = lazy(() =>
  import('./pages/HomeDetailPage').then((m) => ({ default: m.HomeDetailPage }))
);
const BespokeHomesPage = lazy(() =>
  import('./pages/BespokeHomesPage').then((m) => ({ default: m.BespokeHomesPage }))
);
const ConfiguratorPage = lazy(() =>
  import('./pages/ConfiguratorPage').then((m) => ({ default: m.ConfiguratorPage }))
);
const CostCalculatorPage = lazy(() =>
  import('./pages/CostCalculatorPage').then((m) => ({ default: m.CostCalculatorPage }))
);
const CheckMySitePage = lazy(() =>
  import('./pages/CheckMySitePage').then((m) => ({ default: m.CheckMySitePage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const WhatsIncludedPage = lazy(() =>
  import('./pages/WhatsIncludedPage').then((m) => ({ default: m.WhatsIncludedPage }))
);
const TechnologyAndMaterialsPage = lazy(() =>
  import('./pages/TechnologyAndMaterialsPage').then((m) => ({
    default: m.TechnologyAndMaterialsPage,
  }))
);
const SustainabilityPage = lazy(() =>
  import('./pages/SustainabilityPage').then((m) => ({ default: m.SustainabilityPage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const DevelopersPage = lazy(() =>
  import('./pages/DevelopersPage').then((m) => ({ default: m.DevelopersPage }))
);
const FinancePage = lazy(() =>
  import('./pages/FinancePage').then((m) => ({ default: m.FinancePage }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const InsightsPage = lazy(() =>
  import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const InsightDetailPage = lazy(() =>
  import('./pages/InsightDetailPage').then((m) => ({ default: m.InsightDetailPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage }))
);
const ClientPortalPage = lazy(() =>
  import('./pages/ClientPortalPage').then((m) => ({ default: m.ClientPortalPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const LegalPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.LegalPage })));

const ScrollManager: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const RouteFallback = () => (
  <div className="min-h-screen bg-ivory flex items-center justify-center">
    <div className="text-xs uppercase tracking-[0.26em] text-forest animate-pulse">
      Passivhaus Micro Homes
    </div>
  </div>
);

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ivory flex items-center justify-center px-6 text-center">
          <div className="max-w-md space-y-4 bg-pure border border-charcoal/15 p-8">
            <h1 className="font-heading text-2xl text-forest">Unable to Display View</h1>
            <p className="text-xs text-charcoal/70 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-forest text-ivory text-xs uppercase tracking-wider hover:bg-oak hover:text-forest transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const { bootstrap, checkAuth } = useAppStore();

  useEffect(() => {
    bootstrap();
    checkAuth();
  }, [bootstrap, checkAuth]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollManager />
      <PageLoader />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen">
        <RouteErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/homes" element={<HomesPage />} />
            <Route path="/homes/:slug" element={<HomeDetailPage />} />
            <Route path="/bespoke" element={<BespokeHomesPage />} />
            <Route path="/configurator" element={<ConfiguratorPage />} />
            <Route path="/cost-calculator" element={<CostCalculatorPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/whats-included" element={<WhatsIncludedPage />} />
            <Route path="/check-my-site" element={<CheckMySitePage />} />
            <Route path="/technology" element={<TechnologyAndMaterialsPage />} />
            <Route path="/sustainability" element={<SustainabilityPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/developers" element={<DevelopersPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/:slug" element={<InsightDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/portal" element={<ClientPortalPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/privacy-policy" element={<LegalPage mode="privacy" />} />
            <Route path="/cookie-policy" element={<LegalPage mode="cookies" />} />
            <Route path="/terms" element={<LegalPage mode="terms" />} />
            <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
      <CookieBanner />
    </BrowserRouter>
  );
};
export default App;
