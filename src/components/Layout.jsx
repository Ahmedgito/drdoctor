import React from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Header from './Header';

// Dynamically import the Orb component with SSR disabled
const Orb = dynamic(() => import('./Bg'), {
  ssr: false,
});

const Layout = ({ children}) => {
  return (
    <div className="h-screen flex flex-col relative">
      {/* Full-screen Orb Background */}
      <div className="absolute inset-0 mt-10 w-full h-full">
        <Orb
          hoverIntensity={0.5}
          rotateOnHover={true}
          hue={0}
          forceHoverState={false}
        />
      </div>
      
      <div className="relative z-10">
        <Header/>
        
        {/* Main Content */}
        <main className="flex-grow container mx-auto px-4 py-8">
          {children}
        </main>

      </div>
    </div>
  );
};

export default Layout;
