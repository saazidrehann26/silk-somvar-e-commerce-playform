import React, { useMemo } from 'react';
import { X, Trash2, Heart, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlistIds = [],
  products = [],
  onRemoveFromWishlist,
  onClearWishlist,
  onShopNow,
  onAddToCart,
  currentUser
}) {
  if (!isOpen) return null;

  // Resolve product objects from wishlist IDs
  const wishlistProducts = useMemo(() => {
    return wishlistIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
  }, [wishlistIds, products]);

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFAF3] border-l border-[#DFC8A8] shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-[#5B1421]/10 text-[#5B1421]">
                <Heart className="w-5 h-5 fill-[#5B1421] text-[#5B1421]" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-[#5B1421] leading-tight">
                  {currentUser && !currentUser.isGuest ? `${currentUser.name.split(' ')[0]}'s Wishlist` : 'Your Wishlist'}
                </h2>
                <p className="text-[11px] text-[#8C6D58]">
                  {currentUser && !currentUser.isGuest ? `Private collection for ${currentUser.name}` : 'Handpicked heritage pieces you love'}
                </p>
              </div>
              <span className="ml-1 text-xs bg-[#5B1421] text-[#FFF2DF] px-2.5 py-0.5 rounded-full font-bold">
                {wishlistProducts.length}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
              title="Close wishlist"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Notice Subheader */}
          <div className="px-5 py-2 bg-[#F5E4CB]/50 border-b border-[#DFC8A8] flex items-center justify-between text-xs">
            <span className="text-[#8C6D58] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Saved for your next styling moment</span>
            </span>
            {wishlistProducts.length > 0 && onClearWishlist && (
              <button
                onClick={onClearWishlist}
                className="text-[11px] font-semibold text-[#8C6D58] hover:text-[#8A1E34] transition-colors cursor-pointer hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Wishlist Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#DFC8A8]/60">
            {wishlistProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 rounded-full bg-[#F5E4CB] flex items-center justify-center text-[#5B1421] mb-4 shadow-inner">
                  <Heart className="w-8 h-8 text-[#8C6D58]" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#5B1421] mb-1">
                  Your Wishlist is Empty
                </h3>
                <p className="text-xs text-[#8C6D58] max-w-xs mb-6 leading-relaxed">
                  Explore our handcrafted Jamdani sarees, Kantha stoles, tailored kotis, and artisan kurtis. Tap the heart on any item to save it here.
                </p>
                <button
                  onClick={onClose}
                  className="w-full max-w-xs px-6 py-2.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md"
                >
                  Discover Collections
                </button>
              </div>
            ) : (
              wishlistProducts.map((product) => (
                <div key={product.id} className="py-4 flex gap-4 items-start group">
                  {/* Thumbnail with quick view on click */}
                  <div 
                    onClick={() => {
                      if (onShopNow) {
                        onClose();
                        onShopNow(product);
                      }
                    }}
                    className="cursor-pointer relative overflow-hidden rounded-xl border border-[#DFC8A8] bg-[#F5E4CB] flex-shrink-0 w-20 h-28 shadow-sm"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.tag && (
                      <span className="absolute top-1 left-1 bg-[#5B1421]/90 backdrop-blur-xs text-[#D4AF37] text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                        {product.tag}
                      </span>
                    )}
                  </div>

                  {/* Product Details & Actions */}
                  <div className="flex-1 flex flex-col justify-between min-h-[7rem]">
                    <div>
                      {/* Category & Name */}
                      <div className="text-[10px] uppercase font-bold tracking-wider text-[#8C6D58]">
                        {product.category}
                      </div>

                      <h4 
                        onClick={() => {
                          if (onShopNow) {
                            onClose();
                            onShopNow(product);
                          }
                        }}
                        className="font-serif text-sm font-bold text-[#2C1810] line-clamp-1 hover:text-[#5B1421] transition-colors cursor-pointer mt-0.5"
                        title={product.name}
                      >
                        {product.name}
                      </h4>

                      {/* Fabric / Craft Info */}
                      {(product.fabric || product.craft) && (
                        <div className="text-[11px] text-[#8C6D58] line-clamp-1 mt-0.5">
                          {product.fabric || product.craft}
                        </div>
                      )}

                      {/* Price Section */}
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-serif font-bold text-sm text-[#5B1421]">
                          {formatPrice(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs line-through text-[#8C6D58]/70">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons: Individual Remove Button + Shop Now Button */}
                    <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[#DFC8A8]/40">
                      {/* Individual Remove Button */}
                      <button
                        type="button"
                        onClick={() => onRemoveFromWishlist(product.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFC8A8] bg-[#FFF2DF] hover:bg-[#8A1E34]/10 hover:border-[#8A1E34] text-[#8A1E34] text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
                        title={`Remove ${product.name} from wishlist`}
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#8A1E34]" />
                        <span>Remove</span>
                      </button>

                      {/* View & Shop Now Button */}
                      {onShopNow && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onShopNow(product);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-bold transition-all cursor-pointer shadow-xs hover:scale-[1.02] active:scale-95 ml-auto"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Shop Now</span>
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          {wishlistProducts.length > 0 && (
            <div className="p-5 border-t border-[#DFC8A8] bg-[#FFF2DF] space-y-3">
              <div className="flex items-center justify-between text-xs text-[#8C6D58]">
                <span>Total Items Saved:</span>
                <span className="font-serif font-bold text-sm text-[#5B1421]">
                  {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl border border-[#5B1421] text-[#5B1421] hover:bg-[#5B1421] hover:text-[#FFF2DF] text-xs font-serif font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
              >
                Continue Exploring
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
