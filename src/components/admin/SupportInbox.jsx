import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Filter, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  User, 
  Package, 
  Paperclip, 
  Send, 
  X, 
  Sparkles, 
  AlertCircle,
  RefreshCw,
  Loader2,
  Check,
  CheckCheck,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { 
  getConversations, 
  getConversationMessages, 
  postChatMessage, 
  updateConversationStatus, 
  uploadChatImage 
} from '../../services/chatApi';
import { useChatSocket } from '../../hooks/useChatSocket';

const QUICK_REPLIES = [
  "Greetings! How may our concierge assist your handloom collection today?",
  "Thank you for sharing your order details. We have verified this with our artisan workshop.",
  "Your handwoven saree is undergoing quality inspection and will ship via courier shortly.",
  "Please provide your preferred blouse dimensions so our tailors can customize it for you.",
  "We have resolved this inquiry. Please let us know if you need anything else!"
];

export default function SupportInbox({ onTotalUnreadChange }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  
  // Filters & Search
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'open', 'resolved'
  const [searchQuery, setSearchQuery] = useState('');
  
  // Compose states
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  
  // Loading & image modal states
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [activeImageModal, setActiveImageModal] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Real-time socket for Admin
  const {
    activeTypingUsers,
    emitTyping,
    markRead
  } = useChatSocket({
    role: 'admin',
    activeConversationId: selectedConversation?.id,
    onNewMessage: (payload) => {
      const { message, conversation: updatedConv } = payload;
      
      // Update messages stream if viewing this conversation
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
        // Mark as read immediately since admin is looking at it
        markRead(selectedConversation.id);
      }

      // Update conversations list
      setConversations((prev) => {
        const index = prev.findIndex((c) => c.id === updatedConv.id);
        if (index > -1) {
          const next = [...prev];
          next[index] = updatedConv;
          return next.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
        } else {
          return [updatedConv, ...prev];
        }
      });
    },
    onMessagesRead: ({ conversationId, readerRole }) => {
      if (readerRole === 'user' && selectedConversation?.id === conversationId) {
        setMessages((prev) =>
          prev.map((m) => (m.senderRole === 'admin' ? { ...m, readAt: Date.now() } : m))
        );
      }
    },
    onConversationUpdated: ({ conversation: updatedConv, totalUnread }) => {
      setConversations((prev) => {
        const index = prev.findIndex((c) => c.id === updatedConv.id);
        let next;
        if (index > -1) {
          next = [...prev];
          next[index] = updatedConv;
        } else {
          next = [updatedConv, ...prev];
        }
        return next.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
      });

      if (onTotalUnreadChange && typeof totalUnread === 'number') {
        onTotalUnreadChange(totalUnread);
      }
    },
    onAdminUnreadCount: (count) => {
      if (onTotalUnreadChange) {
        onTotalUnreadChange(count);
      }
    }
  });

  // Fetch conversations list from REST
  const loadConversations = async (silent = false) => {
    if (!silent) setIsLoadingList(true);
    try {
      const data = await getConversations({
        role: 'admin',
        status: statusFilter,
        search: searchQuery
      });
      setConversations(data.conversations || []);
      if (onTotalUnreadChange && typeof data.totalUnread === 'number') {
        onTotalUnreadChange(data.totalUnread);
      }

      // If currently selected conversation was updated, update it in state
      if (selectedConversation) {
        const fresh = data.conversations?.find((c) => c.id === selectedConversation.id);
        if (fresh) setSelectedConversation(fresh);
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
    } finally {
      if (!silent) setIsLoadingList(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [statusFilter, searchQuery]);

  // Load messages when selecting a conversation
  useEffect(() => {
    if (!selectedConversation?.id) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    setIsLoadingMessages(true);

    getConversationMessages(selectedConversation.id, { role: 'admin' })
      .then((data) => {
        if (!isMounted) return;
        setMessages(data.messages || []);
        markRead(selectedConversation.id);

        // Clear unread count locally for this conversation
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedConversation.id ? { ...c, unreadByAdmin: 0 } : c))
        );
      })
      .catch((err) => {
        console.error('Error loading messages for conversation:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingMessages(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedConversation?.id]);

  // Auto-scroll on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Handle typing debounce
  const handleInputChange = (e) => {
    setReplyText(e.target.value);
    if (!selectedConversation?.id) return;

    emitTyping(selectedConversation.id, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      emitTyping(selectedConversation.id, false);
    }, 1500);
  };

  // Toggle conversation status (open/resolved)
  const handleToggleStatus = async () => {
    if (!selectedConversation) return;
    const nextStatus = selectedConversation.status === 'open' ? 'resolved' : 'open';

    try {
      const updated = await updateConversationStatus(selectedConversation.id, nextStatus, { role: 'admin' });
      setSelectedConversation(updated);
      setConversations((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
    } catch (err) {
      console.error('Error toggling status:', err);
      alert('Failed to update status');
    }
  };

  // Image Selection Handler (Client-side validation max 5MB, JPG/PNG/WebP)
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setUploadError('Only JPG, PNG, and WebP images are allowed.');
      return;
    }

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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Admin Reply Send Handler
  const handleSendReply = async (e) => {
    e?.preventDefault();
    if ((!replyText.trim() && !selectedFile) || isSending || !selectedConversation?.id) {
      return;
    }

    setIsSending(true);
    setUploadError('');

    try {
      let attachmentUrl = null;
      let attachmentName = null;

      if (selectedFile) {
        setIsUploading(true);
        const uploadRes = await uploadChatImage(selectedFile, { role: 'admin' });
        attachmentUrl = uploadRes.url;
        attachmentName = uploadRes.fileName;
        setIsUploading(false);
      }

      const textToSend = replyText.trim();
      setReplyText('');
      handleClearAttachment();
      emitTyping(selectedConversation.id, false);

      const createdMsg = await postChatMessage(selectedConversation.id, {
        text: textToSend,
        attachmentUrl,
        attachmentName,
        role: 'admin'
      });

      // Optimistically append message
      setMessages((prev) => {
        if (prev.some((m) => m.id === createdMsg.id)) return prev;
        return [...prev, createdMsg];
      });
    } catch (err) {
      console.error('Failed to send admin reply:', err);
      setUploadError(err.message || 'Failed to send reply');
    } finally {
      setIsSending(false);
      setIsUploading(false);
    }
  };

  const isCustomerTyping = selectedConversation ? activeTypingUsers[selectedConversation.id] : null;

  return (
    <div className="bg-[#FFF8EE] rounded-3xl border border-[#DFC8A8] shadow-sm overflow-hidden flex flex-col md:flex-row h-[740px]">
      {/* LEFT COLUMN: Conversation Directory */}
      <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-[#DFC8A8] flex flex-col bg-[#FFF2DF]">
        {/* Search & Filter Header */}
        <div className="p-4 border-b border-[#DFC8A8] space-y-3 bg-[#FFF2DF]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#5B1421]" />
              <h2 className="font-serif font-bold text-base text-[#5B1421]">Support Inbox</h2>
            </div>
            <button
              onClick={() => loadConversations(false)}
              className="p-1.5 rounded-lg text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors"
              title="Refresh inbox"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8C6D58] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer, email, order ID..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] placeholder-[#8C6D58] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F5E4CB] rounded-xl text-xs font-semibold">
            {['all', 'open', 'resolved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`flex-1 py-1 text-center rounded-lg capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#5B1421] text-[#FFF2DF] shadow-sm'
                    : 'text-[#8C6D58] hover:text-[#5B1421]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#DFC8A8]/50">
          {isLoadingList ? (
            <div className="p-8 text-center text-xs text-[#8C6D58] flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 text-[#5B1421] animate-spin" />
              <span>Loading conversations...</span>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8C6D58] space-y-1">
              <MessageSquare className="w-8 h-8 text-[#DFC8A8] mx-auto mb-2" />
              <p className="font-semibold text-[#5B1421]">No conversations found</p>
              <p className="text-[11px]">When customers send messages from the storefront, they will appear here in real time.</p>
            </div>
          ) : (
            conversations.map((conv) => {
              const isSelected = selectedConversation?.id === conv.id;
              const hasUnread = conv.unreadByAdmin > 0;
              const timeStr = new Date(conv.lastMessageAt).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer group ${
                    isSelected
                      ? 'bg-[#FFFAF3] border-l-4 border-l-[#5B1421]'
                      : 'hover:bg-[#F5E4CB]/60'
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 rounded-full bg-[#5B1421] text-[#FFF2DF] font-serif font-bold text-xs flex items-center justify-center border border-[#D4AF37]">
                      {conv.userName ? conv.userName.slice(0, 2).toUpperCase() : 'CU'}
                    </div>
                    {hasUnread && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#D4AF37] rounded-full border-2 border-[#FFF2DF]" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className={`text-xs truncate ${hasUnread ? 'font-bold text-[#5B1421]' : 'font-semibold text-[#2C1810]'}`}>
                        {conv.userName || 'Customer'}
                      </span>
                      <span className="text-[10px] text-[#8C6D58] whitespace-nowrap">{timeStr}</span>
                    </div>

                    <div className="flex items-center gap-1.5 mb-1">
                      {conv.orderId && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-[#D4AF37]/20 text-[#5B1421] px-1.5 py-0.2 rounded border border-[#D4AF37]/30">
                          <Package className="w-2.5 h-2.5" />
                          <span>{conv.orderId}</span>
                        </span>
                      )}
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        conv.status === 'open' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {conv.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-[#8C6D58] truncate">
                        {conv.userEmail || conv.userPhone || conv.userId}
                      </p>
                      {hasUnread && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#5B1421] text-[#FFF2DF] text-[10px] font-bold">
                          {conv.unreadByAdmin}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Conversation Thread & Reply */}
      <div className="flex-1 flex flex-col bg-[#FFFAF3]">
        {selectedConversation ? (
          <>
            {/* Thread Header */}
            <div className="p-4 bg-[#FFF2DF] border-b border-[#DFC8A8] flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#5B1421] text-[#FFF2DF] font-serif font-bold text-sm flex items-center justify-center border border-[#D4AF37] flex-shrink-0">
                  {selectedConversation.userName ? selectedConversation.userName.slice(0, 2).toUpperCase() : 'CU'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-sm text-[#5B1421] truncate">
                      {selectedConversation.userName || 'Customer'}
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      selectedConversation.status === 'open'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-200 text-slate-700 border border-slate-300'
                    }`}>
                      {selectedConversation.status === 'open' ? 'OPEN TICKET' : 'RESOLVED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C6D58] truncate">
                    {selectedConversation.userEmail && <span>{selectedConversation.userEmail} &bull; </span>}
                    {selectedConversation.userPhone && <span>{selectedConversation.userPhone} &bull; </span>}
                    <span>ID: {selectedConversation.userId}</span>
                  </p>
                </div>
              </div>

              {/* Status Action & Order Link */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {selectedConversation.orderId && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono font-bold bg-[#FFF2DF] text-[#5B1421] px-2.5 py-1 rounded-xl border border-[#DFC8A8]">
                    <Package className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{selectedConversation.orderId}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleToggleStatus}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border shadow-sm ${
                    selectedConversation.status === 'open'
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-700'
                      : 'bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] border-[#430E18]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{selectedConversation.status === 'open' ? 'Mark Resolved' : 'Reopen Ticket'}</span>
                </button>
              </div>
            </div>

            {/* Message Stream */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FFFAF3]">
              {isLoadingMessages ? (
                <div className="h-full flex items-center justify-center text-xs text-[#8C6D58] gap-2">
                  <Loader2 className="w-5 h-5 text-[#5B1421] animate-spin" />
                  <span>Loading messages...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#8C6D58]">
                  <p className="font-semibold text-[#5B1421]">No messages in this conversation yet</p>
                  <p className="text-xs">Type a message below to reach out to the customer.</p>
                </div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const isAdmin = msg.senderRole === 'admin';
                    const timeStr = new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] text-[#8C6D58] px-1">
                          <span>{isAdmin ? 'Concierge (You)' : (msg.senderName || 'Customer')}</span>
                          <span>&bull;</span>
                          <span>{timeStr}</span>
                        </div>

                        <div
                          className={`max-w-[75%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-sm ${
                            isAdmin
                              ? 'bg-[#5B1421] text-[#FFF2DF] rounded-br-none border border-[#430E18]'
                              : 'bg-[#FFF2DF] text-[#2C1810] rounded-bl-none border border-[#DFC8A8]'
                          }`}
                        >
                          {msg.attachmentUrl && (
                            <div className="mb-2 rounded-xl overflow-hidden border border-black/10 bg-black/5 cursor-pointer">
                              <img
                                src={msg.attachmentUrl}
                                alt="Attachment"
                                className="max-h-52 w-full object-cover hover:scale-105 transition-transform"
                                onClick={() => setActiveImageModal(msg.attachmentUrl)}
                              />
                            </div>
                          )}

                          {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1 text-[9px] text-[#8C6D58] px-1">
                            {msg.readAt ? (
                              <span className="flex items-center gap-0.5 text-emerald-700">
                                <CheckCheck className="w-3 h-3" />
                                <span>Seen by customer</span>
                              </span>
                            ) : (
                              <span className="flex items-center gap-0.5">
                                <Check className="w-3 h-3" />
                                <span>Delivered</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Customer Typing indicator */}
                  {isCustomerTyping && (
                    <div className="flex items-center gap-2 text-xs text-[#5B1421] bg-[#F5E4CB] px-3 py-1.5 rounded-full w-max animate-pulse border border-[#DFC8A8]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5B1421] animate-bounce [animation-delay:0.4s]" />
                      <span className="text-[11px] font-medium">{selectedConversation.userName || 'Customer'} is typing...</span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Quick Replies Bar */}
            <div className="px-4 py-2 bg-[#F5E4CB]/60 border-t border-[#DFC8A8] flex items-center gap-2 overflow-x-auto text-[11px]">
              <span className="text-[10px] font-bold uppercase text-[#8C6D58] whitespace-nowrap flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                <span>Quick:</span>
              </span>
              {QUICK_REPLIES.map((reply, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReplyText(reply)}
                  className="px-2.5 py-1 rounded-lg bg-[#FFF2DF] hover:bg-[#5B1421] hover:text-[#FFF2DF] text-[#5B1421] border border-[#DFC8A8] whitespace-nowrap transition-colors cursor-pointer text-[10px]"
                >
                  {reply.slice(0, 32)}...
                </button>
              ))}
            </div>

            {/* Attachment Preview Box */}
            {previewUrl && (
              <div className="bg-[#F5E4CB] px-4 py-2 border-t border-[#DFC8A8] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={previewUrl} alt="Preview" className="w-10 h-10 object-cover rounded-lg border border-[#DFC8A8]" />
                  <div className="text-[11px] text-[#5B1421]">
                    <p className="font-semibold truncate max-w-[240px]">{selectedFile?.name}</p>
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

            {/* Upload Error Banner */}
            {uploadError && (
              <div className="bg-rose-50 border-t border-rose-200 px-4 py-1.5 text-[11px] text-rose-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Reply Compose Bar */}
            <form onSubmit={handleSendReply} className="p-3 bg-[#FFF2DF] border-t border-[#DFC8A8] flex items-center gap-2">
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
                disabled={isSending || isUploading}
                className="p-2.5 rounded-xl text-[#8C6D58] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer flex-shrink-0"
                title="Attach photo/document (max 5 MB, JPG/PNG/WebP)"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={replyText}
                onChange={handleInputChange}
                placeholder={isUploading ? "Uploading attachment..." : "Type reply to customer as SilkSomvar Concierge..."}
                disabled={isSending || isUploading}
                className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-[#FFFAF3] border border-[#DFC8A8] text-[#2C1810] placeholder-[#8C6D58] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] transition-all"
              />

              <button
                type="submit"
                disabled={(!replyText.trim() && !selectedFile) || isSending || isUploading}
                className={`px-4 py-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer flex-shrink-0 ${
                  (!replyText.trim() && !selectedFile) || isSending || isUploading
                    ? 'bg-[#DFC8A8] text-white/50 cursor-not-allowed'
                    : 'bg-[#5B1421] text-[#FFF2DF] hover:bg-[#430E18] shadow-md hover:scale-[1.02] active:scale-95'
                }`}
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#FFF2DF]" />
                ) : (
                  <>
                    <span>Send Reply</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8C6D58] space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-[#F5E4CB] text-[#5B1421] flex items-center justify-center shadow-inner border border-[#DFC8A8]">
              <MessageSquare className="w-8 h-8 text-[#5B1421]" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#5B1421]">Select a Conversation</h3>
            <p className="text-xs max-w-sm leading-relaxed">
              Choose a customer thread from the left directory to inspect message history, view image attachments, and provide real-time concierge assistance.
            </p>
          </div>
        )}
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
    </div>
  );
}
