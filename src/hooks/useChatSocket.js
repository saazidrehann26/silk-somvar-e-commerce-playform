import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const ADMIN_MASTER_KEY = 'aarong-admin-123';

export function useChatSocket({
  user,
  role = 'user',
  activeConversationId = null,
  onNewMessage,
  onTyping,
  onMessagesRead,
  onStatusChanged,
  onConversationUpdated,
  onAdminUnreadCount
} = {}) {
  const socketRef = useRef(null);
  const callbacksRef = useRef({});
  const [isConnected, setIsConnected] = useState(false);
  const [isSupportOnline, setIsSupportOnline] = useState(false);
  const [activeTypingUsers, setActiveTypingUsers] = useState({});
  const [connectionError, setConnectionError] = useState(null);

  // Keep latest callbacks in ref to avoid stale closures on socket listeners
  callbacksRef.current = {
    onNewMessage,
    onTyping,
    onMessagesRead,
    onStatusChanged,
    onConversationUpdated,
    onAdminUnreadCount
  };

  // Initialize Socket connection
  useEffect(() => {
    // If user is guest and not admin, do not connect
    if (role !== 'admin' && !user?.id) {
      return;
    }

    const socket = io({
      auth: {
        userId: user?.id,
        userName: user?.name,
        userEmail: user?.email,
        userPhone: user?.phone,
        adminKey: role === 'admin' ? ADMIN_MASTER_KEY : undefined,
        role
      },
      // Start with HTTP polling handshake then upgrade to WebSocket cleanly through proxy
      transports: ['polling', 'websocket'],
      upgrade: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
    });

    socket.on('connect_error', (err) => {
      setIsConnected(false);
      setConnectionError(err?.message || 'Unable to connect to live chat server');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('support_presence', ({ online }) => {
      setIsSupportOnline(online);
    });

    // Handle new message
    socket.on('new_message', (payload) => {
      callbacksRef.current.onNewMessage?.(payload);
    });

    // Handle typing events
    socket.on('user_typing', ({ conversationId, role: senderRole, name, isTyping }) => {
      if (senderRole === role) return;

      setActiveTypingUsers((prev) => {
        const next = { ...prev };
        if (isTyping) {
          next[conversationId] = name || (senderRole === 'admin' ? 'SilkSomvar Concierge' : 'Customer');
        } else {
          delete next[conversationId];
        }
        return next;
      });

      callbacksRef.current.onTyping?.({ conversationId, role: senderRole, name, isTyping });
    });

    // Handle read receipts
    socket.on('messages_read', (data) => {
      callbacksRef.current.onMessagesRead?.(data);
    });

    // Handle status change
    socket.on('conversation_status_changed', (data) => {
      callbacksRef.current.onStatusChanged?.(data);
    });

    // Admin dashboard specific events
    socket.on('conversation_updated', (data) => {
      callbacksRef.current.onConversationUpdated?.(data);
    });

    socket.on('admin_unread_count', (data) => {
      callbacksRef.current.onAdminUnreadCount?.(data.totalUnread);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id, role]);

  // Handle joining & leaving active conversation room
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !activeConversationId || !isConnected) return;

    socket.emit('join_conversation', { conversationId: activeConversationId });

    return () => {
      socket.emit('leave_conversation', { conversationId: activeConversationId });
    };
  }, [activeConversationId, isConnected]);

  // Helpers
  const emitTyping = useCallback((conversationId, isTyping) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('typing', { conversationId, isTyping });
    }
  }, []);

  const markRead = useCallback((conversationId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('mark_read', { conversationId });
    }
  }, []);

  const sendMessageSocket = useCallback((payload) => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current || !socketRef.current.connected) {
        return reject(new Error('Socket disconnected'));
      }
      socketRef.current.emit('send_message', payload, (response) => {
        if (response?.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    isSupportOnline,
    activeTypingUsers,
    connectionError,
    emitTyping,
    markRead,
    sendMessageSocket
  };
}
