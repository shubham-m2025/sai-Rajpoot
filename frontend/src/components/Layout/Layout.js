import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppButton from './WhatsAppButton';
import { Toaster } from 'sonner';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />
      <main className="flex-grow pt-20">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#FFF8F0',
            color: '#4A1C17',
            border: '1px solid #F5E6D3',
          },
        }}
      />
    </div>
  );
};

export default Layout;
