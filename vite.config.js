import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import net from 'net';

function isPortListening(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(500);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      resolve(false);
    });
  });
}

function autoStartChatBackendPlugin() {
  return {
    name: 'silksomvar-chat-backend',
    async configureServer(viteServer) {
      const port = Number(process.env.CHAT_PORT || 5000);
      const alreadyRunning = await isPortListening(port);
      if (alreadyRunning) return;

      try {
        const { startChatServer } = await import('./server/index.js');
        const instance = await startChatServer(port);
        if (instance?.server && viteServer.httpServer) {
          viteServer.httpServer.once('close', () => {
            instance.io?.close();
            instance.server?.close();
          });
        }
      } catch (err) {
        console.error('[SilkSomvar] Failed to auto-start chat server:', err);
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/silk-somvar-e-commerce-playform/',
  plugins: [react(), autoStartChatBackendPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      },
      '/socket.io': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        ws: true
      },
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      }
    }
  }
});
