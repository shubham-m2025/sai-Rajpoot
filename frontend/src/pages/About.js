import React from 'react';
import { Award, Heart, Users, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const About = () => {
  const specialties = [
    { icon: Award, title: 'Desi Ghee Sweets', desc: 'All our sweets are made with 100% pure desi ghee for authentic taste.' },
    { icon: Heart, title: 'Fresh & Hygienic', desc: 'We maintain highest standards of hygiene and freshness.' },
    { icon: Users, title: 'Party & Bulk Orders', desc: 'Special packages for weddings, parties and bulk orders.' },
    { icon: Clock, title: '24 Hours Service', desc: 'We are open 24 hours to serve you anytime.' },
  ];

  return (
    <div className="min-h-screen" data-testid="about-page">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32">
        <div className="absolute inset-0 bg-[#2D1B1B]">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ 
              backgroundImage: 'url(https://images.pexels.com/photos/8887020/pexels-photo-8887020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)',
            }}
          />
        </div>
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            className="font-heading text-4xl md:text-6xl text-white mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            About Us
          </motion.h1>
          <motion.p 
            className="text-white/80 font-body text-lg max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            A legacy of taste, tradition, and trust since generations
          </motion.p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-cream">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-secondary font-accent text-2xl mb-4">Our Story</p>
              <h2 className="font-heading text-3xl md:text-4xl text-text-primary mb-6">
                A Tradition of Excellence
              </h2>
              <div className="space-y-4 text-text-secondary font-body leading-relaxed">
                <p>
                  Sai Rajput Sweet & Restaurant has been serving the people of Bhadohi with authentic Indian sweets and delicious food for many years. What started as a small sweet shop has now grown into a beloved establishment known for quality and taste.
                </p>
                <p>
                  Our recipes have been passed down through generations, preserving the authentic flavors that our customers love. We use only the finest ingredients, including pure desi ghee in all our sweets, ensuring every bite is a taste of tradition.
                </p>
                <p>
                  From traditional sweets like Laddu, Barfi, and Jalebi to mouth-watering dishes like Paneer Sabji, Biryani, and our famous Thali - we take pride in every item we serve. Our commitment to quality and hygiene has earned us the trust of thousands of families.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img 
                src="https://images.pexels.com/photos/8887020/pexels-photo-8887020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" 
                alt="Our Kitchen"
                className="rounded-2xl shadow-card"
              />
              <div className="absolute -bottom-6 -left-6 bg-secondary text-secondary-foreground p-6 rounded-2xl shadow-lg">
                <p className="font-heading text-3xl">Open</p>
                <p className="font-body">24 Hours</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              className="font-heading text-3xl md:text-4xl text-text-primary mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Our Specialties
            </motion.h2>
            <p className="text-text-secondary font-body text-lg">
              What makes us special
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {specialties.map((item, index) => (
              <motion.div
                key={item.title}
                className="bg-cream p-8 rounded-2xl border-2 border-transparent hover:border-secondary transition-colors text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`specialty-${index}`}
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon size={32} className="text-primary" />
                </div>
                <h3 className="font-heading text-xl text-text-primary mb-3">{item.title}</h3>
                <p className="text-text-secondary font-body">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-[#2D1B1B]">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="font-heading text-5xl text-secondary mb-2">10+</p>
              <p className="text-white font-body">Years of Excellence</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <p className="font-heading text-5xl text-secondary mb-2">50+</p>
              <p className="text-white font-body">Menu Items</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <p className="font-heading text-5xl text-secondary mb-2">10K+</p>
              <p className="text-white font-body">Happy Customers</p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
