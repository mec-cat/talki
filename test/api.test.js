import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createMessageStore } from '../src/messageStore.js';

function appWithStore() {
  const store = createMessageStore(5);
  return { app: createApp(store), store };
}

test('GET /api/health reports ok', async () => {
  const { app } = appWithStore();
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok', service: 'talki' });
});

test('messages start empty', async () => {
  const { app } = appWithStore();
  const res = await request(app).get('/api/messages');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.messages, []);
});

test('POST /api/messages stores and returns a message', async () => {
  const { app } = appWithStore();
  const res = await request(app)
    .post('/api/messages')
    .send({ user: 'alice', text: 'hello world' });
  assert.equal(res.status, 201);
  assert.equal(res.body.message.user, 'alice');
  assert.equal(res.body.message.text, 'hello world');
  assert.ok(res.body.message.id);
  assert.ok(res.body.message.timestamp);

  const list = await request(app).get('/api/messages');
  assert.equal(list.body.messages.length, 1);
});

test('POST /api/messages rejects empty text', async () => {
  const { app } = appWithStore();
  const res = await request(app).post('/api/messages').send({ user: 'bob', text: '   ' });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /required/);
});

test('history is capped at the configured limit', () => {
  const store = createMessageStore(3);
  for (let i = 0; i < 5; i += 1) {
    store.add({ user: 'u', text: `msg ${i}` });
  }
  const list = store.list();
  assert.equal(list.length, 3);
  assert.equal(list[0].text, 'msg 2');
  assert.equal(list[2].text, 'msg 4');
});

test('missing user falls back to anonymous', () => {
  const store = createMessageStore();
  const msg = store.add({ text: 'no name' });
  assert.equal(msg.user, 'anonymous');
});

test('clientId is preserved when provided', () => {
  const store = createMessageStore();
  const msg = store.add({ user: 'alice', text: 'hi', clientId: 'tab-123' });
  assert.equal(msg.clientId, 'tab-123');
});

test('clientId defaults to null when absent', () => {
  const store = createMessageStore();
  const msg = store.add({ user: 'alice', text: 'hi' });
  assert.equal(msg.clientId, null);
});
