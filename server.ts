import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { extractSteps, geminiEnabled } from './server/extractSteps.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'KareBEAR' });
  });

  // Care step extraction. Gemini is used only when USE_GEMINI=true (see server/extractSteps.ts).
  app.post('/api/extract-steps', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const result = await extractSteps(req.body, process.env);
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(import.meta.dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KareBEAR server running on http://0.0.0.0:${PORT}`);
    console.log(geminiEnabled(process.env) ? 'Care step extraction: Gemini (uses API credits)' : 'Care step extraction: built-in parser (no API calls)');
  });
}

startServer();
