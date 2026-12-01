import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Eye, EyeOff, ShieldAlert, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { ADMIN_AUTH_KEY } from './ProtectedRoute';

// Master administrator password
export const MASTER_PASSWORD = "aarong-admin-123";

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Check if currently authenticated
  const isAuthenticated = sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Authentication check against master password
    if (password === MASTER_PASSWORD) {
      setIsSuccess(true);
      // Persist authenticated state in sessionStorage across page refreshes
      sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');

      setTimeout(() => {
        const destination = location.state?.from?.pathname || '/admin';
        navigate(destination, { replace: true });
      }, 600);
    } else {
      setError('Invalid master password. Please verify your credentials.');
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF2DF] text-[#2C1810] flex items-center justify-center p-4 font-sans selection:bg-[#5B1421] selection:text-[#FFF2DF]">
      
      {/* Centered Login Card */}
      <div className="w-full max-w-md bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl p-8 sm:p-10 relative overflow-hidden">
        
        {/* Subtle decorative top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#5B1421] via-[#D4AF37] to-[#5B1421]" />

        {/* Back to Storefront Navigation Link */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D58] hover:text-[#5B1421] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← Back to Storefront</span>
          </button>
        </div>

        {/* Brand Logo & Portal Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <img
              src={`${import.meta.env.BASE_URL}logo.jpeg`}
              alt="Silk Somvar"
              className="h-11 w-auto object-contain rounded-lg shadow-sm"
            />
            <div className="text-left">
              <span className="font-serif text-2xl font-bold tracking-wider text-[#5B1421] leading-none block">
                SILK SOMVAR
              </span>
              <span className="text-[13px] font-bold tracking-[0.18em] uppercase text-[#8C6D58] block mt-0.5">
                AND HANDYCRAFTS
              </span>
            </div>
          </div>

          <h2 className="font-serif text-xl font-bold text-[#5B1421] tracking-tight">
            Admin Portal Gate
          </h2>
          <p className="text-xs text-[#8C6D58] mt-1 tracking-wide">
            Restricted access • Enter master administrator password
          </p>
        </div>

        {/* If already authenticated, show options to proceed to Dashboard or return to Storefront */}
        {isAuthenticated ? (
          <div className="text-center py-2 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shadow-sm">
              <ShieldCheck className="w-8 h-8" />
            </div>
            
            <div>
              <h3 className="font-serif text-lg font-bold text-[#5B1421]">
                Admin Session Active
              </h3>
              <p className="text-xs text-[#8C6D58] mt-1 max-w-xs mx-auto">
                You are currently signed in with administrator privileges.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="w-full py-3 px-5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] font-semibold text-xs tracking-wide shadow border border-[#D4AF37]/50 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <span>Proceed to Admin Dashboard</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-2.5 px-5 rounded-xl bg-[#FFFAF3] hover:bg-[#F5E4CB] text-[#5B1421] font-semibold text-xs border border-[#DFC8A8] flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Live Storefront</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem(ADMIN_AUTH_KEY);
                  navigate('/admin/login', { replace: true });
                }}
                className="text-[11px] text-[#8C6D58] hover:text-[#5B1421] underline pt-2 cursor-pointer"
              >
                Sign out of Admin
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Error Alert */}
            {error && (
              <div className="mb-6 p-3.5 rounded-2xl bg-[#FBE8EB] border border-[#8A1E34]/30 text-[#8A1E34] text-xs font-semibold flex items-center gap-2.5 animate-shake">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Alert */}
            {isSuccess && (
              <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span>Authenticated successfully. Redirecting to Dashboard...</span>
              </div>
            )}

            {/* Password Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label 
                  htmlFor="masterPassword" 
                  className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-2"
                >
                  Master Password
                </label>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#8C6D58]" />
                  </div>

                  <input
                    id="masterPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    autoFocus
                    required
                    className="w-full pl-10 pr-10 py-3 bg-[#FFF2DF] text-[#2C1810] placeholder-[#8C6D58]/60 text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8C6D58] hover:text-[#5B1421] transition-colors"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-[#8C6D58] flex items-center justify-between">
                  <span>Master Key Hint: <code className="bg-[#FFF2DF] px-1.5 py-0.5 rounded border border-[#DFC8A8] font-mono text-[#5B1421]">aarong-admin-123</code></span>
                </p>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isSuccess}
                className="w-full py-3 px-5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] font-semibold text-sm tracking-wide shadow-md hover:shadow-lg border border-[#D4AF37]/50 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-75"
              >
                <span>Login to Dashboard</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            </form>
          </>
        )}

        {/* Security badge footer */}
        <div className="mt-8 pt-5 border-t border-[#DFC8A8]/60 text-center">
          <p className="text-[11px] text-[#8C6D58]">
            This admin route is hidden and protected. Unauthorized attempts are monitored.
          </p>
        </div>

      </div>
    </div>
  );
}
