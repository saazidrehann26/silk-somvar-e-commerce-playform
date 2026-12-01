import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  Truck, 
  Package, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Copy, 
  Check, 
  Calendar, 
  CreditCard, 
  MapPin, 
  ShoppingBag,
  ExternalLink,
  Sparkles,
  Info,
  Download,
  FileText
} from 'lucide-react';
import { getStoredOrders, isOrderOwnedByUser } from '../utils/orderStorage';
import { generateReceiptPdf } from '../utils/receiptPdfGenerator';

export default function OrderTrackingModal({ 
  isOpen, 
  onClose, 
  initialSearchQuery = '',
  currentUser
}) {
  const [orders, setOrders] = useState(getStoredOrders);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    setOrders(getStoredOrders());
    const handleUpdate = (e) => {
      if (e.detail) {
        setOrders(e.detail);
      }
    };
    window.addEventListener('silk_orders_updated', handleUpdate);
    return () => window.removeEventListener('silk_orders_updated', handleUpdate);
  }, [isOpen]);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  if (!isOpen) return null;

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  const handleCopy = (id, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Isolate orders strictly to the current user (Users can ONLY see their own orders/receipts, never others)
  const userScopedOrders = orders.filter((o) => {
    // 1. If logged-in registered user: strictly ONLY their own orders
    if (currentUser && !currentUser.isGuest) {
      return isOrderOwnedByUser(o, currentUser);
    }

    // 2. If guest user:
    // Can only see orders placed in this session
    if (isOrderOwnedByUser(o, currentUser)) {
      return true;
    }

    // Guest searching exact match on a non-private order
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      // Never allow a guest to see a registered user's private orders
      if (o.userId && o.userId.startsWith('user_')) {
        return false;
      }
      return Boolean(o.id && o.id.toLowerCase() === q);
    }

    return false;
  });

  const filteredOrders = userScopedOrders.filter((o) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (o.id && o.id.toLowerCase().includes(q)) ||
      (o.items && o.items.toLowerCase().includes(q)) ||
      (o.description && o.description.toLowerCase().includes(q)) ||
      (o.deliveryStatus && o.deliveryStatus.toLowerCase().includes(q)) ||
      (o.paymentStatus && o.paymentStatus.toLowerCase().includes(q))
    );
  });

  const getDeliveryStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return {
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
          step: 4
        };
      case 'Out for Delivery':
        return {
          bg: 'bg-cyan-100 text-cyan-800 border-cyan-300',
          icon: <Truck className="w-3.5 h-3.5 text-cyan-600" />,
          step: 3
        };
      case 'Cancelled':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-300',
          icon: <X className="w-3.5 h-3.5 text-rose-600" />,
          step: 0
        };
      case 'Processing':
      default:
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-300',
          icon: <Clock className="w-3.5 h-3.5 text-amber-600" />,
          step: 1
        };
    }
  };

  const getPaymentStatusBadge = (status) => {
    return status === 'Paid'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
      : 'bg-amber-50 text-amber-700 border-amber-300';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recent';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5B1421] text-[#D4AF37] flex items-center justify-center shadow-md">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5B1421]">
                Live Order Tracking
              </h2>
              <p className="text-xs text-[#8C6D58]">
                View your order details, delivery transit status, and payment confirmation in real-time
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
            aria-label="Close tracking"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Stats Bar */}
        <div className="p-4 sm:p-5 border-b border-[#DFC8A8]/60 bg-[#FFFAF3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C6D58] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Track by Order ID (e.g. SS-2026-904), phone, or item..."
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6D58] hover:text-[#5B1421]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs text-[#8C6D58] flex items-center gap-3">
            {currentUser && !currentUser.isGuest ? (
              <span>Private Orders for <strong className="text-[#5B1421]">{currentUser.name}</strong> ({filteredOrders.length})</span>
            ) : (
              <span>Guest Tracking: Enter Order ID to search</span>
            )}
          </div>
        </div>

        {/* Content Table: Rows & Columns */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filteredOrders.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-[#F5E4CB] text-[#5B1421] flex items-center justify-center mx-auto mb-3 shadow-inner">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#5B1421] mb-1">
                {searchQuery
                  ? 'No Matching Orders Found'
                  : currentUser && !currentUser.isGuest
                  ? `No Orders Found for ${currentUser.name}`
                  : 'No Orders Found'}
              </h3>
              <p className="text-xs text-[#8C6D58] max-w-sm mx-auto mb-4 leading-relaxed">
                {searchQuery
                  ? `We couldn't find an order matching "${searchQuery}". Please verify your Order ID or phone number.`
                  : currentUser && !currentUser.isGuest
                  ? 'Your account does not have any orders yet. When you place an order, it will appear here privately.'
                  : 'Please enter your specific Order ID (e.g. SS-2026-904) above or sign in to view your orders.'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] cursor-pointer"
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[#FFF2DF] rounded-2xl border border-[#DFC8A8] overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-[#F5E4CB]/80 border-b border-[#DFC8A8] text-[11px] font-bold uppercase tracking-wider text-[#5B1421]">
                      <th className="py-3.5 px-4">Order ID</th>
                      <th className="py-3.5 px-4">Purchase Date</th>
                      <th className="py-3.5 px-4">Order Description & Items</th>
                      <th className="py-3.5 px-4">Payment Status</th>
                      <th className="py-3.5 px-4">Delivery Status</th>
                      <th className="py-3.5 px-4 text-right">Amount</th>
                      <th className="py-3.5 px-4 text-center">Receipt (.PDF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFC8A8]/60 text-xs">
                    {filteredOrders.map((ord) => {
                      const deliveryBadge = getDeliveryStatusBadge(ord.deliveryStatus);
                      return (
                        <tr 
                          key={ord.id} 
                          onClick={() => setSelectedOrder(ord)}
                          className="hover:bg-[#FFFAF3] transition-colors cursor-pointer group"
                        >
                          {/* Order ID */}
                          <td className="py-4 px-4 align-top">
                            <div className="flex items-center gap-1.5 font-mono font-bold text-[#5B1421]">
                              <span>{ord.id}</span>
                              <button
                                onClick={(e) => handleCopy(ord.id, e)}
                                title="Copy Order ID"
                                className="p-1 rounded text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB]"
                              >
                                {copiedId === ord.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            <span className="text-[10px] text-[#8C6D58] block mt-0.5">
                              {ord.customer}
                            </span>
                          </td>

                          {/* Purchase Date */}
                          <td className="py-4 px-4 align-top whitespace-nowrap text-[#5D4638]">
                            <div className="flex items-center gap-1.5 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-[#8C6D58]" />
                              <span>{formatDate(ord.purchaseDate)}</span>
                            </div>
                          </td>

                          {/* Order Description & Items */}
                          <td className="py-4 px-4 align-top max-w-sm">
                            <div className="font-serif font-bold text-[#2C1810] text-sm group-hover:text-[#5B1421] transition-colors">
                              {ord.items || "Handcrafted Heritage Weave"}
                            </div>
                            
                            {/* Products breakdown inside row with Product ID & individual receipt buttons */}
                            {Array.isArray(ord.itemsList) && ord.itemsList.length > 0 && (
                              <div className="mt-2 space-y-1.5">
                                {ord.itemsList.map((item, idx) => (
                                  <div 
                                    key={item.id || idx}
                                    className="bg-[#FFFAF3] rounded-lg p-2 border border-[#DFC8A8]/60 flex items-center justify-between gap-2 text-[11px]"
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-mono text-[9px] font-bold bg-[#5B1421]/10 text-[#5B1421] px-1 py-0.2 rounded border border-[#5B1421]/20">
                                          ID: {item.id || `prod-${idx + 1}`}
                                        </span>
                                        <span className="font-bold text-[#2C1810] truncate">
                                          {item.name}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-[#8C6D58] mt-0.5">
                                        {item.selectedSize ? `${item.selectedSize} | ` : ''}Qty: {item.quantity || 1} | ৳{(item.price || 0).toLocaleString()}
                                      </div>
                                    </div>

                                    {/* PDF Receipt button beside this product */}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        generateReceiptPdf(ord, { specificItem: item });
                                      }}
                                      className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF2DF] text-[#5B1421] hover:bg-[#5B1421] hover:text-[#FFF2DF] border border-[#DFC8A8] text-[10px] font-semibold transition-all hover:scale-105 active:scale-95 shadow-sm"
                                      title={`Download receipt for ${item.name}`}
                                    >
                                      <FileText className="w-3 h-3 text-[#D4AF37]" />
                                      <span>Receipt (.PDF)</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <span className="text-[10px] text-[#5B1421] font-semibold mt-1.5 inline-flex items-center gap-1">
                              <span>Click row for full tracking & delivery status</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                          </td>

                          {/* Payment Status */}
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${getPaymentStatusBadge(ord.paymentStatus)}`}>
                              <CreditCard className="w-3 h-3" />
                              <span>{ord.paymentStatus === 'Paid' ? 'PAID' : 'PENDING'}</span>
                            </span>
                          </td>

                          {/* Delivery Status */}
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${deliveryBadge.bg}`}>
                              {deliveryBadge.icon}
                              <span>{ord.deliveryStatus || 'Processing'}</span>
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                            <span className="font-serif font-bold text-sm text-[#5B1421]">
                              {formatPrice(ord.amount)}
                            </span>
                          </td>

                          {/* Receipt (.PDF) Master Column */}
                          <td className="py-4 px-4 align-top text-center whitespace-nowrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                generateReceiptPdf(ord, { download: true });
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] text-[11px] font-semibold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              title="Download Official Receipt (.PDF)"
                            >
                              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>Receipt (.PDF)</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Selected Order Detailed Receipt Modal Overlay */}
        {selectedOrder && (
          <div 
            className="absolute inset-0 z-20 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setSelectedOrder(null)}
          >
            <div 
              className="bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl p-6 max-w-lg w-full space-y-4 max-h-[88vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#DFC8A8] pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D58] block">
                    Order Details
                  </span>
                  <h3 className="font-mono text-lg font-bold text-[#5B1421]">
                    {selectedOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-full hover:bg-[#F5E4CB] text-[#5B1421]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Stepper */}
              <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C6D58]">Delivery Status:</span>
                  <span className="font-bold text-[#5B1421]">{selectedOrder.deliveryStatus}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C6D58]">Payment Method:</span>
                  <span className="font-bold text-[#5B1421]">{selectedOrder.paymentMethod || (selectedOrder.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery')}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C6D58]">Payment Status:</span>
                  <span className="font-bold text-emerald-700">{selectedOrder.paymentStatus === 'Paid' ? 'PAID' : 'PENDING'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C6D58]">Purchase Date:</span>
                  <span className="font-medium text-[#2C1810]">{formatDate(selectedOrder.purchaseDate)}</span>
                </div>
              </div>

              {/* Products Breakdown with Receipt (.PDF) beside every product */}
              <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Products in this Order ({((Array.isArray(selectedOrder.itemsList) && selectedOrder.itemsList.length > 0) ? selectedOrder.itemsList : [1]).length})</span>
                  </div>
                  <span className="text-[10px] text-[#8C6D58]">Click to download item receipt</span>
                </div>

                <div className="divide-y divide-[#DFC8A8]/60">
                  {((Array.isArray(selectedOrder.itemsList) && selectedOrder.itemsList.length > 0)
                    ? selectedOrder.itemsList
                    : [{
                        id: selectedOrder.productId || 'prod-1',
                        name: selectedOrder.items || 'Handcrafted Heritage Creation',
                        selectedSize: 'Standard',
                        quantity: 1,
                        price: selectedOrder.amount || 0
                      }]
                  ).map((item, idx) => (
                    <div 
                      key={item.id || idx}
                      className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold bg-[#5B1421]/10 text-[#5B1421] px-1.5 py-0.5 rounded border border-[#5B1421]/20">
                            ID: {item.id || `prod-${idx + 1}`}
                          </span>
                          <span className="font-serif font-bold text-[#2C1810] truncate">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#8C6D58] mt-0.5">
                          {item.selectedSize ? `Option: ${item.selectedSize} | ` : ''}Qty: {item.quantity || 1} &bull; ৳{(item.price || 0).toLocaleString()}
                        </div>
                      </div>

                      {/* PDF Receipt button beside this product */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          generateReceiptPdf(selectedOrder, { specificItem: item });
                        }}
                        className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#FFFAF3] text-[#5B1421] border border-[#DFC8A8] hover:bg-[#5B1421] hover:text-[#FFF2DF] hover:border-[#5B1421] transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-sm"
                        title={`Download receipt for ${item.name}`}
                      >
                        <FileText className="w-3 h-3 text-[#D4AF37]" />
                        <span>Receipt (.PDF)</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Full Description */}
              <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Order Description</span>
                </div>
                <p className="text-xs text-[#5D4638] leading-relaxed">
                  {selectedOrder.description || selectedOrder.items}
                </p>
              </div>

              {/* Patron & Shipping Details */}
              <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-1.5 text-xs">
                <div className="font-bold text-[#5B1421]">Delivery Address:</div>
                <div className="text-[#2C1810] font-medium">{selectedOrder.customer}</div>
                <div className="text-[#6B5344]">{selectedOrder.phone}</div>
                <div className="text-[#6B5344]">{selectedOrder.address || "Heritage Express Delivery, Dhaka"}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#DFC8A8]">
                <span className="text-xs font-bold text-[#8C6D58]">Total Amount:</span>
                <span className="font-serif text-xl font-bold text-[#5B1421]">
                  {formatPrice(selectedOrder.amount)}
                </span>
              </div>

              {/* Download Master Order Receipt (.PDF) */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  generateReceiptPdf(selectedOrder, { download: true });
                }}
                className="w-full py-2.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] font-semibold text-xs tracking-wider hover:bg-[#430E18] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:scale-[1.02] active:scale-95"
              >
                <Download className="w-4 h-4 text-[#D4AF37]" />
                <span>Download Complete Order Receipt (.PDF)</span>
              </button>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-2.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] font-semibold text-xs uppercase tracking-wider hover:bg-[#430E18]"
              >
                Close Details
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
