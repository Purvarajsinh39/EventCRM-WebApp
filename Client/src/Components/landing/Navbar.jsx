import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 py-3 md:py-4 bg-[#FEF0D1]/80 backdrop-blur-md transition-all duration-300 opacity-0 animate-fade-in">
      {/* Logo */}
      <div className="flex items-center space-x-2">
        <span className="text-2xl font-bold text-[#1F2328] tracking-tight">Event<span className="text-[#F7A23B]">CRM</span></span>
      </div>

      {/* Links */}
      <div className="hidden md:flex items-center space-x-6 font-medium text-[#59636E] text-[15px]">
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="hover:text-[#1F2328] transition-colors"
        >
          Platform
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('event-types');
            if (el) {
              const offset = 80;
              const top = el.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }}
          className="hover:text-[#1F2328] transition-colors"
        >
          Event Types
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('how-it-works');
            if (el) {
              const offset = 80;
              const top = el.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }}
          className="hover:text-[#1F2328] transition-colors"
        >
          How it Works
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('features');
            if (el) {
              const offset = 80;
              const top = el.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }}
          className="hover:text-[#1F2328] transition-colors"
        >
          Features
        </button>
        <button
          onClick={() => {
            const el = document.getElementById('pricing');
            if (el) {
              const offset = 80;
              const top = el.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }}
          className="hover:text-[#1F2328] transition-colors"
        >
          Pricing
        </button>
        <Link to="/about" className="hover:text-[#1F2328] transition-colors">
          About
        </Link>
        <Link to="/contact" className="hover:text-[#1F2328] transition-colors">
          Contact
        </Link>
        <Link to="/api-docs" className="hover:text-[#1F2328] transition-colors text-[#F7A23B] font-semibold">
          API Docs
        </Link>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-6 font-medium text-[15px]">
        {isLoggedIn ? (
          <Link to="/dashboard" className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm">
            Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="text-[#59636E] hover:text-[#1F2328] transition-colors">Log in</Link>
            <Link to="/register" className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
