import React from 'react';
import { MessageSquare, Sparkles, X } from 'lucide-react';

export default function FloatingChatButton({
  isOpen,
  onClick,
  unreadCount = 0,
  isSupportOnline = false,
  currentUser = null
}) {
  return (
    <div className="fixed bottom-5 right-5 z-40 select-none">
      <button
        onClick={onClick}
        type="button"
        aria-label={isOpen ? "Close live chat" : "Open live chat with SilkSomvar Concierge"}
        className={`group relative flex items-center justify-center p-3.5 sm:p-4 rounded-full shadow-2xl transition-all duration-300 transform active:scale-95 cursor-pointer ${
          isOpen
            ? 'bg-[#2C1810] text-[#FFF2DF] hover:bg-[#5B1421] rotate-90 ring-4 ring-[#D4AF37]/30'
            : 'bg-gradient-to-tr from-[#430E18] to-[#5B1421] text-[#FFF2DF] hover:scale-110 ring-4 ring-[#D4AF37]/40 hover:ring-[#D4AF37]'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 transition-transform" />
        ) : (
          <>
            <MessageSquare className="w-6 h-6 text-[#FFF2DF]" />
            <Sparkles className="w-3 h-3 text-[#D4AF37] absolute top-2 right-2 animate-pulse" />
          </>
        )}

        {/* Unread Counter Badge */}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-[#D4AF37] text-[#2C1810] font-mono text-[11px] font-black rounded-full flex items-center justify-center shadow-md animate-bounce border-2 border-[#FFF2DF]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}

        {/* Support Online Presence Dot */}
        {!isOpen && unreadCount === 0 && (
          <span className={`absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#FFF2DF] ${
            isSupportOnline ? 'bg-emerald-500 animate-pulse' : 'bg-[#D4AF37]'
          }`} title={isSupportOnline ? "Support is Online" : "SilkSomvar Concierge"} />
        )}

        {/* Hover Pill Tooltip */}
        {!isOpen && (
          <span className="hidden sm:group-hover:inline-block absolute right-full mr-3 whitespace-nowrap bg-[#2C1810] text-[#FFF2DF] text-xs font-serif font-medium px-3 py-1.5 rounded-xl shadow-xl border border-[#D4AF37]/40 pointer-events-none animate-fade-in">
            {currentUser 
              ? (isSupportOnline ? "Chat with Support • Online" : "Message Concierge Support")
              : "Sign in to Chat with Concierge"}
          </span>
        )}
      </button>
    </div>
  );
}
