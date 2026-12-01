import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Image as ImageIcon, 
  Paperclip, 
  Sparkles, 
  Check, 
  CheckCheck, 
  Clock, 
  Package, 
  AlertCircle,
  Loader2,
  Lock,
  ChevronDown,
  RefreshCw
} from 'lucide-react';
import { 
  getConversations, 
  getConversationMessages, 
  postChatMessage, 
  uploadChatImage 
} from '../../services/chatApi';
import { useChatSocket } from '../../hooks/useChatSocket';
import { getStoredOrders, isOrderOwnedByUser } from '../../utils/orderStorage';

export default function CustomerChatWidget({
  isOpen,
  onClose,
  currentUser,
  onRequireLogin,
  initialOrderId = null
}) {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId || '');
  const [isOrderPickerOpen, setIsOrderPickerOpen] = useState(false);
  
  // Image attachment state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  
  // Loading & status states
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [userOrders, setUserOrders] = useState([]);
  const [activeImageModal, setActiveImageModal] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Real-time socket integration
  const {
    isSupportOnline,
    activeTypingUsers,
    emitTyping,
    markRead
  } = useChatSocket({
    user: currentUser,
    role: 'user',
    activeConversationId: conversation?.id,
    onNewMessage: (payload) => {
      if (payload?.message) {
        setMessages((prev) => {
          // Avoid duplicate message if already added optimistically
          if (prev.some((m) => m.id === payload.message.id)) {
            return prev;
          }
          return [...prev, payload.message];
        });
        if (payload.conversation) {
          setConversation(payload.conversation);
        }
        // Mark as read immediately if window is open
        if (isOpen && conversation?.id) {
          markRead(conversation.id);
        }
      }
    },
    onMessagesRead: () => {
      // Mark customer messages as read
      setMessages((prev) =>
        prev.map((m) => (m.senderRole === 'user' ? { ...m, readAt: Date.now() } : m))
      );
    },
    onStatusChanged: ({ status }) => {
      setConversation((prev) => (prev ? { ...prev, status } : null));
    }
  });

  // Load user's recent orders for quick order attachment
  useEffect(() => {
    if (currentUser?.id) {
      try {
        const allOrders = getStoredOrders();
        const owned = allOrders.filter((ord) => isOrderOwnedByUser(ord, currentUser));
        setUserOrders(owned);
      } catch (err) {
        console.error('Error reading user orders for chat:', err);
      }
    }
  }, [currentUser]);

  // Reset chat state when user switches accounts
  useEffect(() => {
    setConversation(null);
    setMessages([]);
    setLoadError('');
  }, [currentUser?.id]);

  // Load conversation & message history over REST when opened
  useEffect(() => {
    if (!isOpen) return;

    if (!currentUser?.id) {
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setLoadError('');

    getConversations({ user: currentUser, role: 'user', orderId: selectedOrderId || null })
      .then((data) => {
        if (!isMounted) return null;
        const conv = data.conversations?.[0];
        if (conv) {
          setConversation(conv);
          if (conv.orderId && !selectedOrderId) {
            setSelectedOrderId(conv.orderId);
          }
          return getConversationMessages(conv.id, { user: currentUser, role: 'user' });
        }
        return { messages: [] };
      })
      .then((msgData) => {
        if (!isMounted || !msgData) return;
        if (msgData?.messages) {
          setMessages(msgData.messages);
        }
      })
      .catch((err) => {
        console.error('Error initializing customer chat:', err);
        if (isMounted) {
          setLoadError(err?.message || 'Unable to reach support server. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, currentUser?.id, retryCount]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTypingUsers]);

  // Handle typing debounce
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!conversation?.id) return;

    emitTyping(conversation.id, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      emitTyping(conversation.id, false);
    }, 1500);
  };

  // Image Selection Handler (Client-side validation max 5MB, JPG/PNG/WebP)
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');

    // Type check
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setUploadError('Only JPG, PNG, and WebP images are allowed.');
      return;
    }

    // Size check (max 5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5 MB. Please select a smaller photo.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleClearAttachment = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Send Message Handler
  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if ((!inputText.trim() && !selectedFile) || isSending || !conversation?.id) {
      return;
    }

    setIsSending(true);
    setUploadError('');

    try {
      let attachmentUrl = null;
      let attachmentName = null;

      // 1. Upload attachment if present
      if (selectedFile) {
        setIsUploading(true);
        const uploadRes = await uploadChatImage(selectedFile, { user: currentUser, role: 'user' });
        attachmentUrl = uploadRes.url;
        attachmentName = uploadRes.fileName;
        setIsUploading(false);
      }

      // 2. Post message via REST API (triggers DB insert + Socket broadcast)
      const textToSend = inputText.trim();
      setInputText('');
      handleClearAttachment();

      // Emit typing false
      emitTyping(conversation.id, false);

      const createdMsg = await postChatMessage(conversation.id, {
        text: textToSend,
        attachmentUrl,
        attachmentName,
        orderId: selectedOrderId || undefined,
        user: currentUser,
        role: 'user'
      });

      // Optimistically append if socket hasn't pushed it yet
      setMessages((prev) => {
        if (prev.some((m) => m.id === createdMsg.id)) return prev;
        return [...prev, createdMsg];
      });
    } catch (err) {
      console.error('Failed to send message:', err);
      setUploadError(err.message || 'Failed to send message. Please retry.');
    } finally {
      setIsSending(false);
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  // Guest view: prompt user to log in
  if (!currentUser) {
    return (
      <div className="fixed bottom-24 right-5 sm:right-6 z-40 w-[92vw] sm:w-[380px] bg-[#FFF2DF] rounded-3xl border-2 border-[#D4AF37] shadow-2xl p-6 text-center animate-fade-in">
        <div className="flex items-center justify-between pb-3 border-b border-[#DFC8A8]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-base text-[#5B1421]">SilkSomvar Concierge</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-[#8C6D58] hover:text-[#5B1421]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#5B1421]/10 text-[#5B1421] flex items-center justify-center">
            <Lock className="w-7 h-7 text-[#5B1421]" />
          </div>
          <h4 className="font-serif font-bold text-lg text-[#5B1421]">Member Sign In Required</h4>
          <p className="text-xs text-[#8C6D58] max-w-xs mx-auto leading-relaxed">
            Please log in or register your account to chat live with our support team, inquire about handlooms, or track specific orders.
          </p>
        </div>

        <button
          onClick={() => {
            onClose();
            if (onRequireLogin) onRequireLogin();
          }}
          className="w-full py-3 rounded-2xl bg-[#5B1421] text-[#FFF2DF] font-semibold text-xs tracking-wider uppercase hover:bg-[#430E18] transition-all shadow-md hover:scale-[1.02] cursor-pointer"
        >
          Sign In / Register to Chat
        </button>
      </div>
    );
  }

  const isTyping = activeTypingUsers[conversation?.id];

  return (
    <>
      <div className="fixed bottom-20 right-4 sm:right-6 z-40 w-[94vw] sm:w-[410px] h-[580px] max-h-[85vh] bg-[#FFF2DF] rounded-3xl border-2 border-[#DFC8A8] shadow-2xl flex flex-col overflow-hidden animate-fade-in font-sans">
        {/* Header */}
        <div className="bg-[#5B1421] text-[#FFF2DF] px-5 py-3.5 flex items-center justify-between border-b border-[#D4AF37]/50 shadow-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-[#FFF2DF] text-[#5B1421] font-serif font-bold text-sm flex items-center justify-center shadow-inner border border-[#D4AF37]">
                SS
              </div>
              <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#5B1421] ${
                isSupportOnline ? 'bg-emerald-400' : 'bg-amber-400'
              }`} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif font-bold text-sm tracking-wide text-[#FFF2DF]">
                  SilkSomvar Support
                </h3>
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              </div>
              <p className="text-[10px] text-[#DFC8A8] flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${isSupportOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span>{isSupportOnline ? 'Support Online • Live Concierge' : 'Replies within ~10 min'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#DFC8A8] hover:text-[#FFF2DF] hover:bg-white/10 transition-colors cursor-pointer"
              title="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Order Attachment Banner / Selector */}
        <div className="bg-[#F5E4CB] px-4 py-2 border-b border-[#DFC8A8] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <Package className="w-3.5 h-3.5 text-[#5B1421] flex-shrink-0" />
            <span className="text-[11px] font-semibold text-[#5B1421] truncate">
              {selectedOrderId ? `Regarding: ${selectedOrderId}` : 'General Inquiry'}
            </span>
          </div>

          {userOrders.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsOrderPickerOpen(!isOrderPickerOpen)}
                className="text-[10px] font-bold text-[#5B1421] hover:underline flex items-center gap-0.5 cursor-pointer bg-[#FFF2DF] px-2 py-0.5 rounded border border-[#DFC8A8]"
              >
                <span>{selectedOrderId ? 'Change Order' : 'Attach Order'}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {isOrderPickerOpen && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-[#FFFAF3] rounded-xl border border-[#DFC8A8] shadow-xl z-50 p-1 divide-y divide-[#DFC8A8]/40 max-h-48 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId('');
                      setIsOrderPickerOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-[11px] text-[#8C6D58] hover:bg-[#FFF2DF] rounded"
                  >
                    No Order (General Inquiry)
                  </button>
                  {userOrders.map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() => {
                        setSelectedOrderId(ord.id);
                        setIsOrderPickerOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-[11px] hover:bg-[#FFF2DF] rounded group"
                    >
                      <div className="font-mono font-bold text-[#5B1421] group-hover:text-[#430E18]">
                        {ord.id}
                      </div>
                      <div className="text-[10px] text-[#8C6D58] truncate">
                        {ord.items || 'Handloom Creation'} &bull; ৳{(ord.amount || 0).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Message Stream Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FFF8EE]">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-xs text-[#8C6D58] gap-2">
              <Loader2 className="w-6 h-6 text-[#5B1421] animate-spin" />
              <span>Loading conversation history...</span>
            </div>
          ) : loadError ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-[#8C6D58]">
              <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-sm text-[#5B1421]">Unable to Connect to Support</h4>
              <p className="text-xs max-w-xs leading-relaxed text-rose-700">{loadError}</p>
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold hover:bg-[#430E18] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-[#8C6D58]">
              <div className="w-12 h-12 rounded-full bg-[#F5E4CB] flex items-center justify-center text-[#5B1421] mb-1">
                <Sparkles className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <h4 className="font-serif font-bold text-sm text-[#5B1421]">Welcome to SilkSomvar Concierge</h4>
              <p className="text-xs max-w-xs leading-relaxed">
                Have questions about custom sizing, handloom fabrics, or an existing order? Send us a message below.
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isCustomer = msg.senderRole === 'user';
                const timeStr = new Date(msg.createdAt).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                });

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-[#8C6D58] px-1">
                      <span>{isCustomer ? 'You' : (msg.senderName || 'Concierge')}</span>
                      <span>&bull;</span>
                      <span>{timeStr}</span>
                    </div>

                    <div
                      className={`max-w-[82%] rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                        isCustomer
                          ? 'bg-[#5B1421] text-[#FFF2DF] rounded-br-none border border-[#430E18]'
                          : 'bg-[#FFF2DF] text-[#2C1810] rounded-bl-none border border-[#DFC8A8]'
                      }`}
                    >
                      {/* Image Attachment Preview */}
                      {msg.attachmentUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-black/10 bg-black/5 cursor-pointer">
                          <img
                            src={msg.attachmentUrl}
                            alt="Attachment"
                            className="max-h-48 w-full object-cover hover:scale-105 transition-transform"
                            onClick={() => setActiveImageModal(msg.attachmentUrl)}
                          />
                        </div>
                      )}

                      {/* Text */}
                      {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
                    </div>

                    {/* Read receipt for customer messages */}
                    {isCustomer && (
                      <div className="flex items-center gap-1 text-[9px] text-[#8C6D58] px-1">
                        {msg.readAt ? (
                          <span className="flex items-center gap-0.5 text-emerald-700">
                            <CheckCheck className="w-3 h-3" />
                            <span>Seen</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5">
                            <Check className="w-3 h-3" />
                            <span>Sent</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-center gap-2 text-xs text-[#5B1421] bg-[#F5E4CB] px-3 py-1.5 rounded-full w-max animate-pulse border border-[#DFC8A8]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] font-medium">{isTyping} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Attachment Preview Box */}
        {previewUrl && (
          <div className="bg-[#F5E4CB] px-4 py-2 border-t border-[#DFC8A8] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img src={previewUrl} alt="Preview" className="w-10 h-10 object-cover rounded-lg border border-[#DFC8A8]" />
              <div className="text-[11px] text-[#5B1421]">
                <p className="font-semibold truncate max-w-[200px]">{selectedFile?.name}</p>
                <p className="text-[10px] text-[#8C6D58]">
                  {((selectedFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearAttachment}
              className="p-1 rounded-full text-[#8C6D58] hover:text-rose-700 hover:bg-rose-50"
              title="Remove attachment"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error notification */}
        {uploadError && (
          <div className="bg-rose-50 border-t border-rose-200 px-4 py-1.5 text-[11px] text-rose-800 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{uploadError}</span>
          </div>
        )}

        {/* Chat Input Footer */}
        <form onSubmit={handleSendMessage} className="p-3 bg-[#FFF2DF] border-t border-[#DFC8A8] flex items-center gap-2">
          {/* File Input hidden */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isSending}
            className="p-2 rounded-xl text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer flex-shrink-0"
            title="Attach image (max 5 MB, JPG/PNG/WebP)"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={isUploading ? "Uploading image..." : "Write a message to Concierge..."}
            disabled={isSending || isUploading}
            className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] placeholder-[#8C6D58] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] transition-all"
          />

          <button
            type="submit"
            disabled={(!inputText.trim() && !selectedFile) || isSending || isUploading}
            className={`p-2.5 rounded-xl flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
              (!inputText.trim() && !selectedFile) || isSending || isUploading
                ? 'bg-[#DFC8A8] text-white/50 cursor-not-allowed'
                : 'bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] shadow-md hover:scale-105 active:scale-95'
            }`}
            title="Send Message"
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#FFF2DF]" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>

      {/* Lightbox Modal for Attachment Zoom */}
      {activeImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveImageModal(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img src={activeImageModal} alt="Expanded Attachment" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
            <button
              onClick={() => setActiveImageModal(null)}
              className="absolute -top-3 -right-3 p-2 rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
