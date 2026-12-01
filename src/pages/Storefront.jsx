import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import CategoryMenu from '../components/CategoryMenu';
import AutoScrollBanner from '../components/AutoScrollBanner';
import ProductGrid from '../components/ProductGrid';
import ProductModal from '../components/ProductModal';
import LoginModal from '../components/LoginModal';
import CartDrawer from '../components/CartDrawer';
import WishlistDrawer from '../components/WishlistDrawer';
import OrderTrackingModal from '../components/OrderTrackingModal';
import ReceiptLookupModal from '../components/ReceiptLookupModal';
import CheckoutModal from '../components/CheckoutModal';
import FloatingChatButton from '../components/chat/FloatingChatButton';
import CustomerChatWidget from '../components/chat/CustomerChatWidget';
import Footer from '../components/Footer';
import { CATEGORIES, MOCK_PRODUCTS } from '../data/mockProducts';
import { getStoredProducts } from '../utils/productStorage';
import { getStoredBanners } from '../utils/bannerStorage';
import { getStoredCategories, CATEGORIES_UPDATED_EVENT } from '../utils/categoryStorage';
import { 
  getCurrentUser, 
  setCurrentUser as saveCurrentUserStorage, 
  getUserWishlist, 
  saveUserWishlist, 
  getUserCart, 
  saveUserCart 
} from '../utils/userStorage';
import { CheckCircle2 } from 'lucide-react';

export default function Storefront() {
  // Products from persistent storage
  const [products, setProducts] = useState(getStoredProducts);

  // Auto-scroll banner slides from persistent storage
  const [banners, setBanners] = useState(getStoredBanners);

  // Categories from persistent storage
  const [categories, setCategories] = useState(getStoredCategories);

  useEffect(() => {
    const handleStorageUpdate = (e) => {
      if (e.detail) {
        setProducts(e.detail);
      }
    };
    const handleBannersUpdate = (e) => {
      if (e.detail) {
        setBanners(e.detail);
      }
    };
    const handleCategoriesUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setCategories(e.detail);
      } else {
        setCategories(getStoredCategories());
      }
    };

    window.addEventListener('silk_products_updated', handleStorageUpdate);
    window.addEventListener('silk_banners_updated', handleBannersUpdate);
    window.addEventListener(CATEGORIES_UPDATED_EVENT, handleCategoriesUpdate);

    return () => {
      window.removeEventListener('silk_products_updated', handleStorageUpdate);
      window.removeEventListener('silk_banners_updated', handleBannersUpdate);
      window.removeEventListener(CATEGORIES_UPDATED_EVENT, handleCategoriesUpdate);
    };
  }, []);

  // URL Search Parameters & Navigation for Browser History (Backward/Forward native support)
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // 1. React State for Currently Selected Category synchronized with URL (?category=...)
  const urlCategory = searchParams.get('category');
  const [selectedCategory, setSelectedCategory] = useState(() => urlCategory || "Saree");

  // 2. Search query state
  const [searchQuery, setSearchQuery] = useState("");

  // 3. User Identity State (Each user sees ONLY his/her own data)
  const [currentUser, setCurrentUser] = useState(getCurrentUser);
  const [isLoginOpen, setIsLoginOpen] = useState(() => searchParams.get('modal') === 'login');

  // 4. Shop Now / Quick View Modal State synchronized with URL (?product=...)
  const [activeProductModal, setActiveProductModal] = useState(null);

  // 5. Shopping Cart State (strictly isolated to currentUser.id)
  const [cartItems, setCartItems] = useState(() => getUserCart(currentUser?.id));
  const [isCartOpen, setIsCartOpen] = useState(() => searchParams.get('drawer') === 'cart');

  // 6. Order Tracking, Receipt & Checkout States synchronized with URL
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [isOrderTrackingOpen, setIsOrderTrackingOpen] = useState(() => searchParams.get('modal') === 'tracking');
  const [isReceiptOpen, setIsReceiptOpen] = useState(() => searchParams.get('modal') === 'receipt');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(() => searchParams.get('modal') === 'checkout');
  const [trackingSearchQuery, setTrackingSearchQuery] = useState(() => searchParams.get('trackingId') || '');
  const [receiptSearchQuery, setReceiptSearchQuery] = useState(() => searchParams.get('orderId') || '');

  // 7. Wishlist State (strictly isolated to currentUser.id)
  const [wishlist, setWishlist] = useState(() => getUserWishlist(currentUser?.id));
  const [isWishlistOpen, setIsWishlistOpen] = useState(() => searchParams.get('drawer') === 'wishlist');

  // 8. Live Support Chat Widget State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  // Synchronize category with URL changes (supports browser backward and forward buttons)
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) {
      setSelectedCategory(cat);
    } else {
      setSelectedCategory("Saree");
    }
  }, [searchParams]);

  // Synchronize active product modal with URL (?product=<id>)
  useEffect(() => {
    const prodId = searchParams.get('product');
    if (prodId) {
      const found = products.find((p) => p.id === prodId);
      if (found) {
        setActiveProductModal(found);
      }
    } else {
      setActiveProductModal(null);
    }
  }, [searchParams, products]);

  // Synchronize drawers and modals with URL query parameters (?drawer=cart|wishlist, ?modal=tracking|receipt|login|checkout)
  useEffect(() => {
    const drawer = searchParams.get('drawer');
    const modal = searchParams.get('modal');
    const trackingId = searchParams.get('trackingId');
    const orderId = searchParams.get('orderId');

    setIsCartOpen(drawer === 'cart');
    setIsWishlistOpen(drawer === 'wishlist');
    setIsOrderTrackingOpen(modal === 'tracking');
    if (modal === 'tracking' && trackingId) {
      setTrackingSearchQuery(trackingId);
    }
    setIsReceiptOpen(modal === 'receipt');
    if (modal === 'receipt' && orderId) {
      setReceiptSearchQuery(orderId);
    }
    setIsLoginOpen(modal === 'login');
    setIsCheckoutOpen(modal === 'checkout');
  }, [searchParams]);

  // When currentUser changes (login, switch user, or logout), immediately load their unique cart & wishlist
  useEffect(() => {
    if (currentUser?.id) {
      setWishlist(getUserWishlist(currentUser.id));
      setCartItems(getUserCart(currentUser.id));
    }
  }, [currentUser?.id]);

  // Persist user-unique wishlist
  useEffect(() => {
    if (currentUser?.id) {
      saveUserWishlist(currentUser.id, wishlist);
    }
  }, [wishlist, currentUser?.id]);

  // Persist user-unique cart
  useEffect(() => {
    if (currentUser?.id) {
      saveUserCart(currentUser.id, cartItems);
    }
  }, [cartItems, currentUser?.id]);

  // 7. Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleSelectCategory = (cat) => {
    const current = searchParams.get('category') || "Saree";
    if (current === cat && !searchParams.has('product') && !searchParams.has('drawer') && !searchParams.has('modal')) {
      return;
    }

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (cat && cat !== "Saree") {
        next.set('category', cat);
      } else {
        next.delete('category');
      }
      // When category changes, dismiss any active overlays
      next.delete('product');
      next.delete('drawer');
      next.delete('modal');
      return next;
    });
  };

  const handleOpenShopNow = (product) => {
    setActiveProductModal(product);
    setSearchParams((prev) => {
      if (prev.get('product') === product.id) {
        return prev;
      }
      const next = new URLSearchParams(prev);
      next.set('product', product.id);
      return next;
    });
  };

  const handleCloseShopNow = () => {
    setActiveProductModal(null);
    if (searchParams.has('product')) {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('product');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOpenCart = () => {
    setSearchParams((prev) => {
      if (prev.get('drawer') === 'cart') return prev;
      const next = new URLSearchParams(prev);
      next.set('drawer', 'cart');
      return next;
    });
  };

  const handleCloseCart = () => {
    setIsCartOpen(false);
    if (searchParams.get('drawer') === 'cart') {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('drawer');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOpenWishlist = () => {
    setSearchParams((prev) => {
      if (prev.get('drawer') === 'wishlist') return prev;
      const next = new URLSearchParams(prev);
      next.set('drawer', 'wishlist');
      return next;
    });
  };

  const handleCloseWishlist = () => {
    setIsWishlistOpen(false);
    if (searchParams.get('drawer') === 'wishlist') {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('drawer');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOpenOrderTracking = (trackingId = '') => {
    if (trackingId) setTrackingSearchQuery(trackingId);
    setSearchParams((prev) => {
      if (prev.get('modal') === 'tracking' && prev.get('trackingId') === trackingId) return prev;
      const next = new URLSearchParams(prev);
      next.set('modal', 'tracking');
      if (trackingId) next.set('trackingId', trackingId);
      return next;
    });
  };

  const handleCloseOrderTracking = () => {
    setIsOrderTrackingOpen(false);
    if (searchParams.get('modal') === 'tracking') {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('modal');
          next.delete('trackingId');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOpenReceipt = (orderId = '') => {
    if (orderId) setReceiptSearchQuery(orderId);
    setSearchParams((prev) => {
      if (prev.get('modal') === 'receipt' && prev.get('orderId') === orderId) return prev;
      const next = new URLSearchParams(prev);
      next.set('modal', 'receipt');
      if (orderId) next.set('orderId', orderId);
      return next;
    });
  };

  const handleCloseReceipt = () => {
    setIsReceiptOpen(false);
    if (searchParams.get('modal') === 'receipt') {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('modal');
          next.delete('orderId');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOpenLogin = () => {
    setSearchParams((prev) => {
      if (prev.get('modal') === 'login') return prev;
      const next = new URLSearchParams(prev);
      next.set('modal', 'login');
      return next;
    });
  };

  const handleCloseLogin = () => {
    setIsLoginOpen(false);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('modal');
      return next;
    }, { replace: true });
  };

  const handleShopNowCheckout = (productWithSelection) => {
    handleAddToCart(productWithSelection);
    setCheckoutItems([productWithSelection]);
    setActiveProductModal(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('product');
      next.delete('drawer');
      next.set('modal', 'checkout');
      return next;
    });
  };

  const handleCheckout = () => {
    setCheckoutItems(cartItems);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('drawer');
      next.delete('product');
      next.set('modal', 'checkout');
      return next;
    });
  };

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false);
    setCheckoutItems([]);
    if (searchParams.get('modal') === 'checkout') {
      if (window.history.length > 1 && location.key !== 'default') {
        navigate(-1);
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('modal');
          return next;
        }, { replace: true });
      }
    }
  };

  const handleOrderPlaced = (newOrder) => {
    setCartItems([]);
    setCheckoutItems([]);
    setTrackingSearchQuery(newOrder.id);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('modal');
      next.delete('drawer');
      next.delete('product');
      next.set('modal', 'tracking');
      next.set('trackingId', newOrder.id);
      return next;
    });
    showToast(`Order #${newOrder.id} placed! Tracking details loaded.`);
  };

  const handleAddToCart = (productWithSelection) => {
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (i) => i.id === productWithSelection.id && i.selectedSize === productWithSelection.selectedSize
      );

      if (existingIndex > -1) {
        const copy = [...prevItems];
        copy[existingIndex].quantity += productWithSelection.quantity;
        return copy;
      } else {
        return [...prevItems, productWithSelection];
      }
    });

    showToast(`Added "${productWithSelection.name}" to your shopping bag!`);
  };

  const handleUpdateCartQty = (id, size, newQty) => {
    if (newQty <= 0) {
      handleRemoveCartItem(id, size);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id && item.selectedSize === size
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  const handleRemoveCartItem = (id, size) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.id === id && item.selectedSize === size))
    );
    showToast("Item removed from bag.");
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast("Removed from Wishlist.");
        return prev.filter((id) => id !== productId);
      } else {
        showToast("Saved to your Wishlist!");
        return [...prev, productId];
      }
    });
  };

  const handleRemoveFromWishlist = (productId) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
    showToast("Removed from Wishlist.");
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    saveCurrentUserStorage(user);
    showToast(`Signed in as ${user.name}. Loaded your personal items.`);
  };

  const handleLogout = () => {
    const guestUser = {
      id: 'guest_' + Math.random().toString(36).substring(2, 9),
      name: 'Guest Shopper',
      email: 'guest@silksomvar.com',
      isGuest: true
    };
    setCurrentUser(guestUser);
    saveCurrentUserStorage(guestUser);
    showToast("Signed out. Switched to guest session.");
  };

  return (
    <div className="min-h-screen bg-[#FFF2DF] text-[#2C1810] flex flex-col font-sans selection:bg-[#5B1421] selection:text-[#FFF2DF]">
      
      {/* 1. Header & Navigation (No admin link or button) */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentUser={currentUser}
        onOpenLogin={handleOpenLogin}
        onLogout={handleLogout}
        onOpenCart={handleOpenCart}
        onOpenWishlist={handleOpenWishlist}
        onOpenOrderTracking={() => handleOpenOrderTracking('')}
        onOpenReceipt={() => handleOpenReceipt('')}
        cartCount={cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
        wishlistCount={wishlist.filter(id => products.some(p => p.id === id)).length}
      />

      {/* Category Menu: Dynamically displays all categories */}
      <CategoryMenu
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* Right-to-Left Auto-Scrolling Showcase Banner Section */}
      <AutoScrollBanner
        banners={banners}
        onSelectCategory={handleSelectCategory}
      />

      {/* 2. Interactive Product Display (Main Body) */}
      <ProductGrid
        products={products}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        onShopNow={handleOpenShopNow}
        wishlist={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onResetSearch={() => setSearchQuery("")}
      />

      {/* Footer */}
      <Footer 
        onSelectCategory={handleSelectCategory} 
        categories={categories}
      />

      {/* Shop Now Modal */}
      <ProductModal
        product={activeProductModal}
        isOpen={Boolean(activeProductModal)}
        onClose={handleCloseShopNow}
        onAddToCart={handleAddToCart}
        onShopNowCheckout={handleShopNowCheckout}
        isWishlisted={activeProductModal ? wishlist.includes(activeProductModal.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      {/* Customer Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={handleCloseLogin}
        onLoginSuccess={(user) => {
          handleLoginSuccess(user);
          handleCloseLogin();
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Shopping Bag Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={handleCloseCart}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleCheckout}
        currentUser={currentUser}
        onOpenOrderTracking={() => handleOpenOrderTracking('')}
      />

      {/* Saved Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={handleCloseWishlist}
        wishlistIds={wishlist}
        products={products}
        onRemoveFromWishlist={handleRemoveFromWishlist}
        onClearWishlist={() => {
          setWishlist([]);
          showToast("Wishlist cleared.");
        }}
        onShopNow={handleOpenShopNow}
        onAddToCart={handleAddToCart}
        currentUser={currentUser}
      />

      {/* Live Order Tracking Modal */}
      <OrderTrackingModal
        isOpen={isOrderTrackingOpen}
        onClose={handleCloseOrderTracking}
        initialSearchQuery={trackingSearchQuery}
        currentUser={currentUser}
      />

      {/* Official Order Receipt (.PDF) Modal */}
      <ReceiptLookupModal
        isOpen={isReceiptOpen}
        onClose={handleCloseReceipt}
        initialOrderId={receiptSearchQuery}
        currentUser={currentUser}
        onOpenOrderTracking={(trackingId) => handleOpenOrderTracking(trackingId)}
      />

      {/* Secure Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={handleCloseCheckout}
        cartItems={checkoutItems.length > 0 ? checkoutItems : cartItems}
        onOrderPlaced={handleOrderPlaced}
        currentUser={currentUser}
      />

      {/* Floating Customer Live Chat Button */}
      <FloatingChatButton
        isOpen={isChatOpen}
        onClick={() => {
          if (!currentUser) {
            handleOpenLogin();
          } else {
            setIsChatOpen(!isChatOpen);
          }
        }}
        unreadCount={chatUnreadCount}
        currentUser={currentUser}
      />

      {/* Customer Live Chat & Concierge Widget */}
      <CustomerChatWidget
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentUser={currentUser}
        onRequireLogin={handleOpenLogin}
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
