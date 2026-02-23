import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, Mail } from 'lucide-react';
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-[#2D1B1B] text-white" data-testid="footer">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white font-heading text-2xl">SR</span>
              </div>
              <div>
                <h3 className="font-heading text-2xl text-white">Sai Rajput</h3>
                <p className="text-sm text-text-muted">Sweet & Restaurant</p>
              </div>
            </div>
            <p className="text-text-muted font-body leading-relaxed">
              Pure Desi Ghee Sweets & Delicious Food. Serving authentic Indian flavors since generations.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-xl text-secondary mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'About Us', 'Menu', 'Gallery', 'Contact'].map((item) => (
                <li key={item}>
                  <Link 
                    to={item === 'Home' ? '/' : `/${item.toLowerCase().replace(' ', '-')}`}
                    className="text-text-muted hover:text-secondary transition-colors font-body"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading text-xl text-secondary mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone size={20} className="text-secondary mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">+91 7376953597</p>
                  <p className="text-text-muted text-sm">Call for orders</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={20} className="text-secondary mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">Bhadohi</p>
                  <p className="text-text-muted text-sm">Uttar Pradesh, India</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock size={20} className="text-secondary mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">24 Hours</p>
                  <p className="text-text-muted text-sm">Open all day</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Social & WhatsApp */}
          <div>
            <h4 className="font-heading text-xl text-secondary mb-6">Connect With Us</h4>
            <div className="flex gap-4 mb-6">
              <a 
                href="https://wa.me/917376953597" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center hover:bg-green-700 transition-colors"
                data-testid="whatsapp-footer"
              >
                <FaWhatsapp size={24} />
              </a>
              <a 
                href="#" 
                className="w-12 h-12 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-colors"
              >
                <FaInstagram size={24} />
              </a>
              <a 
                href="#" 
                className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
              >
                <FaFacebook size={24} />
              </a>
            </div>
            <a 
              href="https://wa.me/917376953597?text=Hi, I want to place an order"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-full font-bold hover:bg-green-700 transition-colors"
              data-testid="whatsapp-order-footer"
            >
              <FaWhatsapp size={20} />
              Order on WhatsApp
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-12 pt-8 text-center">
          <p className="text-text-muted font-body">
            © {new Date().getFullYear()} Sai Rajput Sweet & Restaurant. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
