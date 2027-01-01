import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleEnhanceProduct, handleTranslateEntry } from './src/server/aiHandlers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '16mb' }));

app.post('/api/store/enhance-product', async (req, res) => {
  const result = await handleEnhanceProduct(req.body);
  res.status(result.status).json(result.body);
});

app.post('/api/i18n/translate-entry', async (req, res) => {
  const result = await handleTranslateEntry(req.body);
  res.status(result.status).json(result.body);
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HD Computer server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
