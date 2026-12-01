import React, { useState } from 'react';
import { ShoppingBag, Heart, Star, ArrowRight, Ban, Layers } from 'lucide-react';

export default function ProductCard({
  product,
  onShopNow,
  isWishlisted = false,
  onToggleWishlist
}) {
  const [imageError, setImageError] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);

  const isSoldOut = Boolean(product.isSoldOut || product.stockStatus === 'Out of Stock');
  const imageCount = Array.isArray(product.images) && product.images.length > 1 ? product.images.length : 1;

  // Fallback SVG if network or image URL fails
  const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500" fill="%23FFF7EB"><rect width="400" height="500" fill="%23F5E4CB"/><circle cx="200" cy="200" r="80" fill="%23DFC8A8"/><text x="50%25" y="45%25" font-family="serif" font-size="20" fill="%235B1421" dominant-baseline="middle" text-anchor="middle">Aarong Heritage</text><text x="50%25" y="55%25" font-family="sans-serif" font-size="14" fill="%238C6D58" dominant-baseline="middle" text-anchor="middle">${encodeURIComponent(product.category)}</text></svg>`;

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    });
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
    setZoomPos({ x: 50, y: 50 });
  };

  return (
    <div 
      onClick={() => onShopNow(product)}
      className={`group bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] cursor-pointer ${isSoldOut ? 'opacity-90' : ''}`}
      title="Click to view full description & details"
    >
      {/* Image Container with Wishlist, Sold Out overlay & Cursor Zoom */}
      <div 
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5E4CB] cursor-zoom-in"
      >
        {/* Product Image with point-specific zoom on cursor crawl */}
        <img
          src={imageError ? fallbackSvg : product.image}
          alt={product.name}
          onError={() => setImageError(true)}
          loading="lazy"
          style={{
            transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
            transform: isZoomed ? 'scale(2.05)' : 'scale(1)',
            transition: isZoomed ? 'transform 0.08s ease-out' : 'transform 0.4s ease-out'
          }}
          className={`w-full h-full object-cover object-center will-change-transform select-none ${isSoldOut ? 'grayscale-[20%]' : ''}`}
        />

        {/* Multi-image indicator badge */}
        {imageCount > 1 && (
          <div className="absolute bottom-2.5 left-2.5 bg-black/60 backdrop-blur-sm text-[#FFF2DF] text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/20 flex items-center gap-1 shadow pointer-events-none">
            <Layers className="w-3 h-3 text-[#D4AF37]" />
            <span>{imageCount} photos</span>
          </div>
        )}

        {/* Sold Out Badge Overlay on Photo */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-black/35 backdrop-blur-[0.5px] flex items-center justify-center pointer-events-none">
            <span className="bg-[#5B1421] text-[#FFF2DF] text-[11px] sm:text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border border-[#D4AF37] shadow-lg flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Sold Out</span>
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className={`
            absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 cursor-pointer z-10
            ${isWishlisted 
              ? 'bg-[#5B1421] text-[#FFF2DF] shadow-md scale-110' 
              : 'bg-white/80 text-[#5B1421] hover:bg-white hover:text-[#8A1E34] hover:scale-110 shadow-sm'
            }
          `}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          aria-label="Wishlist toggle"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-[#D4AF37]' : ''}`} />
        </button>
      </div>

      {/* Product Content Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Product Title */}
          <h3 className="font-serif text-lg font-bold text-[#2C1810] group-hover:text-[#5B1421] transition-colors duration-200 line-clamp-1 mb-1.5">
            {product.name}
          </h3>

          {/* Short description line */}
          <p className="text-xs text-[#5D4638] line-clamp-2 mb-3 leading-relaxed">
            {product.description}
          </p>

          {/* Rating & Reviews */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex items-center text-[#D4AF37]">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(product.rating || 5)
                      ? 'fill-current text-[#D4AF37]'
                      : 'text-[#DFC8A8]'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#2C1810]">
              {product.rating || 4.9}
            </span>
            <span className="text-[11px] text-[#8C6D58]">
              ({product.reviews || 24})
            </span>
          </div>
        </div>

        {/* Price & "Shop Now" / "Sold Out" Button */}
        <div className="pt-3 border-t border-[#DFC8A8]/60 mt-auto">
          {/* Price Block */}
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-xs text-[#8C6D58] block">Price</span>
              <span className="text-xl font-serif font-bold text-[#5B1421]">
                {formatPrice(product.price)}
              </span>
            </div>

            {product.originalPrice && product.originalPrice > product.price && (
              <div className="text-right">
                <span className="text-xs text-[#9E826F] line-through block">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="text-[10px] font-bold text-[#8A1E34] uppercase tracking-wider bg-[#FBE8EB] px-1.5 py-0.5 rounded">
                  Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Button: Shop Now or Sold Out */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isSoldOut) onShopNow(product);
            }}
            disabled={isSoldOut}
            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all duration-200 group/btn ${
              isSoldOut
                ? 'bg-[#EAD1B2] text-[#8C6D58] border border-[#DFC8A8] cursor-not-allowed'
                : 'bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] border border-[#D4AF37]/40 hover:shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer'
            }`}
          >
            {isSoldOut ? (
              <span className="font-semibold text-xs uppercase tracking-wider">Sold Out</span>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 text-[#D4AF37] group-hover/btn:rotate-6 transition-transform" />
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
