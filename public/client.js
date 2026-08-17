/* global io */
(() => {
  const socket = io();

  // Unique per browser tab (kept in memory, not localStorage) so that two
  // tabs on the same origin still align their own vs others' messages
  // correctly, even if they happen to share the same display name.
  const clientId =
    (window.crypto && window.crypto.randomUUID && window.crypto.randomUUID()) ||
    `c-${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const messagesEl = document.getElementById('messages');
  const composer = document.getElementById('composer');
  const nameInput = document.getElementById('nameInput');
  const textInput = document.getElementById('textInput');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');

  const storedName = localStorage.getItem('talki:name');
  if (storedName) {
    nameInput.value = storedName;
  }

  function currentUser() {
    return nameInput.value.trim() || 'anonymous';
  }

  function formatTime(iso) {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderMessage(msg) {
    const wrapper = document.createElement('div');
    const isSelf = msg.clientId === clientId;
    wrapper.className = `message${isSelf ? ' message--self' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'message__meta';

    const user = document.createElement('span');
    user.className = 'message__user';
    user.textContent = msg.user;

    const time = document.createElement('span');
    time.className = 'message__time';
    time.textContent = formatTime(msg.timestamp);

    meta.append(user, time);

    const text = document.createElement('div');
    text.className = 'message__text';
    text.textContent = msg.text;

    wrapper.append(meta, text);
    messagesEl.append(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setConnected(connected) {
    statusDot.classList.toggle('status__dot--on', connected);
    statusText.textContent = connected ? 'online' : 'disconnected';
  }

  socket.on('connect', () => setConnected(true));
  socket.on('disconnect', () => setConnected(false));

  socket.on('chat:history', (history) => {
    messagesEl.innerHTML = '';
    history.forEach(renderMessage);
  });

  socket.on('chat:message', renderMessage);

  composer.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (!text) {
      return;
    }
    localStorage.setItem('talki:name', currentUser());
    socket.emit('chat:message', { user: currentUser(), text, clientId });
    textInput.value = '';
    textInput.focus();
  });
})();
