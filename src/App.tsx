import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PricingSection } from './components/PricingSection';
import { BeforeAfterGallery } from './components/BeforeAfterGallery';
import { WhyChooseUs } from './components/WhyChooseUs';
import { HowItWorks } from './components/HowItWorks';
import { AboutUs } from './components/AboutUs';
import { FaqSection } from './components/FaqSection';
import { LeadCaptureForm } from './components/LeadCaptureForm';
import { ServiceArea } from './components/ServiceArea';
import { PropertyManagementSection } from './components/PropertyManagementSection';
import { Footer } from './components/Footer';
import { MobileQuickBar } from './components/MobileQuickBar';
import { FlyerModal } from './components/FlyerModal';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PagePath, normalizePagePath, navigateToPage, applyPageMeta } from './utils/routes';

// Admin portal is loaded on demand so regular visitors never download it.
const AdminPortal = lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

function WebsiteContent({ initialPath }: { initialPath?: PagePath }) {
  const { isAdminView } = useAdmin();
  const [currentPath, setCurrentPath] = useState<PagePath>(() =>
    initialPath ?? normalizePagePath(window.location.pathname)
  );
  const [selectedServiceId] = useState<string>('bathtub-refinishing');
  const [estimateDetails, setEstimateDetails] = useState<string>('');
  const [isFlyerOpen, setIsFlyerOpen] = useState<boolean>(false);

  useEffect(() => {
    const syncPath = () => {
      setCurrentPath(normalizePagePath(window.location.pathname));
    };
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  useEffect(() => {
    if (!isAdminView) {
      applyPageMeta(currentPath);
    }
  }, [currentPath, isAdminView]);

  const goToPage = (path: PagePath) => {
    navigateToPage(path);
  };

  const goToContact = () => goToPage('/contact');
  const goToGallery = () => goToPage('/gallery');
  const goToPropertyManagement = () => goToPage('/property-managers');

  const handleProjectEstimate = (projectTitle: string) => {
    setEstimateDetails(
      `Saw transformation in Before & After Gallery: "${projectTitle}". Requesting similar refinishing estimate: `
    );
    goToContact();
  };

  // If in Admin Mode, render the dedicated Admin Portal
  if (isAdminView) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-[#5A4639]">Loading…</div>}>
        <AdminPortal />
      </Suspense>
    );
  }

  const renderCurrentPage = () => {
    switch (currentPath) {
      case '/services':
      case '/pricing':
        return (
          <PricingSection
            onOpenEstimate={goToContact}
            onOpenFlyer={() => setIsFlyerOpen(true)}
          />
        );
      case '/gallery':
        return (
          <BeforeAfterGallery
            onRequestEstimateForProject={handleProjectEstimate}
            onOpenFlyer={() => setIsFlyerOpen(true)}
          />
        );
      case '/property-managers':
        return <PropertyManagementSection />;
      case '/why-us':
        return (
          <WhyChooseUs
            asPage
            onOpenFlyer={() => setIsFlyerOpen(true)}
            onOpenEstimate={goToContact}
          />
        );
      case '/how-it-works':
        return <HowItWorks onOpenEstimate={goToContact} />;
      case '/reviews':
        return <TestimonialsSection />;
      case '/about':
        return <AboutUs />;
      case '/faq':
        return <FaqSection />;
      case '/contact':
        return (
          <LeadCaptureForm
            initialServiceId={selectedServiceId}
            initialDetails={estimateDetails}
          />
        );
      case '/service-area':
        return <ServiceArea />;
      case '/':
      default:
        return (
          <>
            <Hero
              onOpenEstimate={goToContact}
              onExploreGallery={goToGallery}
              onOpenFlyer={() => setIsFlyerOpen(true)}
            />
            <WhyChooseUs
              onOpenFlyer={() => setIsFlyerOpen(true)}
              onOpenEstimate={goToContact}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16] flex flex-col font-sans pb-16 sm:pb-0 relative selection:bg-[#E8D7BA] selection:text-[#2B1D16]">
      {/* Shared Header & Announcement Bar across all pages */}
      <Navbar
        currentPath={currentPath}
        onNavigate={goToPage}
        onOpenEstimate={goToContact}
        onOpenPropertyManagement={goToPropertyManagement}
        onOpenFlyer={() => setIsFlyerOpen(true)}
      />

      {/* Dedicated Page Content */}
      <main className="flex-1">{renderCurrentPage()}</main>

      {/* Official Marketing Flyer High-Res Modal */}
      <FlyerModal
        isOpen={isFlyerOpen}
        onClose={() => setIsFlyerOpen(false)}
        onOpenEstimate={goToContact}
      />

      {/* Shared Footer displayed on every page */}
      <Footer onNavigate={goToPage} />

      {/* Mobile Sticky Quick Action Bar */}
      <MobileQuickBar onOpenEstimate={goToContact} />
    </div>
  );
}

/** initialPath is given only by the build-time prerender (src/entry-server.tsx), where there is no window. */
export function App({ initialPath }: { initialPath?: PagePath } = {}) {
  return (
    <ErrorBoundary>
      <AdminProvider>
        <WebsiteContent initialPath={initialPath} />
      </AdminProvider>
    </ErrorBoundary>
  );
}

export default App;
