import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  LogOut, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  ExternalLink, 
  Search, 
  CheckCircle, 
  AlertTriangle,
  Plus,
  Edit3,
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon,
  Sliders,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Eye,
  EyeOff,
  Trash2,
  Truck,
  Calendar,
  CreditCard,
  Lock,
  FileText,
  Download,
  MessageSquare
} from 'lucide-react';
import { ADMIN_AUTH_KEY } from './ProtectedRoute';
import { getStoredProducts, saveStoredProducts, resetStoredProducts } from '../../utils/productStorage';
import { getStoredBanners, saveStoredBanners, resetStoredBanners } from '../../utils/bannerStorage';
import { getStoredOrders, saveStoredOrders, createStoredOrder, updateStoredOrder, deleteStoredOrder } from '../../utils/orderStorage';
import { getStoredCategories, addCategory, CATEGORIES_UPDATED_EVENT } from '../../utils/categoryStorage';
import EditProductModal from './EditProductModal';
import EditBannerModal from './EditBannerModal';
import EditOrderModal from './EditOrderModal';
import CreateManualOrderModal from './CreateManualOrderModal';
import SupportInbox from './SupportInbox';
import AutoScrollBanner from '../AutoScrollBanner';
import { generateReceiptPdf } from '../../utils/receiptPdfGenerator';
import { getConversations } from '../../services/chatApi';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'products';

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'products') {
        next.delete('tab');
      } else {
        next.set('tab', tab);
      }
      return next;
    });
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [totalChatUnread, setTotalChatUnread] = useState(0);

  // Load initial unread support message count
  useEffect(() => {
    getConversations({ role: 'admin' })
      .then((data) => {
        if (typeof data?.totalUnread === 'number') {
          setTotalChatUnread(data.totalUnread);
        }
      })
      .catch(() => {});
  }, []);
  
  // Categories from persistent storage
  const [categories, setCategories] = useState(getStoredCategories);

  useEffect(() => {
    const handleCatsUpdated = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setCategories(e.detail);
      } else {
        setCategories(getStoredCategories());
      }
    };
    window.addEventListener(CATEGORIES_UPDATED_EVENT, handleCatsUpdated);
    return () => window.removeEventListener(CATEGORIES_UPDATED_EVENT, handleCatsUpdated);
  }, []);
  
  // Products loaded from persistent storage
  const [productsList, setProductsList] = useState(getStoredProducts);
  
  // Banners loaded from persistent storage
  const [bannersList, setBannersList] = useState(getStoredBanners);

  // Orders loaded from persistent storage
  const [ordersList, setOrdersList] = useState(getStoredOrders);
  
  // Product Modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Banner Modal state
  const [editingBanner, setEditingBanner] = useState(null);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);

  // Order Modal state
  const [editingOrder, setEditingOrder] = useState(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isManualOrderModalOpen, setIsManualOrderModalOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleManualOrderCreated = (newOrder) => {
    setOrdersList(getStoredOrders());
    showToast(`Custom Receipt created & downloaded for Order #${newOrder.id}!`);
  };

  // Synchronize when storage updates
  useEffect(() => {
    const handleProductsUpdate = (e) => {
      if (e.detail) {
        setProductsList(e.detail);
      }
    };
    const handleBannersUpdate = (e) => {
      if (e.detail) {
        setBannersList(e.detail);
      }
    };

    const handleOrdersUpdate = (e) => {
      if (e.detail) {
        setOrdersList(e.detail);
      }
    };

    window.addEventListener('silk_products_updated', handleProductsUpdate);
    window.addEventListener('silk_banners_updated', handleBannersUpdate);
    window.addEventListener('silk_orders_updated', handleOrdersUpdate);

    return () => {
      window.removeEventListener('silk_products_updated', handleProductsUpdate);
      window.removeEventListener('silk_banners_updated', handleBannersUpdate);
      window.removeEventListener('silk_orders_updated', handleOrdersUpdate);
    };
  }, []);

  // Order Handlers
  const handleOpenAddOrder = () => {
    setEditingOrder(null);
    setIsOrderModalOpen(true);
  };

  const handleOpenEditOrder = (ord) => {
    setEditingOrder(ord);
    setIsOrderModalOpen(true);
  };

  const handleSaveOrder = (orderData) => {
    if (editingOrder) {
      updateStoredOrder(orderData.id, orderData);
      showToast(`Order #${orderData.id} updated successfully!`);
    } else {
      const created = createStoredOrder(orderData);
      showToast(`Order #${created.id} created successfully!`);
    }
  };

  const handleDeleteOrder = (orderId) => {
    deleteStoredOrder(orderId);
    showToast(`Order #${orderId} deleted.`);
  };

  // Handler for Logout
  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    navigate('/admin/login', { replace: true });
  };

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  // Toggle Sold Out status directly from the table row
  const handleToggleSoldOut = (productId) => {
    setProductsList((prev) => {
      const updated = prev.map((p) => {
        if (p.id === productId) {
          const currentlySoldOut = Boolean(p.isSoldOut || p.stockStatus === 'Out of Stock');
          const nextState = !currentlySoldOut;
          return {
            ...p,
            isSoldOut: nextState,
            stockStatus: nextState ? 'Out of Stock' : 'In Stock'
          };
        }
        return p;
      });
      saveStoredProducts(updated);
      const target = prev.find(p => p.id === productId);
      const isNowSoldOut = !(target?.isSoldOut || target?.stockStatus === 'Out of Stock');
      showToast(`"${target?.name}" marked as ${isNowSoldOut ? 'Sold Out' : 'In Stock'}`);
      return updated;
    });
  };

  // Open Edit Modal for a specific product
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  // Open Modal to create a brand new product
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  // Save product changes (Edit or Create)
  const handleSaveProduct = (updatedProduct) => {
    setProductsList((prev) => {
      const existsIndex = prev.findIndex((p) => p.id === updatedProduct.id);
      let updated;
      if (existsIndex > -1) {
        // Edit existing
        updated = [...prev];
        updated[existsIndex] = { ...prev[existsIndex], ...updatedProduct };
        showToast(`Updated "${updatedProduct.name}" successfully!`);
      } else {
        // Add new
        updated = [updatedProduct, ...prev];
        showToast(`Added new post "${updatedProduct.name}" to catalog!`);
      }
      saveStoredProducts(updated);
      return updated;
    });
  };

  // Delete product
  const handleDeleteProduct = (productId) => {
    setProductsList((prev) => {
      const updated = prev.filter((p) => p.id !== productId);
      saveStoredProducts(updated);
      showToast("Product post deleted.");
      return updated;
    });
  };

  // Reset to default
  const handleResetCatalog = () => {
    if (confirm("Reset all catalog posts to factory default? Any custom edits will be reverted.")) {
      const defaults = resetStoredProducts();
      setProductsList(defaults);
      showToast("Catalog reset to defaults.");
    }
  };

  // Banner Showcase Handlers
  const handleOpenAddBanner = () => {
    setEditingBanner(null);
    setIsBannerModalOpen(true);
  };

  const handleOpenEditBanner = (banner) => {
    setEditingBanner(banner);
    setIsBannerModalOpen(true);
  };

  const handleSaveBanner = (updatedBanner) => {
    setBannersList((prev) => {
      const existsIndex = prev.findIndex((b) => b.id === updatedBanner.id);
      let updated;
      if (existsIndex > -1) {
        updated = [...prev];
        updated[existsIndex] = { ...prev[existsIndex], ...updatedBanner };
        showToast(`Updated banner "${updatedBanner.title || 'Slide'}" successfully!`);
      } else {
        updated = [updatedBanner, ...prev];
        showToast("Added new banner image to showcase!");
      }
      saveStoredBanners(updated);
      return updated;
    });
  };

  const handleDeleteBanner = (bannerId) => {
    setBannersList((prev) => {
      const updated = prev.filter((b) => b.id !== bannerId);
      saveStoredBanners(updated);
      showToast("Banner slide removed from showcase.");
      return updated;
    });
  };

  const handleToggleBannerActive = (bannerId) => {
    setBannersList((prev) => {
      const updated = prev.map((b) => {
        if (b.id === bannerId) {
          const nextActive = b.isActive === false ? true : false;
          showToast(nextActive ? "Banner slide enabled in showcase!" : "Banner slide hidden.");
          return { ...b, isActive: nextActive };
        }
        return b;
      });
      saveStoredBanners(updated);
      return updated;
    });
  };

  const handleMoveBanner = (index, direction) => {
    setBannersList((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      saveStoredBanners(copy);
      showToast("Banner sequence order updated.");
      return copy;
    });
  };

  const handleResetBanners = () => {
    if (confirm("Reset banner slideshow to factory default? Any custom uploaded images will be reset.")) {
      const defaults = resetStoredBanners();
      setBannersList(defaults);
      showToast("Banner showcase reset to defaults.");
    }
  };

  // Filter products by category & search
  const filteredProducts = productsList.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FFF2DF] text-[#2C1810] flex flex-col font-sans selection:bg-[#5B1421] selection:text-[#FFF2DF]">
      
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-[#FFF2DF]/95 backdrop-blur-md border-b border-[#DFC8A8] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            
            {/* Left: Brand & Admin Indicator */}
            <div className="flex items-center gap-3">
              <img
                src={`${import.meta.env.BASE_URL}logo.jpeg`}
                alt="Silk Somvar"
                className="h-10 w-auto object-contain rounded-lg shadow-sm"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#5B1421] leading-none">
                    SILK SOMVAR
                  </span>
                  <span className="text-[10px] font-bold tracking-widest uppercase bg-[#5B1421] text-[#D4AF37] px-2 py-0.5 rounded-full border border-[#D4AF37]/50">
                    Admin Portal
                  </span>
                </div>
                <span className="text-[12px] font-bold tracking-[0.18em] uppercase text-[#8C6D58] block mt-0.5">
                  AND HANDYCRAFTS
                </span>
              </div>
            </div>

            {/* Right: Storefront Link & Logout Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#FFFAF3] text-[#5B1421] border border-[#DFC8A8] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
                title="Return to Live Storefront"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#5B1421]" />
                <span>← Storefront</span>
              </button>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-full bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] border border-[#D4AF37]/50 shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                title="Log out of admin session"
              >
                <LogOut className="w-4 h-4 text-[#D4AF37]" />
                <span>Logout</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* Welcome & Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#5B1421]">
              Artisan Boutique Overview
            </h1>
            <p className="text-sm text-[#5D4638] mt-1">
              Manage product posts, pricing, stock availability, and incoming orders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            {/* Create Custom Receipt Button (Prominently accessible from entire admin dashboard) */}
            <button
              onClick={() => setIsManualOrderModalOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] border border-[#D4AF37]/50 shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              title="Create a custom receipt (.PDF)"
            >
              <FileText className="w-4 h-4 text-[#D4AF37]" />
              <span>+ Create Custom Receipt</span>
            </button>

            <button
              onClick={handleResetCatalog}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#FFF2DF] hover:bg-[#F5E4CB] text-[#5B1421] border border-[#DFC8A8] transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Reset products to initial mock data"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8C6D58]" />
              <span className="hidden sm:inline">Reset Catalog</span>
            </button>

            {/* Add New Product Post Button */}
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#FFF2DF] hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] border border-[#DFC8A8] shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          
          <div className="bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D58]">
                Gross Revenue
              </span>
              <div className="p-2 rounded-xl bg-[#F5E4CB] text-[#5B1421]">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-2xl font-bold text-[#5B1421]">
              ৳ 684,500
            </div>
            <div className="mt-2 text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
              <span>↑ +18.4%</span>
              <span className="text-[#8C6D58] font-normal">vs last month</span>
            </div>
          </div>

          <div className="bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D58]">
                Active Orders
              </span>
              <div className="p-2 rounded-xl bg-[#F5E4CB] text-[#5B1421]">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-2xl font-bold text-[#5B1421]">
              34 Orders
            </div>
            <div className="mt-2 text-[11px] text-[#8C6D58]">
              8 pending courier dispatch
            </div>
          </div>

          <div className="bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D58]">
                Live Catalog
              </span>
              <div className="p-2 rounded-xl bg-[#F5E4CB] text-[#5B1421]">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div className="font-serif text-2xl font-bold text-[#5B1421]">
              {productsList.length} Items
            </div>
            <div className="mt-2 text-[11px] text-[#8C6D58]">
              Across {categories.length} authentic departments
            </div>
          </div>

        </div>

        {/* Section Tabs */}
        <div className="flex border-b border-[#DFC8A8] mb-6">
          <button
            onClick={() => handleTabChange('products')}
            className={`pb-3 px-4 text-sm font-serif font-bold tracking-wider transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'border-b-2 border-[#5B1421] text-[#5B1421]'
                : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            Product Catalog ({productsList.length})
          </button>
          <button
            onClick={() => handleTabChange('orders')}
            className={`pb-3 px-4 text-sm font-serif font-bold tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'border-b-2 border-[#5B1421] text-[#5B1421]'
                : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            <Truck className="w-4 h-4 text-[#D4AF37]" />
            <span>Customer Orders ({ordersList.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('banners')}
            className={`pb-3 px-4 text-sm font-serif font-bold tracking-wider transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'banners'
                ? 'border-b-2 border-[#5B1421] text-[#5B1421]'
                : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
            <span>Showcase Banners ({bannersList.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('support')}
            className={`pb-3 px-4 text-sm font-serif font-bold tracking-wider transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'support'
                ? 'border-b-2 border-[#5B1421] text-[#5B1421]'
                : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
            <span>Support Inbox</span>
            {totalChatUnread > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#5B1421] text-[#FFF2DF] text-[10px] font-bold font-mono animate-pulse shadow">
                {totalChatUnread} new
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: Product Catalog Table */}
        {activeTab === 'products' && (
          <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-sm overflow-hidden">
            
            {/* Filter & Search Bar */}
            <div className="p-5 border-b border-[#DFC8A8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by product name..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                {['All', ...categories].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-[#5B1421] text-[#FFF2DF] border-[#5B1421]'
                        : 'bg-[#FFF2DF] text-[#430E18] border-[#DFC8A8] hover:border-[#5B1421]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

            </div>

            {/* Products Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5E4CB]/50 border-b border-[#DFC8A8] text-[11px] font-bold uppercase tracking-wider text-[#5B1421]">
                    <th className="py-3.5 px-4">Item</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Stock Status (Toggle)</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFC8A8]/50 text-xs">
                  {filteredProducts.map((prod) => {
                    const isSoldOut = Boolean(prod.isSoldOut || prod.stockStatus === 'Out of Stock');
                    return (
                      <tr key={prod.id} className="hover:bg-[#FFF2DF]/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative flex-shrink-0">
                              <img
                                src={prod.image || (Array.isArray(prod.images) ? prod.images[0] : '')}
                                alt={prod.name}
                                className={`w-10 h-12 object-cover rounded-md bg-[#F5E4CB] border border-[#DFC8A8] ${isSoldOut ? 'opacity-60' : ''}`}
                              />
                              {Array.isArray(prod.images) && prod.images.length > 1 && (
                                <span 
                                  title={`${prod.images.length} photos uploaded`}
                                  className="absolute -bottom-1 -right-1 bg-[#5B1421] text-[#D4AF37] text-[9px] font-bold px-1.5 py-0.2 rounded-full border border-[#D4AF37]/50 shadow"
                                >
                                  {prod.images.length}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="font-serif font-bold text-[#2C1810] flex items-center gap-2">
                                <span>{prod.name}</span>
                                {Array.isArray(prod.images) && prod.images.length > 1 && (
                                  <span className="text-[9px] font-bold text-[#5B1421] bg-[#F5E4CB] px-1.5 py-0.5 rounded border border-[#DFC8A8]">
                                    {prod.images.length} photos
                                  </span>
                                )}
                                {isSoldOut && (
                                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300">
                                    Sold Out
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#8C6D58] line-clamp-1 max-w-xs">
                                {prod.description}
                              </div>
                              <div className="text-[10px] text-[#5B1421] font-medium mt-1 flex items-center gap-1.5">
                                <span className="text-[#8C6D58] font-bold">Options:</span>
                                <span className="bg-[#FFF2DF] px-1.5 py-0.5 rounded border border-[#DFC8A8]/60 text-[10px] font-semibold text-[#5B1421] max-w-[220px] truncate">
                                  {prod.options || (Array.isArray(prod.sizes) ? prod.sizes.join(', ') : (prod.category === 'Saree' ? 'Standard 5.5m + Blouse Piece' : 'Free Size'))}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#5B1421]">
                            {prod.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-serif font-bold text-[#5B1421]">
                          {formatPrice(prod.price)}
                        </td>
                        <td className="py-3 px-4">
                          {/* Live Interactive Sold Out Toggle Switch */}
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleSoldOut(prod.id)}
                              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                isSoldOut ? 'bg-[#5B1421]' : 'bg-emerald-600'
                              }`}
                              role="switch"
                              aria-checked={isSoldOut}
                              title={isSoldOut ? "Currently Sold Out — Click to mark In Stock" : "Currently In Stock — Click to mark Sold Out"}
                            >
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  isSoldOut ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            <span className={`text-[11px] font-bold select-none tracking-wide ${
                              isSoldOut ? 'text-[#8A1E34]' : 'text-emerald-800'
                            }`}>
                              {isSoldOut ? 'Sold Out' : 'In Stock'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {/* REAL EDIT BUTTON: Opens the Edit Product Modal */}
                          <button
                            onClick={() => handleOpenEdit(prod)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] text-xs font-semibold shadow-sm transition-all hover:scale-105 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* Tab 2: Customer Orders Table with Full Management */}
        {activeTab === 'orders' && (
          <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-sm overflow-hidden">
            
            {/* Header Control Bar */}
            <div className="p-5 border-b border-[#DFC8A8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearchTerm}
                  onChange={(e) => setOrderSearchTerm(e.target.value)}
                  placeholder="Filter by Order ID, customer, description, or status..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-[#8C6D58] hidden sm:inline">Showing <strong className="text-[#5B1421]">{ordersList.length}</strong> customer orders</span>
                <button
                  onClick={() => setIsManualOrderModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] text-xs font-semibold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer flex-shrink-0"
                  title="Create a custom receipt (.PDF)"
                >
                  <FileText className="w-4 h-4 text-[#D4AF37]" />
                  <span>+ Create Custom Receipt</span>
                </button>
              </div>
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F5E4CB]/50 border-b border-[#DFC8A8] text-[11px] font-bold uppercase tracking-wider text-[#5B1421]">
                    <th className="py-3.5 px-4">Order ID (Auto)</th>
                    <th className="py-3.5 px-4">Purchase Date</th>
                    <th className="py-3.5 px-4">Patron & Contact</th>
                    <th className="py-3.5 px-4">Description & Items</th>
                    <th className="py-3.5 px-4">Payment Method & Status</th>
                    <th className="py-3.5 px-4">Delivery Status</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-4 text-center">Receipt (.PDF)</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFC8A8]/50 text-xs">
                  {ordersList
                    .filter((ord) => {
                      const q = orderSearchTerm.toLowerCase().trim();
                      if (!q) return true;
                      return (
                        (ord.id && ord.id.toLowerCase().includes(q)) ||
                        (ord.customer && ord.customer.toLowerCase().includes(q)) ||
                        (ord.phone && ord.phone.toLowerCase().includes(q)) ||
                        (ord.items && ord.items.toLowerCase().includes(q)) ||
                        (ord.description && ord.description.toLowerCase().includes(q)) ||
                        (ord.deliveryStatus && ord.deliveryStatus.toLowerCase().includes(q)) ||
                        (ord.paymentStatus && ord.paymentStatus.toLowerCase().includes(q))
                      );
                    })
                    .map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FFF2DF]/50 transition-colors">
                        {/* Order ID */}
                        <td className="py-3.5 px-4 align-top font-mono font-bold text-[#5B1421] whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Lock className="w-3 h-3 text-[#8C6D58]" title="Auto-generated, cannot be modified" />
                            <span>{ord.id}</span>
                          </div>
                        </td>

                        {/* Purchase Date */}
                        <td className="py-3.5 px-4 align-top whitespace-nowrap text-[#5D4638]">
                          {ord.purchaseDate || "Recent"}
                        </td>

                        {/* Patron & Contact */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-bold text-[#2C1810]">{ord.customer}</div>
                          <div className="text-[11px] text-[#8C6D58]">{ord.phone || ord.email}</div>
                          {ord.address && (
                            <div className="text-[10px] text-[#8C6D58] truncate max-w-xs">{ord.address}</div>
                          )}
                        </td>

                        {/* Description & Items */}
                        <td className="py-3.5 px-4 align-top max-w-xs">
                          <div className="font-semibold text-[#2C1810]">{ord.items}</div>
                          {Array.isArray(ord.itemsList) && ord.itemsList.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {ord.itemsList.map((item, idx) => (
                                <span 
                                  key={item.id || idx}
                                  className="inline-flex items-center gap-1 font-mono text-[9px] font-bold bg-[#5B1421]/10 text-[#5B1421] px-1.5 py-0.5 rounded border border-[#5B1421]/20"
                                >
                                  {item.id || `prod-${idx + 1}`}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="text-[11px] text-[#5D4638] line-clamp-2 mt-0.5 leading-relaxed">
                            {ord.description}
                          </div>
                        </td>

                        {/* Payment Method & Status */}
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <div className="text-[11px] font-bold text-[#5B1421]">
                            {ord.paymentMethod || (ord.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery')}
                          </div>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border mt-0.5 ${
                            ord.paymentStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                            {ord.paymentStatus === 'Paid' ? 'PAID' : 'PENDING'}
                          </span>
                        </td>

                        {/* Delivery Status */}
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            ord.deliveryStatus === 'Delivered' 
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.deliveryStatus === 'Out for Delivery'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {ord.deliveryStatus || 'Processing'}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-4 align-top text-right font-serif font-bold text-[#5B1421] whitespace-nowrap">
                          {formatPrice(ord.amount)}
                        </td>

                        {/* Receipt (.PDF) Download */}
                        <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                          <button
                            onClick={() => generateReceiptPdf(ord, { download: true })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] text-xs font-semibold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
                            title="Download Receipt (.PDF)"
                          >
                            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Receipt (.PDF)</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenEditOrder(ord)}
                              className="p-1.5 rounded-lg text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
                              title="Edit Order Details"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete order #${ord.id}?`)) {
                                  handleDeleteOrder(ord.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Banner Slider Showcase Management */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            
            {/* Header Control Card */}
            <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#5B1421]">
                  Right-to-Left Auto-Scroll Banner Images
                </h3>
                <span className="text-xs bg-[#5B1421] text-[#FFF2DF] px-2 py-0.5 rounded-full font-bold">
                  {bannersList.filter(b => b.isActive !== false).length} Active / {bannersList.length} Total
                </span>
              </div>
              <p className="text-xs text-[#8C6D58] mt-1 max-w-2xl">
                These images automatically slide from right to left on the storefront homepage, viewing one image at a time.
              </p>
            </div>

            {/* Live Slider Preview within Admin Panel */}
            <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                    Live Showcase Preview
                  </span>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100 font-semibold px-2 py-0.5 rounded-full border border-emerald-300">
                    Real-time Storefront View
                  </span>
                </div>
                <span className="text-[11px] text-[#8C6D58]">
                  Auto-transitions right to left every 3.2 seconds
                </span>
              </div>

              {bannersList.length > 0 ? (
                <div className="rounded-2xl overflow-hidden border border-[#DFC8A8]">
                  <AutoScrollBanner banners={bannersList} heightClass="h-[240px] sm:h-[300px] md:h-[340px]" />
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#8C6D58] bg-[#FFF2DF] rounded-2xl border border-dashed border-[#DFC8A8]">
                  No banners loaded.
                </div>
              )}
            </div>

            {/* Banner Slides List Table */}
            <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#DFC8A8] bg-[#F5E4CB]/40 flex items-center justify-between">
                <div>
                  <span className="font-serif text-sm font-bold text-[#5B1421] block">
                    Slide Sequence & Image Library ({bannersList.length} Slides)
                  </span>
                  <span className="text-[11px] text-[#8C6D58]">
                    Adjust sequence with arrows (▲ ▼), toggle visibility, or edit slides.
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F5E4CB]/50 border-b border-[#DFC8A8] text-[11px] font-bold uppercase tracking-wider text-[#5B1421]">
                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4">Banner Image</th>
                      <th className="py-3 px-4">Slide Content & Tag</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-center">Visibility</th>
                      <th className="py-3 px-4 text-center">Order</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFC8A8]/50 text-xs">
                    {bannersList.map((b, idx) => {
                      const isActive = b.isActive !== false;
                      return (
                        <tr key={b.id || idx} className="hover:bg-[#FFF2DF]/50 transition-colors">
                          {/* Order Index */}
                          <td className="py-3 px-4 text-center font-mono font-bold text-[#8C6D58]">
                            {idx + 1}
                          </td>

                          {/* Image preview */}
                          <td className="py-3 px-4">
                            <div className="relative w-28 sm:w-36 h-16 sm:h-20 rounded-xl overflow-hidden border border-[#DFC8A8] bg-[#2C1810] shadow-sm">
                              <img
                                src={b.image}
                                alt={b.title || `Slide ${idx + 1}`}
                                className={`w-full h-full object-cover object-center ${!isActive ? 'opacity-50 grayscale' : ''}`}
                              />
                              {!isActive && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <span className="text-[9px] font-bold uppercase text-white bg-black/60 px-1.5 py-0.5 rounded">
                                    Hidden
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Slide Content */}
                          <td className="py-3 px-4">
                            <div className="font-serif font-bold text-sm text-[#2C1810]">
                              {b.title || <span className="text-[#8C6D58] italic font-sans font-normal text-xs">Image Only (No Title)</span>}
                            </div>
                            {b.subtitle && (
                              <div className="text-[11px] text-[#8C6D58] mt-0.5 line-clamp-1">
                                {b.subtitle}
                              </div>
                            )}
                            <div className="text-[10px] text-[#8C6D58] font-mono mt-1">
                              ID: {b.id}
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4">
                            <span className="font-semibold text-[#5B1421] px-2 py-0.5 bg-[#FFF2DF] rounded-lg border border-[#DFC8A8]">
                              {b.category || "General"}
                            </span>
                          </td>

                          {/* Active / Hidden toggle */}
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleBannerActive(b.id)}
                              className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                isActive ? 'bg-emerald-600' : 'bg-gray-400'
                              }`}
                              role="switch"
                              aria-checked={isActive}
                              title={isActive ? "Visible in slideshow — Click to hide" : "Hidden — Click to display"}
                            >
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  isActive ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            <span className="block text-[10px] mt-0.5 text-[#8C6D58]">
                              {isActive ? 'Active' : 'Hidden'}
                            </span>
                          </td>

                          {/* Order Sequence Reorder */}
                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center gap-1 border border-[#DFC8A8] rounded-lg bg-[#FFF2DF] p-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveBanner(idx, 'up')}
                                className="p-1 rounded text-[#5B1421] hover:bg-[#F5E4CB] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed"
                                title="Move Earlier (Up)"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === bannersList.length - 1}
                                onClick={() => handleMoveBanner(idx, 'down')}
                                className="p-1 rounded text-[#5B1421] hover:bg-[#F5E4CB] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed"
                                title="Move Later (Down)"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditBanner(b)}
                                className="p-2 rounded-lg bg-[#FFF2DF] hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] border border-[#DFC8A8] transition-all cursor-pointer shadow-sm"
                                title="Edit banner details or change photo"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Remove slide "${b.title || 'Banner'}" from the showcase?`)) {
                                    handleDeleteBanner(b.id);
                                  }
                                }}
                                className="p-2 rounded-lg bg-[#FFF2DF] hover:bg-rose-600 text-rose-700 hover:text-white border border-[#DFC8A8] transition-all cursor-pointer shadow-sm"
                                title="Delete banner slide"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab 4: Real-time Customer Support Inbox */}
        {activeTab === 'support' && (
          <SupportInbox onTotalUnreadChange={setTotalChatUnread} />
        )}

      </main>

      {/* Edit & Add Product Modal */}
      <EditProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={editingProduct}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
      />

      {/* Edit & Add Showcase Banner Modal */}
      <EditBannerModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        banner={editingBanner}
        onSave={handleSaveBanner}
        onDelete={handleDeleteBanner}
      />

      {/* Edit & Add Customer Order Modal */}
      <EditOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        order={editingOrder}
        onSave={handleSaveOrder}
        onDelete={handleDeleteOrder}
      />

      {/* Create Manual Receipt & Order Modal */}
      <CreateManualOrderModal
        isOpen={isManualOrderModalOpen}
        onClose={() => setIsManualOrderModalOpen(false)}
        onOrderCreated={handleManualOrderCreated}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#5B1421] text-[#FFF2DF] px-5 py-3 rounded-2xl shadow-2xl border border-[#D4AF37] flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
