// Mock-API für die Probeaufgabe. Läuft als Middleware im Vite-Dev-Server.
//
//   GET   /api/findings          alle Findings, optional ?asset=<hostname oder IP>
//   GET   /api/findings/:id      ein Finding
//   PATCH /api/findings/:id      Body { "status": "open" | "acknowledged" | "resolved" }
//
// Jede Antwort kommt nach 300 bis 1.500 ms. Etwa jede zehnte Anfrage liefert HTTP 500.
// MOCK_ERROR_RATE=0 npm run dev schaltet die Fehler zum Entwickeln ab.
// Statusänderungen bleiben bis zum Neustart des Dev-Servers erhalten.
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

const STATUSES = ['open', 'acknowledged', 'resolved']
const MIN_DELAY_MS = 300
const MAX_DELAY_MS = 1500

function errorRate(): number {
  const value = Number(process.env.MOCK_ERROR_RATE)
  return Number.isFinite(value) && value >= 0 && value <= 1 ? value : 0.1
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

export function mockApi(): Plugin {
  let findings: Array<Record<string, unknown> & { id: string; asset: { hostname: string | null; ip: string } }> = []

  return {
    name: 'probeaufgabe-mock-api',
    configureServer(server) {
      findings = JSON.parse(readFileSync(new URL('./findings.json', import.meta.url), 'utf8'))

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()

        const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)
        await new Promise((r) => setTimeout(r, delay))

        if (Math.random() < errorRate()) {
          return send(res, 500, { error: 'internal_error', message: 'Der Scan-Dienst hat nicht geantwortet.' })
        }

        if (url.pathname === '/api/findings' && req.method === 'GET') {
          const asset = url.searchParams.get('asset')
          const result = asset
            ? findings.filter((f) => f.asset.hostname === asset || f.asset.ip === asset)
            : findings
          return send(res, 200, result)
        }

        const match = url.pathname.match(/^\/api\/findings\/([^/]+)$/)
        if (match) {
          const finding = findings.find((f) => f.id === decodeURIComponent(match[1]))
          if (!finding) return send(res, 404, { error: 'not_found', message: 'Finding nicht gefunden.' })

          if (req.method === 'GET') return send(res, 200, finding)

          if (req.method === 'PATCH') {
            let body: { status?: unknown }
            try {
              body = JSON.parse(await readBody(req))
            } catch {
              return send(res, 400, { error: 'invalid_json', message: 'Body ist kein gültiges JSON.' })
            }
            if (typeof body.status !== 'string' || !STATUSES.includes(body.status)) {
              return send(res, 422, { error: 'invalid_status', message: `Erlaubt: ${STATUSES.join(', ')}` })
            }
            finding.status = body.status
            return send(res, 200, finding)
          }
        }

        return send(res, 404, { error: 'not_found', message: 'Unbekannter Endpunkt.' })
      })
    },
  }
}
