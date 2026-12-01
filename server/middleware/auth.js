// Authentication middleware for SilkSomvar Chat REST API and Socket.IO
export const ADMIN_MASTER_KEY = 'aarong-admin-123';

/**
 * Express middleware to authenticate REST requests
 */
export function authenticateRest(req, res, next) {
  const adminKey = req.headers['x-admin-key'] || req.headers['x-admin-password'];
  const authHeader = req.headers['authorization'];
  const userId = req.headers['x-user-id'];
  const userName = req.headers['x-user-name'];
  const userEmail = req.headers['x-user-email'];
  const userPhone = req.headers['x-user-phone'];

  // 1. Admin Authentication Check
  if (
    adminKey === ADMIN_MASTER_KEY || 
    (authHeader && authHeader.replace('Bearer ', '').trim() === ADMIN_MASTER_KEY)
  ) {
    req.user = {
      id: 'admin_silk_somvar',
      role: 'admin',
      name: 'SilkSomvar Concierge',
      email: 'support@silksomvar.com'
    };
    return next();
  }

  // 2. Customer Authentication Check
  if (userId && typeof userId === 'string' && userId.trim()) {
    req.user = {
      id: userId.trim(),
      role: 'user',
      name: (userName && typeof userName === 'string') ? userName.trim() : 'Customer',
      email: (userEmail && typeof userEmail === 'string') ? userEmail.trim() : '',
      phone: (userPhone && typeof userPhone === 'string') ? userPhone.trim() : ''
    };
    return next();
  }

  return res.status(401).json({
    error: 'Authentication required. Please log in as a customer or provide admin credentials.'
  });
}

/**
 * Socket.IO Handshake Authentication Middleware
 */
export function authenticateSocket(socket, next) {
  const auth = socket.handshake.auth || {};
  const headers = socket.handshake.headers || {};

  const adminKey = auth.adminKey || headers['x-admin-key'];
  const userId = auth.userId || headers['x-user-id'];
  const userName = auth.userName || headers['x-user-name'];
  const userEmail = auth.userEmail || headers['x-user-email'];
  const userPhone = auth.userPhone || headers['x-user-phone'];

  if (adminKey === ADMIN_MASTER_KEY) {
    socket.user = {
      id: 'admin_silk_somvar',
      role: 'admin',
      name: 'SilkSomvar Concierge',
      email: 'support@silksomvar.com'
    };
    return next();
  }

  if (userId && typeof userId === 'string' && userId.trim()) {
    socket.user = {
      id: userId.trim(),
      role: 'user',
      name: (userName && typeof userName === 'string') ? userName.trim() : 'Customer',
      email: (userEmail && typeof userEmail === 'string') ? userEmail.trim() : '',
      phone: (userPhone && typeof userPhone === 'string') ? userPhone.trim() : ''
    };
    return next();
  }

  return next(new Error('Unauthorized socket connection: credentials missing'));
}
