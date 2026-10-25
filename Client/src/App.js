import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QrCode } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import AuthRoute from './Components/AuthRoute';
import { ApiDocSkeleton } from './Components/common/SkeletonLoader';
import SEO from './Components/common/SEO';

const Navbar = lazy(() => import('./Components/landing/Navbar'));
const Hero = lazy(() => import('./Components/landing/Hero'));
const LoginForm = lazy(() => import('./Components/auth/LoginForm'));
const RegisterForm = lazy(() => import('./Components/auth/RegisterForm'));
const ForgotPasswordForm = lazy(() => import('./Components/auth/ForgotPasswordForm'));
const OtpVerification = lazy(() => import('./Components/auth/OtpVerification'));
const ApiDoc = lazy(() => import('./Components/ApiDoc'));
const PublicBookingPage = lazy(() => import('./Components/public/PublicBookingPage'));
const AboutPage = lazy(() => import('./Components/public/AboutPage'));
const ContactPage = lazy(() => import('./Components/public/ContactPage'));
const HelpCenterPage = lazy(() => import('./Components/public/HelpCenterPage'));
const PrivacyPolicyPage = lazy(() => import('./Components/public/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./Components/public/TermsOfServicePage'));

const DashboardLayout = lazy(() => import('./Components/organization/DashboardLayout').then(m => ({ default: m.DashboardLayout })));
const Dashboard = lazy(() => import('./Components/organization/dashboard/Dashboard').then(m => ({ default: m.Dashboard })));
const ScannerDashboard = lazy(() => import('./Components/scanner/dashboard/ScannerDashboard').then(m => ({ default: m.ScannerDashboard })));
const ScannerLayout = lazy(() => import('./Components/scanner/ScannerLayout').then(m => ({ default: m.ScannerLayout })));
const ScannerWaitingPage = lazy(() => import('./Components/scanner/waiting/ScannerWaitingPage').then(m => ({ default: m.ScannerWaitingPage })));
const ScannerSettings = lazy(() => import('./Components/scanner/settings/ScannerSettings').then(m => ({ default: m.ScannerSettings })));
const MyScannerEventsPage = lazy(() => import('./Components/scanner/events/ScannerEventsPage').then(m => ({ default: m.ScannerEventsPage })));
const ScannerEventDetailsPage = lazy(() => import('./Components/scanner/events/ScannerEventDetailsPage').then(m => ({ default: m.ScannerEventDetailsPage })));
const ScannerAnnouncementsPage = lazy(() => import('./Components/scanner/announcements/ScannerAnnouncementsPage').then(m => ({ default: m.ScannerAnnouncementsPage })));
const ScannerScanPage = lazy(() => import('./Components/scanner/scan/ScannerScanPage').then(m => ({ default: m.ScannerScanPage })));
const ScannerAttendeesPage = lazy(() => import('./Components/scanner/attendees/ScannerAttendeesPage'));

const EventsPage = lazy(() => import('./Components/organization/events/EventsPage').then(m => ({ default: m.EventsPage })));
const EventDetailsPage = lazy(() => import('./Components/organization/events/EventDetailsPage').then(m => ({ default: m.EventDetailsPage })));
const EditEventPage = lazy(() => import('./Components/organization/events/EditEventPage').then(m => ({ default: m.EditEventPage })));
const CreateEventPage = lazy(() => import('./Components/organization/events/CreateEventPage').then(m => ({ default: m.CreateEventPage })));
const EventScannersPage = lazy(() => import('./Components/organization/events/EventScannersPage').then(m => ({ default: m.EventScannersPage })));

const ScannersPage = lazy(() => import('./Components/organization/scanners/ScannersPage').then(m => ({ default: m.ScannersPage })));
const ScannerDetailsPage = lazy(() => import('./Components/organization/scanners/ScannerDetailsPage').then(m => ({ default: m.ScannerDetailsPage })));
const ScannerEventsPage = lazy(() => import('./Components/organization/scanners/ScannerEventsPage').then(m => ({ default: m.ScannerEventsPage })));

const AttendeesPage = lazy(() => import('./Components/organization/attendees/AttendeesPage').then(m => ({ default: m.AttendeesPage })));
const SettingsPage = lazy(() => import('./Components/organization/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const SubscriptionPage = lazy(() => import('./Components/organization/subscription/SubscriptionPage').then(m => ({ default: m.SubscriptionPage })));
const AnnouncementsPage = lazy(() => import('./Components/organization/announcements/AnnouncementsPage').then(m => ({ default: m.default || m.AnnouncementsPage })));

// Lazy load components that are below the fold
const EventTypesSection = lazy(() => import('./Components/landing/EventTypesSection'));
const HowItWorksSection = lazy(() => import('./Components/landing/HowItWorksSection'));
const EventFeaturesSection = lazy(() => import('./Components/landing/EventFeaturesSection'));
const PricingSection = lazy(() => import('./Components/landing/PricingSection'));
const Footer = lazy(() => import('./Components/landing/Footer'));

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          // Clear token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans">
      <SEO />
      <Toaster position="top-center" toastOptions={{ duration: 4000, style: { background: '#1F2328', color: '#fff', fontSize: '14px', borderRadius: '10px' } }} />
      <Suspense fallback={
        <div className="min-h-screen bg-[#FEF0D1] flex flex-col items-center justify-center gap-6">
          <div className="relative">
            <QrCode className="w-16 h-16 text-[#1F2328]" strokeWidth={1.5} />
            <div className="absolute top-0 left-0 w-full h-0.5 bg-[#F7A23B] shadow-[0_0_8px_#F7A23B] animate-scan z-10"></div>
          </div>
          <p className="font-bold text-[#1F2328] animate-pulse text-lg tracking-wide">Loading EventCRM...</p>
        </div>
      }>
        <Routes>
          <Route path="/" element={
            <>
              <Navbar />
              <Hero />
              <div className="w-full px-8 lg:px-12 bg-[#FEF0D1]"><hr className="border-t border-[#1F2328]/10 max-w-7xl mx-auto" /></div>
              <Suspense fallback={<div className="w-full h-32 flex items-center justify-center bg-[#FEF0D1]"></div>}>
                <EventTypesSection />
                <div className="w-full px-8 lg:px-12 bg-[#FEF0D1]"><hr className="border-t border-[#1F2328]/10 max-w-7xl mx-auto" /></div>
                <HowItWorksSection />
                <div className="w-full px-8 lg:px-12 bg-[#FEF0D1]"><hr className="border-t border-[#1F2328]/10 max-w-7xl mx-auto" /></div>
                <EventFeaturesSection />
                <div className="w-full px-8 lg:px-12 bg-[#FEF0D1]"><hr className="border-t border-[#1F2328]/10 max-w-7xl mx-auto" /></div>
                <PricingSection />
                <Footer />
              </Suspense>
            </>
          } />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />
          <Route path="/verify-otp" element={<OtpVerification />} />

          {/* Scanner Routes */}
          <Route path="/scanner-waiting" element={<AuthRoute allowedRoles={['scanner']}><ScannerWaitingPage /></AuthRoute>} />
          <Route element={<AuthRoute allowedRoles={['scanner']}><ScannerLayout /></AuthRoute>}>
            <Route path="/scanner-dashboard" element={<ScannerDashboard />} />
            <Route path="/scanner/events" element={<MyScannerEventsPage />} />
            <Route path="/scanner/events/:id" element={<ScannerEventDetailsPage />} />
            <Route path="/scanner/attendees" element={<ScannerAttendeesPage />} />
            <Route path="/scanner/scan" element={<ScannerScanPage />} />
            <Route path="/scanner/announcements" element={<ScannerAnnouncementsPage />} />
            <Route path="/scanner/settings" element={<ScannerSettings />} />
          </Route>

          {/* Dashboard Routes */}
          <Route element={<AuthRoute allowedRoles={['organization', 'organizer']}><DashboardLayout /></AuthRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/new" element={<CreateEventPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/events/:id/edit" element={<EditEventPage />} />
            <Route path="/events/:id/scanners" element={<EventScannersPage />} />
            <Route path="/attendees" element={<AttendeesPage />} />
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/scanners" element={<ScannersPage />} />
            <Route path="/scanners/:id" element={<ScannerDetailsPage />} />
            <Route path="/scanners/:id/events" element={<ScannerEventsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
          </Route>

          <Route path="/api-docs" element={
            <Suspense fallback={<ApiDocSkeleton />}>
              <ApiDoc />
            </Suspense>
          } />
          <Route path="/book" element={<PublicBookingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
