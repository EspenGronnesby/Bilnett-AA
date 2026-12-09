// Sangkart-deling mellom Espens egne enheter (telefon, Mac, nettsiden på Mac/Windows).
// Serveren lagrer ÉN fil: notatboka låst på enheten (AES-GCM) + hvilke enheter som er stengt + en teller per enhet og døgn.
// Den kan aldri lese sangene. Se ~/.claude/plans/sangkart-automatisk-deling.md.
//
//   GET    /api/sangkart                       → { box, etag, now } (404 { now } når ingenting er lagret ennå, 304 med If-None-Match)
//          `now` = serverens klokke: alle enheter fletter med den (SongRecords.sync), så feil klokke på én enhet ikke gir sending i ring.
//   PUT    /api/sangkart  body: { box }        → krever If-Match (eller If-None-Match: * første gang). 412 = noen andre lagret først
//   POST   /api/sangkart?op=steng|aapne&id=x   → bare Mac (rolle a); op=liste → { closed }
//   POST   /api/sangkart?op=inviter            → rolle a: { inv, exp } – invitasjon for én ny enhet, gjelder 15 min
//   POST   /api/sangkart?op=enheter            → rolle a: { devices: [{ id, name, at, closed }], closed }
//   POST   /api/sangkart?op=bli-med  body: { inv, navn } → { token } – UTEN kode: invitasjonen er adgangen, og den kan brukes én gang
//          (enheten skrives i lista). Låsnøkkelen står i lenken (#koble=…), aldri hos serveren. Plan: ~/.claude/plans/rave-for-alle.md.
//   DELETE /api/sangkart                        → sletter notatboka, bare Mac (listen over stengte enheter blir stående), og oppsettene
//   GET/PUT /api/sangkart?bok=oppsett           → «Mine oppsett» (2026-12-09): egen låst fil, samme adgang og regler; svaret har
//          `bok: 'oppsett'`, så en klient vet at serveren kan det (en eldre server ville svart med notatboka). Stengte enheter
//          leses fra notatbokas fil. Plan: ~/.claude/plans/like-innstillinger-oppsett.md.
//
// Adgang: `Authorization: Bearer <id>.<rolle>.<sig>`, sig = base64url(HMAC-SHA256(RAVE_SYNC_SECRET, "<id>.<rolle>")).
// Falske koder avvises før lageret røres, så de kan ikke bruke opp gratiskvoten.

import { BlobPreconditionFailedError, del, get, put } from '@vercel/blob'

const MAX_BODY = 4 * 1024 * 1024
const MAX_PRESET_BODY = 256 * 1024
type Book = 'sangkart' | 'oppsett'
const MAX_WRITES_PER_DAY = 15
const ID = /^[a-z0-9-]{1,24}$/
const INVITE_MS = 15 * 60_000
const empty = (): Store => ({ v: 1, box: '', closed: [], writes: {} })

interface Device { name: string; at: string }
interface Store { v: 1; box: string; closed: string[]; writes: Record<string, { day: string; n: number }>; devices?: Record<string, Device> }
interface Caller { id: string; admin: boolean }

// Uten Node-typer i prosjektet: miljøet leses slik (Vercel kjører Node).
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const isProd = () => env.VERCEL_ENV === 'production'
// Forhåndsvisninger skriver aldri i den ekte filen.
const path = (book: Book = 'sangkart') => `${isProd() ? '' : 'test/'}sangkart/${book === 'oppsett' ? 'oppsett' : 'bok'}.json`

/** `?bok=`: ingen = notatboka, «oppsett» = Mine oppsett, alt annet = null (400: aldri notatboka ved en skrivefeil). */
function bookOf(request: Request): Book | null {
  const b = new URL(request.url).searchParams.get('bok')
  return b === null || b === '' ? 'sangkart' : b === 'oppsett' ? 'oppsett' : null
}

function reply(status: number, body: unknown = null, headers: Record<string, string> = {}): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', ...headers },
  })
}

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0))

const toB64url = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Signeringsnøkkelen, eller null når hemmeligheten mangler / er for kort (da virker ingenting). */
async function hmacKey(): Promise<CryptoKey | null> {
  // Mellomrom og linjeskift rundt verdien (fra innliming i Vercel-skjemaet) regnes ikke med; nettleseren trimmer også.
  const secret = (env.RAVE_SYNC_SECRET ?? '').trim()
  if (secret.length < 32) return null
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}
const sign = async (key: CryptoKey, text: string) => toB64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))
// verify sammenligner på konstant tid.
const verify = (key: CryptoKey, sig: string, text: string) => crypto.subtle.verify('HMAC', key, b64url(sig), new TextEncoder().encode(text))

async function caller(request: Request): Promise<Caller | null> {
  const key = await hmacKey()
  if (!key) return null
  const m = /^Bearer ([a-z0-9-]+)\.([da])\.([A-Za-z0-9_-]{43})$/.exec(request.headers.get('authorization') ?? '')
  if (!m || !ID.test(m[1])) return null
  return (await verify(key, m[3], `${m[1]}.${m[2]}`)) ? { id: m[1], admin: m[2] === 'a' } : null
}

/** En ny enhets-id (samme form som kobling.mjs lager). */
function newId(name: string) {
  const hex = [...crypto.getRandomValues(new Uint8Array(3))].map(b => b.toString(16).padStart(2, '0')).join('')
  return `${name}-${hex}`
}

/** Hvilken enhet, fra nettleserens navn (bare til lista, aldri til adgang). */
function deviceName(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 24) : ''
  return s || 'Enhet'
}

async function load(ifNoneMatch?: string, book: Book = 'sangkart'): Promise<{ store: Store; etag: string } | 'unchanged' | null> {
  const r = await get(path(book), { access: 'private', useCache: false, ...(ifNoneMatch ? { ifNoneMatch } : {}) })
  if (!r) return null
  if (r.statusCode === 304) return 'unchanged'
  const store = JSON.parse(await new Response(r.stream).text()) as Store
  // Lageret gjør ETag svak (W/) når filen komprimeres (fra ~9 sanger). Alt her sammenligner og lagrer med den sterke formen.
  return { store, etag: r.blob.etag.replace(/^W\//, '') }
}

const save = (store: Store, ifMatch?: string, book: Book = 'sangkart') =>
  put(path(book), JSON.stringify(store), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false,
    ...(ifMatch ? { ifMatch } : {}),          // uten: feiler hvis filen finnes (første lagring)
  })

/** Vercel gjør ETag-en «svak» (W/) når svaret komprimeres; lageret kjenner bare den sterke. */
const strong = (e: string | null) => (e && /^(W\/)?"[A-Za-z0-9_-]{1,128}"$/.test(e) ? e.replace(/^W\//, '') : null)

const today = () => new Date().toISOString().slice(0, 10)

/** Leser høyst MAX_BODY byte, også når Content-Length mangler eller lyver. */
async function body(request: Request, max = MAX_BODY): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > max) return null
  const reader = request.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > max) { await reader.cancel(); return null }
    chunks.push(value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const c of chunks) { all.set(c, at); at += c.length }
  return new TextDecoder().decode(all)
}

/** Er enheten stengt? (Lista står i notatbokas fil.) */
async function isClosed(id: string): Promise<boolean> {
  const r = await load()
  return r !== null && r !== 'unchanged' && r.store.closed.includes(id)
}

/** «Mine oppsett»: som notatboka, men egen fil, mindre, og med `bok` i svaret. */
async function getPresets(request: Request, who: Caller): Promise<Response> {
  if (await isClosed(who.id)) return reply(401, { error: 'stengt' })
  const known = strong(request.headers.get('if-none-match'))
  const r = await load(undefined, 'oppsett')
  if (r === 'unchanged') return reply(500, { error: 'uventet' })
  if (!r || !r.store.box) return reply(404, { error: 'tom', bok: 'oppsett', now: Date.now() })
  if (known && known === strong(r.etag)) return reply(304, null, { ETag: known })
  return reply(200, { box: r.store.box, etag: r.etag, bok: 'oppsett', now: Date.now() }, { ETag: r.etag })
}

export async function GET(request: Request): Promise<Response> {
  const book = bookOf(request)
  if (!book) return reply(400, { error: 'ukjent bok' })
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  if (book === 'oppsett') return getPresets(request, who)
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
  const book = bookOf(request)
  if (!book) return reply(400, { error: 'ukjent bok' })
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  const text = await body(request, book === 'oppsett' ? MAX_PRESET_BODY : MAX_BODY)
  if (text === null) return reply(413, { error: 'for stor' })
  let box: unknown
  try { box = (JSON.parse(text) as { box?: unknown }).box } catch { return reply(400, { error: 'ikke json' }) }
  if (typeof box !== 'string' || !box || !/^[A-Za-z0-9+/=]+$/.test(box)) return reply(400, { error: 'ingen boks' })

  const ifMatch = strong(request.headers.get('if-match'))
  const first = request.headers.get('if-none-match') === '*'
  if (!ifMatch && !first) return reply(428, { error: 'mangler If-Match' })

  // Oppsett: stengte enheter står i notatbokas fil (sjekkes rett før lagring; oppsettenes egen fil har ingen liste).
  if (book === 'oppsett' && await isClosed(who.id)) return reply(401, { error: 'stengt' })
  const r = await load(undefined, book)
  if (r === 'unchanged') return reply(500, { error: 'uventet' })
  if (r?.store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
  // «Første gang» = ingen fil, eller en fil uten notatbok (etter sletting / stenging før første lagring).
  if (first ? !!r?.store.box : r === null || r.etag !== ifMatch) return reply(412, { error: 'endret', etag: r?.etag ?? null })
  const old: Store = r?.store ?? empty()

  const day = today()
  const mine = old.writes[who.id]?.day === day ? old.writes[who.id].n : 0
  if (mine >= MAX_WRITES_PER_DAY) return reply(429, { error: 'nok for i dag' })
  const store: Store = { ...old, box, writes: { ...Object.fromEntries(Object.entries(old.writes).filter(([, w]) => w.day === day)), [who.id]: { day, n: mine + 1 } } }
  try {
    const saved = await save(store, r?.etag, book)
    const etag = saved.etag.replace(/^W\//, '')
    return reply(200, { etag, ...(book === 'oppsett' ? { bok: 'oppsett' } : {}) }, { ETag: etag })
  } catch (e) {
    // Noen andre lagret mellom lesing og skriving (eller filen ble laget samtidig første gang).
    if (e instanceof BlobPreconditionFailedError || (first && e instanceof Error && /exist/i.test(e.message))) return reply(412, { error: 'endret' })
    throw e
  }
}

/** Bytter en invitasjon mot enhetens faste adgang. Falske og utløpte invitasjoner avvises før lageret røres. */
async function join(request: Request): Promise<Response> {
  const key = await hmacKey()
  if (!key) return reply(401, { error: 'adgang' })
  const text = await body(request)
  if (text === null || text.length > 1000) return reply(413, { error: 'for stor' })
  let inv: unknown, navn: unknown
  try { ({ inv, navn } = JSON.parse(text) as { inv?: unknown; navn?: unknown }) } catch { return reply(400, { error: 'ikke json' }) }
  const m = typeof inv === 'string' ? /^([a-z0-9-]{1,24})\.([0-9a-z]{1,12})\.([A-Za-z0-9_-]{43})$/.exec(inv) : null
  if (!m || !(await verify(key, m[3], `inv.${m[1]}.${m[2]}`))) return reply(401, { error: 'adgang' })
  const exp = parseInt(m[2], 36), now = Date.now()
  if (!(exp > now && exp <= now + INVITE_MS + 60_000)) return reply(410, { error: 'utløpt' })
  const id = m[1]
  for (let i = 0; i < 3; i++) {
    const r = await load()
    if (r === 'unchanged') continue
    const old = r?.store ?? empty()
    // Én gang: ellers kunne to enheter fått samme id (og blitt stengt sammen).
    if (old.devices?.[id] || old.closed.includes(id)) return reply(410, { error: 'brukt' })
    const store: Store = { ...old, devices: { ...old.devices, [id]: { name: deviceName(navn), at: new Date(now).toISOString().slice(0, 10) } } }
    try { await save(store, r?.etag); return reply(200, { token: `${id}.d.${await sign(key, `${id}.d`)}` }) }
    catch (e) { if (!(e instanceof BlobPreconditionFailedError || (!r && e instanceof Error && /exist/i.test(e.message)))) throw e }
  }
  return reply(412, { error: 'endret' })
}

export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const op = url.searchParams.get('op'), id = url.searchParams.get('id') ?? ''
  if (op === 'bli-med') return join(request)
  const who = await caller(request)
  if (!who) return reply(401, { error: 'adgang' })
  if (!who.admin) return reply(403, { error: 'bare mac' })
  if (op === 'inviter' || op === 'enheter') {
    const r = await load()
    const store = r && r !== 'unchanged' ? r.store : empty()
    if (store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
    if (op === 'enheter') {
      const devices = Object.entries(store.devices ?? {}).map(([d, v]) => ({ id: d, name: v.name, at: v.at, closed: store.closed.includes(d) }))
      return reply(200, { devices, closed: store.closed })
    }
    const key = (await hmacKey())!
    const newDevice = newId('enhet'), exp = (Date.now() + INVITE_MS).toString(36)
    return reply(200, { inv: `${newDevice}.${exp}.${await sign(key, `inv.${newDevice}.${exp}`)}`, exp: parseInt(exp, 36) })
  }
  if (op === 'liste') {
    const r = await load()
    const closed = r && r !== 'unchanged' ? r.store.closed : []
    return closed.includes(who.id) ? reply(401, { error: 'stengt' }) : reply(200, { closed })
  }
  if ((op !== 'steng' && op !== 'aapne') || !ID.test(id) || id === who.id) return reply(400, { error: 'ugyldig' })
  for (let i = 0; i < 3; i++) {
    const r = await load()
    if (r === 'unchanged') continue
    const old: Store = r?.store ?? empty()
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
  if (bookOf(request) !== 'sangkart') return reply(400, { error: 'ukjent bok' })
  if (await isClosed(who.id)) return reply(401, { error: 'stengt' })
  // Oppsettene går med (ingen egen liste over stengte enheter å ta vare på).
  try { await del(path('oppsett')) } catch { /* fantes ikke */ }
  for (let i = 0; i < 3; i++) {
    const r = await load()
    if (r === 'unchanged') continue
    if (!r) return reply(200, { slettet: true })
    if (r.store.closed.includes(who.id)) return reply(401, { error: 'stengt' })
    // Notatboka og tellerne slettes; stengte enheter forblir stengt (ellers åpner en sletting en lekket kode igjen),
    // og brukte invitasjoner forblir brukt (lista over enheter blir stående).
    if (!r.store.closed.length && !Object.keys(r.store.devices ?? {}).length) { await del(path()); return reply(200, { slettet: true }) }
    try { await save({ ...empty(), closed: r.store.closed, devices: r.store.devices }, r.etag); return reply(200, { slettet: true }) }
    catch (e) { if (!(e instanceof BlobPreconditionFailedError)) throw e }
  }
  return reply(412, { error: 'endret' })
}
