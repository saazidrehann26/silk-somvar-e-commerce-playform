import { DEFAULT_BANNERS } from '../data/mockBanners';

const BANNERS_STORAGE_KEY = 'silksomvar_banners_v1';

export function getCategoryDiscoverText(category) {
  if (!category) return 'Discover Collection';
  const c = category.trim().toLowerCase();
  if (c === 'saree') return 'Discover Sarees';
  if (c === 'koti') return 'Discover Kotis';
  if (c === 'scarf') return 'Discover Scarves';
  if (c === 'kurti') return 'Discover Kurtis';
  return `Discover ${category.endsWith('s') ? category : category + 's'}`;
}

export function getStoredBanners() {
  try {
    const raw = localStorage.getItem(BANNERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const legacyTexts = [
          'Explore Sarees',
          'Discover Pure Silk',
          'View Artisan Kotis',
          'Shop Handwoven Scarves',
          'Explore Collection'
        ];
        let hasChanges = false;
        const upgraded = parsed.map((b) => {
          if (!b.buttonText || legacyTexts.includes(b.buttonText)) {
            hasChanges = true;
            return {
              ...b,
              buttonText: getCategoryDiscoverText(b.category)
            };
          }
          return b;
        });
        if (hasChanges) {
          try {
            localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(upgraded));
          } catch (_) {}
        }
        return upgraded;
      }
    }
  } catch (err) {
    console.error('Error reading stored banners:', err);
  }
  return DEFAULT_BANNERS;
}

export function saveStoredBanners(banners) {
  try {
    localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(banners));
    window.dispatchEvent(new CustomEvent('silk_banners_updated', { detail: banners }));
  } catch (err) {
    console.error('Error saving banners:', err);
  }
}

export function resetStoredBanners() {
  try {
    localStorage.removeItem(BANNERS_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('silk_banners_updated', { detail: DEFAULT_BANNERS }));
    return DEFAULT_BANNERS;
  } catch (err) {
    console.error('Error resetting banners:', err);
    return DEFAULT_BANNERS;
  }
}
