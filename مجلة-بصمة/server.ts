import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleDevLogin,
  handleDevSetup,
  handleDevStatus,
  handleDevVerify,
  handleExtractDocument,
} from './api/_lib/backend.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/dev/status', (req, res) => {
    void handleDevStatus(req, res);
  });

  app.post('/api/dev/setup', (req, res) => {
    void handleDevSetup(req, res);
  });

  app.post('/api/dev/login', (req, res) => {
    void handleDevLogin(req, res);
  });

  app.get('/api/dev/verify', (req, res) => {
    void handleDevVerify(req, res);
  });

  app.post('/api/extract-document', (req, res) => {
    void handleExtractDocument(req, res);
  });

  // Mount Vite in dev or serve dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Basma Magazine server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
