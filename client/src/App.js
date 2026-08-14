import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './Components/landing/Navbar';
import Hero from './Components/landing/Hero';

import LoginForm from './Components/auth/LoginForm';
import RegisterForm from './Components/auth/RegisterForm';
import ForgotPasswordForm from './Components/auth/ForgotPasswordForm';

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
      </Routes>
    </div>
  );
}

export default App;
