import {
  getConversationById,
  getConversationByUserId,
  listConversations,
  createConversation,
  updateConversationStatus,
  updateConversationOrderId,
  createMessage,
  getMessages,
  countMessagesInConversation,
  markMessagesAsRead,
  getTotalUnreadByAdmin
} from '../db/database.js';
import { sanitizeText } from '../middleware/sanitize.js';

// Global reference to Socket.IO instance (set by server/index.js)
let ioInstance = null;
export function setIoInstance(io) {
  ioInstance = io;
}

/**
 * GET /api/chat/conversations
 * Admin: returns all conversations with optional filters (status, search).
 * User: returns their own conversations (or creates/returns active one).
 */
export async function getConversations(req, res) {
  try {
    const { role, id: userId, name: userName, email: userEmail, phone: userPhone } = req.user;
    const { status = 'all', search = '', orderId = null } = req.query;

    if (role === 'admin') {
      const conversations = listConversations({ role: 'admin', status, search });
      const totalUnread = getTotalUnreadByAdmin();
      return res.json({ conversations, totalUnread });
    }

    // Customer side: fetch customer's conversations
    let conversations = listConversations({ role: 'user', userId, status: 'all', search: '' });

    // If user has no conversation yet, create their default one
    if (conversations.length === 0) {
      const newConv = createConversation({
        userId,
        userName,
        userEmail,
        userPhone,
        orderId
      });
      conversations = [newConv];
    }

    return res.json({ conversations, totalUnread: conversations[0]?.unreadByUser || 0 });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return res.status(500).json({ error: 'Failed to retrieve conversations' });
  }
}

/**
 * GET /api/chat/conversations/:id/messages
 * Paginated messages retrieval with automatic read receipt marking.
 */
export async function getConversationMessages(req, res) {
  try {
    const { id: conversationId } = req.params;
    const { limit = 50, before = null } = req.query;
    const { role, id: userId } = req.user;

    const conversation = getConversationById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Security check: non-admin can only access their own conversation
    if (role !== 'admin' && conversation.userId !== userId) {
      return res.status(403).json({ error: 'Access denied: You can only access your own conversations' });
    }

    // Mark opposing messages as read
    markMessagesAsRead(conversationId, role);

    const messages = getMessages(conversationId, { limit, before });

    // Emit read receipt event to conversation room via Socket.IO
    if (ioInstance) {
      ioInstance.to(`conversation_${conversationId}`).emit('messages_read', {
        conversationId,
        readerRole: role,
        readAt: Date.now()
      });
      // Also notify admin room of updated unread counter
      ioInstance.to('admin_room').emit('admin_unread_count', {
        totalUnread: getTotalUnreadByAdmin()
      });
    }

    return res.json({
      conversation: getConversationById(conversationId),
      messages
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return res.status(500).json({ error: 'Failed to retrieve messages' });
  }
}

/**
 * POST /api/chat/conversations/:id/messages
 * Send a message with text, optional attachment, and orderId tag.
 */
export async function postMessage(req, res) {
  try {
    const { id: conversationId } = req.params;
    const { role, id: userId, name: userName } = req.user;
    const { text, attachmentUrl, attachmentName, orderId } = req.body;

    const conversation = getConversationById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Security check: non-admin can only post to their own conversation
    if (role !== 'admin' && conversation.userId !== userId) {
      return res.status(403).json({ error: 'Access denied: You cannot send messages in this conversation' });
    }

    const cleanText = sanitizeText(text);

    if (!cleanText && !attachmentUrl) {
      return res.status(400).json({ error: 'Message text or attachment is required' });
    }

    // Check if this is the very first message from the user
    const existingCount = countMessagesInConversation(conversationId);

    // Create the message
    const message = createMessage({
      conversationId,
      senderId: userId,
      senderRole: role,
      senderName: userName,
      text: cleanText,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null
    });

    // Persist orderId on conversation when provided by user
    if (orderId && orderId !== conversation.orderId) {
      updateConversationOrderId(conversationId, orderId);
    }

    const updatedConv = getConversationById(conversationId);

    // Emit real-time event to socket room
    if (ioInstance) {
      ioInstance.to(`conversation_${conversationId}`).emit('new_message', {
        message,
        conversation: updatedConv
      });

      // Broadcast to admin dashboard room
      ioInstance.to('admin_room').emit('conversation_updated', {
        conversation: updatedConv,
        lastMessage: message,
        totalUnread: getTotalUnreadByAdmin()
      });
    }

    // Auto-reply for customer's very first message
    if (role === 'user' && existingCount === 0) {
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

          if (ioInstance) {
            ioInstance.to(`conversation_${conversationId}`).emit('new_message', {
              message: autoReply,
              conversation: refreshedConv
            });
            ioInstance.to('admin_room').emit('conversation_updated', {
              conversation: refreshedConv,
              lastMessage: autoReply,
              totalUnread: getTotalUnreadByAdmin()
            });
          }
        } catch (err) {
          console.error('Error delivering auto-reply:', err);
        }
      }, 1000);
    }

    return res.status(201).json(message);
  } catch (error) {
    console.error('Error posting message:', error);
    return res.status(500).json({ error: 'Failed to send message' });
  }
}

/**
 * PATCH /api/chat/conversations/:id/status
 * Update status ('open' or 'resolved')
 */
export async function updateStatus(req, res) {
  try {
    const { id: conversationId } = req.params;
    const { status } = req.body;
    const { role, id: userId } = req.user;

    if (!['open', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Status must be either "open" or "resolved"' });
    }

    const conversation = getConversationById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Security check: only admin or the user themselves can update status
    if (role !== 'admin' && conversation.userId !== userId) {
      return res.status(403).json({ error: 'Access denied: You cannot modify this conversation' });
    }

    const updated = updateConversationStatus(conversationId, status);

    if (ioInstance) {
      ioInstance.to(`conversation_${conversationId}`).emit('conversation_status_changed', {
        conversationId,
        status,
        updatedBy: role
      });
      ioInstance.to('admin_room').emit('conversation_updated', {
        conversation: updated,
        totalUnread: getTotalUnreadByAdmin()
      });
    }

    return res.json(updated);
  } catch (error) {
    console.error('Error updating conversation status:', error);
    return res.status(500).json({ error: 'Failed to update status' });
  }
}

/**
 * POST /api/chat/upload
 * Handles file attachment upload
 */
export async function uploadFile(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const fileUrl = `/uploads/chat/${req.file.filename}`;
    return res.json({
      url: fileUrl,
      fileName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    console.error('Error handling file upload:', error);
    return res.status(500).json({ error: 'Failed to process image upload' });
  }
}
