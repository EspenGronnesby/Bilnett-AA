// YouTube-søk for bilappens konsertvideoer (2026-12-10). Nøkkelen ligger bare her (Vercel: YOUTUBE_API_KEY), aldri i
// appfila, så appen kan legges ut på GitHub for «Oppdater appen».
//
//   GET /api/youtube?q=<søk>   Authorization: Bearer <enhetskode>  → { items: [{ id, title, channel }] }
//   401 = ukjent eller stengt kode (bruker ikke kvoten), 429 = dagens kvote er brukt opp (Googles, eller enhetens
//   egen grense på SEARCHES_PER_DAY), 503 = nøkkelen mangler.
//
// Nøkkelen er låst til Android-appen hos Google, så kallet sender appens pakkenavn og (offentlige) sertifikat-avtrykk.

import { get } from '@vercel/blob'

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const ANDROID_PACKAGE = 'no.espen.bilnett.aa'
/** SHA-1 av debug-sertifikatet appen er signert med (står i hver appfil, ikke hemmelig). */
const ANDROID_CERT = '3DD6039F3825683E1B773B367B9308E184482A34'

// Samme kodesjekk som /api/sangkart (kopiert, fordi serverfilene ikke kan importere hverandre likt lokalt og på Vercel).
const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0))
/** Enhetens id når koden er ekte, ellers null. */
async function caller(request: Request): Promise<string | null> {
  const secret = (env.RAVE_SYNC_SECRET ?? '').trim()
  if (secret.length < 32) return null
  const m = /^Bearer ([a-z0-9-]{1,24})\.([da])\.([A-Za-z0-9_-]{43})$/.exec(request.headers.get('authorization') ?? '')
  if (!m) return null
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  return (await crypto.subtle.verify('HMAC', key, b64url(m[3]), new TextEncoder().encode(`${m[1]}.${m[2]}`))) ? m[1] : null
}

// Stengte enheter (⚙️ Deling → steng) står i sangkartets fil. Den leses høyst hvert 10. minutt per serverinstans.
const CLOSED_MS = 10 * 60_000
let closedCache: { at: number; ids: string[] } | null = null
async function isClosed(id: string): Promise<boolean> {
  if (!closedCache || Date.now() - closedCache.at > CLOSED_MS) {
    const path = `${env.VERCEL_ENV === 'production' ? '' : 'test/'}sangkart/bok.json`
    const r = await get(path, { access: 'private', useCache: false })
    const ids = r && r.statusCode !== 304 ? ((JSON.parse(await new Response(r.stream).text()) as { closed?: string[] }).closed ?? []) : []
    closedCache = { at: Date.now(), ids }
  }
  return closedCache.ids.includes(id)
}

// Grense per enhet og døgn, så én kode ikke kan bruke opp Googles kvote (100 søk à 100 enheter per døgn).
// Holdes i minnet per serverinstans: en sperre mot uhell og misbruk, ikke en eksakt teller.
const SEARCHES_PER_DAY = 60
const used = new Map<string, { day: string; n: number }>()
function overLimit(id: string): boolean {
  const day = new Date().toISOString().slice(0, 10)
  const u = used.get(id)
  const n = u?.day === day ? u.n + 1 : 1
  used.set(id, { day, n })
  return n > SEARCHES_PER_DAY
}

function reply(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' },
  })
}

const decode = (s: string) => s.replace(/&(#39|quot|amp|lt|gt);/g, (_, e: string) => ({ '#39': "'", quot: '"', amp: '&', lt: '<', gt: '>' })[e] ?? _)

export async function GET(request: Request): Promise<Response> {
  const id = await caller(request)
  if (!id) return reply(401, { error: 'adgang' })
  const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 200)
  if (!q) return reply(400, { error: 'mangler søk' })
  const key = (env.YOUTUBE_API_KEY ?? '').trim()
  if (!key) return reply(503, { error: 'mangler nøkkel' })
  try { if (await isClosed(id)) return reply(401, { error: 'stengt' }) } catch { /* lageret svarer ikke: søk likevel */ }
  if (overLimit(id)) return reply(429, { error: 'grense' })
  const url = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoSyndicated=true' +
    `&videoCategoryId=10&maxResults=15&safeSearch=moderate&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`
  const r = await fetch(url, { headers: { 'X-Android-Package': ANDROID_PACKAGE, 'X-Android-Cert': ANDROID_CERT } })
  if (r.status === 403) return reply(429, { error: 'kvote' })
  if (!r.ok) return reply(502, { error: `youtube ${r.status}` })
  const data = await r.json() as { items?: { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }[] }
  const items = (data.items ?? []).flatMap(it => it.id?.videoId
    ? [{ id: it.id.videoId, title: decode(it.snippet?.title ?? ''), channel: decode(it.snippet?.channelTitle ?? '') }] : [])
  return reply(200, { items })
}
