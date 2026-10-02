import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Components/landing/Navbar';
import Hero from './Components/landing/Hero';
import AuthRoute from './Components/AuthRoute';

const LoginForm = lazy(() => import('./Components/auth/LoginForm'));
const RegisterForm = lazy(() => import('./Components/auth/RegisterForm'));
const ForgotPasswordForm = lazy(() => import('./Components/auth/ForgotPasswordForm'));
const OtpVerification = lazy(() => import('./Components/auth/OtpVerification'));
const ApiDoc = lazy(() => import('./Components/ApiDoc'));

const DashboardLayout = lazy(() => import('./Components/organization/DashboardLayout').then(m => ({ default: m.DashboardLayout })));
const Dashboard = lazy(() => import('./Components/organization/Dashboard').then(m => ({ default: m.Dashboard })));
const ScannerDashboard = lazy(() => import('./Components/scanner/ScannerDashboard').then(m => ({ default: m.ScannerDashboard })));
const ScannerLayout = lazy(() => import('./Components/scanner/ScannerLayout').then(m => ({ default: m.ScannerLayout })));
const ScannerWaitingPage = lazy(() => import('./Components/scanner/ScannerWaitingPage').then(m => ({ default: m.ScannerWaitingPage })));
const ScannerSettings = lazy(() => import('./Components/scanner/ScannerSettings').then(m => ({ default: m.ScannerSettings })));

const EventsPage = lazy(() => import('./Components/organization/events/EventsPage').then(m => ({ default: m.EventsPage })));

const ScannersPage = lazy(() => import('./Components/organization/scanners/ScannersPage').then(m => ({ default: m.ScannersPage })));
const ScannerDetailsPage = lazy(() => import('./Components/organization/scanners/ScannerDetailsPage').then(m => ({ default: m.ScannerDetailsPage })));

const AttendeesPage = lazy(() => import('./Components/organization/attendees/AttendeesPage').then(m => ({ default: m.AttendeesPage })));
const SettingsPage = lazy(() => import('./Components/organization/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const SubscriptionPage = lazy(() => import('./Components/organization/subscription/SubscriptionPage').then(m => ({ default: m.SubscriptionPage })));

// Lazy load components that are below the fold
const EventTypesSection = lazy(() => import('./Components/landing/EventTypesSection'));
const HowItWorksSection = lazy(() => import('./Components/landing/HowItWorksSection'));
const EventFeaturesSection = lazy(() => import('./Components/landing/EventFeaturesSection'));
const PricingSection = lazy(() => import('./Components/landing/PricingSection'));
const Footer = lazy(() => import('./Components/landing/Footer'));

function App() {
  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans">
      <Suspense fallback={<div className="min-h-screen bg-[#FEF0D1] flex items-center justify-center font-sans font-bold text-xl">Loading....</div>}>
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
            {/* Add placeholders for other scanner routes for now */}
            <Route path="/scanner/attendees" element={<div className="p-6">Attendees (Coming Soon)</div>} />
            <Route path="/scanner/scan" element={<div className="p-6">Scanner (Coming Soon)</div>} />
            <Route path="/scanner/announcements" element={<div className="p-6">Announcements (Coming Soon)</div>} />
            <Route path="/scanner/settings" element={<ScannerSettings />} />
          </Route>

          {/* Dashboard Routes */}
          <Route element={<AuthRoute allowedRoles={['organization', 'organizer']}><DashboardLayout /></AuthRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/attendees" element={<AttendeesPage />} />
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/scanners" element={<ScannersPage />} />
            <Route path="/scanners/:id" element={<ScannerDetailsPage />} />
          </Route>

          <Route path="/api-docs" element={<ApiDoc />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
