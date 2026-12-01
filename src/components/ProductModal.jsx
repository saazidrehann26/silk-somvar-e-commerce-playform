import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  Heart, 
  Check, 
  ZoomIn, 
  ChevronLeft, 
  ChevronRight, 
  Layers
} from 'lucide-react';

export default function ProductModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onShopNowCheckout,
  isWishlisted,
  onToggleWishlist
}) {
  if (!isOpen || !product) return null;

  // Extract all available images (multi-image support with backward compatibility)
  const imagesList = Array.isArray(product.images) && product.images.length > 0 
    ? product.images 
    : (product.image ? [product.image] : []);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Zoom state for mouse crawl magnification
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);

  // Reset states when a new product is selected
  useEffect(() => {
    setActiveImageIdx(0);
    setIsZoomed(false);
    setZoomPos({ x: 50, y: 50 });
    setImageError(false);
    setQuantity(1);
    setSelectedSize(null);
  }, [product?.id]);

  const sizes = (Array.isArray(product.sizes) && product.sizes.length > 0)
    ? product.sizes
    : (typeof product.options === 'string' && product.options.trim())
    ? product.options.split(',').map((s) => s.trim()).filter(Boolean)
    : product.category === 'Saree' 
    ? ['Standard 5.5m + Blouse Piece']
    : product.category === 'Scarf'
    ? ['Free Size (2.2m x 0.8m)']
    : ['36 (S)', '38 (M)', '40 (L)', '42 (XL)', '44 (XXL)'];

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750" fill="%23FFF7EB"><rect width="600" height="750" fill="%23F5E4CB"/><circle cx="300" cy="300" r="120" fill="%23DFC8A8"/><text x="50%25" y="45%25" font-family="serif" font-size="28" fill="%235B1421" dominant-baseline="middle" text-anchor="middle">Silk Somvar</text><text x="50%25" y="55%25" font-family="sans-serif" font-size="18" fill="%238C6D58" dominant-baseline="middle" text-anchor="middle">${encodeURIComponent(product.category || 'Handloom')}</text></svg>`;

  const isSoldOut = Boolean(product?.isSoldOut || product?.stockStatus === 'Out of Stock');
  const isSaree = product?.category?.trim().toLowerCase() === 'saree';
  const currentImage = imagesList[activeImageIdx] || product.image;

  // Handle cursor crawl magnification on specific image points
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

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev > 0 ? prev - 1 : imagesList.length - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev < imagesList.length - 1 ? prev + 1 : 0));
  };

  const handleAdd = () => {
    if (isSoldOut || !selectedSize) return;
    onAddToCart({
      ...product,
      selectedSize,
      quantity
    });
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  const handleShopNowClick = () => {
    if (isSoldOut || !selectedSize) return;
    const itemSelection = {
      ...product,
      selectedSize,
      quantity
    };
    if (onShopNowCheckout) {
      onShopNowCheckout(itemSelection);
    } else if (onAddToCart) {
      onAddToCart(itemSelection);
      setIsAdded(true);
      setTimeout(() => {
        setIsAdded(false);
        onClose();
      }, 900);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl lg:max-w-5xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Right Action Controls: Wishlist & Close Buttons */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="group/wish p-2.5 rounded-full bg-[#FFF2DF]/90 hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] transition-all duration-200 shadow-md cursor-pointer hover:scale-105"
              title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
              aria-label={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
            >
              <Heart className={`w-5 h-5 transition-colors ${isWishlisted ? 'fill-[#5B1421] group-hover/wish:fill-[#FFF2DF] text-[#5B1421] group-hover/wish:text-[#FFF2DF]' : ''}`} />
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close product view"
            className="p-2.5 rounded-full bg-[#FFF2DF]/90 hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] transition-all duration-200 shadow-md cursor-pointer hover:scale-105"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LEFT COLUMN: Interactive Multiple-Image Gallery with Cursor Crawl Zoom */}
        <div className="w-full md:w-1/2 bg-[#F5E4CB] flex flex-col justify-between p-4 sm:p-6 border-b md:border-b-0 md:border-r border-[#DFC8A8]">
          
          {/* Main Picture Display with Zoom Lens */}
          <div 
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={handleMouseLeave}
            className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-[#2C1810] border border-[#DFC8A8] shadow-inner select-none cursor-crosshair group"
          >
            {/* Zoomed Image */}
            <img
              src={imageError ? fallbackSvg : currentImage}
              alt={product.name}
              onError={() => setImageError(true)}
              style={{
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                transform: isZoomed ? 'scale(2.5)' : 'scale(1)',
                transition: isZoomed ? 'transform 0.08s ease-out' : 'transform 0.35s ease-out'
              }}
              className="w-full h-full object-cover object-center will-change-transform"
            />


            {/* Multi-Image Counter Pill */}
            {imagesList.length > 1 && (
              <div className="absolute top-3.5 right-3.5 bg-black/60 backdrop-blur-md text-[#FFF2DF] text-[11px] font-mono font-bold px-2.5 py-1 rounded-full border border-white/20 pointer-events-none z-10">
                {activeImageIdx + 1} / {imagesList.length}
              </div>
            )}

            {/* Cursor Crawl Zoom Helper Pill */}
            <div 
              className={`
                absolute bottom-3.5 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md text-[#FFF2DF] text-[11px] px-3.5 py-1.5 rounded-full border border-[#D4AF37]/50 shadow-lg flex items-center gap-2 pointer-events-none transition-opacity duration-300 z-10
                ${isZoomed ? 'opacity-0' : 'opacity-95'}
              `}
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Hover cursor over fabric to zoom in</span>
            </div>

            {/* Left / Right Carousel Arrow Buttons */}
            {imagesList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#5B1421]/80 hover:bg-[#5B1421] text-[#D4AF37] border border-[#D4AF37]/40 shadow-md transition-transform hover:scale-110 active:scale-95 cursor-pointer z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#5B1421]/80 hover:bg-[#5B1421] text-[#D4AF37] border border-[#D4AF37]/40 shadow-md transition-transform hover:scale-110 active:scale-95 cursor-pointer z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Multiple Image Thumbnails Strip */}
          {imagesList.length > 1 && (
            <div className="mt-3.5 pt-3 border-t border-[#DFC8A8]/60">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6D1A2B] uppercase tracking-wider mb-2">
                <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Product Angles & Weave Close-ups ({imagesList.length})</span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {imagesList.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`
                      relative w-14 h-16 sm:w-16 sm:h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer shadow-sm
                      ${activeImageIdx === idx 
                        ? 'border-[#5B1421] ring-2 ring-[#D4AF37] scale-105 shadow-md' 
                        : 'border-[#DFC8A8] opacity-70 hover:opacity-100 hover:border-[#5B1421]'
                      }
                    `}
                  >
                    <img
                      src={imgUrl}
                      alt={`Angle ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#5B1421]/90 text-[8px] font-bold text-[#FFF2DF] text-center uppercase py-0.5">
                        Main
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Full Description, Artisan Story, Specifications & Order Actions */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            
            {/* Product Name */}
            <div className="mb-2.5 pr-20">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#5B1421] leading-tight">
                {product.name}
              </h2>
            </div>

            {/* Customer Rating & Reviews */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-[#D4AF37]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs font-bold text-[#2C1810]">{product.rating || 4.9}</span>
              <span className="text-xs text-[#8C6D58]">({product.reviews || 28} verified artisan reviews)</span>
            </div>

            {/* Price Block */}
            <div className="flex items-baseline gap-3 mb-5 pb-4 border-b border-[#DFC8A8]/60">
              <span className="font-serif text-3xl font-bold text-[#5B1421]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-[#8C6D58] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs font-bold text-[#8A1E34] uppercase tracking-wider bg-[#FBE8EB] px-2 py-0.5 rounded-full border border-[#8A1E34]/20">
                    Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                </>
              )}
            </div>

            {/* SINGLE UNIFIED DESCRIPTION BOX */}
            <div className="mb-5 bg-[#FFF2DF] rounded-2xl p-4 sm:p-5 border border-[#DFC8A8] space-y-3">
              <div className="border-b border-[#DFC8A8]/60 pb-2">
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#5B1421]">
                  Description
                </h3>
              </div>
              
              <p className="text-xs sm:text-sm text-[#5D4638] leading-relaxed">
                {product.description}
              </p>

              <p className="text-xs text-[#6B5344] leading-relaxed pt-2 border-t border-[#DFC8A8]/50">
                Carefully crafted on traditional wooden handlooms in rural Bangladesh. Every motif reflects centuries-old weaving knowledge passed down through generations of master artisans.
              </p>
            </div>

            {/* Size / Option Selector */}
            <div className="mb-5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5B1421] flex items-center justify-between mb-2">
                <span>Select Option / Dimensions:</span>
                {!selectedSize && (
                  <span className="text-[10px] text-[#8A1E34] font-semibold normal-case">
                    * Required to Shop Now
                  </span>
                )}
              </label>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`
                      px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer
                      ${selectedSize === s
                        ? 'bg-[#5B1421] text-[#FFF2DF] border-[#5B1421] shadow-sm font-semibold'
                        : 'bg-[#FFF2DF] text-[#430E18] border-[#DFC8A8] hover:border-[#5B1421]'
                      }
                    `}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector - Hidden for Saree section */}
            {!isSaree && (
              <div className="flex items-center gap-4 mb-6">
                <label className="text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                  Quantity:
                </label>
                <div className="flex items-center border border-[#DFC8A8] rounded-lg bg-[#FFF2DF] overflow-hidden shadow-sm">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-[#5B1421] hover:bg-[#F5E4CB] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3.5 py-1 text-xs font-bold text-[#2C1810]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1.5 text-[#5B1421] hover:bg-[#F5E4CB] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* ACTION BUTTON & ASSURANCE */}
          <div>
            <button
              onClick={handleShopNowClick}
              disabled={isSoldOut || !selectedSize}
              className={`
                w-full py-3.5 px-6 rounded-xl font-semibold text-sm tracking-wide shadow-md
                flex items-center justify-center gap-2 transition-all duration-300
                ${isSoldOut
                  ? 'bg-[#EAD1B2] text-[#8C6D58] border border-[#DFC8A8] cursor-not-allowed'
                  : !selectedSize
                  ? 'bg-[#EAD1B2] text-[#8C6D58] border border-[#DFC8A8] cursor-not-allowed opacity-90'
                  : 'bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] border border-[#D4AF37]/50 hover:scale-[1.02] active:scale-95 cursor-pointer shadow-lg'
                }
              `}
            >
              {isSoldOut ? (
                <span>This Item is Currently Sold Out</span>
              ) : !selectedSize ? (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#8C6D58]" />
                  <span>Select Option / Dimensions to Shop Now</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                  <span>Shop Now • {formatPrice(product.price * quantity)}</span>
                </>
              )}
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}
