import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler } from './server/errors.js';
import { createApiRouter } from './server/routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json());
  app.use(cookieParser());

  app.use(createApiRouter());

  // Return structured 404 JSON for unmatched API routes rather than falling
  // through to the SPA HTML fallback.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
  });

  app.use(errorHandler);

  if (isProduction) {
    const clientDir = path.resolve(__dirname, 'dist/client');
    if (fs.existsSync(clientDir)) {
      app.use(express.static(clientDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(clientDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, 'frontend/vite.config.ts'),
      root: path.resolve(__dirname, 'frontend'),
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Routine Yar listening on http://${HOST}:${PORT}`);
  });
}

void startServer();
