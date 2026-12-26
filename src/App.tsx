import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import { SiteNavbar } from './components/SiteNavbar';
import { SiteFooter } from './components/SiteFooter';
import { WhatsAppFab } from './components/WhatsAppFab';
import { HomePage } from './pages/HomePage';
import { DestinationDetailPage, DestinationsListPage } from './pages/DestinationsPages';
import { PackageDetailPage, PackagesListPage } from './pages/PackagesPages';
import { BuildYourTripPage } from './pages/BuildTripPage';
import { BookTripPage } from './pages/BookingPage';
import { AboutPage, ContactPage, FaqPage, PolicyPage } from './pages/InfoPages';
import { LoginPage } from './pages/AuthPages';
import { BookingDetailPage, CustomerDashboardPage } from './pages/CustomerDashboard';
import { AdminDashboardPage } from './pages/AdminDashboard';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-[100svh] flex flex-col bg-surface-bg text-ink-primary overflow-x-clip">
            <SiteNavbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/destinations" element={<DestinationsListPage />} />
                <Route
                  path="/destinations/darjeeling"
                  element={<DestinationsListPage forcedRegion="Darjeeling" />}
                />
                <Route
                  path="/destinations/north-bengal"
                  element={<DestinationsListPage forcedRegion="North Bengal" />}
                />
                <Route
                  path="/destinations/sikkim"
                  element={<Navigate to="/destinations/north-bengal" replace />}
                />
                <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
                <Route path="/packages" element={<PackagesListPage />} />
                <Route path="/packages/:id" element={<PackageDetailPage />} />
                <Route path="/build-your-trip" element={<BuildYourTripPage />} />
                <Route path="/book" element={<BookTripPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
                <Route path="/terms" element={<PolicyPage kind="terms" />} />
                <Route path="/cancellation" element={<PolicyPage kind="cancellation" />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<LoginPage />} />
                <Route path="/dashboard" element={<CustomerDashboardPage />} />
                <Route path="/bookings" element={<CustomerDashboardPage />} />
                <Route path="/bookings/:bookingId" element={<BookingDetailPage />} />
                <Route path="/profile" element={<CustomerDashboardPage />} />
                <Route path="/admin-login" element={<LoginPage isAdminPortal />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <SiteFooter />
            <WhatsAppFab />
          </div>
        </BrowserRouter>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
