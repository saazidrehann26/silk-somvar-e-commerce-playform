import { CATEGORIES as DEFAULT_CATEGORIES } from '../data/mockProducts';

const STORAGE_KEY = 'silksomvar_categories';
export const CATEGORIES_UPDATED_EVENT = 'silksomvar_categories_updated';

export const getStoredCategories = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let cats = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cats = parsed;
      }
    }

    // Ensure all default core categories are included
    const merged = [...DEFAULT_CATEGORIES];
    cats.forEach((cat) => {
      if (cat && typeof cat === 'string') {
        const trimmed = cat.trim();
        if (trimmed && !merged.some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
          merged.push(trimmed);
        }
      }
    });

    // Also check stored products in case a product has a custom category
    try {
      const prodRaw = localStorage.getItem('silksomvar_custom_products');
      if (prodRaw) {
        const prods = JSON.parse(prodRaw);
        if (Array.isArray(prods)) {
          prods.forEach((p) => {
            if (p?.category && typeof p.category === 'string') {
              const catTrimmed = p.category.trim();
              if (catTrimmed && !merged.some((m) => m.toLowerCase() === catTrimmed.toLowerCase())) {
                merged.push(catTrimmed);
              }
            }
          });
        }
      }
    } catch {}

    return merged;
  } catch (err) {
    console.warn('Error reading categories from localStorage:', err);
    return [...DEFAULT_CATEGORIES];
  }
};

export const saveStoredCategories = (categories) => {
  try {
    const clean = [];
    categories.forEach((c) => {
      if (c && typeof c === 'string') {
        const trimmed = c.trim();
        if (trimmed && !clean.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
          clean.push(trimmed);
        }
      }
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CATEGORIES_UPDATED_EVENT, { detail: clean }));
    }

    return clean;
  } catch (err) {
    console.error('Error saving categories to localStorage:', err);
    return categories;
  }
};

export const addCategory = (newCategoryName) => {
  if (!newCategoryName || typeof newCategoryName !== 'string') return getStoredCategories();
  const trimmed = newCategoryName.trim();
  if (!trimmed) return getStoredCategories();

  const current = getStoredCategories();
  const exists = current.some((c) => c.toLowerCase() === trimmed.toLowerCase());
  if (exists) {
    return current;
  }

  const updated = [...current, trimmed];
  saveStoredCategories(updated);
  return updated;
};
