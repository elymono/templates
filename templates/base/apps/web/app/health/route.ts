// Liveness for the web app. It deliberately does not call the API: a web
// instance is healthy when it can serve, and an API outage must not make
// the web health check fail as well.
export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
}
