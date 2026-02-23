import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import MenuCard from '../components/MenuCard';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Menu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'sweets', label: 'Sweets' },
    { id: 'food', label: 'Food' },
    { id: 'fast_food', label: 'Fast Food' },
  ];

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await axios.get(`${API}/menu`);
        setMenuItems(response.data);
      } catch (error) {
        console.error('Error fetching menu:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen" data-testid="menu-page">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32">
        <div className="absolute inset-0 bg-[#2D1B1B]">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ 
              backgroundImage: 'url(https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=1200)',
            }}
          />
        </div>
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            className="font-heading text-4xl md:text-6xl text-white mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Our Menu
          </motion.h1>
          <motion.p 
            className="text-white/80 font-body text-lg max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Explore our delicious sweets and mouth-watering dishes
          </motion.p>
        </div>
      </section>

      {/* Menu Section */}
      <section className="py-16 bg-cream">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-6 py-3 rounded-full font-bold transition-all ${
                  activeCategory === category.id
                    ? 'bg-primary text-white shadow-lg'
                    : 'bg-white text-text-primary hover:bg-cream-dark'
                }`}
                data-testid={`category-${category.id}`}
              >
                {category.label}
              </button>
            ))}
          </div>

          {/* Category Title */}
          {activeCategory !== 'all' && (
            <motion.h2 
              className="font-heading text-3xl text-text-primary text-center mb-8"
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {categories.find(c => c.id === activeCategory)?.label}
            </motion.h2>
          )}

          {/* Menu Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-text-secondary font-body text-lg">No items found in this category.</p>
            </div>
          ) : (
            <div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              data-testid="menu-items-grid"
            >
              {filteredItems.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 text-center">
          <p className="text-text-secondary font-body">
            <span className="text-primary font-bold">Note:</span> Prices may vary. All sweets are made with pure desi ghee.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Menu;
