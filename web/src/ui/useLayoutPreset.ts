import { useMemo, useSyncExternalStore } from 'react'
import { LANDSCAPE_LAYOUTS, PORTRAIT_LAYOUTS, type Settings } from '../settings'
import { cleanLook, type Look } from './presetLook'

interface Variant {
  cover: number; title: number; lyrics: number; clock: number; split: number
  corner: 'tl' | 'tr' | 'bl' | 'br'; showClock: boolean
}
export interface Preset {
  id: string
  name: string
  /** Innstillingene oppsettet husker (Oppsett v2), om noen. */
  look?: Look
  portrait: Variant & { base: Settings['portraitLayout'] }
  landscape: Variant & { base: Settings['landscapeLayout'] }
}
const key = 'rave.layouts.v1'
function subscribe(change: () => void) {
  window.addEventListener('storage', change)
  return () => window.removeEventListener('storage', change)
}
function snapshot() {
  try { return localStorage.getItem(key) } catch { return null }
}

const CORNERS = ['tl', 'tr', 'bl', 'br']
const inRange = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max

/** Same rules as the editor's import (public/oppsett/editor.js): anything else means «use the base layout». */
function variant<B extends string>(v: unknown, bases: readonly B[]): (Variant & { base: B }) | undefined {
  if (!v || typeof v !== 'object') return undefined
  const o = v as Record<string, unknown>
  if (!bases.includes(o.base as B) || !CORNERS.includes(o.corner as string) || typeof o.showClock !== 'boolean') return undefined
  if (!(['cover', 'title', 'lyrics', 'clock'] as const).every(k => inRange(o[k], 70, 150)) || !inRange(o.split, 30, 70)) return undefined
  return {
    base: o.base as B, corner: o.corner as Variant['corner'], showClock: o.showClock,
    cover: o.cover as number, title: o.title as number, lyrics: o.lyrics as number, clock: o.clock as number, split: o.split as number,
  }
}

export function parseActivePreset(raw: string | null): Preset | undefined {
  try {
    const library = JSON.parse(raw ?? '{}')
    const p = Array.isArray(library?.items) ? library.items.find((x: { id?: unknown }) => x?.id === library.active)?.preset : undefined
    if (!p || typeof p.name !== 'string') return undefined
    const portrait = variant(p.portrait, Object.keys(PORTRAIT_LAYOUTS) as Settings['portraitLayout'][])
    const landscape = variant(p.landscape, Object.keys(LANDSCAPE_LAYOUTS) as Settings['landscapeLayout'][])
    return portrait && landscape ? { id: library.active, name: p.name, portrait, landscape, look: cleanLook(p.look) } : undefined
  } catch { return undefined }
}

export function useLayoutPreset(): Preset | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot)
  return useMemo(() => parseActivePreset(raw), [raw])
}
