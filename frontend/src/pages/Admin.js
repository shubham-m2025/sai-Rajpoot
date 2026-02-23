import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Edit2, Trash2, Package, Menu as MenuIcon, Image, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Admin = () => {
  const { token, username, isAuthenticated, login, logout } = useAuth();
  const navigate = useNavigate();
  
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    name_hindi: '',
    price: '',
    category: 'sweets',
    description: '',
    image: '',
    available: true,
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'menu') {
        const response = await axios.get(`${API}/menu`);
        setMenuItems(response.data);
      } else if (activeTab === 'orders') {
        const response = await axios.get(`${API}/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(response.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        logout();
        toast.error('Session expired. Please login again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const response = await axios.post(`${API}/admin/login`, loginData);
      login(response.data.token, response.data.username);
      toast.success('Login successful!');
    } catch (error) {
      toast.error('Invalid credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      name_hindi: '',
      price: '',
      category: 'sweets',
      description: '',
      image: '',
      available: true,
    });
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      name_hindi: item.name_hindi || '',
      price: item.price.toString(),
      category: item.category,
      description: item.description || '',
      image: item.image || '',
      available: item.available,
    });
    setShowModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingItem) {
        await axios.put(`${API}/menu/${editingItem.id}`, itemData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Item updated successfully!');
      } else {
        await axios.post(`${API}/menu`, itemData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Item added successfully!');
      }
      
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save item');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      await axios.delete(`${API}/menu/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Item deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await axios.put(`${API}/orders/${orderId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Order status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4" data-testid="admin-login-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-card w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-heading text-2xl">SR</span>
            </div>
            <h1 className="font-heading text-2xl text-text-primary">Admin Login</h1>
            <p className="text-text-secondary font-body mt-2">Sign in to manage your restaurant</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6" data-testid="admin-login-form">
            <div>
              <Label htmlFor="username" className="text-text-primary font-medium mb-2 block">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                required
                className="border-cream-dark focus:border-primary"
                data-testid="admin-username-input"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-text-primary font-medium mb-2 block">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
                className="border-cream-dark focus:border-primary"
                data-testid="admin-password-input"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-primary text-white py-3 rounded-full font-bold hover:bg-primary-hover transition-colors disabled:opacity-50"
              data-testid="admin-login-button"
            >
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-text-secondary text-sm mt-6">
            Default: admin / admin123
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream" data-testid="admin-dashboard">
      {/* Header */}
      <header className="bg-[#2D1B1B] text-white py-4 px-6">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white font-heading text-lg">SR</span>
            </div>
            <div>
              <h1 className="font-heading text-xl">Admin Panel</h1>
              <p className="text-sm text-text-muted">Welcome, {username}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-colors"
            data-testid="admin-logout-button"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-cream-dark">
        <div className="container mx-auto">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'menu'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              data-testid="tab-menu"
            >
              <MenuIcon size={20} />
              Menu Items
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'orders'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              data-testid="tab-orders"
            >
              <Package size={20} />
              Orders
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'menu' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-heading text-2xl text-text-primary">Menu Items</h2>
              <button
                onClick={openAddModal}
                className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-bold hover:bg-primary-hover transition-colors"
                data-testid="add-menu-item-button"
              >
                <Plus size={20} />
                Add Item
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-32 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="menu-items-list">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl p-4 shadow-card flex gap-4"
                    data-testid={`admin-menu-item-${item.id}`}
                  >
                    <img
                      src={item.image || 'https://via.placeholder.com/80'}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-grow">
                      <h3 className="font-heading text-lg text-text-primary">{item.name}</h3>
                      <p className="text-text-secondary text-sm">{item.category}</p>
                      <p className="text-primary font-bold">₹{item.price}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {item.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 bg-cream rounded-lg hover:bg-cream-dark transition-colors"
                        data-testid={`edit-item-${item.id}`}
                      >
                        <Edit2 size={16} className="text-text-primary" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-2 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                        data-testid={`delete-item-${item.id}`}
                      >
                        <Trash2 size={16} className="text-red-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h2 className="font-heading text-2xl text-text-primary mb-6">Recent Orders</h2>
            
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-32 animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl">
                <Package size={48} className="text-text-muted mx-auto mb-4" />
                <p className="text-text-secondary">No orders yet</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="orders-list">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl p-6 shadow-card"
                    data-testid={`order-${order.id}`}
                  >
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <div>
                        <p className="font-heading text-lg text-text-primary">{order.customer_name}</p>
                        <p className="text-text-secondary">{order.customer_phone}</p>
                        {order.customer_address && (
                          <p className="text-text-secondary text-sm">{order.customer_address}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary text-xl">₹{order.total_amount}</p>
                        <p className="text-text-secondary text-sm capitalize">{order.order_type}</p>
                      </div>
                    </div>
                    
                    <div className="border-t border-cream-dark pt-4 mb-4">
                      <p className="text-sm text-text-secondary mb-2">Items:</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, index) => (
                          <span key={index} className="bg-cream px-3 py-1 rounded-full text-sm">
                            {item.name} x{item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleStatusChange(order.id, value)}
                      >
                        <SelectTrigger className="w-40" data-testid={`order-status-${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        order.status === 'preparing' ? 'bg-yellow-100 text-yellow-700' :
                        order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="menu-item-modal"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-heading text-xl text-text-primary">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-cream rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Item name"
                    data-testid="modal-name-input"
                  />
                </div>

                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Hindi Name</Label>
                  <Input
                    value={formData.name_hindi}
                    onChange={(e) => setFormData({ ...formData, name_hindi: e.target.value })}
                    placeholder="हिंदी नाम"
                    data-testid="modal-hindi-input"
                  />
                </div>

                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Price (₹) *</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    placeholder="Price"
                    min="0"
                    data-testid="modal-price-input"
                  />
                </div>

                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger data-testid="modal-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sweets">Sweets</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="fast_food">Fast Food</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Item description"
                    rows={2}
                    data-testid="modal-description-input"
                  />
                </div>

                <div>
                  <Label className="text-text-primary font-medium mb-2 block">Image URL</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://..."
                    data-testid="modal-image-input"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="available"
                    checked={formData.available}
                    onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                    className="accent-primary"
                    data-testid="modal-available-checkbox"
                  />
                  <Label htmlFor="available">Available for order</Label>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-full font-bold hover:bg-primary-hover transition-colors"
                  data-testid="modal-save-button"
                >
                  <Save size={20} />
                  {editingItem ? 'Update Item' : 'Add Item'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
