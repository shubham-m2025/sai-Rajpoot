import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';

const WhatsAppButton = () => {
  return (
    <motion.a
      href="https://wa.me/917376953597?text=Hi, I want to place an order"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors"
      data-testid="whatsapp-floating-button"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{ y: [0, -5, 0] }}
      transition={{ 
        y: { repeat: Infinity, duration: 2 },
        scale: { duration: 0.2 }
      }}
    >
      <FaWhatsapp size={28} className="text-white" />
    </motion.a>
  );
};

export default WhatsAppButton;
