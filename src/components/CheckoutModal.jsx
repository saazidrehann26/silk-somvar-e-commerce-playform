import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Truck, 
  CreditCard, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Phone,
  Plus,
  Trash2,
  Info,
  AlertCircle,
  QrCode,
  Maximize2
} from 'lucide-react';
import { createStoredOrder } from '../utils/orderStorage';

export default function CheckoutModal({ 
  isOpen, 
  onClose, 
  cartItems = [], 
  onOrderPlaced,
  currentUser
}) {
  const [formData, setFormData] = useState({
    customer: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    address: '',
    paymentMethod: 'Cash on Delivery'
  });

  // Multiple mobile numbers support
  const [extraPhones, setExtraPhones] = useState([]);

  // Full-screen QR code view state
  const [showFullScreenQr, setShowFullScreenQr] = useState(false);

  const handleSelectPaymentMethod = (method) => {
    setFormData((p) => ({ ...p, paymentMethod: method }));
    if (method === 'QR Payment') {
      setShowFullScreenQr(true);
    }
  };

  // Keep form in sync when current user changes or modal opens
  useEffect(() => {
    if (currentUser && !currentUser.isGuest) {
      setFormData((prev) => ({
        ...prev,
        customer: currentUser.name || prev.customer,
        email: currentUser.email || prev.email,
        phone: currentUser.phone || prev.phone
      }));
    }
  }, [currentUser, isOpen]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 3000 ? 0 : 120;
  const totalAmount = subtotal + deliveryFee;

  // Validation: user cannot access the final button without inputting the mobile number
  const isMobileProvided = Boolean(formData.phone && formData.phone.trim().length > 0);
  const isButtonAccessible = isMobileProvided && !isSubmitting;

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddExtraPhone = () => {
    setExtraPhones((prev) => [...prev, '']);
  };

  const handleExtraPhoneChange = (index, value) => {
    setExtraPhones((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleRemoveExtraPhone = (index) => {
    setExtraPhones((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.customer.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!formData.phone.trim()) {
      setError('Mobile number is required to place the order.');
      return;
    }
    if (!formData.address.trim()) {
      setError('Please provide your delivery address (building/plot no., road no., district).');
      return;
    }

    setIsSubmitting(true);
    setError('');

    // Combine primary phone and any additional phones entered
    const allPhonesList = [formData.phone.trim(), ...extraPhones.map((p) => p.trim()).filter(Boolean)];
    const combinedPhone = allPhonesList.join(', ');

    // Summary of items
    const itemsSummary = cartItems
      .map((item) => `${item.name} (${item.selectedSize || 'Standard'} x ${item.quantity})`)
      .join(', ');

    const description = `Handloom order containing ${cartItems.length} item(s): ${itemsSummary}. Deliver to: ${formData.address.trim()}. Contact: ${combinedPhone}.`;

    // Create order with automatically generated Order ID
    const newOrder = createStoredOrder({
      userId: currentUser ? currentUser.id : 'guest',
      customer: formData.customer.trim(),
      email: formData.email.trim() || `${formData.customer.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      phone: combinedPhone,
      address: formData.address.trim(),
      items: cartItems.map((i) => i.name).join(', '),
      description,
      amount: totalAmount,
      paymentMethod: formData.paymentMethod || 'Cash on Delivery',
      paymentStatus: formData.paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      deliveryStatus: 'Processing',
      itemsList: cartItems
    });

    setIsSubmitting(false);
    onOrderPlaced(newOrder);
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      >
        <div 
          className="relative w-full max-w-xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
        <div className="p-5 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5B1421] text-[#D4AF37] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#5B1421]">
                Complete Your Artisan Order
              </h3>
              <p className="text-xs text-[#8C6D58]">
                Unique Order ID will be generated automatically upon placement
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F5E4CB] text-[#5B1421] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-100 text-rose-800 border border-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Selected Product Summary Card */}
          <div className="bg-[#FFF2DF] p-3.5 rounded-2xl border border-[#DFC8A8] space-y-2">
            <div className="flex items-center justify-between border-b border-[#DFC8A8]/60 pb-2">
              <span className="text-xs font-bold text-[#5B1421] uppercase tracking-wider">
                Ordering {cartItems.length} Handloom Item(s)
              </span>
              <span className="font-serif font-bold text-sm text-[#5B1421]">
                {formatPrice(totalAmount)}
              </span>
            </div>
            
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs text-[#2C1810]">
                  <div className="flex items-center gap-2 truncate">
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover border border-[#DFC8A8] flex-shrink-0" />
                    )}
                    <span className="truncate font-medium">{item.name}</span>
                    <span className="text-[11px] text-[#8C6D58] bg-[#FFFAF3] px-1.5 py-0.5 rounded border border-[#DFC8A8]/60 flex-shrink-0">
                      {item.selectedSize || 'Standard'}
                    </span>
                  </div>
                  <span className="font-semibold text-[#5B1421] flex-shrink-0 ml-2">
                    {item.quantity > 1 ? `${item.quantity} x ` : ''}{formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Full Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="customer"
              required
              value={formData.customer}
              onChange={handleChange}
              placeholder="e.g. Nusrat Jahan"
              className="w-full px-4 py-2.5 bg-[#FFF2DF] text-xs sm:text-sm rounded-xl border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
            />
          </div>

          {/* Mobile Number & Multiple Numbers Support */}
          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                  Mobile Number *
                </label>
                <span className="text-[11px] text-[#8C6D58]">
                  Primary contact (Required)
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C6D58]">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 01712-345678"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FFF2DF] text-xs sm:text-sm rounded-xl border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>
            </div>

            {/* Dynamic Additional Mobile Numbers */}
            {extraPhones.map((phoneVal, index) => (
              <div key={index} className="animate-fade-in">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C6D58]">
                    Alternative Mobile Number {index + 1}
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveExtraPhone(index)}
                    className="text-[11px] text-[#8A1E34] hover:text-[#5B1421] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="relative flex items-center gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C6D58]">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      value={phoneVal}
                      onChange={(e) => handleExtraPhoneChange(index, e.target.value)}
                      placeholder={`e.g. 01812-34567${index + 1}`}
                      className="w-full pl-10 pr-4 py-2 bg-[#FFF2DF] text-xs sm:text-sm rounded-xl border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveExtraPhone(index)}
                    className="p-2.5 rounded-xl bg-[#FFF2DF] hover:bg-[#FBE8EB] text-[#8A1E34] border border-[#DFC8A8] hover:border-[#8A1E34] transition-colors cursor-pointer"
                    title="Remove this number"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {/* Button to add multiple mobile numbers */}
            <button
              type="button"
              onClick={handleAddExtraPhone}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FFF2DF] hover:bg-[#F5E4CB] text-[#5B1421] border border-[#DFC8A8] transition-colors cursor-pointer shadow-xs active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>+ Add another mobile number</span>
            </button>
          </div>

          {/* Delivery Address with Required Note */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1">
              Delivery Address *
            </label>
            <textarea
              name="address"
              required
              rows="3"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g. Building 14, Plot 22, Road 7, Sector 3, Uttara, Dhaka"
              className="w-full px-4 py-2.5 bg-[#FFF2DF] text-xs sm:text-sm rounded-xl border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421] resize-none"
            />

            {/* Mandatory User Note: Building/plot no, road no, district */}
            <div className="mt-2 p-3 rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] flex items-start gap-2.5 text-xs shadow-xs">
              <Info className="w-4 h-4 text-[#8C6D58] flex-shrink-0 mt-0.5" />
              <div className="text-[#5D4638] leading-relaxed">
                <span className="font-bold text-[#5B1421]">Note:</span> User must input building/plot no., road no., and district.
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['Cash on Delivery', 'QR Payment'].map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => handleSelectPaymentMethod(method)}
                  className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                    formData.paymentMethod === method
                      ? 'bg-[#5B1421] text-[#FFF2DF] border-[#5B1421] shadow-sm'
                      : 'bg-[#FFF2DF] text-[#430E18] border-[#DFC8A8] hover:border-[#5B1421]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            {formData.paymentMethod === 'QR Payment' && (
              <div 
                onClick={() => setShowFullScreenQr(true)}
                className="mt-3 p-3.5 rounded-2xl bg-[#FFF2DF] border border-[#DFC8A8] flex flex-col sm:flex-row items-center gap-3.5 animate-fade-in shadow-xs cursor-pointer hover:border-[#5B1421] transition-all group"
                title="Click to view QR code in full screen"
              >
                <div className="w-20 h-20 bg-white p-1 rounded-xl border border-[#DFC8A8] flex items-center justify-center flex-shrink-0 shadow-xs overflow-hidden relative">
                  <img src={`${import.meta.env.BASE_URL}qr.jpg`} alt="QR Code" className="w-full h-full object-contain" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Maximize2 className="w-5 h-5 text-white drop-shadow" />
                  </div>
                </div>
                <div className="text-xs text-[#5D4638] text-center sm:text-left space-y-1 flex-1">
                  <div className="font-bold text-[#5B1421] flex items-center justify-center sm:justify-start gap-1.5">
                    <span>scan this qr code to continue your payment</span>
                  </div>
                  <p className="text-[11px] text-[#8C6D58] leading-relaxed">
                    Tap to view QR code in full screen. Supports bKash, Nagad, Rocket, Upay & all Bangla QR banking apps.
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B1421] underline pt-0.5">
                    <Maximize2 className="w-3 h-3" />
                    <span>Click to view Full Screen</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Final Submit Button: User can't access this button without inputting mobile number */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!isButtonAccessible}
              className={`w-full py-3.5 rounded-xl font-semibold text-xs sm:text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2 ${
                !isMobileProvided
                  ? 'bg-[#EAD1B2] text-[#8C6D58] border border-[#DFC8A8] cursor-not-allowed opacity-80 select-none'
                  : isSubmitting
                  ? 'bg-[#5B1421]/70 text-[#FFF2DF] cursor-wait'
                  : 'bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] border border-[#D4AF37]/50 hover:scale-[1.01] active:scale-95 cursor-pointer shadow-lg'
              }`}
              title={!isMobileProvided ? "You must input mobile number to access and confirm order" : "Confirm and place your order"}
            >
              <span>Confirm & Place Order ({formatPrice(totalAmount)})</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>

            {/* Validation Notice when mobile number is missing */}
            {!isMobileProvided && (
              <p className="text-[11px] text-[#8A1E34] text-center font-medium flex items-center justify-center gap-1.5 mt-2">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Mobile number is required to access the final order button</span>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>

    {/* Full-Screen QR Payment Overlay Modal */}
    {showFullScreenQr && (
      <div 
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in"
        onClick={(e) => {
          e.stopPropagation();
          setShowFullScreenQr(false);
        }}
      >
        {/* Top Bar with Brand & Close Button */}
        <div 
          className="w-full max-w-sm sm:max-w-md flex items-center justify-between mb-3 text-white"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-xs sm:text-sm font-semibold tracking-wide flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#D4AF37]" />
            <span>Silk Somvar • Digital QR Payment</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowFullScreenQr(false);
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all cursor-pointer hover:scale-105"
            title="Close QR Code"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Requested Banner Message */}
        <div 
          className="w-full max-w-sm sm:max-w-md text-center mb-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-block px-5 py-2.5 rounded-full bg-[#5B1421] text-[#FFF2DF] text-xs sm:text-sm font-serif font-bold tracking-wide border border-[#D4AF37] shadow-2xl">
            scan this qr code to continue your payment
          </div>
        </div>

        {/* Full Screen QR Image Container */}
        <div 
          className="relative bg-white p-3 sm:p-4 rounded-3xl border-2 border-[#D4AF37] shadow-2xl max-w-sm sm:max-w-md w-full flex items-center justify-center overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <img 
            src={`${import.meta.env.BASE_URL}qr.jpg`} 
            alt="scan this qr code to continue your payment" 
            className="w-full h-auto max-h-[60vh] sm:max-h-[66vh] object-contain rounded-2xl select-none"
          />
        </div>

        {/* Return button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowFullScreenQr(false);
          }}
          className="mt-4 px-6 py-2.5 rounded-full bg-[#FFF2DF] hover:bg-[#F5E4CB] text-[#5B1421] text-xs font-bold uppercase tracking-wider shadow-lg border border-[#DFC8A8] transition-all cursor-pointer hover:scale-105"
        >
          Done / Return to Checkout
        </button>
      </div>
    )}
  </>
  );
}
