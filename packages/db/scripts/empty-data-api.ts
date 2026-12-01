// An empty Data API for the CI build: every read answers no rows, every RPC
// succeeds. The real `web` schema lives in gabar-core (private), so the public
// CI proves the build against an empty project, as it did with an empty
// Postgres before. Run with Node (type stripping): `node scripts/empty-data-api.ts`.
import { createServer } from 'node:http'

// The CI build points NEXT_PUBLIC_SUPABASE_URL here (.github/workflows/checks.yml).
const port = 54399

createServer((request, response) => {
  if (request.method === 'GET' || request.method === 'HEAD') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Content-Range': '*/0' })
    response.end(request.method === 'GET' ? '[]' : undefined)
    return
  }
  response.writeHead(204)
  response.end()
}).listen(port, '127.0.0.1', () => {
  console.log(`empty Data API on http://127.0.0.1:${port}`)
})
