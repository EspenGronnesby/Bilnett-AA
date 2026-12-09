import type { WebPartyEngine } from '../core/generated/rave-core.mjs'
import { boxKey, lock, unlock } from './songBox'
import { songMaps } from './songMaps'
import { presetSync } from './presetSync'

// Sangkart-deling med Espens andre enheter (telefon, Mac, andre nettlesere) gjennom /api/sangkart.
// Notatboka låses her før den sendes (songBox.ts); serveren ser aldri sangene. Flettingen er kjernens (SongRecords.sync), med
// serverens klokke. Plan: ~/.claude/plans/sangkart-automatisk-deling.md.
//
// Når: ved start og hvert 30. min mens siden vises (svar 304 = ingen jobb, viktig fordi flettingen tar ~130 ms for 600 sanger),
// 60 s etter noe Espen har sagt, og når siden skjules. Utkast sendes bare med annet eller høyst hver 5. time.
// Høyst 12 sendinger i døgnet og 20 min mellom (serveren tar 15). Bare én fane deler om gangen (navigator.locks).

const CODE_KEY = 'rave.sync.code'
const STATE_KEY = 'rave.sync.state'
const CHECK_MS = 30 * 60_000
const AFTER_CHANGE_MS = 60_000
const SEND_GAP_MS = 20 * 60_000
const SEND_GAP_HIDDEN_MS = 2 * 60_000
const DRAFT_GAP_MS = 5 * 3_600_000
const SENDS_PER_DAY = 12
/** Etter en feil (stengt, kan ikke låse opp, for stor, serverfeil): neste forsøk tidligst om en time, så kvoten ikke spises opp. */
const RETRY_MS = 60 * 60_000

export type SyncView =
  | { kind: 'off' }
  | { kind: 'ok'; at: number | null }
  | { kind: 'problem'; message: string }

interface State {
  etag: string | null; checked: number; sent: number; draftSent: number; day: string; sends: number
  mine: number; draft: number          // når noe Espen sa / et utkast sist ble endret og ikke sendt (0 = ingenting)
  rev: number                          // øker ved hver endring: det som endres mens det sendes, sendes neste gang
  failed: number                       // siste runde som gikk galt (0 = gikk bra)
  problem: string | null; okAt: number | null
}
const fresh = (): State => ({ etag: null, checked: 0, sent: 0, draftSent: 0, day: '', sends: 0, mine: 0, draft: 0, rev: 0, failed: 0, problem: null, okAt: null })

function load(): State { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(STATE_KEY) ?? '{}') } } catch { return fresh() } }
function save(s: State) { try { localStorage.setItem(STATE_KEY, JSON.stringify(s)) } catch { /* fullt: prøves neste gang */ } }
function codeParts(code: string | null) {
  const m = /^rave1\.([A-Za-z0-9_-]{43})\.([a-z0-9-]{1,24}\.[da]\.[A-Za-z0-9_-]{43})$/.exec((code ?? '').trim())
  return m ? { key: m[1], token: m[2] } : null
}

const listeners = new Set<() => void>()
const tell = () => listeners.forEach(f => f())
let engine: WebPartyEngine | null = null
let running = false

/** Det som vises i Innstillinger. */
function view(): SyncView {
  if (!codeParts(localStorage.getItem(CODE_KEY))) return { kind: 'off' }
  const s = load()
  return s.problem ? { kind: 'problem', message: s.problem } : { kind: 'ok', at: s.okAt }
}

async function call(method: 'GET' | 'PUT' | 'POST', token: string | null, headers: Record<string, string>, body?: string, query = '') {
  const r = await fetch(`/api/sangkart${query}`, {
    method, body, cache: 'no-store',
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
    signal: AbortSignal.timeout(20_000),
  })
  let json: Record<string, unknown> | null = null
  try { json = await r.json() } catch { /* 304 */ }
  return { status: r.status, json }
}

/** Én runde: hent, flett, send hvis noe er nytt og grensene tillater det. [hiding]: siden legges bort nå. */
async function round(hiding: boolean) {
  const code = codeParts(localStorage.getItem(CODE_KEY))
  if (!code || !engine) return
  const key = await boxKey(code.key)
  if (!key) return
  const problem = (message: string) => { const s = load(); s.problem = message; s.checked = s.failed = Date.now(); save(s); tell() }
  for (let attempt = 0; attempt < 3; attempt++) {
    let s = load()
    const dirty = s.mine > 0 || s.draft > 0
    const got = await call('GET', code.token, !dirty && s.etag ? { 'if-none-match': s.etag } : {})
    s = load()                                               // les på nytt etter hver ventetid (andre faner, nye merker)
    s.checked = Date.now()
    if (got.status === 304) { s.problem = null; s.failed = 0; s.okAt = Date.now(); save(s); tell(); return }
    if (got.status === 401) return problem(got.json?.error === 'stengt' ? 'Denne enheten er stengt' : 'Koblingskoden virker ikke')
    if (got.status !== 200 && got.status !== 404) { s.failed = Date.now(); save(s); return }   // serverfeil: prøves om en time
    let fetched: string | null = null
    if (got.status === 200) {
      fetched = await unlock(String(got.json?.box ?? ''), key)
      if (fetched === null) return problem('Kan ikke låse opp. Koden hører til en annen deling.')
    }
    const now = Date.now()
    const res = songMaps.syncWith(engine, fetched, Number(got.json?.now) || now)
    if (res.problem) return problem(res.problem === 'nyere' ? 'Skyen har noe denne Rave ikke forstår. Last siden på nytt.' : res.problem)
    s = load()
    s.etag = got.status === 200 ? String(got.json?.etag ?? '') || null : null
    s.problem = null; s.failed = 0; s.okAt = now
    const day = new Date(now).toISOString().slice(0, 10)
    if (s.day !== day) { s.day = day; s.sends = 0 }
    if (!res.send) { s.mine = 0; s.draft = 0; save(s); tell(); return }
    const mineWaiting = s.mine > 0, draftDue = s.draft > 0 && now - s.draftSent >= DRAFT_GAP_MS
    const gapOk = now - s.sent >= (hiding ? SEND_GAP_HIDDEN_MS : SEND_GAP_MS)
    if (!(mineWaiting || draftDue) || !gapOk || s.sends >= SENDS_PER_DAY) {
      // Ikke nå: det hentede er tatt inn her, det egne sendes senere.
      if (!s.mine && !s.draft) s.draft = now
      save(s); tell(); return
    }
    // Merkene nullstilles først når serveren har sagt ja (lukkes fanen midt i, sendes det neste gang).
    // Det som endres mens det sendes (rev øker), blir stående og sendes neste gang.
    const before = { rev: s.rev, draft: s.draft }
    const put = await call('PUT', code.token, s.etag ? { 'if-match': s.etag } : { 'if-none-match': '*' }, JSON.stringify({ box: await lock(res.text, key) }))
    s = load()
    if (put.status === 412) continue
    if (put.status !== 200) {
      s.failed = Date.now()
      if (put.status === 429) s.sends = SENDS_PER_DAY
      if (put.status === 413) { s.problem = 'Notatboka er for stor til å deles'; s.mine = 0 }
      if (put.status === 401) s.problem = 'Denne enheten er stengt'
      save(s); tell(); return
    }
    s.etag = String(put.json?.etag ?? '') || null
    s.sent = now; s.sends++
    if (before.draft) s.draftSent = now
    if (s.rev === before.rev) { s.mine = 0; s.draft = 0 }
    save(s); tell(); return
  }
  const s = load(); s.failed = Date.now(); save(s)          // 3 × «endret» på rad: noe er galt, prøv om en time
}

function run(hiding = false) {
  if (running || !navigator.onLine) return
  running = true
  const go = () => round(hiding).catch(() => { /* nettet: neste gang */ }).finally(() => { running = false })
  // Bare én fane deler om gangen; de andre får boka gjennom localStorage.
  if (!navigator.locks) { void go(); return }
  void navigator.locks.request('rave-sangkart-sync', { ifAvailable: true }, l => {
    if (l) return go()
    running = false
    return undefined
  })
}

/** Sjekkes hvert minutt (uten nett): er det på tide? */
function tick() {
  const code = codeParts(localStorage.getItem(CODE_KEY))
  if (!code || document.visibilityState !== 'visible') return
  presetSync.tick(code, call)                 // Mine oppsett: egen tidsplan og egen fil
  const s = load(), now = Date.now()
  if (s.failed && now - s.failed < RETRY_MS) return
  const mineDue = s.mine > 0 && now - s.mine >= AFTER_CHANGE_MS && now - s.sent >= SEND_GAP_MS && s.sends < SENDS_PER_DAY
  if (now - s.checked >= CHECK_MS || mineDue) run()
}

// ---- Egen deling (plan B, ~/.claude/plans/rave-for-alle.md) ----
// Den som har laget sin egen Rave, starter delingen her med hemmeligheten fra Deploy-skjemaet (RAVE_SYNC_SECRET). Nettleseren lager
// låsnøkkelen og sin egen administratorkode selv; hemmeligheten lagres ikke. Andre enheter kobles til med en lenke som gjelder
// 15 min og kan brukes én gang: `<side>/#koble=<låsnøkkel>.<invitasjon>`. Delen etter # sendes aldri til serveren.

const b64url = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const hex = (n: number) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('')
const LINK = /^([A-Za-z0-9_-]{43})\.([a-z0-9-]{1,24}\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43})$/

/** Delen etter `#koble=` i en lenke, eller null. */
export function parseLink(fragment: string) {
  const m = LINK.exec(fragment.trim())
  return m ? { key: m[1], inv: m[2] } : null
}

/** Enhetens navn i lista (bare for å kjenne den igjen). */
function thisDevice() {
  const ua = navigator.userAgent
  return /Android/.test(ua) ? 'Android' : /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Windows/.test(ua) ? 'Windows'
    : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Nettleser'
}

const adminToken = () => {
  const c = codeParts(localStorage.getItem(CODE_KEY))
  return c && c.token.split('.')[1] === 'a' ? c : null
}

export interface SyncDevice { id: string; name: string; at: string; closed: boolean }

export const cloudSync = {
  /** Én gang, når motoren finnes. */
  start(e: WebPartyEngine) {
    if (engine) return
    engine = e
    songMaps.onChange = mine => {
      if (!codeParts(localStorage.getItem(CODE_KEY))) return
      const s = load()
      if (mine) s.mine ||= Date.now(); else s.draft ||= Date.now()
      s.rev++
      save(s)
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { const s = load(); if (s.mine > 0 && s.sends < SENDS_PER_DAY && !(s.failed && Date.now() - s.failed < RETRY_MS)) run(true) }
      else tick()
    })
    window.addEventListener('online', tick)
    window.setInterval(tick, 60_000)
    tick()
  },
  view,
  subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f) } },

  /** Kobler til med koden fra Mac-en (kobling.mjs ny). false: koden er feil. */
  async connect(code: string): Promise<boolean> {
    const parts = codeParts(code)
    if (!parts || !(await boxKey(parts.key))) return false
    localStorage.setItem(CODE_KEY, code.trim())
    const s = fresh(); s.mine = Date.now(); save(s)     // første gang: alt her er nytt for skyen
    tell(); run()
    return true
  },
  disconnect() { localStorage.removeItem(CODE_KEY); localStorage.removeItem(STATE_KEY); presetSync.forget(); tell() },

  /** Denne nettleseren kan legge til og stenge enheter. */
  isAdmin: () => adminToken() !== null,
  /** Koblingskoden (for «Kopier administratorkode»). */
  code: () => localStorage.getItem(CODE_KEY),

  /**
   * Starter delingen på egen Rave med hemmeligheten fra Deploy-skjemaet.
   * 'feil' = hemmeligheten stemmer ikke · 'startet' = noen har startet allerede (da: koble til med lenke derfra) · 'nett' = serveren svarte ikke.
   */
  async startOwn(secret: string): Promise<'ok' | 'feil' | 'startet' | 'nett'> {
    const s = secret.trim()
    if (s.length < 32) return 'feil'
    const id = `nett-${hex(3)}`
    const hk = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const token = `${id}.a.${b64url(new Uint8Array(await crypto.subtle.sign('HMAC', hk, new TextEncoder().encode(`${id}.a`))))}`
    try {
      const got = await call('GET', token, {})
      if (got.status === 401) return 'feil'
      if (got.status === 200) return 'startet'
      if (got.status !== 404) return 'nett'
      // Tom bok, men enheter kan være koblet til fra før (med en annen låsnøkkel): ikke start på nytt.
      const list = await call('POST', token, {}, undefined, '?op=enheter')
      if (list.status !== 200) return 'nett'
      if ((list.json?.devices as unknown[] | undefined)?.length) return 'startet'
    } catch { return 'nett' }
    return (await cloudSync.connect(`rave1.${b64url(crypto.getRandomValues(new Uint8Array(32)))}.${token}`)) ? 'ok' : 'nett'
  },

  /** Lenke for én ny enhet (gjelder 15 min, én gang). Bare administrator. */
  async invite(): Promise<{ link: string; exp: number } | null> {
    const a = adminToken()
    if (!a) return null
    try {
      const r = await call('POST', a.token, {}, undefined, '?op=inviter')
      if (r.status !== 200 || typeof r.json?.inv !== 'string') return null
      return { link: `${location.origin}/#koble=${a.key}.${r.json.inv}`, exp: Number(r.json.exp) }
    } catch { return null }
  },

  /** Kobler denne nettleseren til med en lenke. 'brukt' = brukt eller utløpt · 'feil' = lenken er ikke fra denne Rave-siden. */
  async join(fragment: string): Promise<'ok' | 'brukt' | 'feil' | 'nett'> {
    const l = parseLink(fragment)
    if (!l || !(await boxKey(l.key))) return 'feil'
    try {
      const r = await call('POST', null, {}, JSON.stringify({ inv: l.inv, navn: thisDevice() }), '?op=bli-med')
      if (r.status === 410) return 'brukt'
      if (r.status === 401) return 'feil'
      if (r.status !== 200 || typeof r.json?.token !== 'string') return 'nett'
      return (await cloudSync.connect(`rave1.${l.key}.${r.json.token}`)) ? 'ok' : 'feil'
    } catch { return 'nett' }
  },

  /** Enhetene som er koblet til med lenke. Bare administrator. */
  async devices(): Promise<SyncDevice[] | null> {
    const a = adminToken()
    if (!a) return null
    try {
      const r = await call('POST', a.token, {}, undefined, '?op=enheter')
      return r.status === 200 ? (r.json?.devices as SyncDevice[]) ?? [] : null
    } catch { return null }
  },

  /** Stenger (eller åpner) en enhet med en gang. */
  async setClosed(id: string, closed: boolean): Promise<boolean> {
    const a = adminToken()
    if (!a) return false
    try { return (await call('POST', a.token, {}, undefined, `?op=${closed ? 'steng' : 'aapne'}&id=${encodeURIComponent(id)}`)).status === 200 }
    catch { return false }
  },
}
