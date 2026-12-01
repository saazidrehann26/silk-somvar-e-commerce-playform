import React, { useState, useEffect } from 'react';
import { 
  X, 
  Lock, 
  Calendar, 
  CreditCard, 
  Truck, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Save, 
  Trash2, 
  Info,
  Download
} from 'lucide-react';
import { generateReceiptPdf } from '../../utils/receiptPdfGenerator';

export default function EditOrderModal({
  isOpen,
  onClose,
  order,
  onSave,
  onDelete
}) {
  const [formData, setFormData] = useState({
    id: '',
    purchaseDate: '',
    customer: '',
    email: '',
    phone: '',
    address: '',
    items: '',
    description: '',
    amount: 0,
    paymentStatus: 'Pending',
    deliveryStatus: 'Processing'
  });

  useEffect(() => {
    if (order) {
      setFormData({
        id: order.id,
        purchaseDate: order.purchaseDate || '',
        customer: order.customer || '',
        email: order.email || '',
        phone: order.phone || '',
        address: order.address || '',
        items: order.items || '',
        description: order.description || '',
        amount: order.amount || 0,
        paymentStatus: order.paymentStatus === 'Paid' ? 'Paid' : 'Pending',
        deliveryStatus: order.deliveryStatus || 'Processing'
      });
    }
  }, [order, isOpen]);

  if (!isOpen || !order) return null;

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      maximumFractionDigits: 0
    }).format(amount).replace('BDT', '৳');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    // Only paymentStatus and deliveryStatus are updated by admin
    onSave({
      ...order,
      paymentStatus: formData.paymentStatus,
      deliveryStatus: formData.deliveryStatus
    });
    onClose();
  };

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
        <div className="p-5 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-xl font-bold text-[#5B1421]">
                Update Order Status
              </span>
              <span className="font-mono text-sm font-bold bg-[#5B1421] text-[#FFF2DF] px-2.5 py-0.5 rounded-lg border border-[#D4AF37]/50">
                #{formData.id}
              </span>
            </div>
            <p className="text-xs text-[#8C6D58] mt-1">
              Admin access is restricted to Payment Status and Delivery Status. Order details are read-only.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F5E4CB] text-[#5B1421] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          
          {/* THE 2 EDITABLE ADMIN STATUS CONTROLS */}
          <div className="bg-[#FFF2DF] p-5 rounded-2xl border-2 border-[#D4AF37]/50 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Payment Status (ONLY EDITABLE) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#5B1421]" />
                  <span>Payment Status</span>
                </label>
                <select
                  name="paymentStatus"
                  value={formData.paymentStatus}
                  onChange={(e) => setFormData(p => ({ ...p, paymentStatus: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-[#FFFAF3] text-[#2C1810] text-sm font-bold rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] cursor-pointer shadow-sm"
                >
                  <option value="Paid">PAID</option>
                  <option value="Pending">PENDING</option>
                </select>
                <span className="text-[10px] text-[#8C6D58] block mt-1">
                  Select payment confirmation state
                </span>
              </div>

              {/* 2. Delivery Status (ONLY EDITABLE) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#5B1421]" />
                  <span>Delivery Status</span>
                </label>
                <select
                  name="deliveryStatus"
                  value={formData.deliveryStatus}
                  onChange={(e) => setFormData(p => ({ ...p, deliveryStatus: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-[#FFFAF3] text-[#2C1810] text-sm font-bold rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] cursor-pointer shadow-sm"
                >
                  <option value="Processing">Processing (New Order)</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <span className="text-[10px] text-[#8C6D58] block mt-1">
                  Updates customer tracking in real-time
                </span>
              </div>
            </div>
          </div>

          {/* READ-ONLY CUSTOMER & ORDER DETAILS (All edit options removed) */}
          <div className="bg-[#FFF2DF]/60 p-5 rounded-2xl border border-[#DFC8A8] space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#8C6D58] flex items-center justify-between pb-2.5 border-b border-[#DFC8A8]/60">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#8C6D58]" />
                <span>Patron & Order Details (Read-Only)</span>
              </span>
              <span className="text-[11px] text-[#8C6D58]">
                {formatDate(formData.purchaseDate)}
              </span>
            </div>

            {/* Patron Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
              <div className="bg-[#FFFAF3] p-3 rounded-xl border border-[#DFC8A8]/70">
                <span className="text-[#8C6D58] block text-[11px] font-semibold mb-0.5">Patron Name:</span>
                <span className="font-bold text-[#2C1810] text-sm">{formData.customer || "Valued Patron"}</span>
              </div>

              <div className="bg-[#FFFAF3] p-3 rounded-xl border border-[#DFC8A8]/70">
                <span className="text-[#8C6D58] block text-[11px] font-semibold mb-0.5">Contact Phone:</span>
                <span className="font-medium text-[#2C1810]">{formData.phone || "—"}</span>
              </div>

              <div className="bg-[#FFFAF3] p-3 rounded-xl border border-[#DFC8A8]/70">
                <span className="text-[#8C6D58] block text-[11px] font-semibold mb-0.5">Total Amount:</span>
                <span className="font-serif font-bold text-[#5B1421] text-sm">
                  {formatPrice(formData.amount)}
                </span>
              </div>
            </div>

            {/* Email & Delivery Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FFFAF3] p-3 rounded-xl border border-[#DFC8A8]/70">
                <span className="text-[#8C6D58] block text-[11px] font-semibold mb-0.5">Email Address:</span>
                <span className="text-[#2C1810] break-all">{formData.email || "—"}</span>
              </div>

              <div className="bg-[#FFFAF3] p-3 rounded-xl border border-[#DFC8A8]/70">
                <span className="text-[#8C6D58] block text-[11px] font-semibold mb-0.5">Delivery Address:</span>
                <span className="text-[#2C1810] leading-relaxed">{formData.address || "Heritage Handloom Delivery"}</span>
              </div>
            </div>

            {/* Read-Only Description Display (Textarea Edit Option Removed) */}
            <div className="bg-[#FFFAF3] p-3.5 rounded-xl border border-[#DFC8A8]/70 space-y-1">
              <span className="text-[11px] font-bold text-[#5B1421] uppercase tracking-wider block">
                Ordered Items & Description
              </span>
              <p className="text-xs text-[#5D4638] leading-relaxed">
                {formData.description || formData.items || "Authentic Bangladeshi handloom creation."}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#DFC8A8] flex items-center justify-between gap-3">
            {onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete order #${formData.id}?`)) {
                    onDelete(formData.id);
                    onClose();
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-rose-700 hover:text-rose-900 hover:bg-rose-50 rounded-xl border border-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Order</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => generateReceiptPdf(order, { download: true })}
                className="px-4 py-2.5 rounded-xl border border-[#DFC8A8] text-[#5B1421] hover:bg-[#F5E4CB] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                title="Download Official Receipt (.PDF)"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Download Receipt (.PDF)</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-[#DFC8A8] text-[#5B1421] hover:bg-[#F5E4CB] text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-semibold uppercase tracking-wider border border-[#D4AF37]/50 shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#D4AF37]" />
                <span>Save Status Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
