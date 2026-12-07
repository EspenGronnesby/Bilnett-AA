// Sangkart-deling mellom Espens egne enheter (telefon, Mac, nettsiden på Mac/Windows).
// Serveren lagrer ÉN fil: notatboka låst på enheten (AES-GCM) + hvilke enheter som er stengt + en teller per enhet og døgn.
// Den kan aldri lese sangene. Se ~/.claude/plans/sangkart-automatisk-deling.md.
//
//   GET    /api/sangkart                       → { box, etag, now } (404 { now } når ingenting er lagret ennå, 304 med If-None-Match)
//          `now` = serverens klokke: alle enheter fletter med den (SongRecords.sync), så feil klokke på én enhet ikke gir sending i ring.
//   PUT    /api/sangkart  body: { box }        → krever If-Match (eller If-None-Match: * første gang). 412 = noen andre lagret først
//   POST   /api/sangkart?op=steng|aapne&id=x   → bare Mac (rolle a); op=liste → { closed }
//   DELETE /api/sangkart                        → sletter notatboka, bare Mac (listen over stengte enheter blir stående)
//
// Adgang: `Authorization: Bearer <id>.<rolle>.<sig>`, sig = base64url(HMAC-SHA256(RAVE_SYNC_SECRET, "<id>.<rolle>")).
// Falske koder avvises før lageret røres, så de kan ikke bruke opp gratiskvoten.

import { BlobPreconditionFailedError, del, get, put } from '@vercel/blob'

const MAX_BODY = 4 * 1024 * 1024
const MAX_WRITES_PER_DAY = 15
const ID = /^[a-z0-9-]{1,24}$/

interface Store { v: 1; box: string; closed: string[]; writes: Record<string, { day: string; n: number }> }
interface Caller { id: string; admin: boolean }

// Uten Node-typer i prosjektet: miljøet leses slik (Vercel kjører Node).
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const isProd = () => env.VERCEL_ENV === 'production'
// Forhåndsvisninger skriver aldri i den ekte filen.
const path = () => (isProd() ? 'sangkart/bok.json' : 'test/sangkart/bok.json')

function reply(status: number, body: unknown = null, headers: Record<string, string> = {}): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', ...headers },
  })
}

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0))

async function caller(request: Request): Promise<Caller | null> {
  const secret = env.RAVE_SYNC_SECRET ?? ''
  if (secret.length < 32) return null
  const m = /^Bearer ([a-z0-9-]+)\.([da])\.([A-Za-z0-9_-]{43})$/.exec(request.headers.get('authorization') ?? '')
  if (!m || !ID.test(m[1])) return null
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  // verify sammenligner på konstant tid.
  const ok = await crypto.subtle.verify('HMAC', key, b64url(m[3]), new TextEncoder().encode(`${m[1]}.${m[2]}`))
  return ok ? { id: m[1], admin: m[2] === 'a' } : null
}

async function load(ifNoneMatch?: string): Promise<{ store: Store; etag: string } | 'unchanged' | null> {
  const r = await get(path(), { access: 'private', useCache: false, ...(ifNoneMatch ? { ifNoneMatch } : {}) })
  if (!r) return null
  if (r.statusCode === 304) return 'unchanged'
  const store = JSON.parse(await new Response(r.stream).text()) as Store
  // Lageret gjør ETag svak (W/) når filen komprimeres (fra ~9 sanger). Alt her sammenligner og lagrer med den sterke formen.
  return { store, etag: r.blob.etag.replace(/^W\//, '') }
}

const save = (store: Store, ifMatch?: string) =>
  put(path(), JSON.stringify(store), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false,
    ...(ifMatch ? { ifMatch } : {}),          // uten: feiler hvis filen finnes (første lagring)
  })

/** Vercel gjør ETag-en «svak» (W/) når svaret komprimeres; lageret kjenner bare den sterke. */
const strong = (e: string | null) => (e && /^(W\/)?"[A-Za-z0-9_-]{1,128}"$/.test(e) ? e.replace(/^W\//, '') : null)

const today = () => new Date().toISOString().slice(0, 10)

/** Leser høyst MAX_BODY byte, også når Content-Length mangler eller lyver. */
async function body(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return null
  const reader = request.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > MAX_BODY) { await reader.cancel(); return null }
    chunks.push(value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const c of chunks) { all.set(c, at); at += c.length }
  return new TextDecoder().decode(all)
}

export async function GET(request: Request): Promise<Response> {
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  const known = strong(request.headers.get('if-none-match'))
  // Hele filen leses (ikke If-None-Match mot lageret), så en stengt enhet aldri får 304 «uendret» og tror den deler.
  const r = await load()
  if (r === 'unchanged') return reply(500, { error: 'uventet' })
  if (!r) return reply(404, { error: 'tom', now: Date.now() })
  if (r.store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
  if (!r.store.box) return reply(404, { error: 'tom', now: Date.now() })      // slettet, eller bare stengte enheter så langt
  if (known && known === strong(r.etag)) return reply(304, null, { ETag: known })
  return reply(200, { box: r.store.box, etag: r.etag, now: Date.now() }, { ETag: r.etag })
}

export async function PUT(request: Request): Promise<Response> {
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  const text = await body(request)
  if (text === null) return reply(413, { error: 'for stor' })
  let box: unknown
  try { box = (JSON.parse(text) as { box?: unknown }).box } catch { return reply(400, { error: 'ikke json' }) }
  if (typeof box !== 'string' || !box || !/^[A-Za-z0-9+/=]+$/.test(box)) return reply(400, { error: 'ingen boks' })

  const ifMatch = strong(request.headers.get('if-match'))
  const first = request.headers.get('if-none-match') === '*'
  if (!ifMatch && !first) return reply(428, { error: 'mangler If-Match' })

  const r = await load()
  if (r === 'unchanged') return reply(500, { error: 'uventet' })
  if (r?.store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
  // «Første gang» = ingen fil, eller en fil uten notatbok (etter sletting / stenging før første lagring).
  if (first ? !!r?.store.box : r === null || r.etag !== ifMatch) return reply(412, { error: 'endret', etag: r?.etag ?? null })
  const old: Store = r?.store ?? { v: 1, box: '', closed: [], writes: {} }

  const day = today()
  const mine = old.writes[who.id]?.day === day ? old.writes[who.id].n : 0
  if (mine >= MAX_WRITES_PER_DAY) return reply(429, { error: 'nok for i dag' })
  const store: Store = { ...old, box, writes: { ...Object.fromEntries(Object.entries(old.writes).filter(([, w]) => w.day === day)), [who.id]: { day, n: mine + 1 } } }
  try {
    const saved = await save(store, r?.etag)
    const etag = saved.etag.replace(/^W\//, '')
    return reply(200, { etag }, { ETag: etag })
  } catch (e) {
    // Noen andre lagret mellom lesing og skriving (eller filen ble laget samtidig første gang).
    if (e instanceof BlobPreconditionFailedError || (first && e instanceof Error && /exist/i.test(e.message))) return reply(412, { error: 'endret' })
    throw e
  }
}

export async function POST(request: Request): Promise<Response> {
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  if (!who.admin) return reply(403, { error: 'bare mac' })
  const url = new URL(request.url)
  const op = url.searchParams.get('op'), id = url.searchParams.get('id') ?? ''
  if (op === 'liste') {
    const r = await load()
    const closed = r && r !== 'unchanged' ? r.store.closed : []
    return closed.includes(who.id) ? reply(401, { error: 'stengt' }) : reply(200, { closed })
  }
  if ((op !== 'steng' && op !== 'aapne') || !ID.test(id) || id === who.id) return reply(400, { error: 'ugyldig' })
  for (let i = 0; i < 3; i++) {
    const r = await load()
    if (r === 'unchanged') continue
    const old: Store = r?.store ?? { v: 1, box: '', closed: [], writes: {} }
    if (old.closed.includes(who.id)) return reply(401, { error: 'stengt' })
    const closed = op === 'steng' ? [...new Set([...old.closed, id])] : old.closed.filter(c => c !== id)
    try { await save({ ...old, closed }, r?.etag); return reply(200, { closed }) }
    catch (e) { if (!(e instanceof BlobPreconditionFailedError)) throw e }
  }
  return reply(412, { error: 'endret' })
}

export async function DELETE(request: Request): Promise<Response> {
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  if (!who.admin) return reply(403, { error: 'bare mac' })
  for (let i = 0; i < 3; i++) {
    const r = await load()
    if (r === 'unchanged') continue
    if (!r) return reply(200, { slettet: true })
    if (r.store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
    // Notatboka og tellerne slettes; stengte enheter forblir stengt (ellers åpner en sletting en lekket kode igjen).
    if (!r.store.closed.length) { await del(path()); return reply(200, { slettet: true }) }
    try { await save({ v: 1, box: '', closed: r.store.closed, writes: {} }, r.etag); return reply(200, { slettet: true }) }
    catch (e) { if (!(e instanceof BlobPreconditionFailedError)) throw e }
  }
  return reply(412, { error: 'endret' })
}
