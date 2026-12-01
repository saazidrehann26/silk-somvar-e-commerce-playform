import { MOCK_PRODUCTS } from '../data/mockProducts';

const STORAGE_KEY = 'silksomvar_products_v1';

export function getStoredProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          images: Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.image ? [p.image] : [])
        }));
      }
    }
  } catch (err) {
    console.error('Error reading stored products:', err);
  }
  // Default to mock data
  return MOCK_PRODUCTS.map((p) => ({
    ...p,
    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.image ? [p.image] : [])
  }));
}

export function saveStoredProducts(products) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    // Dispatch custom event so other tabs or components can update in real-time
    window.dispatchEvent(new CustomEvent('silk_products_updated', { detail: products }));
  } catch (err) {
    console.error('Error saving products:', err);
  }
}

export function resetStoredProducts() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('silk_products_updated', { detail: MOCK_PRODUCTS }));
    return MOCK_PRODUCTS;
  } catch (err) {
    console.error('Error resetting products:', err);
    return MOCK_PRODUCTS;
  }
}
