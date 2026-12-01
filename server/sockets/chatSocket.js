import {
  getConversationById,
  createMessage,
  markMessagesAsRead,
  getTotalUnreadByAdmin,
  countMessagesInConversation
} from '../db/database.js';
import { sanitizeText } from '../middleware/sanitize.js';

// In-memory presence tracking
const activeSockets = new Map(); // socketId -> user info
const onlineAdmins = new Set();  // set of admin socketIds
const onlineUsers = new Map();   // userId -> Set of socketIds

export function setupChatSockets(io) {
  io.on('connection', (socket) => {
    const user = socket.user;
    if (!user) {
      socket.disconnect(true);
      return;
    }

    activeSockets.set(socket.id, user);

    if (user.role === 'admin') {
      onlineAdmins.add(socket.id);
      socket.join('admin_room');
      // Broadcast to all customers that Admin/Support is online
      io.emit('support_presence', { online: true });
    } else {
      if (!onlineUsers.has(user.id)) {
        onlineUsers.set(user.id, new Set());
      }
      onlineUsers.get(user.id).add(socket.id);
      socket.join(`user_${user.id}`);
      // Notify customer if admin is currently online
      socket.emit('support_presence', { online: onlineAdmins.size > 0 });
    }

    // 1. Join Conversation Room
    socket.on('join_conversation', ({ conversationId }) => {
      if (!conversationId) return;

      const conversation = getConversationById(conversationId);
      if (!conversation) {
        socket.emit('chat_error', { message: 'Conversation not found' });
        return;
      }

      // Security Check: Customer can only join their own conversation
      if (user.role !== 'admin' && conversation.userId !== user.id) {
        socket.emit('chat_error', { message: 'Access denied: You cannot join this conversation room' });
        return;
      }

      const roomName = `conversation_${conversationId}`;
      socket.join(roomName);

      // Notify opposing party in room that someone joined / is active
      socket.to(roomName).emit('room_presence', {
        userId: user.id,
        role: user.role,
        name: user.name,
        joined: true
      });
    });

    // 2. Leave Conversation Room
    socket.on('leave_conversation', ({ conversationId }) => {
      if (!conversationId) return;
      const roomName = `conversation_${conversationId}`;
      socket.leave(roomName);
      socket.to(roomName).emit('room_presence', {
        userId: user.id,
        role: user.role,
        name: user.name,
        joined: false
      });
    });

    // 3. Typing Indicator
    socket.on('typing', ({ conversationId, isTyping }) => {
      if (!conversationId) return;
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        conversationId,
        userId: user.id,
        role: user.role,
        name: user.name,
        isTyping: !!isTyping
      });
    });

    // 4. Real-time Send Message via Socket
    socket.on('send_message', async ({ conversationId, text, attachmentUrl, attachmentName, orderId }, ack) => {
      try {
        if (!conversationId) {
          if (ack) ack({ error: 'Conversation ID required' });
          return;
        }

        const conversation = getConversationById(conversationId);
        if (!conversation) {
          if (ack) ack({ error: 'Conversation not found' });
          return;
        }

        // Security check
        if (user.role !== 'admin' && conversation.userId !== user.id) {
          if (ack) ack({ error: 'Access denied' });
          return;
        }

        const cleanText = sanitizeText(text);
        if (!cleanText && !attachmentUrl) {
          if (ack) ack({ error: 'Message text or attachment required' });
          return;
        }

        const existingCount = countMessagesInConversation(conversationId);

        const message = createMessage({
          conversationId,
          senderId: user.id,
          senderRole: user.role,
          senderName: user.name,
          text: cleanText,
          attachmentUrl: attachmentUrl || null,
          attachmentName: attachmentName || null
        });

        const updatedConv = getConversationById(conversationId);

        // Broadcast to all participants in this conversation
        io.to(`conversation_${conversationId}`).emit('new_message', {
          message,
          conversation: updatedConv
        });

        // Broadcast to admin dashboard
        io.to('admin_room').emit('conversation_updated', {
          conversation: updatedConv,
          lastMessage: message,
          totalUnread: getTotalUnreadByAdmin()
        });

        if (ack) ack({ success: true, message });

        // Auto-reply on user's first message
        if (user.role === 'user' && existingCount === 0) {
          setTimeout(() => {
            try {
              const autoReply = createMessage({
                conversationId,
                senderId: 'admin_silk_somvar',
                senderRole: 'admin',
                senderName: 'SilkSomvar Concierge',
                text: 'Greetings from SilkSomvar! Thank you for reaching out. Our heritage support team has received your message and will assist you shortly (usually within a few minutes during business hours).'
              });

              const refreshedConv = getConversationById(conversationId);

              io.to(`conversation_${conversationId}`).emit('new_message', {
                message: autoReply,
                conversation: refreshedConv
              });

              io.to('admin_room').emit('conversation_updated', {
                conversation: refreshedConv,
                lastMessage: autoReply,
                totalUnread: getTotalUnreadByAdmin()
              });
            } catch (err) {
              console.error('Error with auto-reply:', err);
            }
          }, 1000);
        }
      } catch (err) {
        console.error('Socket send_message error:', err);
        if (ack) ack({ error: 'Failed to send message' });
      }
    });

    // 5. Read Messages Event
    socket.on('mark_read', ({ conversationId }) => {
      if (!conversationId) return;
      markMessagesAsRead(conversationId, user.role);

      io.to(`conversation_${conversationId}`).emit('messages_read', {
        conversationId,
        readerRole: user.role,
        readAt: Date.now()
      });

      io.to('admin_room').emit('admin_unread_count', {
        totalUnread: getTotalUnreadByAdmin()
      });
    });

    // 6. Disconnect & Presence cleanup
    socket.on('disconnect', () => {
      activeSockets.delete(socket.id);

      if (user.role === 'admin') {
        onlineAdmins.delete(socket.id);
        if (onlineAdmins.size === 0) {
          io.emit('support_presence', { online: false });
        }
      } else {
        const userSet = onlineUsers.get(user.id);
        if (userSet) {
          userSet.delete(socket.id);
          if (userSet.size === 0) {
            onlineUsers.delete(user.id);
          }
        }
      }
    });
  });
}
