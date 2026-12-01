// User session & user-scoped storage utility for SilkSomvar

export const DEMO_USERS = [
  {
    id: "user_nusrat",
    name: "Nusrat Jahan",
    email: "nusrat.jahan@gmail.com",
    phone: "+880 1712-345678",
    avatar: "NJ",
    initialWishlist: ["sar-01", "sar-02"],
    initialCart: [
      {
        id: "sar-01",
        name: "Dhakai Jamdani Muslin Saree",
        category: "Saree",
        price: 18500,
        selectedSize: "Standard 5.5m + Blouse Piece",
        quantity: 1,
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "user_farhan",
    name: "Farhan Rahman",
    email: "farhan.r@outlook.com",
    phone: "+880 1819-234567",
    avatar: "FR",
    initialWishlist: ["kot-01"],
    initialCart: [
      {
        id: "kot-01",
        name: "Embroidered Raw Silk Festive Koti",
        category: "Koti",
        price: 5800,
        selectedSize: "40 (L)",
        quantity: 1,
        image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "user_aysha",
    name: "Aysha Siddiqua",
    email: "aysha.siddiqua@yahoo.com",
    phone: "+880 1911-889900",
    avatar: "AS",
    initialWishlist: ["scf-01", "sar-03"],
    initialCart: []
  }
];

const CURRENT_USER_KEY = 'silk_current_user';
const GUEST_SESSION_KEY = 'silk_guest_session_id';

// Helper to get or generate a stable guest ID
export function getGuestSessionId() {
  try {
    let guestId = localStorage.getItem(GUEST_SESSION_KEY);
    if (!guestId) {
      guestId = 'guest_' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(GUEST_SESSION_KEY, guestId);
    }
    return guestId;
  } catch (_) {
    return 'guest_default';
  }
}

// Get the current user profile (defaults to Nusrat Jahan for ready-to-test experience)
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading current user:', err);
  }
  // Default to Nusrat Jahan
  const defaultUser = DEMO_USERS[0];
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(defaultUser));
  } catch (_) {}
  return defaultUser;
}

// Set current user and notify components
export function setCurrentUser(user) {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    window.dispatchEvent(new CustomEvent('silk_user_changed', { detail: user }));
  } catch (err) {
    console.error('Error setting current user:', err);
  }
}

// Get user-unique wishlist
export function getUserWishlist(userId) {
  if (!userId) userId = getGuestSessionId();
  const key = `silk_wishlist_${userId}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
    // Check if user has initial wishlist defined
    const matchedDemo = DEMO_USERS.find(u => u.id === userId || u.email === userId);
    if (matchedDemo && matchedDemo.initialWishlist) {
      localStorage.setItem(key, JSON.stringify(matchedDemo.initialWishlist));
      return matchedDemo.initialWishlist;
    }
  } catch (err) {
    console.error('Error reading user wishlist:', err);
  }
  return [];
}

// Save user-unique wishlist
export function saveUserWishlist(userId, wishlist) {
  if (!userId) userId = getGuestSessionId();
  const key = `silk_wishlist_${userId}`;
  try {
    localStorage.setItem(key, JSON.stringify(wishlist));
    window.dispatchEvent(new CustomEvent('silk_wishlist_updated', { detail: { userId, wishlist } }));
  } catch (err) {
    console.error('Error saving user wishlist:', err);
  }
}

// Get user-unique shopping cart
export function getUserCart(userId) {
  if (!userId) userId = getGuestSessionId();
  const key = `silk_cart_${userId}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
    // Check if user has initial cart defined
    const matchedDemo = DEMO_USERS.find(u => u.id === userId || u.email === userId);
    if (matchedDemo && matchedDemo.initialCart) {
      localStorage.setItem(key, JSON.stringify(matchedDemo.initialCart));
      return matchedDemo.initialCart;
    }
  } catch (err) {
    console.error('Error reading user cart:', err);
  }
  return [];
}

// Save user-unique shopping cart
export function saveUserCart(userId, cart) {
  if (!userId) userId = getGuestSessionId();
  const key = `silk_cart_${userId}`;
  try {
    localStorage.setItem(key, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('silk_cart_updated', { detail: { userId, cart } }));
  } catch (err) {
    console.error('Error saving user cart:', err);
  }
}
