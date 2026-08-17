# talki

A minimal real-time chat application. `talki` is a small, self-contained
full-stack app used to demonstrate the project's development environment:
a Node.js + Express + Socket.IO backend serving a modern browser client.

No external services (database, cache, queue) are required — chat history is
kept in memory on the server.

## Requirements

- Node.js `>= 20` (a `.nvmrc` pins version `22` for local development)
- npm (bundled with Node)

## Getting started

```bash
npm ci          # install dependencies from the lockfile
cp .env.example .env   # optional: override defaults such as PORT
npm run dev     # start the server with live reload (node --watch)
```

Then open http://localhost:3000 in your browser. Open a second tab to see
messages broadcast between clients in real time.

## Scripts

| Command         | Description                                        |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | Start the server with auto-reload (`node --watch`) |
| `npm start`     | Start the server (production style)                |
| `npm test`      | Run the automated test suite (`node --test`)       |
| `npm run lint`  | Lint the codebase with ESLint                      |

## Configuration

Environment variables (see `.env.example`):

| Variable                | Default | Description                             |
| ----------------------- | ------- | --------------------------------------- |
| `PORT`                  | `3000`  | HTTP port the server listens on         |
| `MESSAGE_HISTORY_LIMIT` | `100`   | Max messages retained in memory         |

## HTTP API

| Method | Path            | Description                          |
| ------ | --------------- | ------------------------------------ |
| GET    | `/api/health`   | Health check (`{ status: "ok" }`)    |
| GET    | `/api/messages` | Current in-memory chat history       |
| POST   | `/api/messages` | Add a message (`{ user, text }`)     |

## Real-time events (Socket.IO)

| Event          | Direction        | Payload                     |
| -------------- | ---------------- | --------------------------- |
| `chat:history` | server → client  | array of existing messages  |
| `chat:message` | client ⇄ server  | `{ user, text }` / message  |

## Project layout

```
src/
  app.js            Express app factory (routes, static hosting)
  server.js         HTTP + Socket.IO server entry point
  messageStore.js   In-memory chat history store
public/             Browser client (HTML, CSS, JS)
test/               Automated tests (API + realtime)
```
