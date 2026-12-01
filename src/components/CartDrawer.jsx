import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onOpenOrderTracking,
  currentUser
}) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 3000;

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
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#5B1421]" />
              <div>
                <h2 className="font-serif text-lg font-bold text-[#5B1421] leading-tight">
                  {currentUser && !currentUser.isGuest ? `${currentUser.name.split(' ')[0]}'s Bag` : 'Your Shopping Bag'}
                </h2>
                <span className="text-[10px] text-[#8C6D58] block">
                  {currentUser && !currentUser.isGuest ? `Private to ${currentUser.name}` : 'Exclusive to your session'}
                </span>
              </div>
              <span className="text-xs bg-[#5B1421] text-[#FFF2DF] px-2 py-0.5 rounded-full font-bold">
                {items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Order Tracking Pill */}
          <div className="px-5 py-2.5 bg-[#FFF2DF] border-b border-[#DFC8A8] flex items-center justify-between text-xs">
            <span className="text-[#8C6D58]">Checking on a placed order?</span>
            <button
              onClick={() => {
                onClose();
                onOpenOrderTracking();
              }}
              className="text-[#5B1421] hover:text-[#8A1E34] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:underline"
            >
              <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Track Orders</span>
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#DFC8A8]/60">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 rounded-full bg-[#F5E4CB] flex items-center justify-center text-[#5B1421] mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#5B1421] mb-1">
                  Your Bag is Empty
                </h3>
                <p className="text-xs text-[#8C6D58] max-w-xs mb-6">
                  Explore our handcrafted Jamdani sarees, Kantha stoles, and royal kotis to fill your bag.
                </p>
                <div className="flex flex-col gap-2 w-full max-w-xs">
                  <button
                    onClick={onClose}
                    className="w-full px-6 py-2.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Start Exploring
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenOrderTracking();
                    }}
                    className="w-full px-6 py-2 rounded-xl border border-[#DFC8A8] text-[#5B1421] hover:bg-[#F5E4CB] text-xs font-semibold tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Track Your Orders</span>
                  </button>
                </div>
              </div>
            ) : (
              items.map((item, idx) => (
                <div key={`${item.id}-${item.selectedSize || idx}`} className="py-4 flex gap-4">
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-18 h-24 object-cover rounded-lg border border-[#DFC8A8] bg-[#F5E4CB]"
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-sm font-bold text-[#2C1810] line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id, item.selectedSize)}
                          className="text-[#8C6D58] hover:text-[#8A1E34] ml-2"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-[11px] text-[#8C6D58] mt-0.5">
                        {item.category} • {item.selectedSize || "Standard"}
                      </div>

                      <div className="text-xs font-serif font-bold text-[#5B1421] mt-1">
                        {formatPrice(item.price)}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 mt-2">
                      {item.category?.toLowerCase() === 'saree' ? (
                        <span className="text-[11px] font-medium text-[#8C6D58] bg-[#FFF2DF] px-2 py-0.5 rounded border border-[#DFC8A8]">
                          Qty: 1
                        </span>
                      ) : (
                        <div className="flex items-center border border-[#DFC8A8] rounded-md bg-[#FFF2DF] text-xs">
                          <button
                            onClick={() => onUpdateQty(item.id, item.selectedSize, item.quantity - 1)}
                            className="px-2 py-0.5 text-[#5B1421] hover:bg-[#F5E4CB]"
                          >
                            -
                          </button>
                          <span className="px-2 py-0.5 font-bold text-[#2C1810]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(item.id, item.selectedSize, item.quantity + 1)}
                            className="px-2 py-0.5 text-[#5B1421] hover:bg-[#F5E4CB]"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <span className="text-[11px] text-[#8C6D58] ml-auto font-medium">
                        Sub: {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-[#DFC8A8] bg-[#FFF2DF] space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#8C6D58]">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#8C6D58]">
                  <span>Estimated Delivery</span>
                  <span className="text-[#5B1421] font-semibold">
                    {subtotal >= freeShippingThreshold ? 'FREE' : '৳ 120'}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-serif font-bold text-[#5B1421] pt-2 border-t border-[#DFC8A8]">
                  <span>Total Amount</span>
                  <span>{formatPrice(subtotal + (subtotal >= freeShippingThreshold ? 0 : 120))}</span>
                </div>
              </div>

              <button
                onClick={onCheckout}
                className="w-full py-3.5 px-6 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] font-semibold text-sm tracking-wider uppercase border border-[#D4AF37]/50 shadow-md hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
