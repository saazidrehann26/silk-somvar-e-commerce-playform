import React, { useState, useMemo } from 'react';
import ProductCard from './ProductCard';
import { AlertCircle, ArrowUpDown } from 'lucide-react';

export default function ProductGrid({
  products,
  selectedCategory,
  searchQuery,
  onShopNow,
  wishlist,
  onToggleWishlist,
  onResetSearch
}) {
  const [sortBy, setSortBy] = useState('featured');

  // Filter products by selected category and optional search query
  const filteredProducts = useMemo(() => {
    let list = products.filter((item) => item.category === selectedCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((item) =>
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.fabric && item.fabric.toLowerCase().includes(q)) ||
        (item.craft && item.craft.toLowerCase().includes(q))
      );
    }

    // Sort products
    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      default:
        return list;
    }
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1">
      
      {/* Category Header Bar */}
      <div className="mb-8 border-b border-[#DFC8A8] pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#5B1421] tracking-tight">
            {selectedCategory}
          </h1>

          {/* Controls: Sorting */}
          <div className="flex items-center sm:justify-end gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="sortSelect" className="text-xs font-semibold text-[#6D1A2B] hidden sm:inline">
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="sortSelect"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#FFFAF3] text-[#2C1810] text-xs sm:text-sm font-medium py-1.5 pl-3 pr-8 rounded-lg border border-[#DFC8A8] focus:outline-none focus:ring-1 focus:ring-[#5B1421] appearance-none cursor-pointer"
                >
                  <option value="featured">Featured / Curated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
                <ArrowUpDown className="w-3.5 h-3.5 text-[#8C6D58] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Search Filter Pill */}
        {searchQuery.trim() && (
          <div className="mt-4 flex items-center gap-2 bg-[#F5E4CB]/70 text-[#5B1421] text-xs px-3 py-1.5 rounded-full w-fit border border-[#DFC8A8]">
            <span>Search query: <strong>"{searchQuery}"</strong></span>
            <button
              onClick={onResetSearch}
              className="text-[#8A1E34] hover:underline font-bold ml-1 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Responsive Grid: 1 column on mobile, 2 on tablets, and 4 on desktop */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onShopNow={onShopNow}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] p-12 text-center max-w-lg mx-auto my-12 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#F5E4CB] flex items-center justify-center mx-auto mb-4 text-[#5B1421]">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#5B1421] mb-2">
            No Designs Found
          </h3>
          <p className="text-sm text-[#5D4638] mb-6">
            We couldn't find any {selectedCategory.toLowerCase()} matching "{searchQuery}". Try a different keyword or browse all items in this category.
          </p>
          <button
            onClick={onResetSearch}
            className="px-6 py-2.5 rounded-full bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-sm font-semibold tracking-wide border border-[#D4AF37]/50 shadow-sm transition-all"
          >
            Clear Search & View All
          </button>
        </div>
      )}

    </main>
  );
}
