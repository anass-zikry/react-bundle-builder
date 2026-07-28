// Tiny bonus backend: serves the bundle config as JSON.
// The client fetches "/api/bundle" (proxied here by Vite in dev). The JSON file is the
// single shared source of truth — the same file the client would otherwise import.
import express from 'express'
import cors from 'cors'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())

const BUNDLE_PATH = fileURLToPath(new URL('../src/data/bundle.json', import.meta.url))

app.get('/api/bundle', async (_req, res) => {
  try {
    const raw = await readFile(BUNDLE_PATH, 'utf-8')
    res.type('application/json').send(raw)
  } catch (err) {
    console.error('Failed to read bundle.json:', err)
    res.status(500).json({ error: 'Could not load bundle config' })
  }
})

app.get('/api/health', (_req, res) => res.json({ ok: true }))

const server = app.listen(PORT)

server.on('listening', () => {
  console.log(`Bundle API listening on http://localhost:${PORT}/api/bundle`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\n[api] Port ${PORT} is already in use — another process is running.\n` +
        `      Stop it, or start on a different port:  PORT=3002 npm run server\n`,
    )
  } else {
    console.error('[api] Server error:', err)
  }
  process.exit(1)
})
