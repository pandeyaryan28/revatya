import { Readable } from 'node:stream';
import { TLSSocket } from 'node:tls';
import { defineConfig, loadEnv, type Plugin, type PreviewServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import { handleEnquiry } from './api/enquiry';

function enquiryApi(): Plugin {
  function install(server: ViteDevServer | PreviewServer) {
    const env = loadEnv(server.config.mode, server.config.envDir, [
      'GUILD_ORBIT_WEBHOOK_URL', 'VITE_GUILD_ORBIT_WEBHOOK_URL',
    ]);

    server.middlewares.use(async (req, res, next) => {
      if (req.url?.split('?')[0] !== '/api/enquiry') return next();
      try {
        const protocol = req.socket instanceof TLSSocket && req.socket.encrypted ? 'https' : 'http';
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (typeof value === 'string') headers.set(key, value);
        }
        const init: RequestInit & { duplex: 'half' } = {
          headers, method: req.method, duplex: 'half',
          body: req.method === 'POST' ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined,
        };
        const request = new Request(protocol + '://' + req.headers.host + '/api/enquiry', init);
        const response = await handleEnquiry(request, env);
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await response.text());
      } catch {
        res.statusCode = 400;
        res.end();
      }
    });
  }
  return { name: 'revatya-enquiry-api', configureServer: install, configurePreviewServer: install };
}

export default defineConfig({
  // Only Firebase's public client configuration belongs in import.meta.env.
  // Older deployments may still have a VITE_-prefixed webhook secret.
  envPrefix: 'VITE_FIREBASE_',
  plugins: [react(), enquiryApi()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/firestore'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
