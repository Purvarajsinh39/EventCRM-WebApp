import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './Components/landing/Navbar';
import Hero from './Components/landing/Hero';

// Lazy load components that are below the fold
const EventTypesSection = lazy(() => import('./Components/landing/EventTypesSection'));

function App() {
  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans">
      <Navbar />
      <Routes>
        <Route path="/" element={
          <>
            <Hero />
            <Suspense fallback={<div className="w-full h-32 flex items-center justify-center bg-[#FEF0D1]"></div>}>
              <EventTypesSection />
            </Suspense>
          </>
        } />
      </Routes>
    </div>
  );
}

export default App;
