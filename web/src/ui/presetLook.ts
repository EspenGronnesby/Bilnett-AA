import { LYRICS_STYLES, type Settings } from '../settings'

// Oppsett v2 (2026-12-09): et oppsett i «Mine oppsett» kan også huske innstillingene («look»): tekst, video, mørkere bakgrunn,
// Koko og Party-effektene. Feltet er valgfritt; eldre Rave og editoren lar det ligge urørt. Samme regler i appen
// (LayoutPresets.kt `PresetLook`) og editoren (public/oppsett/editor.js `cleanLook`): ukjent eller ugyldig hoppes over.
//
// «Bruk» et oppsett kopierer innstillingene inn én gang (APPLIED_KEY husker hvilket som sist ble tatt i bruk); etterpå kan alt
// justeres fritt, og «Lagre i oppsettet» tar det nåværende med tilbake.

export interface Look {
  lyricsStyle?: Settings['lyricsStyle']
  lyricsGlass?: boolean
  showLyrics?: boolean
  videoOn?: boolean
  /** 0–100 */
  dim?: number
  koko?: boolean
  /** Party-effektene (rave-core PartyFx-nøkler); verdien klemmes når den tas i bruk. */
  partyFx?: Record<string, number>
}

/** rave-core PartyFx.key (PartySettings.kt). */
export const PARTY_FX_KEYS = ['bolger_styrke', 'bolger_bredde', 'bolger_ofte', 'risting', 'strobe', 'blink', 'aura_utslag', 'aura_skarphet'] as const

const LIBRARY_KEY = 'rave.layouts.v1'
const APPLIED_KEY = 'rave.layouts.applied'

/** Bare kjente nøkler med riktig type; ingenting gyldig = undefined. */
export function cleanLook(raw: unknown): Look | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const o = raw as Record<string, unknown>
  const look: Look = {}
  if (LYRICS_STYLES.some(s => s.id === o.lyricsStyle)) look.lyricsStyle = o.lyricsStyle as Settings['lyricsStyle']
  for (const k of ['lyricsGlass', 'showLyrics', 'videoOn', 'koko'] as const) if (typeof o[k] === 'boolean') look[k] = o[k] as boolean
  if (Number.isInteger(o.dim) && (o.dim as number) >= 0 && (o.dim as number) <= 100) look.dim = o.dim as number
  if (o.partyFx && typeof o.partyFx === 'object' && !Array.isArray(o.partyFx)) {
    const fx = Object.fromEntries(Object.entries(o.partyFx as Record<string, unknown>)
      .filter(([k, v]) => (PARTY_FX_KEYS as readonly string[]).includes(k) && typeof v === 'number' && Number.isFinite(v)) as [string, number][])
    if (Object.keys(fx).length) look.partyFx = fx
  }
  return Object.keys(look).length ? look : undefined
}

/** rave-core PartyFx.default (= Party-nivå Middels). Endres de der, må de endres her. */
const PARTY_FX_DEFAULTS: Record<string, number> = { bolger_styrke: 0, risting: .3, strobe: 0, blink: .3, aura_utslag: .7 }
const PARTY_FX_DEFAULT = (key: string) => PARTY_FX_DEFAULTS[key] ?? 1

export function lookFromSettings(s: Settings): Look {
  // Alle åtte tallene (som appen), så et oppsett lagret på Middels ({}) også setter Middels igjen.
  const partyFx = Object.fromEntries(PARTY_FX_KEYS.map(k => [k, s.partyFx[k] ?? PARTY_FX_DEFAULT(k)]))
  return { lyricsStyle: s.lyricsStyle, lyricsGlass: s.lyricsGlass, showLyrics: s.showLyrics, videoOn: s.videoOn, dim: s.dim, koko: s.koko, partyFx }
}

/** Det et oppsett endrer i innstillingene (har det Party-effekter, gjelder de alle: de som mangler, blir standard). */
export function settingsFromLook(look: Look): Partial<Settings> {
  const { partyFx, ...rest } = look
  return { ...rest, ...(partyFx ? { partyFx } : {}) }
}

interface Library { active: string | null; items: { id: string; preset: Record<string, unknown> }[] }

function readLibrary(): Library {
  try {
    const l = JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? 'null')
    if (l && Array.isArray(l.items)) return { active: typeof l.active === 'string' ? l.active : null, items: l.items }
  } catch { /* ødelagt: start på nytt */ }
  return { active: null, items: [] }
}

/** Skriver og sier fra til denne fanen (storage-hendelsen når bare andre faner og editoren). */
function writeLibrary(lib: Library) {
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(lib))
  window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY }))
}

/** Oppsettet som sist ble tatt i bruk (null = grunnoppsett), eller undefined første gang (da kopieres ingenting). */
export function appliedPreset(): string | null | undefined {
  try {
    const v = localStorage.getItem(APPLIED_KEY)
    return v === null ? undefined : v === '' ? null : v
  } catch { return null }
}
export function setAppliedPreset(id: string | null) {
  try { localStorage.setItem(APPLIED_KEY, id ?? '') } catch { /* ok */ }
}

/** «Lagre i oppsettet»: det aktive oppsettet får innstillingene slik de er nå. false = ingen aktivt oppsett. */
export function saveLookToActive(s: Settings): boolean {
  const lib = readLibrary()
  const item = lib.items.find(x => x.id === lib.active)
  if (!item) return false
  item.preset = { ...item.preset, look: lookFromSettings(s) }
  writeLibrary(lib)
  return true
}

/** «Lagre som nytt oppsett»: kopi av det aktive (eller av grunnoppsettet), med innstillingene nå. Blir aktivt. */
export function saveAsNewPreset(s: Settings): string {
  const lib = readLibrary()
  const current = lib.items.find(x => x.id === lib.active)?.preset
  const variant = (base: string) => ({
    base, cover: 100, title: 100, lyrics: s.lyricsScale, clock: 100, split: 50,
    corner: s.clockCorner === 'tr' ? 'tr' : 'tl', showClock: s.clock,
  })
  const names = new Set(lib.items.map(x => String(x.preset?.name)))
  let n = 1, name = 'Mitt oppsett'
  while (names.has(name)) name = `Mitt oppsett (${++n})`
  const id = crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
  const preset = current
    ? { ...structuredClone(current), name, look: lookFromSettings(s) }
    : { version: 1, name, portrait: variant(s.portraitLayout), landscape: variant(s.landscapeLayout), look: lookFromSettings(s) }
  lib.items.push({ id, preset })
  lib.active = id
  setAppliedPreset(id)          // innstillingene er allerede slik: ingenting å kopiere
  writeLibrary(lib)
  return name
}
