import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Components/landing/Navbar';
import Hero from './Components/landing/Hero';

import LoginForm from './Components/auth/LoginForm';
import RegisterForm from './Components/auth/RegisterForm';
import ForgotPasswordForm from './Components/auth/ForgotPasswordForm';
import OtpVerification from './Components/auth/OtpVerification';

import { DashboardLayout } from './Components/dashboard/DashboardLayout';
import { Dashboard } from './Components/dashboard/Dashboard';
import { ScannerDashboard } from './Components/dashboard/ScannerDashboard';
import { ScannerWaitingPage } from './Components/dashboard/ScannerWaitingPage';

import { EventsPage } from './Components/dashboard/events/EventsPage';

import { ScannersPage } from './Components/dashboard/scanners/ScannersPage';
import { ScannerDetailsPage } from './Components/dashboard/scanners/ScannerDetailsPage';

import { AttendeesPage } from './Components/dashboard/attendees/AttendeesPage';
import { SettingsPage } from './Components/dashboard/settings/SettingsPage';
import { SubscriptionPage } from './Components/dashboard/subscription/SubscriptionPage';
import ApiDoc from './Components/ApiDoc';

// Lazy load components that are below the fold
const EventTypesSection = lazy(() => import('./Components/landing/EventTypesSection'));
const HowItWorksSection = lazy(() => import('./Components/landing/HowItWorksSection'));
const EventFeaturesSection = lazy(() => import('./Components/landing/EventFeaturesSection'));
const PricingSection = lazy(() => import('./Components/landing/PricingSection'));
const Footer = lazy(() => import('./Components/landing/Footer'));

function App() {
  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans">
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

        {/* Dashboard Routes */}
        <Route path="/scanner-dashboard" element={<ScannerDashboard />} />
        <Route path="/scanner-waiting" element={<ScannerWaitingPage />} />
        <Route element={<DashboardLayout />}>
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
    </div>
  );
}

export default App;
