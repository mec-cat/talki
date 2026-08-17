import { randomUUID } from 'node:crypto';

const DEFAULT_LIMIT = Number.parseInt(process.env.MESSAGE_HISTORY_LIMIT ?? '100', 10);

// In-memory chat history shared by the HTTP API and the Socket.IO layer.
// This keeps the demo self-contained (no external database required).
export function createMessageStore(limit = DEFAULT_LIMIT) {
  const messages = [];

  return {
    list() {
      return messages.slice();
    },
    add({ user, text, clientId }) {
      const trimmedText = String(text ?? '').trim();
      const trimmedUser = String(user ?? '').trim() || 'anonymous';
      if (!trimmedText) {
        throw new Error('Message text is required');
      }
      const message = {
        id: randomUUID(),
        user: trimmedUser,
        text: trimmedText,
        // Identifies the originating client so each tab can align its own
        // messages correctly, independent of the (possibly shared) username.
        clientId: clientId ? String(clientId) : null,
        timestamp: new Date().toISOString(),
      };
      messages.push(message);
      // Cap history so memory stays bounded during long dev sessions.
      if (messages.length > limit) {
        messages.splice(0, messages.length - limit);
      }
      return message;
    },
    clear() {
      messages.length = 0;
    },
  };
}
