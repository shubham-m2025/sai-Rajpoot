import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, ArrowLeft, Send } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Order = () => {
  const { cartItems, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();
  const [step, setStep] = useState(1); // 1: Cart, 2: Details
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    orderType: 'delivery',
    notes: '',
  });

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_address: formData.address,
        items: cartItems.map(item => ({
          menu_item_id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total_amount: getTotalPrice(),
        order_type: formData.orderType,
        notes: formData.notes,
      };

      await axios.post(`${API}/orders`, orderData);
      
      toast.success('Order placed successfully!');
      clearCart();
      setStep(1);
      setFormData({ name: '', phone: '', address: '', orderType: 'delivery', notes: '' });
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppOrder = () => {
    const itemsList = cartItems
      .map(item => `${item.name} x${item.quantity} - ₹${item.price * item.quantity}`)
      .join('%0A');
    const message = `New Order:%0A%0A${itemsList}%0A%0ATotal: ₹${getTotalPrice()}%0A%0AName: ${formData.name}%0APhone: ${formData.phone}%0AAddress: ${formData.address}%0ANotes: ${formData.notes}`;
    window.open(`https://wa.me/917376953597?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-cream" data-testid="order-page">
      {/* Hero Section */}
      <section className="relative py-20 md:py-24">
        <div className="absolute inset-0 bg-[#2D1B1B]" />
        <div className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            className="font-heading text-4xl md:text-5xl text-white mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {step === 1 ? 'Your Cart' : 'Order Details'}
          </motion.h1>
        </div>
      </section>

      {/* Cart/Order Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          {cartItems.length === 0 && step === 1 ? (
            <motion.div 
              className="text-center py-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ShoppingBag size={64} className="text-text-muted mx-auto mb-6" />
              <h2 className="font-heading text-2xl text-text-primary mb-4">Your cart is empty</h2>
              <p className="text-text-secondary font-body mb-8">Add some delicious items from our menu!</p>
              <Link 
                to="/menu"
                className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-bold hover:bg-primary-hover transition-colors"
                data-testid="browse-menu-button"
              >
                Browse Menu
              </Link>
            </motion.div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {step === 1 ? (
                // Cart View
                <div>
                  <div className="bg-white rounded-2xl shadow-card overflow-hidden mb-6">
                    <AnimatePresence>
                      {cartItems.map((item) => (
                        <motion.div
                          key={item.id}
                          className="flex items-center gap-4 p-4 border-b border-cream-dark last:border-0"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          data-testid={`cart-item-${item.id}`}
                        >
                          <img 
                            src={item.image || 'https://images.unsplash.com/photo-1695568181363-af5c78f4d059?w=100'} 
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-xl"
                          />
                          <div className="flex-grow">
                            <h3 className="font-heading text-lg text-text-primary">{item.name}</h3>
                            <p className="text-text-secondary font-body">₹{item.price} each</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 bg-cream rounded-full flex items-center justify-center hover:bg-cream-dark transition-colors"
                              data-testid={`decrease-${item.id}`}
                            >
                              <Minus size={16} />
                            </button>
                            <span className="font-bold text-text-primary w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 bg-cream rounded-full flex items-center justify-center hover:bg-cream-dark transition-colors"
                              data-testid={`increase-${item.id}`}
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <p className="font-bold text-primary w-24 text-right">
                            ₹{item.price * item.quantity}
                          </p>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                            data-testid={`remove-${item.id}`}
                          >
                            <Trash2 size={20} />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Total */}
                  <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="font-heading text-xl text-text-primary">Total Amount</span>
                      <span className="font-heading text-2xl text-primary">₹{getTotalPrice()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link 
                      to="/menu"
                      className="flex-1 flex items-center justify-center gap-2 border-2 border-primary text-primary py-4 rounded-full font-bold hover:bg-primary hover:text-white transition-colors"
                      data-testid="continue-shopping"
                    >
                      <ArrowLeft size={20} />
                      Continue Shopping
                    </Link>
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-4 rounded-full font-bold hover:bg-primary-hover transition-colors"
                      data-testid="proceed-to-checkout"
                    >
                      Proceed to Order
                    </button>
                  </div>
                </div>
              ) : (
                // Order Details Form
                <div>
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 text-primary font-medium mb-6 hover:underline"
                    data-testid="back-to-cart"
                  >
                    <ArrowLeft size={20} />
                    Back to Cart
                  </button>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Order Form */}
                    <div className="bg-white p-8 rounded-2xl shadow-card">
                      <h3 className="font-heading text-2xl text-text-primary mb-6">Your Details</h3>
                      
                      <form onSubmit={handleOrderSubmit} className="space-y-6" data-testid="order-form">
                        <div>
                          <Label htmlFor="name" className="text-text-primary font-medium mb-2 block">
                            Full Name *
                          </Label>
                          <Input
                            id="name"
                            type="text"
                            placeholder="Enter your name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            className="border-cream-dark focus:border-primary"
                            data-testid="order-name-input"
                          />
                        </div>

                        <div>
                          <Label htmlFor="phone" className="text-text-primary font-medium mb-2 block">
                            Phone Number *
                          </Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="Enter your phone number"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                            className="border-cream-dark focus:border-primary"
                            data-testid="order-phone-input"
                          />
                        </div>

                        <div>
                          <Label className="text-text-primary font-medium mb-3 block">
                            Order Type
                          </Label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="orderType"
                                value="delivery"
                                checked={formData.orderType === 'delivery'}
                                onChange={(e) => setFormData({ ...formData, orderType: e.target.value })}
                                className="accent-primary"
                              />
                              <span className="font-body">Delivery</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="orderType"
                                value="pickup"
                                checked={formData.orderType === 'pickup'}
                                onChange={(e) => setFormData({ ...formData, orderType: e.target.value })}
                                className="accent-primary"
                              />
                              <span className="font-body">Pickup</span>
                            </label>
                          </div>
                        </div>

                        {formData.orderType === 'delivery' && (
                          <div>
                            <Label htmlFor="address" className="text-text-primary font-medium mb-2 block">
                              Delivery Address *
                            </Label>
                            <Textarea
                              id="address"
                              placeholder="Enter your full address"
                              value={formData.address}
                              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                              required={formData.orderType === 'delivery'}
                              rows={3}
                              className="border-cream-dark focus:border-primary resize-none"
                              data-testid="order-address-input"
                            />
                          </div>
                        )}

                        <div>
                          <Label htmlFor="notes" className="text-text-primary font-medium mb-2 block">
                            Special Instructions (Optional)
                          </Label>
                          <Textarea
                            id="notes"
                            placeholder="Any special requests..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={2}
                            className="border-cream-dark focus:border-primary resize-none"
                            data-testid="order-notes-input"
                          />
                        </div>

                        <div className="flex flex-col gap-3">
                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-primary text-white py-4 rounded-full font-bold hover:bg-primary-hover transition-colors disabled:opacity-50"
                            data-testid="place-order-button"
                          >
                            {loading ? 'Placing Order...' : (
                              <>
                                <Send size={20} />
                                Place Order
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={handleWhatsAppOrder}
                            disabled={!formData.name || !formData.phone}
                            className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-4 rounded-full font-bold hover:bg-green-600 transition-colors disabled:opacity-50"
                            data-testid="whatsapp-order-button"
                          >
                            <FaWhatsapp size={20} />
                            Order via WhatsApp
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white p-8 rounded-2xl shadow-card h-fit">
                      <h3 className="font-heading text-2xl text-text-primary mb-6">Order Summary</h3>
                      
                      <div className="space-y-4 mb-6">
                        {cartItems.map((item) => (
                          <div key={item.id} className="flex justify-between items-center">
                            <span className="text-text-secondary font-body">
                              {item.name} x{item.quantity}
                            </span>
                            <span className="font-bold text-text-primary">
                              ₹{item.price * item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-cream-dark pt-4">
                        <div className="flex justify-between items-center">
                          <span className="font-heading text-xl text-text-primary">Total</span>
                          <span className="font-heading text-2xl text-primary">₹{getTotalPrice()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Order;
