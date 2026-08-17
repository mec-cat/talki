import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import { createApp } from '../src/app.js';
import { createMessageStore } from '../src/messageStore.js';

// Boots a real HTTP + Socket.IO server on an ephemeral port so we can prove
// the realtime broadcast path works end-to-end between two clients.
function startServer() {
  const store = createMessageStore();
  const httpServer = http.createServer(createApp(store));
  const io = new SocketIOServer(httpServer);
  io.on('connection', (socket) => {
    socket.emit('chat:history', store.list());
    socket.on('chat:message', (payload, ack) => {
      const message = store.add(payload);
      io.emit('chat:message', message);
      ack?.({ ok: true, message });
    });
  });
  return new Promise((resolve) => {
    httpServer.listen(0, () => {
      const { port } = httpServer.address();
      resolve({ httpServer, io, port });
    });
  });
}

test('a message from one client is broadcast to another client in real time', async () => {
  const { httpServer, io, port } = await startServer();
  const url = `http://localhost:${port}`;
  const sender = ioClient(url);
  const receiver = ioClient(url);

  try {
    await Promise.all([
      new Promise((r) => sender.on('connect', r)),
      new Promise((r) => receiver.on('connect', r)),
    ]);

    const received = new Promise((resolve) => {
      receiver.on('chat:message', resolve);
    });

    sender.emit('chat:message', {
      user: 'alice',
      text: 'ping over the wire',
      clientId: 'sender-tab',
    });

    const msg = await received;
    assert.equal(msg.user, 'alice');
    assert.equal(msg.text, 'ping over the wire');
    assert.equal(msg.clientId, 'sender-tab');
  } finally {
    sender.close();
    receiver.close();
    io.close();
    await new Promise((r) => httpServer.close(r));
  }
});
