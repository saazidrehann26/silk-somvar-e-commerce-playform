import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data directory & DB file
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'chat.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema and indexes
export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT,
      userEmail TEXT,
      userPhone TEXT,
      status TEXT DEFAULT 'open',
      orderId TEXT,
      lastMessageAt INTEGER NOT NULL,
      unreadByAdmin INTEGER DEFAULT 0,
      unreadByUser INTEGER DEFAULT 0,
      createdAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversationId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      senderRole TEXT NOT NULL,
      senderName TEXT,
      text TEXT,
      attachmentUrl TEXT,
      attachmentName TEXT,
      createdAt INTEGER NOT NULL,
      readAt INTEGER,
      FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON messages (conversationId, createdAt);
    CREATE INDEX IF NOT EXISTS idx_conversations_last_msg ON conversations (lastMessageAt DESC);
    CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations (userId);
    CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations (status);
  `);
}

// Initialize on module import
initDatabase();

// --- Query Helpers ---

export function getConversationById(id) {
  const stmt = db.prepare('SELECT * FROM conversations WHERE id = ?');
  return stmt.get(id);
}

export function getConversationByUserId(userId, orderId = null) {
  if (orderId) {
    const stmt = db.prepare('SELECT * FROM conversations WHERE userId = ? AND orderId = ? ORDER BY lastMessageAt DESC LIMIT 1');
    return stmt.get(userId, orderId);
  }
  const stmt = db.prepare('SELECT * FROM conversations WHERE userId = ? ORDER BY lastMessageAt DESC LIMIT 1');
  return stmt.get(userId);
}

export function listConversations({ role, userId, status, search }) {
  let query = 'SELECT * FROM conversations WHERE 1=1';
  const params = [];

  if (role !== 'admin') {
    query += ' AND userId = ?';
    params.push(userId);
  }

  if (status && status !== 'all') {
    query += ' AND status = ?';
    params.push(status);
  }

  if (search && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    query += ` AND (
      LOWER(userName) LIKE ? OR 
      LOWER(userEmail) LIKE ? OR 
      LOWER(userPhone) LIKE ? OR 
      LOWER(orderId) LIKE ? OR
      LOWER(id) LIKE ?
    )`;
    params.push(term, term, term, term, term);
  }

  query += ' ORDER BY lastMessageAt DESC';
  const stmt = db.prepare(query);
  return stmt.all(...params);
}

export function createConversation({ id, userId, userName, userEmail, userPhone, orderId }) {
  const now = Date.now();
  const convId = id || `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const stmt = db.prepare(`
    INSERT INTO conversations (id, userId, userName, userEmail, userPhone, status, orderId, lastMessageAt, unreadByAdmin, unreadByUser, createdAt)
    VALUES (?, ?, ?, ?, ?, 'open', ?, ?, 0, 0, ?)
  `);
  stmt.run(convId, userId, userName || 'Customer', userEmail || '', userPhone || '', orderId || null, now, now);
  return getConversationById(convId);
}

export function updateConversationStatus(id, status) {
  const stmt = db.prepare('UPDATE conversations SET status = ? WHERE id = ?');
  stmt.run(status, id);
  return getConversationById(id);
}

export function updateConversationOrderId(id, orderId) {
  const stmt = db.prepare('UPDATE conversations SET orderId = ? WHERE id = ?');
  stmt.run(orderId || null, id);
  return getConversationById(id);
}

export function updateConversationLastMessage(id, timestamp, senderRole) {
  if (senderRole === 'user') {
    const stmt = db.prepare(`
      UPDATE conversations 
      SET lastMessageAt = ?, unreadByAdmin = unreadByAdmin + 1, status = 'open' 
      WHERE id = ?
    `);
    stmt.run(timestamp, id);
  } else {
    const stmt = db.prepare(`
      UPDATE conversations 
      SET lastMessageAt = ?, unreadByUser = unreadByUser + 1 
      WHERE id = ?
    `);
    stmt.run(timestamp, id);
  }
  return getConversationById(id);
}

export function resetUnread(id, role) {
  if (role === 'admin') {
    const stmt = db.prepare('UPDATE conversations SET unreadByAdmin = 0 WHERE id = ?');
    stmt.run(id);
  } else {
    const stmt = db.prepare('UPDATE conversations SET unreadByUser = 0 WHERE id = ?');
    stmt.run(id);
  }
  return getConversationById(id);
}

export function getTotalUnreadByAdmin() {
  const stmt = db.prepare('SELECT COALESCE(SUM(unreadByAdmin), 0) as total FROM conversations');
  const res = stmt.get();
  return res ? res.total : 0;
}

export function createMessage({
  id,
  conversationId,
  senderId,
  senderRole,
  senderName,
  text,
  attachmentUrl,
  attachmentName
}) {
  const msgId = id || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = Date.now();

  const insertStmt = db.prepare(`
    INSERT INTO messages (id, conversationId, senderId, senderRole, senderName, text, attachmentUrl, attachmentName, createdAt, readAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
  `);

  insertStmt.run(
    msgId,
    conversationId,
    senderId,
    senderRole,
    senderName || (senderRole === 'admin' ? 'SilkSomvar Concierge' : 'Customer'),
    text || '',
    attachmentUrl || null,
    attachmentName || null,
    now
  );

  updateConversationLastMessage(conversationId, now, senderRole);

  const getStmt = db.prepare('SELECT * FROM messages WHERE id = ?');
  return getStmt.get(msgId);
}

export function getMessages(conversationId, { limit = 50, before = null } = {}) {
  let query = 'SELECT * FROM messages WHERE conversationId = ?';
  const params = [conversationId];

  if (before) {
    query += ' AND createdAt < ?';
    params.push(Number(before));
  }

  query += ' ORDER BY createdAt DESC LIMIT ?';
  params.push(Number(limit));

  const stmt = db.prepare(query);
  const rows = stmt.all(...params);
  // Return in chronological order
  return rows.reverse();
}

export function countMessagesInConversation(conversationId) {
  const stmt = db.prepare('SELECT COUNT(*) as count FROM messages WHERE conversationId = ?');
  const res = stmt.get(conversationId);
  return res ? res.count : 0;
}

export function markMessagesAsRead(conversationId, readerRole) {
  const now = Date.now();
  const opposingRole = readerRole === 'admin' ? 'user' : 'admin';
  const stmt = db.prepare(`
    UPDATE messages 
    SET readAt = ? 
    WHERE conversationId = ? AND senderRole = ? AND readAt IS NULL
  `);
  stmt.run(now, conversationId, opposingRole);
  resetUnread(conversationId, readerRole);
}

export default db;
