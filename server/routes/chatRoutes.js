import { Router } from 'express';
import { authenticateRest } from '../middleware/auth.js';
import { messageRateLimiter, apiRateLimiter } from '../middleware/rateLimiter.js';
import { uploadAttachment } from '../middleware/upload.js';
import {
  getConversations,
  getConversationMessages,
  postMessage,
  updateStatus,
  uploadFile
} from '../controllers/chatController.js';

const router = Router();

// Apply base authentication to all chat routes
router.use(authenticateRest);

// Conversations endpoints
router.get('/conversations', apiRateLimiter, getConversations);
router.get('/conversations/:id/messages', apiRateLimiter, getConversationMessages);

// Message post endpoint with strict 20 msg/min rate limiter
router.post('/conversations/:id/messages', messageRateLimiter, postMessage);

// Conversation status update
router.patch('/conversations/:id/status', apiRateLimiter, updateStatus);

// File attachment upload with 5 MB cap & JPG/PNG/WebP validation
router.post('/upload', uploadAttachment.single('file'), uploadFile);

export default router;
