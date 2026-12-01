// Silk Somvar Persistent Order Storage
// Automatically generates unique order IDs, syncs across storefront & admin

export const DEFAULT_ORDERS = [
  {
    id: "SS-2026-904",
    userId: "user_nusrat",
    purchaseDate: "2026-11-24",
    customer: "Nusrat Jahan",
    email: "nusrat.jahan@gmail.com",
    phone: "+880 1712-345678",
    address: "House 42, Road 7, Dhanmondi, Dhaka",
    items: "Dhakai Jamdani Muslin Saree",
    description: "Dhakai Jamdani Muslin Saree in royal purple and antique gold zari weave with matching blouse piece. Handcrafted on traditional looms.",
    amount: 18500,
    paymentMethod: "QR Payment",
    paymentStatus: "Paid",
    deliveryStatus: "Out for Delivery",
    itemsList: [
      {
        id: "prod-1",
        name: "Dhakai Jamdani Muslin Saree",
        category: "Saree",
        selectedSize: "Standard 5.5m + Blouse Piece",
        quantity: 1,
        price: 18500,
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "SS-2026-903",
    userId: "user_farhan",
    purchaseDate: "2026-11-22",
    customer: "Farhan Rahman",
    email: "farhan.r@outlook.com",
    phone: "+880 1819-234567",
    address: "Flat 5B, Heritage Heights, Banani, Dhaka",
    items: "Embroidered Raw Silk Festive Koti",
    description: "Royal embroidered raw silk koti (Size 40 L) with antique brass buttons, mandarin collar, and artisanal Bengali threadwork.",
    amount: 5800,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    deliveryStatus: "Processing",
    itemsList: [
      {
        id: "prod-3",
        name: "Embroidered Raw Silk Festive Koti",
        category: "Koti",
        selectedSize: "40 (L)",
        quantity: 1,
        price: 5800,
        image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "SS-2026-902",
    userId: "user_aysha",
    purchaseDate: "2026-11-20",
    customer: "Aysha Siddiqua",
    email: "aysha.siddiqua@yahoo.com",
    phone: "+880 1911-889900",
    address: "Sector 3, Uttara Model Town, Dhaka",
    items: "Nakshi Kantha Heritage Silk Saree",
    description: "Pure silk saree with elaborate running-stitch kantha motifs depicting Bengal village folklore and flora.",
    amount: 28500,
    paymentMethod: "QR Payment",
    paymentStatus: "Paid",
    deliveryStatus: "Out for Delivery",
    itemsList: [
      {
        id: "prod-5",
        name: "Nakshi Kantha Heritage Silk Saree",
        category: "Saree",
        selectedSize: "Standard 5.5m + Blouse Piece",
        quantity: 1,
        price: 28500,
        image: "https://images.unsplash.com/photo-1610030469668-9366e658a5f2?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "SS-2026-901",
    userId: "user_tahsina",
    purchaseDate: "2026-11-18",
    customer: "Tahsina Akter",
    email: "tahsina.akter@gmail.com",
    phone: "+880 1622-445566",
    address: "Gulshan 2, Road 53, Dhaka",
    items: "Handspun Pashmina Silk Scarf x 2",
    description: "Two lightweight, cloud-soft silk blend stoles with delicate fringed hems and natural botanical dyes.",
    amount: 8400,
    paymentMethod: "QR Payment",
    paymentStatus: "Paid",
    deliveryStatus: "Delivered",
    itemsList: [
      {
        id: "prod-7",
        name: "Handspun Pashmina Silk Scarf",
        category: "Scarf",
        selectedSize: "Free Size (2.2m x 0.8m)",
        quantity: 2,
        price: 4200,
        image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80"
      }
    ]
  }
];

const ORDERS_STORAGE_KEY = 'silksomvar_orders_v1';

// Automatically generate a new unique Order ID
export function generateOrderId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SS-${year}-${randomNum}`;
}

export function getStoredOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let hasChanges = false;
        const normalized = parsed.map((o) => {
          let updated = { ...o };
          let changed = false;
          const validPayment = o.paymentStatus === 'Paid' ? 'Paid' : 'Pending';
          if (o.paymentStatus !== validPayment) {
            updated.paymentStatus = validPayment;
            changed = true;
          }
          if (o.deliveryStatus === 'Dispatched' || o.deliveryStatus === 'Weaving in Progress') {
            updated.deliveryStatus = 'Out for Delivery';
            changed = true;
          }
          if (!o.paymentMethod) {
            updated.paymentMethod = o.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery';
            changed = true;
          }
          // Fix any incorrect userId mappings from prior sessions
          if (updated.userId === 'user_farhan' && updated.customer !== 'Farhan Rahman') {
            updated.userId = 'guest';
            changed = true;
          }
          if (updated.userId === 'user_nusrat' && updated.customer !== 'Nusrat Jahan') {
            updated.userId = 'guest';
            changed = true;
          }
          if (!o.userId || o.userId === 'guest') {
            if (o.customer === 'Nusrat Jahan' || o.email === 'nusrat.jahan@gmail.com') {
              updated.userId = 'user_nusrat';
              changed = true;
            } else if (o.customer === 'Farhan Rahman' || o.email === 'farhan.r@outlook.com') {
              updated.userId = 'user_farhan';
              changed = true;
            } else if (o.customer === 'Aysha Siddiqua' || o.email === 'aysha.siddiqua@yahoo.com') {
              updated.userId = 'user_aysha';
              changed = true;
            } else if (o.customer === 'Tahsina Akter' || o.email === 'tahsina.akter@gmail.com') {
              updated.userId = 'user_tahsina';
              changed = true;
            }
          }
          if (changed) {
            hasChanges = true;
            return updated;
          }
          return o;
        });
        if (hasChanges) {
          try {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(normalized));
          } catch (_) {}
        }
        return normalized;
      }
    }
  } catch (err) {
    console.error('Error reading stored orders:', err);
  }
  return DEFAULT_ORDERS;
}

export function saveStoredOrders(orders) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent('silk_orders_updated', { detail: orders }));
  } catch (err) {
    console.error('Error saving orders:', err);
  }
}

const PLACED_ORDERS_KEY = 'silk_placed_order_ids_v1';

export function recordPlacedOrderId(orderId) {
  if (!orderId) return;
  try {
    const raw = localStorage.getItem(PLACED_ORDERS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes(orderId)) {
      list.unshift(orderId);
      localStorage.setItem(PLACED_ORDERS_KEY, JSON.stringify(list));
    }
  } catch (_) {}
}

export function getPlacedOrderIds() {
  try {
    const raw = localStorage.getItem(PLACED_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

/**
 * Strictly verify if an order belongs to the given user (never allows cross-viewing)
 */
export function isOrderOwnedByUser(order, currentUser) {
  if (!order) return false;

  // 1. If user is logged in as a registered patron:
  // Must STRICTLY match this registered patron's account
  if (currentUser && !currentUser.isGuest) {
    const matchName = order.customer && currentUser.name && order.customer.toLowerCase().trim() === currentUser.name.toLowerCase().trim();
    const matchEmail = order.email && currentUser.email && order.email.toLowerCase().trim() === currentUser.email.toLowerCase().trim();
    const matchUserId = order.userId && order.userId === currentUser.id && matchName;

    return Boolean(matchName || matchEmail || matchUserId);
  }

  // 2. If guest user:
  // Cannot view registered patrons' private orders!
  if (order.userId && order.userId.startsWith('user_')) {
    return false;
  }
  if (order.customer === 'Nusrat Jahan' || order.customer === 'Farhan Rahman' || order.customer === 'Aysha Siddiqua' || order.customer === 'Tahsina Akter') {
    return false;
  }

  // A guest can only see orders placed in this browser session
  const placedIds = getPlacedOrderIds();
  if (order.id && placedIds.includes(order.id)) {
    return true;
  }

  if (currentUser && currentUser.isGuest && order.userId === currentUser.id) {
    return true;
  }

  return false;
}

export function createStoredOrder(orderData) {
  const orders = getStoredOrders();
  const newOrder = {
    ...orderData,
    // Order ID is auto-generated if not specified
    id: orderData.id || generateOrderId(),
    purchaseDate: orderData.purchaseDate || new Date().toISOString().split('T')[0],
    paymentMethod: orderData.paymentMethod || (orderData.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery'),
    paymentStatus: orderData.paymentStatus === 'Paid' ? 'Paid' : 'Pending',
    deliveryStatus: orderData.deliveryStatus || 'Processing'
  };
  recordPlacedOrderId(newOrder.id);
  const updated = [newOrder, ...orders];
  saveStoredOrders(updated);
  return newOrder;
}

export function updateStoredOrder(id, fields) {
  const orders = getStoredOrders();
  const updated = orders.map((o) => {
    if (o.id === id) {
      // Order ID cannot be changed!
      const { id: _ignoreId, ...restFields } = fields;
      return {
        ...o,
        ...restFields
      };
    }
    return o;
  });
  saveStoredOrders(updated);
  return updated;
}

export function deleteStoredOrder(id) {
  const orders = getStoredOrders();
  const updated = orders.filter((o) => o.id !== id);
  saveStoredOrders(updated);
  return updated;
}

export function resetStoredOrders() {
  try {
    localStorage.removeItem(ORDERS_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('silk_orders_updated', { detail: DEFAULT_ORDERS }));
    return DEFAULT_ORDERS;
  } catch (err) {
    console.error('Error resetting orders:', err);
    return DEFAULT_ORDERS;
  }
}
