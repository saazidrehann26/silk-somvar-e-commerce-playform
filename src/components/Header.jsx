import React, { useState } from 'react';
import { Search, User, ShoppingBag, Heart, X, Truck, LogOut, FileText } from 'lucide-react';

export default function Header({
  searchQuery,
  setSearchQuery,
  onOpenLogin,
  onLogout,
  onOpenCart,
  onOpenWishlist,
  onOpenOrderTracking,
  onOpenReceipt,
  cartCount,
  wishlistCount,
  currentUser
}) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-[#FFF2DF]/95 backdrop-blur-md border-b border-[#DFC8A8] shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5">
        <div className="flex items-center justify-between gap-4 md:gap-8">
          
          {/* LEFT: Brand Logo & Title */}
          <div className="flex-shrink-0">
            <a 
              href="#" 
              className="group flex items-center gap-3 transition-transform duration-300 hover:opacity-95"
            >
              <img 
                src={`${import.meta.env.BASE_URL}logo.jpeg`} 
                alt="Silk Somvar Logo" 
                className="h-10 sm:h-12 w-auto object-contain rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-300"
              />
              <div className="flex flex-col">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-[#5B1421] leading-none">
                  SILK SOMVAR
                </span>
                <span className="text-[12px] sm:text-[13px] font-bold tracking-[0.2em] uppercase text-[#8C6D58] mt-1">
                  AND HANDYCRAFTS
                </span>
              </div>
            </a>
          </div>

          {/* CENTER: Wide, Prominent Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-[#6D1A2B] group-focus-within:text-[#5B1421] transition-colors" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your favourite product..."
                className="w-full pl-11 pr-10 py-2.5 bg-[#FFFAF3] text-[#2C1810] placeholder-[#8C6D58] text-sm rounded-full border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] shadow-inner transition-all duration-200"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8C6D58] hover:text-[#5B1421]"
                  title="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Actions & Log In Button */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2 text-[#5B1421] hover:text-[#8A1E34] hover:bg-[#F5E4CB]/60 rounded-full transition-all duration-200 cursor-pointer"
              title="View Wishlist"
              aria-label="View Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#8A1E34] text-[#FFF2DF] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={onOpenCart}
              className="relative p-2 text-[#5B1421] hover:text-[#8A1E34] hover:bg-[#F5E4CB]/60 rounded-full transition-all duration-200 cursor-pointer"
              title="Shopping Bag"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#5B1421] text-[#D4AF37] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#D4AF37]">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Order Tracking Button (Beside Shopping Bag) */}
            <button
              onClick={onOpenOrderTracking}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#5B1421] hover:text-[#FFF2DF] hover:bg-[#5B1421] border border-[#DFC8A8] hover:border-[#5B1421] bg-[#FFFAF3] shadow-sm transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
              title="Track Your Order Status"
              aria-label="Order Tracking"
            >
              <Truck className="w-4 h-4 text-[#D4AF37]" />
              <span className="hidden sm:inline">Track Order</span>
            </button>

            {/* Receipt Button (Beside Track Order) */}
            <button
              onClick={onOpenReceipt}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#5B1421] hover:text-[#FFF2DF] hover:bg-[#5B1421] border border-[#DFC8A8] hover:border-[#5B1421] bg-[#FFFAF3] shadow-sm transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
              title="Download or View Order Receipt (.PDF)"
              aria-label="Order Receipt"
            >
              <FileText className="w-4 h-4 text-[#D4AF37]" />
              <span className="hidden sm:inline">Receipt</span>
            </button>

            {/* User Profile / Log In Button */}
            {currentUser && !currentUser.isGuest ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs font-semibold rounded-full bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] border border-[#D4AF37]/50 shadow-sm transition-all duration-200 cursor-pointer hover:scale-[1.03]"
                  title="Profile menu"
                  aria-label="User Profile"
                >
                  <div className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#430E18] font-bold text-[10px] flex items-center justify-center">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="hidden sm:inline font-serif font-bold text-xs max-w-[90px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                </button>

                {isProfileMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsProfileMenuOpen(false)} 
                    />
                    <div className="absolute right-0 mt-2 w-36 bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] shadow-2xl p-1.5 z-50">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold text-[#8A1E34] hover:bg-[#8A1E34]/10 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-[#8A1E34]" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-sm font-semibold rounded-full bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] border border-[#D4AF37]/50 shadow-sm hover:shadow-md hover:scale-[1.03] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#D4AF37]" />
                <span>Log In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="mt-3 md:hidden">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-[#6D1A2B]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your favourite product..."
              className="w-full pl-9 pr-9 py-2 bg-[#FFFAF3] text-[#2C1810] placeholder-[#8C6D58] text-xs rounded-full border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8C6D58]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
