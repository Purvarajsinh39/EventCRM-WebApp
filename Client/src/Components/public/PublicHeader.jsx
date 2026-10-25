import React from 'react';
import { Link } from 'react-router-dom';

const PublicHeader = () => {
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 py-3 md:py-4 bg-[#FEF0D1]/80 backdrop-blur-md transition-all duration-300 border-b border-[#1F2328]/10">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center space-x-2">
        <span className="text-2xl font-bold text-[#1F2328] tracking-tight">
          Event<span className="text-[#F7A23B]">CRM</span>
        </span>
      </Link>

      {/* Navigation Links */}
      <div className="hidden md:flex items-center space-x-7 font-medium text-[#59636E] text-[15px]">
        <Link to="/" className="hover:text-[#1F2328] transition-colors">
          Home
        </Link>
        <Link to="/about" className="hover:text-[#1F2328] transition-colors">
          About Us
        </Link>
        <Link to="/contact" className="hover:text-[#1F2328] transition-colors">
          Contact
        </Link>
        <Link to="/help" className="hover:text-[#1F2328] transition-colors">
          Help
        </Link>
        <Link to="/privacy" className="hover:text-[#1F2328] transition-colors">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-[#1F2328] transition-colors">
          Terms
        </Link>
        <Link to="/api-docs" className="hover:text-[#1F2328] transition-colors text-[#F7A23B] font-semibold">
          API Docs
        </Link>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-6 font-medium text-[15px]">
        {isLoggedIn ? (
          <Link
            to="/dashboard"
            className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="text-[#59636E] hover:text-[#1F2328] transition-colors">
              Log in
            </Link>
            <Link
              to="/register"
              className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;
