import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'sweets', label: 'Sweets' },
    { id: 'interior', label: 'Interior' },
    { id: 'kitchen', label: 'Kitchen' },
  ];

  // Default images if API returns empty
  const defaultImages = [
    { id: '1', url: 'https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=600', title: 'Jalebi & Sweets', category: 'sweets' },
    { id: '2', url: 'https://images.unsplash.com/photo-1590577976322-3d2d6e2130d5?w=600', title: 'Barfi Collection', category: 'sweets' },
    { id: '3', url: 'https://images.unsplash.com/photo-1666190077557-a80cbb0d5d49?w=600', title: 'Laddu Special', category: 'sweets' },
    { id: '4', url: 'https://images.unsplash.com/photo-1601303516534-127d79cc6dbe?w=600', title: 'Rasgulla', category: 'sweets' },
    { id: '5', url: 'https://images.pexels.com/photos/8818667/pexels-photo-8818667.jpeg?w=600', title: 'Special Thali', category: 'kitchen' },
    { id: '6', url: 'https://images.pexels.com/photos/29850004/pexels-photo-29850004.jpeg?w=600', title: 'Restaurant', category: 'interior' },
    { id: '7', url: 'https://images.pexels.com/photos/8887020/pexels-photo-8887020.jpeg?w=600', title: 'Kitchen Area', category: 'kitchen' },
    { id: '8', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600', title: 'Biryani', category: 'kitchen' },
  ];

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await axios.get(`${API}/gallery`);
        setImages(response.data.length > 0 ? response.data : defaultImages);
      } catch (error) {
        console.error('Error fetching gallery:', error);
        setImages(defaultImages);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const filteredImages = activeCategory === 'all' 
    ? images 
    : images.filter(img => img.category === activeCategory);

  return (
    <div className="min-h-screen" data-testid="gallery-page">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32">
        <div className="absolute inset-0 bg-[#2D1B1B]">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ 
              backgroundImage: 'url(https://images.pexels.com/photos/29850004/pexels-photo-29850004.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)',
            }}
          />
        </div>
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            className="font-heading text-4xl md:text-6xl text-white mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Gallery
          </motion.h1>
          <motion.p 
            className="text-white/80 font-body text-lg max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            A glimpse of our sweets, food, and restaurant
          </motion.p>
        </div>
      </section>

      {/* Gallery Section */}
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
                data-testid={`gallery-category-${category.id}`}
              >
                {category.label}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-64 animate-pulse" />
              ))}
            </div>
          ) : (
            <div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              data-testid="gallery-grid"
            >
              {filteredImages.map((image, index) => (
                <motion.div
                  key={image.id}
                  className="group relative rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  data-testid={`gallery-image-${image.id}`}
                >
                  <img 
                    src={image.url} 
                    alt={image.title}
                    className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-white font-heading text-lg">{image.title}</p>
                      <p className="text-white/70 text-sm capitalize">{image.category}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Gallery;
