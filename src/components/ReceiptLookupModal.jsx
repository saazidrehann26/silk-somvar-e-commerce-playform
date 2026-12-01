import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  FileText, 
  Download, 
  Package, 
  Calendar, 
  CreditCard, 
  Truck, 
  CheckCircle2, 
  Copy, 
  Check, 
  ChevronRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { getStoredOrders, isOrderOwnedByUser, getPlacedOrderIds } from '../utils/orderStorage';
import { generateReceiptPdf, formatCurrency, COMPANY_INFO } from '../utils/receiptPdfGenerator';

export default function ReceiptLookupModal({
  isOpen,
  onClose,
  initialOrderId = '',
  currentUser,
  onOpenOrderTracking
}) {
  const [orders, setOrders] = useState(getStoredOrders);
  const [searchQuery, setSearchQuery] = useState(initialOrderId);
  const [copiedId, setCopiedId] = useState(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState(null);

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
    if (initialOrderId) {
      setSearchQuery(initialOrderId);
    }
  }, [initialOrderId]);

  if (!isOpen) return null;

  const handleCopy = (id, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (order, specificItem = null, e) => {
    if (e) e.stopPropagation();
    generateReceiptPdf(order, { specificItem, download: true });
    setDownloadSuccessId(specificItem ? `${order.id}-${specificItem.id}` : order.id);
    setTimeout(() => setDownloadSuccessId(null), 3000);
  };

  // Strictly isolate orders to the current user (Users can ONLY see their own receipts, NEVER others)
  const userScopedOrders = orders.filter((o) => {
    // 1. If logged in as registered user: strictly ONLY their own orders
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

  // Filter within user's own scoped orders if searching
  const visibleOrders = userScopedOrders.filter((o) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (o.id && o.id.toLowerCase().includes(q)) ||
      (o.items && o.items.toLowerCase().includes(q)) ||
      (o.description && o.description.toLowerCase().includes(q))
    );
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#FFF2DF] px-6 py-4 border-b border-[#DFC8A8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5B1421] text-[#D4AF37] flex items-center justify-center shadow-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#5B1421] leading-tight">
                Official Order Receipt (.PDF)
              </h2>
              <p className="text-[11px] text-[#8C6D58]">
                Download authentic invoices with matching Order ID & Product ID
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Company Summary Banner */}
        <div className="bg-[#5B1421] text-[#FFF2DF] px-6 py-2.5 flex flex-wrap items-center justify-between text-[11px] gap-2 border-b border-[#D4AF37]/40">
          <span className="font-serif font-bold tracking-wider text-[#D4AF37]">
            {COMPANY_INFO.name}
          </span>
          <span className="text-white/80">
            {COMPANY_INFO.address} &bull; {COMPANY_INFO.phone} &bull; {COMPANY_INFO.email}
          </span>
        </div>

        {/* Search Bar */}
        <div className="p-4 sm:p-5 border-b border-[#DFC8A8] bg-[#FFFAF3]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C6D58] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID (e.g. SS-2026-904) or Phone Number..."
              className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm rounded-2xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] placeholder-[#8C6D58] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6D58] hover:text-[#5B1421]"
                title="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#8C6D58]">
            <span>
              {currentUser && !currentUser.isGuest ? (
                <>Private receipts for <strong className="text-[#5B1421]">{currentUser.name}</strong> ({visibleOrders.length})</>
              ) : (
                <>Guest Session: Showing orders placed in this session ({visibleOrders.length})</>
              )}
            </span>
            {onOpenOrderTracking && (
              <button
                onClick={() => {
                  onClose();
                  onOpenOrderTracking(searchQuery);
                }}
                className="text-[#5B1421] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Track live delivery</span>
              </button>
            )}
          </div>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {visibleOrders.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#F5E4CB] text-[#5B1421] flex items-center justify-center mx-auto shadow-inner">
                <FileText className="w-8 h-8 opacity-70" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#5B1421]">
                {currentUser && !currentUser.isGuest
                  ? `No Receipts Found for ${currentUser.name}`
                  : 'No Receipts Found'}
              </h3>
              <p className="text-xs text-[#8C6D58] max-w-sm mx-auto leading-relaxed">
                {currentUser && !currentUser.isGuest
                  ? searchQuery
                    ? `None of your personal orders match "${searchQuery}". Users can only view their own receipts.`
                    : `You do not have any orders under this account yet. Only orders placed under your account will appear here privately.`
                  : searchQuery
                    ? `No matching order found for "${searchQuery}". Users can only view their own receipts.`
                    : `You have not placed any orders in this session. When you place an order, your official purchase receipt will appear here privately.`}
              </p>
            </div>
          ) : (
            visibleOrders.map((ord) => {
              const itemsList = Array.isArray(ord.itemsList) && ord.itemsList.length > 0 
                ? ord.itemsList 
                : [{
                    id: ord.productId || 'prod-1',
                    name: ord.items || 'Handcrafted Silk Creation',
                    selectedSize: 'Standard',
                    quantity: 1,
                    price: ord.amount || 0
                  }];

              const isSuccess = downloadSuccessId === ord.id;

              return (
                <div 
                  key={ord.id}
                  className="bg-[#FFF2DF] rounded-2xl border border-[#DFC8A8] p-4 sm:p-5 shadow-sm space-y-3.5 transition-all hover:border-[#5B1421]/40"
                >
                  {/* Top Bar: Order ID, Date & Main Download Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DFC8A8]/60 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 font-mono font-bold text-sm sm:text-base text-[#5B1421]">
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
                      <span className="text-[10px] bg-[#5B1421]/10 text-[#5B1421] font-bold px-2 py-0.5 rounded-full">
                        {ord.paymentStatus === 'Paid' ? 'PAID' : 'PENDING'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#8C6D58] hidden sm:inline">
                        {ord.purchaseDate}
                      </span>
                      {/* Master PDF Download Button for this order */}
                      <button
                        onClick={(e) => handleDownload(ord, null, e)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition-all duration-200 cursor-pointer ${
                          isSuccess
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] hover:scale-105 active:scale-95'
                        }`}
                        title="Download Complete Order Receipt (.PDF)"
                      >
                        {isSuccess ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Downloaded!</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Download Receipt (.PDF)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Customer & Payment Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[#8C6D58] font-medium">Patron: </span>
                      <strong className="text-[#2C1810]">{ord.customer}</strong>
                      <span className="text-[#8C6D58] block text-[11px]">{ord.phone}</span>
                    </div>
                    <div>
                      <span className="text-[#8C6D58] font-medium">Payment Method: </span>
                      <strong className="text-[#5B1421]">{ord.paymentMethod || (ord.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery')}</strong>
                    </div>
                  </div>

                  {/* Product Items Breakdown with .PDF button beside each product */}
                  <div className="bg-[#FFFAF3] rounded-xl border border-[#DFC8A8]/60 p-3 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D58] block">
                      Ordered Products ({itemsList.length})
                    </span>
                    <div className="divide-y divide-[#DFC8A8]/40">
                      {itemsList.map((item, idx) => {
                        const itemSuccessKey = `${ord.id}-${item.id}`;
                        const isItemSuccess = downloadSuccessId === itemSuccessKey;

                        return (
                          <div 
                            key={item.id || idx}
                            className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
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
                                {item.selectedSize ? `Size/Option: ${item.selectedSize}` : 'Standard'} &bull; Qty: {item.quantity || 1} &bull; ৳{(item.price || 0).toLocaleString()}
                              </div>
                            </div>

                            {/* Download button for this individual product */}
                            <button
                              onClick={(e) => handleDownload(ord, item, e)}
                              className={`flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                                isItemSuccess
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-[#FFF2DF] text-[#5B1421] border-[#DFC8A8] hover:bg-[#5B1421] hover:text-[#FFF2DF] hover:border-[#5B1421]'
                              }`}
                              title={`Download receipt for ${item.name}`}
                            >
                              <Download className="w-3 h-3 text-[#D4AF37]" />
                              <span>Receipt (.PDF)</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Footer Total */}
                  <div className="flex items-center justify-between pt-1 text-xs font-semibold">
                    <span className="text-[#8C6D58]">Total Amount:</span>
                    <span className="font-serif text-base font-bold text-[#5B1421]">
                      ৳{(ord.amount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Bottom Bar */}
        <div className="bg-[#FFF2DF] px-6 py-3 border-t border-[#DFC8A8] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#8C6D58]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Guaranteed Authentic Bangladeshi Handloom Receipt</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] font-semibold hover:bg-[#430E18] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
