import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');

// Builds the Express app. Kept separate from the HTTP/Socket.IO server so it
// can be imported directly in tests without opening a real network listener.
export function createApp(store) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'talki' });
  });

  app.get('/api/messages', (_req, res) => {
    res.json({ messages: store.list() });
  });

  app.post('/api/messages', (req, res) => {
    try {
      const message = store.add({
        user: req.body?.user,
        text: req.body?.text,
        clientId: req.body?.clientId,
      });
      res.status(201).json({ message });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return app;
}
