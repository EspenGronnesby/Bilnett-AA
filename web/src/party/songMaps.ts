import type { WebPartyEngine } from '../core/generated/rave-core.mjs'
import type { Mark } from './analysis'

// Sangkart på nettsiden: hukommelse om hvor delene er i hver sang (bare tider, aldri lyd). Ligger i nettleseren, og
// aldri i git. Formatet er en tekstlinje kjernen lager og leser (SongMap.kt), det samme som i appen.

const KEY = 'rave.songmaps'
const MAX = 600
interface Saved { map: string; at: number; mine: boolean }
/** En bit av kartet slik den vises. */
export interface MapPiece { start: number; end: number; part: string; fake: boolean }
export interface MapTrack { title: string; artist: string; durationMs: number }

// Treneren tegnes flere ganger i sekundet: teksten leses bare på nytt når den er endret (også fra en annen fane).
let cacheText: string | null = null
let cache: Record<string, Saved> = {}
function read(): Record<string, Saved> {
  try {
    const text = localStorage.getItem(KEY) ?? '{}'
    if (text !== cacheText) { const v: unknown = JSON.parse(text); cache = v && typeof v === 'object' ? v as Record<string, Saved> : {}; cacheText = text }
  } catch { cache = {}; cacheText = null }
  return { ...cache }
}
function write(all: Record<string, Saved>) {
  // Fullt: de eldste automatiske kartene glemmes først, aldri Espens.
  const keys = Object.keys(all)
  if (keys.length > MAX) keys.sort((a, b) => Number(all[a].mine) - Number(all[b].mine) || all[a].at - all[b].at).slice(0, keys.length - MAX).forEach(k => delete all[k])
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* fullt lager: kartet er en bekvemmelighet */ }
}
const keysOf = (e: WebPartyEngine, t: MapTrack) => [...e.songMapKeys(t.title, t.artist, Math.round(t.durationMs))]

/** Nøkkelen og kartet: Espens eget går foran et automatisk. */
function find(e: WebPartyEngine, t: MapTrack) {
  const all = read(), keys = keysOf(e, t)
  const hit = keys.find(k => all[k]?.mine) ?? keys.find(k => all[k])
  return { all, key: hit ?? keys[0], saved: hit ? all[hit] : undefined }
}

export const songMaps = {
  load(e: WebPartyEngine, t: MapTrack): string | null { return find(e, t).saved?.map ?? null },

  /** Sangen er ferdig: automatisk kart, bare i hullene mellom det Espen har sagt. Kalles FØR engine.newTrack. */
  saveAuto(e: WebPartyEngine, t: MapTrack) {
    const { all, key, saved } = find(e, t)
    if (!key) return
    const map = e.autoSongMap(saved?.map ?? null, Math.round(t.durationMs))
    if (map && map !== saved?.map) { all[key] = { map, at: Date.now(), mine: !!saved?.mine }; write(all) }
  },

  /** Sangen som nettopp var ferdig, så den kan rettes i AI-treneren etterpå. */
  previous: null as MapTrack | null,

  /** Det som vises for sangen: lagret kart, med merkene fra denne avspillingen oppå. */
  pieces(e: WebPartyEngine, t: MapTrack, marks: readonly Mark[], heardUntil: number): { pieces: MapPiece[]; mine: boolean; complete: boolean; auto: boolean } {
    const saved = find(e, t).saved
    const map = marks.length ? merge(e, saved?.map ?? null, t, marks, heardUntil) : saved?.map ?? null
    const times = map ? e.songMapTimes(map) : new Float64Array(0), names = map ? e.songMapNames(map) : []
    return {
      pieces: names.map((n, i) => ({ start: times[i * 2], end: times[i * 2 + 1], part: n.replace('!', ''), fake: n.endsWith('!') })),
      mine: !!saved?.mine && !marks.length, complete: !!map && e.songMapComplete(map), auto: !!saved && e.songMapHasAuto(saved.map),
    }
  },

  /** Espens merker når sangen er ferdig. Det han merket sist gjelder bare en stund: vi vet ikke når delen sluttet. */
  saveMarks(e: WebPartyEngine, t: MapTrack, marks: readonly Mark[], heardUntil: number) {
    const { all, key, saved } = find(e, t)
    const map = key && marks.length ? merge(e, saved?.map ?? null, t, marks, heardUntil) : null
    if (map) { all[key] = { map, at: Date.now(), mine: true }; write(all) }
  },

  /** «Kartet stemmer». */
  savePieces(e: WebPartyEngine, t: MapTrack, pieces: readonly MapPiece[], complete: boolean): string | null {
    const { all, key } = find(e, t)
    if (!key || !pieces.length) return null
    const at: number[] = [], names: string[] = []
    pieces.forEach((p, i) => {
      at.push(p.start); names.push(p.part + (p.fake ? '!' : ''))
      if (i + 1 < pieces.length && pieces[i + 1].start - p.end > 0) { at.push(p.end); names.push('') }
    })
    const map = e.markedSongMap(null, new Float64Array(at), names, pieces[pieces.length - 1].end, Math.round(t.durationMs), complete, true) ?? null
    if (map) { all[key] = { map, at: Date.now(), mine: true }; write(all) }
    return map
  },

  /** «Stemmer ikke»: bare det automatiske glemmes, aldri Espens. */
  forgetAuto(e: WebPartyEngine, t: MapTrack) {
    const all = read()
    for (const k of keysOf(e, t)) if (all[k]) {
      const map = e.songMapWithoutAuto(all[k].map)
      if (map) all[k] = { ...all[k], map }; else delete all[k]
    }
    write(all)
  },
}

/** Så lenge det siste merket gjelder når ingen har sagt hvor delen slutter. */
const LAST_MARK_MS = 13_000
function merge(e: WebPartyEngine, old: string | null, t: MapTrack, marks: readonly Mark[], heardUntil: number) {
  const until = Math.max(marks[marks.length - 1].pos + 1, Math.min(heardUntil, marks[marks.length - 1].pos + LAST_MARK_MS))
  return e.markedSongMap(old, new Float64Array(marks.map(m => m.pos)), marks.map(m => m.part ?? ''), until, Math.round(t.durationMs), false, false) ?? null
}
