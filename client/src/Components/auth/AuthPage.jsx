import React from 'react';
import loginBg from '../../assets/Login_bg.webp';

const AuthPage = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-[#FEF0D1] flex items-center justify-center p-4">
      <div className="w-full max-w-[1100px] bg-[#202328] rounded-[20px] overflow-hidden shadow-2xl flex flex-col lg:flex-row lg:min-h-[620px]">
        {/* LEFT COLUMN - ILLUSTRATION */}
        {/* Hidden on mobile, takes 50% width on desktop */}
        <div className="hidden lg:flex lg:w-1/2 bg-[#fdf5e2] items-center justify-center border-r border-[#171a1d]/10 relative p-8 overflow-hidden">
          <img 
            src={loginBg} 
            alt="Authentication background" 
            className="w-full h-full object-contain relative z-10"
          />
          {/* Background Fade Overlay */}
          <div className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_20%,_#fdf5e2_70%)]"></div>
        </div>

        {/* RIGHT COLUMN - AUTHENTICATION FORM */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
          <div className="w-full max-w-[400px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
