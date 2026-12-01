// REST API client for SilkSomvar Internal Chat & Support System
const ADMIN_MASTER_KEY = 'aarong-admin-123';

/**
 * Builds authentication headers depending on role
 */
function getAuthHeaders(user, role = 'user') {
  const headers = {};
  if (role === 'admin') {
    headers['x-admin-key'] = ADMIN_MASTER_KEY;
  } else if (user) {
    headers['x-user-id'] = user.id || 'anonymous_user';
    headers['x-user-name'] = user.name || 'Customer';
    headers['x-user-email'] = user.email || '';
    headers['x-user-phone'] = user.phone || '';
  }
  return headers;
}

/**
 * GET /api/chat/conversations
 */
export async function getConversations({ user, role = 'user', status = 'all', search = '', orderId = null } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.append('status', status);
  if (search) params.append('search', search);
  if (orderId) params.append('orderId', orderId);

  const url = `/api/chat/conversations?${params.toString()}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(user, role)
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch conversations (${res.status})`);
  }

  return res.json();
}

/**
 * GET /api/chat/conversations/:id/messages
 */
export async function getConversationMessages(conversationId, { user, role = 'user', limit = 50, before = null } = {}) {
  const params = new URLSearchParams();
  if (limit) params.append('limit', limit);
  if (before) params.append('before', before);

  const url = `/api/chat/conversations/${conversationId}/messages?${params.toString()}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(user, role)
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch messages (${res.status})`);
  }

  return res.json();
}

/**
 * POST /api/chat/conversations/:id/messages
 */
export async function postChatMessage(conversationId, { text, attachmentUrl, attachmentName, orderId, user, role = 'user' }) {
  const url = `/api/chat/conversations/${conversationId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(user, role)
    },
    body: JSON.stringify({
      text,
      attachmentUrl,
      attachmentName,
      orderId
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to send message (${res.status})`);
  }

  return res.json();
}

/**
 * PATCH /api/chat/conversations/:id/status
 */
export async function updateConversationStatus(conversationId, status, { user, role = 'user' } = {}) {
  const url = `/api/chat/conversations/${conversationId}/status`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(user, role)
    },
    body: JSON.stringify({ status })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to update status (${res.status})`);
  }

  return res.json();
}

/**
 * POST /api/chat/upload
 * Uploads an image (max 5 MB, jpg/png/webp)
 */
export async function uploadChatImage(file, { user, role = 'user' } = {}) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/chat/upload', {
    method: 'POST',
    headers: {
      ...getAuthHeaders(user, role)
    },
    body: formData
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Upload failed (${res.status})`);
  }

  return res.json();
}
