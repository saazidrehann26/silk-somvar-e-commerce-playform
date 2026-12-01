import React, { useState } from 'react';
import { X, Lock, Mail, User, Shield, Phone, CheckCircle2, LogOut } from 'lucide-react';
import { DEMO_USERS } from '../utils/userStorage';

export default function LoginModal({ isOpen, onClose, onLoginSuccess, currentUser, onLogout }) {
  if (!isOpen) return null;

  // When a user is already logged in, show ONLY the Log Out option and NO other information
  if (currentUser && !currentUser.isGuest) {
    return (
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      >
        <div 
          className="relative w-full max-w-xs bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl p-6 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (onLogout) onLogout();
              onClose();
            }}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] rounded-xl font-bold text-sm shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#D4AF37]" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    );
  }

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notification, setNotification] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setNotification('Please fill in both email and password.');
      return;
    }

    const matchedDemo = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim()
    );

    const userProfile = matchedDemo ? { ...matchedDemo, isGuest: false } : {
      id: `user_${email.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`,
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
      phone: phone.trim() || '+880 1700-000000',
      isGuest: false
    };

    setNotification(`Welcome, ${userProfile.name}! Signed in successfully.`);
    setTimeout(() => {
      onLoginSuccess(userProfile);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Logo & Header */}
        <div className="text-center mb-5">
          <img 
            src={`${import.meta.env.BASE_URL}logo.jpeg`} 
            alt="Silk Somvar" 
            className="h-10 mx-auto object-contain mb-2 rounded-lg"
          />
          <h3 className="font-serif text-lg font-bold text-[#5B1421]">
            Patron Account & Profile
          </h3>
          <p className="text-[11px] text-[#8C6D58]">
            Your personal wishlist, bag, and orders are private and unique to your account
          </p>
        </div>

        {/* Current Active User Banner */}
        {currentUser && !currentUser.isGuest && (
          <div className="mb-5 p-3.5 rounded-2xl bg-[#FFF2DF] border border-[#D4AF37]/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#5B1421] text-[#D4AF37] font-bold text-xs flex items-center justify-center border border-[#D4AF37]">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#5B1421] leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-[#8C6D58]">
                  {currentUser.email}
                </div>
              </div>
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#DFC8A8] text-[#8A1E34] hover:bg-[#8A1E34]/10 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        )}

        {/* Tab Switch: Sign In vs Create Account */}
        <div className="flex border-b border-[#DFC8A8] mb-5">
          <button
            type="button"
            onClick={() => { setIsSignUp(false); setNotification(''); }}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              !isSignUp ? 'border-b-2 border-[#5B1421] text-[#5B1421]' : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            Sign In with Email
          </button>
          <button
            type="button"
            onClick={() => { setIsSignUp(true); setNotification(''); }}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              isSignUp ? 'border-b-2 border-[#5B1421] text-[#5B1421]' : 'text-[#8C6D58] hover:text-[#5B1421]'
            }`}
          >
            New Registration
          </button>
        </div>

        {notification && (
          <div className="mb-4 p-2.5 text-xs rounded-xl bg-[#5B1421] text-[#FFF2DF] text-center flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            <span>{notification}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-[#5B1421] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sadia Sultana"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#5B1421] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patron@silksomvar.com"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                required
              />
            </div>
          </div>

          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-[#5B1421] mb-1">
                Contact Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +880 1712-000000"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#5B1421] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FFF2DF] border border-[#DFC8A8] text-[#2C1810] focus:outline-none focus:ring-1 focus:ring-[#5B1421]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] font-semibold text-xs tracking-wider uppercase border border-[#D4AF37]/50 shadow-md hover:scale-[1.02] active:scale-95 transition-all mt-1 cursor-pointer"
          >
            {isSignUp ? 'Register & Start Private Session' : 'Sign In Securely'}
          </button>
        </form>

        {/* Quick Patron Switcher */}
        <div className="relative my-3.5 text-center">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-[#DFC8A8]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#FFFAF3] px-3 text-[10px] font-bold uppercase tracking-widest text-[#8C6D58]">
              ONE-CLICK PATRON LOGIN
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            type="button"
            onClick={() => {
              onLoginSuccess({ ...DEMO_USERS[0], isGuest: false });
              onClose();
            }}
            className="py-2 px-2.5 rounded-xl border border-[#DFC8A8] bg-[#FFF2DF] hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] font-bold text-[11px] transition-all text-center cursor-pointer shadow-sm hover:scale-105"
          >
            Nusrat Jahan
          </button>
          <button
            type="button"
            onClick={() => {
              onLoginSuccess({ ...DEMO_USERS[1], isGuest: false });
              onClose();
            }}
            className="py-2 px-2.5 rounded-xl border border-[#DFC8A8] bg-[#FFF2DF] hover:bg-[#5B1421] text-[#5B1421] hover:text-[#FFF2DF] font-bold text-[11px] transition-all text-center cursor-pointer shadow-sm hover:scale-105"
          >
            Farhan Rahman
          </button>
        </div>

        {/* Guest Session Option */}
        <div className="relative my-3 text-center">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-[#DFC8A8]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#FFFAF3] px-3 text-[10px] font-semibold uppercase tracking-widest text-[#8C6D58]">
              OR CONTINUE AS
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onLoginSuccess({ 
              id: 'guest_shopper',
              name: 'Guest Shopper', 
              email: 'guest@silksomvar.com', 
              phone: '',
              isGuest: true 
            });
            onClose();
          }}
          className="w-full py-2 px-4 rounded-xl border border-[#DFC8A8] bg-[#FFF2DF]/80 hover:bg-[#FFF2DF] text-[#5B1421] font-semibold text-xs tracking-wide shadow-sm hover:border-[#5B1421] transition-all text-center cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Continue as Guest Shopper (Isolated Session)</span>
        </button>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#8C6D58]">
          <Shield className="w-3.5 h-3.5 text-[#5B1421]" />
          <span>User session data is encrypted & strictly isolated</span>
        </div>
      </div>
    </div>
  );
}
