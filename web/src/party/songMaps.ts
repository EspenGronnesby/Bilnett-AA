import type { WebPartyEngine } from '../core/generated/rave-core.mjs'
import type { Mark } from './analysis'

// Sangkart på nettsiden: hukommelse om hvor delene er i hver sang (bare tider, aldri lyd). Ligger i nettleseren, aldri i git.
// Én linje per sang, `nøkkel<TAB>notat`. Notatet lages, leses og flettes av kjernen (SongRecord.kt), likt som i appen.

const KEY = 'rave.songrecords'
/** Formatet før lagene (2026-12-03). Leses inn én gang og blir liggende som sikkerhetskopi. */
const OLD_KEY = 'rave.songmaps'
const MAX = 600
/** Så lenge det siste merket gjelder når ingen har sagt hvor delen slutter. */
const LAST_MARK_MS = 13_000

/** En bit av kartet slik den vises. */
export interface MapPiece { start: number; end: number; part: string; fake: boolean }
export interface MapTrack { title: string; artist: string; durationMs: number }

type Book = Map<string, string>
// Treneren tegnes flere ganger i sekundet: teksten leses bare på nytt når den er endret (også fra en annen fane).
let cacheText: string | null = null
let cache: Book = new Map()
const parse = (text: string): Book => new Map(text.split('\n').filter(l => l.indexOf('\t') > 0).map(l => { const i = l.indexOf('\t'); return [l.slice(0, i), l.slice(i + 1)] as const }))
const format = (b: Book) => [...b].map(([k, r]) => `${k}\t${r}\n`).join('')

function read(e: WebPartyEngine): Book {
  let text: string | null
  try { text = localStorage.getItem(KEY) } catch { return new Map(cache) }
  if (text === null) {
    const moved = migrate(e)
    if (moved.size) write(e, moved)
    return moved
  }
  if (text !== cacheText) { cache = parse(text); cacheText = text }
  return new Map(cache)
}
function migrate(e: WebPartyEngine): Book {
  const out: Book = new Map()
  try {
    const old: unknown = JSON.parse(localStorage.getItem(OLD_KEY) ?? '{}')
    if (old && typeof old === 'object') for (const [k, v] of Object.entries(old as Record<string, { map?: unknown; at?: unknown }>)) {
      const r = typeof v?.map === 'string' ? e.recordFromMap(v.map, typeof v.at === 'number' ? v.at : 1) : null
      if (r) out.set(k, r)
    }
  } catch { /* ødelagt: begynn på nytt, den gamle teksten ligger der fortsatt */ }
  return out
}
/** false: nettleseren hadde ikke plass (da er det gamle fortsatt lagret). */
function write(e: WebPartyEngine, b: Book): boolean {
  // Fullt: de eldste utkastene glemmes først, aldri det Espen har sagt.
  for (const [k, r] of [...b]) { if (b.size <= MAX) break; if (!e.recordIsMine(r)) b.delete(k) }
  const text = format(b)
  try { localStorage.setItem(KEY, text) } catch { return false }
  cache = new Map(b); cacheText = text
  return true
}
const now = () => Date.now()
const dur = (t: MapTrack) => Math.round(t.durationMs)

/** Nøkkelen og notatet. Spillere runder lengden ulikt, så nabonøklene (±1 s) er samme sang og leses som ett notat. */
function find(e: WebPartyEngine, t: MapTrack) {
  const all = read(e), keys = [...e.songMapKeys(t.title, t.artist, dur(t))], hits = keys.filter(k => all.has(k))
  const key = hits.find(k => e.recordIsMine(all.get(k)!)) ?? hits[0] ?? keys[0]
  let rec: string | null = hits.length ? all.get(hits[0])! : null
  for (const k of hits.slice(1)) rec = parse(e.mergeRecords(`x\t${rec}\n`, `x\t${all.get(k)}\n`, now())).get('x') ?? rec
  return { all, key, rec }
}
function put(e: WebPartyEngine, all: Book, key: string, rec: string) { all.delete(key); all.set(key, rec); return write(e, all) }

const withMarks = (e: WebPartyEngine, rec: string | null, marks: readonly Mark[], heardUntil: number) => {
  // Det siste merket gjelder bare en stund: vi vet ikke når delen sluttet.
  const last = marks[marks.length - 1].pos
  const until = Math.max(last + 1, Math.min(heardUntil, last + LAST_MARK_MS))
  return e.recordWithMarks(rec, marks.map(m => m.id), new Float64Array(marks.map(m => m.pos)), marks.map(m => m.part ?? ''), new Float64Array(marks.map(m => m.at)), until)
}

/** Sangen som spiller og notatet da den startet: samme avspilling kan lagres flere ganger uten å telle dobbelt. */
let counted: { text: string | null; n: number } = { text: null, n: 0 }
let session: { key: string; base: string | null } | null = null

export const songMaps = {
  /** Noe er endret: [mine] = noe Espen har sagt (merker, godkjent, avvist, hentet fil), ellers et automatisk utkast. Brukes av deling. */
  onChange: (_mine: boolean) => {},

  /**
   * Fletter notatboka med det som ble hentet fra skyen (kjernens SongRecords.sync, med serverens klokke) og lagrer resultatet her.
   * Synkron: lest og skrevet i samme øyeblikk, så ingenting som lagres samtidig går tapt.
   */
  syncWith(e: WebPartyEngine, fetched: string | null, serverNow: number): { text: string; send: boolean; problem: string } {
    const all = read(e), local = format(all)
    const [text, send, problem] = e.syncRecords(local, fetched, serverNow)
    if (problem) return { text: local, send: false, problem }
    // Behold rekkefølgen (sist brukt sist): den avgjør hvilke utkast som glemmes først når det blir fullt.
    let changed = false
    for (const [k, r] of parse(text)) if (all.get(k) !== r) { all.set(k, r); changed = true }
    if (changed) write(e, all)
    return { text, send: send === '1', problem: '' }
  },

  load(e: WebPartyEngine, t: MapTrack): string | null { const { rec } = find(e, t); return (rec && e.recordMap(rec, dur(t))) ?? null },

  /** Sangen starter: kartet som skal følges. */
  start(e: WebPartyEngine, t: MapTrack): string | null {
    const { key, rec } = find(e, t)
    session = key ? { key, base: rec } : null
    return (rec && e.recordMap(rec, dur(t))) ?? null
  },

  /** Utkast av det som er hørt så langt. Kalles FØR engine.newTrack / engine.resetMapOffset. */
  saveDraft(e: WebPartyEngine, t: MapTrack) {
    const { all, key, rec } = find(e, t)
    if (!key) return
    const next = e.recordWithDraft(rec, session?.key === key ? session.base : rec, dur(t), now())
    if (next && next !== rec) { put(e, all, key, next); songMaps.onChange(false) }
  },
  /** Ny lydkilde midt i sangen: det som høres fra nå av er en ny avspilling. */
  newSession(e: WebPartyEngine, t: MapTrack) { const { key, rec } = find(e, t); session = key ? { key, base: rec } : null },

  /** Sangen som nettopp var ferdig, så den kan rettes i AI-treneren etterpå. */
  previous: null as MapTrack | null,

  /** Det som vises for sangen: lagret kart, med merkene fra denne avspillingen oppå. */
  pieces(e: WebPartyEngine, t: MapTrack, marks: readonly Mark[], heardUntil: number): { pieces: MapPiece[]; mine: boolean; complete: boolean; auto: boolean } {
    const { rec } = find(e, t)
    const shown = marks.length ? withMarks(e, rec, marks, heardUntil) : rec
    const map = (shown && e.recordMap(shown, dur(t))) ?? null
    const times = map ? e.songMapTimes(map) : new Float64Array(0), names = map ? e.songMapNames(map) : []
    return {
      pieces: names.map((n, i) => ({ start: times[i * 2], end: times[i * 2 + 1], part: n.replace('!', ''), fake: n.endsWith('!') })),
      mine: !!rec && e.recordIsMine(rec) && !marks.length, complete: !!map && e.songMapComplete(map), auto: !!rec && e.recordHasDraft(rec) && !!map && e.songMapHasAuto(map),
    }
  },

  /** Espens merker når sangen er ferdig. false: nettleseren hadde ikke plass. */
  saveMarks(e: WebPartyEngine, t: MapTrack, marks: readonly Mark[], heardUntil: number): boolean {
    const { all, key, rec } = find(e, t)
    if (!key || !marks.length) return true
    songMaps.onChange(true)
    return put(e, all, key, withMarks(e, rec, marks, heardUntil))
  },

  /** «Kartet stemmer». Returnerer kartet som gjelder, eller null når det ikke ble lagret. */
  approve(e: WebPartyEngine, t: MapTrack, pieces: readonly MapPiece[], complete: boolean): string | null {
    const { all, key, rec } = find(e, t)
    if (!key || !pieces.length) return null
    const at: number[] = [], names: string[] = []
    pieces.forEach((p, i) => {
      at.push(p.start); names.push(p.part + (p.fake ? '!' : ''))
      if (i + 1 < pieces.length && pieces[i + 1].start - p.end > 0) { at.push(p.end); names.push('') }
    })
    const next = e.recordApproved(rec, new Float64Array(at), names, pieces[pieces.length - 1].end, dur(t), complete, now())
    if (next) songMaps.onChange(true)
    return next && put(e, all, key, next) ? e.recordMap(next, dur(t)) ?? null : null
  },

  /** «Stemmer ikke»: bare utkastet glemmes, aldri det Espen har sagt. */
  deny(e: WebPartyEngine, t: MapTrack) {
    const { all, key, rec } = find(e, t)
    if (key && rec) { put(e, all, key, e.recordDenied(rec, now())); songMaps.onChange(true) }
    if (session?.key === key) session = { key, base: null }
  },

  /** Hvor mange ulike sanger Espen har godkjent helt. */
  approvedCount(e: WebPartyEngine): number {
    const all = read(e)
    if (counted.text !== cacheText) counted = { text: cacheText, n: e.approvedCount(format(all)) }
    return counted.n
  },
  /** Hele notatboka som tekst (til fil). */
  exportText(e: WebPartyEngine): string { return format(read(e)) },
  /** Fletter inn en notatbok fra fil; ingenting som er lagret her overskrives. Antall sanger i filen, -1 = ikke en notatbok. */
  importText(e: WebPartyEngine, text: string): number {
    const found = parse(e.mergeRecords('', text, now()))
    if (!found.size) return -1
    const all = read(e), merged = parse(e.mergeRecords(format(all), text, now()))
    for (const k of found.keys()) { const r = merged.get(k); if (r) all.set(k, r) }
    if (!write(e, all)) return -1
    songMaps.onChange(true)
    return found.size
  },
}
