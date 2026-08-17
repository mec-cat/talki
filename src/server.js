import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app.js';
import { createMessageStore } from './messageStore.js';

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10);

const store = createMessageStore();
const app = createApp(store);
const httpServer = http.createServer(app);

const io = new SocketIOServer(httpServer);

io.on('connection', (socket) => {
  // Send existing history to the freshly connected client.
  socket.emit('chat:history', store.list());

  socket.on('chat:message', (payload, ack) => {
    try {
      const message = store.add({
        user: payload?.user,
        text: payload?.text,
        clientId: payload?.clientId,
      });
      io.emit('chat:message', message);
      if (typeof ack === 'function') {
        ack({ ok: true, message });
      }
    } catch (err) {
      if (typeof ack === 'function') {
        ack({ ok: false, error: err.message });
      }
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`talki server listening on http://localhost:${PORT}`);
});

export { httpServer, io, store };
