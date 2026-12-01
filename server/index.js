import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import chatRoutes from './routes/chatRoutes.js';
import { setIoInstance } from './controllers/chatController.js';
import { authenticateSocket } from './middleware/auth.js';
import { setupChatSockets } from './sockets/chatSocket.js';
import { initDatabase } from './db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createChatServer() {
  const app = express();
  const server = http.createServer(app);

  // Initialize Database schema and indexes
  initDatabase();

  // Middleware
  app.use(cors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5000',
      'http://127.0.0.1:5000'
    ],
    credentials: true
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static file serving for chat attachments
  const uploadsPath = path.resolve(__dirname, '../public/uploads');
  app.use('/uploads', express.static(uploadsPath));

  // REST API routes
  app.use('/api/chat', chatRoutes);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SilkSomvar Chat & Support Service', timestamp: Date.now() });
  });

  // Socket.IO configuration
  const io = new SocketIOServer(server, {
    cors: {
      origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:5000',
        'http://127.0.0.1:5000'
      ],
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true
    },
    pingTimeout: 30000,
    pingInterval: 10000
  });

  // Socket authentication middleware
  io.use(authenticateSocket);

  // Attach Socket.IO instance to controller for REST notifications
  setIoInstance(io);

  // Wire real-time socket events
  setupChatSockets(io);

  return { app, server, io };
}

let activeInstance = null;

export function startChatServer(port = process.env.PORT || 5000) {
  if (activeInstance) {
    return Promise.resolve(activeInstance);
  }

  return new Promise((resolve) => {
    const instance = createChatServer();

    instance.server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`[SilkSomvar Support Server] Port ${port} already in use; reusing running server.`);
        resolve(null);
      } else {
        console.error('[SilkSomvar Support Server] Server error:', err);
        resolve(null);
      }
    });

    instance.server.listen(port, () => {
      activeInstance = instance;
      console.log(`[SilkSomvar Support Server] Running on http://localhost:${port}`);
      resolve(instance);
    });
  });
}

// Start automatically only when executed directly (`node server/index.js`)
const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  startChatServer();
}
