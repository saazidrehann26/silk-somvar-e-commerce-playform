import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  FileText, 
  Download, 
  CheckCircle2, 
  Calendar, 
  User, 
  Phone, 
  MapPin, 
  CreditCard, 
  Truck, 
  Sparkles,
  ShoppingBag,
  Layers,
  Search,
  ChevronDown
} from 'lucide-react';
import { generateOrderId, createStoredOrder } from '../../utils/orderStorage';
import { getStoredProducts } from '../../utils/productStorage';
import { generateReceiptPdf, COMPANY_INFO } from '../../utils/receiptPdfGenerator';

export default function CreateManualOrderModal({
  isOpen,
  onClose,
  onOrderCreated
}) {
  const [productsList, setProductsList] = useState([]);
  
  // Auto-generate fresh Order ID matching the system's exact format
  const [orderId, setOrderId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [additionalPhone, setAdditionalPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [paymentStatus, setPaymentStatus] = useState('Pending');
  const [deliveryStatus, setDeliveryStatus] = useState('Processing');
  const [deliveryFee, setDeliveryFee] = useState(0);

  // Dynamic Products List
  const [items, setItems] = useState([
    {
      id: 'prod-1',
      name: '',
      selectedSize: '',
      quantity: 1,
      price: 0
    }
  ]);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setProductsList(getStoredProducts());
      setOrderId(generateOrderId());
      setPurchaseDate(new Date().toISOString().split('T')[0]);
      setCustomer('');
      setPhone('');
      setAdditionalPhone('');
      setEmail('');
      setAddress('');
      setPaymentMethod('Cash on Delivery');
      setPaymentStatus('Pending');
      setDeliveryStatus('Processing');
      setDeliveryFee(0);
      setItems([
        {
          id: 'prod-1',
          name: '',
          selectedSize: 'Standard',
          quantity: 1,
          price: 0
        }
      ]);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProductSelect = (index, selectedProd) => {
    const found = typeof selectedProd === 'object' && selectedProd !== null
      ? selectedProd
      : productsList.find((p) => p.id === selectedProd);
    if (!found) return;

    setItems((prev) => {
      const copy = [...prev];
      const defaultOption = found.options 
        ? found.options.split(',')[0].trim() 
        : (Array.isArray(found.sizes) && found.sizes[0] ? found.sizes[0] : 'Standard');

      copy[index] = {
        ...copy[index],
        id: found.id,
        name: found.name,
        price: found.price || 0,
        selectedSize: defaultOption
      };
      return copy;
    });
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        [field]: field === 'quantity' || field === 'price' ? Number(value) : value
      };
      return copy;
    });
  };

  const handleAddItem = () => {
    const nextIdx = items.length + 1;
    setItems((prev) => [
      ...prev,
      {
        id: `prod-${nextIdx}`,
        name: '',
        selectedSize: 'Standard',
        quantity: 1,
        price: 0
      }
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((acc, item) => acc + (Number(item.quantity) || 1) * (Number(item.price) || 0), 0);
  const totalAmount = subtotal + Number(deliveryFee || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customer.trim()) {
      setError('Please provide customer name.');
      return;
    }
    if (!phone.trim()) {
      setError('Please provide mobile number.');
      return;
    }
    if (!address.trim()) {
      setError('Please provide delivery address.');
      return;
    }
    if (items.some((item) => !item.name.trim())) {
      setError('Please provide a name for all product items.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const combinedPhone = additionalPhone.trim() 
      ? `${phone.trim()}, ${additionalPhone.trim()}`
      : phone.trim();

    const itemsSummary = items
      .map((item) => `${item.name} (${item.selectedSize || 'Standard'} x ${item.quantity || 1})`)
      .join(', ');

    const description = `Handloom order containing ${items.length} item(s): ${itemsSummary}. Deliver to: ${address.trim()}. Contact: ${combinedPhone}.`;

    // Create order with the chosen Order ID
    const newOrder = createStoredOrder({
      id: orderId.trim() || generateOrderId(),
      purchaseDate,
      customer: customer.trim(),
      email: email.trim() || `${customer.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      phone: combinedPhone,
      address: address.trim(),
      items: items.map((i) => i.name).join(', '),
      description,
      amount: totalAmount,
      paymentMethod,
      paymentStatus,
      deliveryStatus,
      itemsList: items
    });

    // Automatically generate and download the .PDF receipt immediately!
    generateReceiptPdf(newOrder, { download: true });

    setIsSubmitting(false);
    if (onOrderCreated) {
      onOrderCreated(newOrder);
    }
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-3xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#FFF2DF] px-6 py-4 border-b border-[#DFC8A8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5B1421] text-[#D4AF37] flex items-center justify-center shadow-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#5B1421] leading-tight">
                Create Custom Receipt (.PDF)
              </h2>
              <p className="text-[11px] text-[#8C6D58]">
                Generate custom order receipts with bespoke customer & product details and instant .PDF download
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Company Header Notice */}
        <div className="bg-[#5B1421] text-[#FFF2DF] px-6 py-2 flex items-center justify-between text-xs">
          <span className="font-serif font-bold text-[#D4AF37]">{COMPANY_INFO.name}</span>
          <span className="text-[11px] text-white/80">Phone: {COMPANY_INFO.phone} | {COMPANY_INFO.email}</span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Section 1: Order Metadata */}
          <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Order Identifier & Date</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Order ID (Matches Storefront & Tracking)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    required
                    className="flex-1 font-mono font-bold px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#5B1421] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                  />
                  <button
                    type="button"
                    onClick={() => setOrderId(generateOrderId())}
                    className="px-2.5 py-2 text-[10px] font-bold rounded-xl bg-[#F5E4CB] text-[#5B1421] border border-[#DFC8A8] hover:bg-[#5B1421] hover:text-[#FFF2DF] transition-colors"
                    title="Generate New ID"
                  >
                    Regenerate
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Purchase Date
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Patron / Customer Info */}
          <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Customer / Patron Details</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Full Customer Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Farhan Rahman"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Primary Mobile Number *
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +880 1712-345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Alternative Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +880 1819-234567"
                  value={additionalPhone}
                  onChange={(e) => setAdditionalPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Customer Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="e.g. customer@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                Delivery Address (Building/Plot, Road, District) *
              </label>
              <textarea
                rows="2"
                placeholder="House 42, Road 7, Dhanmondi, Dhaka"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] text-xs focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
              />
            </div>
          </div>

          {/* Section 3: Ordered Products Breakdown */}
          <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Products & Line Items</span>
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Add Another Item</span>
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div 
                  key={idx}
                  className="bg-[#FFFAF3] p-3.5 rounded-xl border border-[#DFC8A8]/80 space-y-2 relative"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-[#DFC8A8]/40">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D58]">
                      Item #{idx + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="text-rose-600 hover:text-rose-800 text-[10px] flex items-center gap-0.5 font-bold"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  {/* Searchable Auto-Fill Product Picker */}
                  {productsList.length > 0 && (
                    <ProductSearchPicker
                      products={productsList}
                      onSelectProduct={(p) => handleProductSelect(idx, p)}
                      currentValue={item.name ? `[${item.id}] ${item.name}` : ''}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-[#5B1421] mb-0.5">
                        Product ID *
                      </label>
                      <input
                        type="text"
                        value={item.id}
                        onChange={(e) => handleItemChange(idx, 'id', e.target.value)}
                        placeholder="e.g. prod-1"
                        required
                        className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg bg-[#FFF2DF] border border-[#DFC8A8]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-[#5B1421] mb-0.5">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                        placeholder="e.g. Dhakai Jamdani Muslin Saree"
                        required
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-[#FFF2DF] border border-[#DFC8A8]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-[#5B1421] mb-0.5">
                        Option / Dimensions
                      </label>
                      <input
                        type="text"
                        value={item.selectedSize}
                        onChange={(e) => handleItemChange(idx, 'selectedSize', e.target.value)}
                        placeholder="Standard 5.5m + Blouse Piece"
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-[#FFF2DF] border border-[#DFC8A8]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-[#5B1421] mb-0.5">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-[#FFF2DF] border border-[#DFC8A8]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-[#5B1421] mb-0.5">
                        Unit Price (৳)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-[#FFF2DF] border border-[#DFC8A8]"
                      />
                    </div>
                  </div>

                  <div className="text-right text-[11px] font-semibold text-[#5B1421] pt-1">
                    Line Total: ৳{((Number(item.quantity) || 1) * (Number(item.price) || 0)).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Payment & Delivery Method */}
          <div className="bg-[#FFF2DF] p-4 rounded-2xl border border-[#DFC8A8] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Payment & Fulfillment</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810]"
                >
                  <option value="Cash on Delivery">Cash on Delivery</option>
                  <option value="QR Payment">QR Payment</option>
                  <option value="Online / bKash / Card">Online / bKash / Card</option>
                  <option value="Manual Bank Transfer">Manual Bank Transfer</option>
                  <option value="Cash at Showroom">Cash at Showroom</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Delivery Status
                </label>
                <select
                  value={deliveryStatus}
                  onChange={(e) => setDeliveryStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810]"
                >
                  <option value="Processing">Processing</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div className="text-xs pt-1">
              <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                Delivery Fee (৳)
              </label>
              <input
                type="number"
                min="0"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="w-full max-w-xs px-3 py-2 rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810]"
              />
            </div>
          </div>

          {/* Section 5: Financial Total Summary */}
          <div className="bg-[#5B1421] text-[#FFF2DF] p-4 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-xs text-[#DFC8A8] block">Subtotal: ৳{subtotal.toLocaleString()} + Delivery: ৳{deliveryFee}</span>
              <span className="font-serif text-lg font-bold text-[#FFF2DF]">
                Final Order Total: ৳{totalAmount.toLocaleString()}
              </span>
            </div>
            <div className="text-right text-[11px] text-[#D4AF37]">
              <span>Receipt will automatically download as .PDF</span>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#DFC8A8]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#DFC8A8] text-[#5B1421] hover:bg-[#F5E4CB] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] text-xs font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#D4AF37]" />
              <span>Generate & Download Custom .PDF Receipt</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Searchable Product Auto-Fill Picker Component
 */
function ProductSearchPicker({ products, onSelectProduct, currentValue = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProducts = products.filter((p) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    return (
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.id && p.id.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="relative text-xs" ref={wrapperRef}>
      <label className="block text-[10px] font-bold text-[#8C6D58] mb-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[#5B1421]">
          <Search className="w-3 h-3 text-[#D4AF37]" />
          <span>Search & Select Product (Auto-Fill)</span>
        </span>
        {isOpen && searchTerm.trim() && (
          <span className="text-[9px] text-[#5B1421] font-semibold bg-[#F5E4CB] px-1.5 py-0.2 rounded border border-[#DFC8A8]">
            {filteredProducts.length} matching
          </span>
        )}
      </label>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={isOpen ? searchTerm : (currentValue || '')}
          onFocus={() => {
            setIsOpen(true);
            setSearchTerm('');
          }}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Search by product name, ID (e.g. sar-01), or category..."
          className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] placeholder-[#8C6D58]/80 focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] focus:bg-[#FFFAF3] transition-all"
        />
        {searchTerm || (isOpen && currentValue) ? (
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C6D58] hover:text-[#5B1421] p-0.5 rounded-full hover:bg-[#F5E4CB] cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C6D58] hover:text-[#5B1421] p-0.5 cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filtered Dropdown Results Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-[#FFFAF3] rounded-2xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-56 overflow-y-auto animate-fade-in">
          {filteredProducts.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#8C6D58]">
              No products found matching "{searchTerm}"
            </div>
          ) : (
            <div className="divide-y divide-[#DFC8A8]/40">
              {filteredProducts.map((p) => {
                const img = p.image || (Array.isArray(p.images) ? p.images[0] : null);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(p);
                      setSearchTerm('');
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2.5 hover:bg-[#FFF2DF] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {img ? (
                        <img 
                          src={img} 
                          alt={p.name} 
                          className="w-9 h-9 rounded-lg object-cover border border-[#DFC8A8] flex-shrink-0 bg-[#F5E4CB]"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[#F5E4CB] flex items-center justify-center text-[#5B1421] font-bold text-[10px] flex-shrink-0 border border-[#DFC8A8]">
                          {p.id.slice(0, 3).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[9px] font-bold bg-[#5B1421]/10 text-[#5B1421] px-1.5 py-0.2 rounded border border-[#5B1421]/20">
                            {p.id}
                          </span>
                          <span className="font-semibold text-xs text-[#2C1810] group-hover:text-[#5B1421] truncate">
                            {p.name}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#8C6D58] mt-0.5">
                          <span className="font-medium text-[#5B1421]">{p.category}</span> &bull; {p.options ? p.options.split(',')[0] : 'Standard'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-serif font-bold text-xs text-[#5B1421]">
                        ৳{(p.price || 0).toLocaleString()}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
