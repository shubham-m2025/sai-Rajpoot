import React from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const MenuCard = ({ item }) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(item);
    toast.success(`${item.name} added to cart!`, {
      icon: <ShoppingBag size={18} className="text-primary" />,
    });
  };

  return (
    <motion.div 
      className="group relative bg-white rounded-2xl shadow-card hover:shadow-card-hover border border-cream-dark overflow-hidden transition-all duration-300"
      data-testid={`menu-card-${item.id}`}
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={item.image || 'https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=400'} 
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {!item.available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Not Available</span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-bold shadow-gold-glow">
            ₹{item.price}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-2">
          <h3 className="font-heading text-xl text-text-primary">{item.name}</h3>
          {item.name_hindi && (
            <p className="text-text-secondary text-sm">{item.name_hindi}</p>
          )}
        </div>
        
        {item.description && (
          <p className="text-text-secondary text-sm font-body mb-4 line-clamp-2">
            {item.description}
          </p>
        )}

        <button
          onClick={handleAddToCart}
          disabled={!item.available}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-full font-bold transition-all ${
            item.available
              ? 'bg-primary text-white hover:bg-primary-hover shadow-lg hover:shadow-gold-glow'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
          data-testid={`add-to-cart-${item.id}`}
        >
          <Plus size={20} />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
};

export default MenuCard;
