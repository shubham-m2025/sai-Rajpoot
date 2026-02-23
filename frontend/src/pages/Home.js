import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ChefHat, Sparkles, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import MenuCard from '../components/MenuCard';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Seed data first
        await axios.post(`${API}/seed`);
        // Fetch menu items
        const response = await axios.get(`${API}/menu`);
        setFeaturedItems(response.data.slice(0, 8));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const features = [
    { icon: ChefHat, title: 'Pure Desi Ghee', desc: 'All sweets made with 100% pure desi ghee' },
    { icon: Sparkles, title: 'Fresh Daily', desc: 'Fresh preparation every day' },
    { icon: Truck, title: 'Fast Delivery', desc: 'Quick delivery to your doorstep' },
  ];

  const reviews = [
    { name: 'Rahul Sharma', rating: 5, text: 'Best sweets in Bhadohi! Laddu is amazing.' },
    { name: 'Priya Verma', rating: 5, text: 'The thali is excellent value. Highly recommend!' },
    { name: 'Amit Kumar', rating: 5, text: 'Authentic taste, just like homemade. Love it!' },
  ];

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ 
              backgroundImage: 'url(https://images.pexels.com/photos/29850004/pexels-photo-29850004.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2D1B1B]/90 via-[#2D1B1B]/70 to-transparent" />
        </div>

        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <motion.p 
              className="text-secondary font-accent text-2xl md:text-3xl mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Welcome to
            </motion.p>
            <motion.h1 
              className="font-heading text-5xl md:text-7xl text-white mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Sai Rajput
            </motion.h1>
            <motion.p 
              className="text-secondary font-heading text-2xl md:text-3xl mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Sweet & Restaurant
            </motion.p>
            <motion.p 
              className="text-white/80 text-lg md:text-xl font-body mb-8 max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Pure Desi Ghee Sweets & Delicious Food - Serving authentic Indian flavors with love and tradition.
            </motion.p>
            <motion.div 
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Link 
                to="/order"
                className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-primary-hover transition-colors shadow-lg hover:shadow-gold-glow"
                data-testid="hero-order-button"
              >
                Order Now
                <ArrowRight size={20} />
              </Link>
              <Link 
                to="/menu"
                className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-8 py-4 rounded-full font-bold text-lg hover:bg-secondary-hover transition-colors"
                data-testid="hero-menu-button"
              >
                View Menu
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="p-8 rounded-2xl bg-cream border-2 border-transparent hover:border-secondary transition-colors text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`feature-${index}`}
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon size={32} className="text-primary" />
                </div>
                <h3 className="font-heading text-xl text-text-primary mb-2">{feature.title}</h3>
                <p className="text-text-secondary font-body">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Items */}
      <section className="py-20 bg-cream">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              className="font-heading text-4xl md:text-5xl text-text-primary mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Our Specialties
            </motion.h2>
            <p className="text-text-secondary font-body text-lg max-w-2xl mx-auto">
              Explore our most loved sweets and dishes, made with authentic recipes and finest ingredients.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="featured-items">
              {featuredItems.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link 
              to="/menu"
              className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-bold hover:bg-primary-hover transition-colors"
              data-testid="view-all-menu"
            >
              View Full Menu
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-20 bg-[#2D1B1B]">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              className="font-heading text-4xl md:text-5xl text-white mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              What Our Customers Say
            </motion.h2>
            <p className="text-text-muted font-body text-lg">
              Trusted by thousands of happy customers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((review, index) => (
              <motion.div
                key={index}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`review-${index}`}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} size={20} className="fill-secondary text-secondary" />
                  ))}
                </div>
                <p className="text-white/80 font-body mb-6 italic">"{review.text}"</p>
                <p className="text-secondary font-bold">{review.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-hover">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 text-center">
          <motion.h2 
            className="font-heading text-4xl md:text-5xl text-white mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Ready to Order?
          </motion.h2>
          <motion.p 
            className="text-white/80 font-body text-lg mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Order your favorite sweets and food now. We deliver fresh and delicious items to your doorstep.
          </motion.p>
          <motion.div 
            className="flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link 
              to="/order"
              className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-full font-bold text-lg hover:bg-cream transition-colors"
              data-testid="cta-order-button"
            >
              Order Now
              <ArrowRight size={20} />
            </Link>
            <a 
              href="tel:+917376953597"
              className="inline-flex items-center gap-2 border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-primary transition-colors"
              data-testid="cta-call-button"
            >
              Call: +91 7376953597
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
