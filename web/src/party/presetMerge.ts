// «Mine oppsett» delt mellom enhetene (2026-12-09): flettingen, uten nett og lagring (testes i scripts/preset-merge-test.mjs).
// Samme regler i appen: LayoutPresets.kt `PresetShare.merge`; testtilfellene i scripts/preset-merge-cases.json kjøres i begge.
//
// Det som deles: { v: 1, items: [{ id, preset, at }], gone: [{ id, at }] }, sortert på id. `at` = serverens klokke da endringen
// ble sett. Hvilket oppsett som er aktivt, deles ikke: hver enhet velger selv.
// Endringer finnes ved å sammenligne med det som sist ble flettet (`known`), så editoren trenger ikke vite om delingen.
// Per id vinner nyeste `at`; slettet (gone) vinner ved likt. Slettemerker glemmes etter 90 dager.

export interface PresetItem { id: string; preset: Record<string, unknown> }
export interface MergeState {
  /** Oppsettet slik det var etter forrige fletting (JSON-tekst), per id. */
  known: Record<string, string>
  at: Record<string, number>
  gone: Record<string, number>
}
export type MergeResult =
  | { problem: 'nyere' | 'ødelagt' }
  | { problem?: undefined; items: PresetItem[]; state: MergeState; text: string; send: boolean; localChanged: boolean }

export const GONE_KEEP_MS = 90 * 24 * 3_600_000
const ID = /^[A-Za-z0-9_-]{1,64}$/

export const emptyMergeState = (): MergeState => ({ known: {}, at: {}, gone: {} })

const okItem = (x: unknown): x is PresetItem & { at: number } => {
  const o = x as Record<string, unknown> | null
  return !!o && typeof o.id === 'string' && ID.test(o.id) && typeof o.at === 'number' && Number.isFinite(o.at)
    && !!o.preset && typeof o.preset === 'object' && !Array.isArray(o.preset) && typeof (o.preset as { name?: unknown }).name === 'string'
}
const okGone = (x: unknown): x is { id: string; at: number } => {
  const o = x as Record<string, unknown> | null
  return !!o && typeof o.id === 'string' && ID.test(o.id) && typeof o.at === 'number' && Number.isFinite(o.at)
}

/** Den delte teksten, alltid i samme form (sortert på id), så lik innhold gir lik tekst. */
function shared(items: (PresetItem & { at: number })[], gone: { id: string; at: number }[]): string {
  const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  return JSON.stringify({
    v: 1,
    items: [...items].sort(byId).map(x => ({ id: x.id, preset: x.preset, at: x.at })),
    gone: [...gone].sort(byId).map(g => ({ id: g.id, at: g.at })),
  })
}

export function mergePresets(local: PresetItem[], before: MergeState, remoteText: string | null, now: number): MergeResult {
  let remote: { items: (PresetItem & { at: number })[]; gone: { id: string; at: number }[] } = { items: [], gone: [] }
  if (remoteText !== null) {
    let doc: Record<string, unknown>
    try { doc = JSON.parse(remoteText) } catch { return { problem: 'ødelagt' } }
    if (!doc || typeof doc !== 'object') return { problem: 'ødelagt' }
    if (doc.v !== 1) return { problem: 'nyere' }
    remote = {
      items: Array.isArray(doc.items) ? doc.items.filter(okItem) : [],
      gone: Array.isArray(doc.gone) ? doc.gone.filter(okGone) : [],
    }
  }

  // 1. Hva er endret her siden forrige fletting?
  const at = { ...before.at }, gone = { ...before.gone }
  const localIds = new Set<string>()
  for (const x of local) {
    if (!ID.test(x.id)) continue
    localIds.add(x.id)
    if (before.known[x.id] !== JSON.stringify(x.preset)) { at[x.id] = now; delete gone[x.id] }
  }
  for (const id of Object.keys(before.known)) if (!localIds.has(id)) { gone[id] = now; delete at[id] }

  // 2. Per id: nyeste vinner (slettet ved likt; to ulike oppsett med lik tid: den største teksten, så alle enheter velger likt).
  type Pick = { kind: 'item'; preset: Record<string, unknown>; at: number } | { kind: 'gone'; at: number }
  const pick = new Map<string, Pick>()
  for (const x of local) if (localIds.has(x.id)) pick.set(x.id, { kind: 'item', preset: x.preset, at: at[x.id] ?? 0 })
  for (const [id, t] of Object.entries(gone)) if (!pick.has(id)) pick.set(id, { kind: 'gone', at: t })
  for (const r of remote.items) {
    const cur = pick.get(r.id)
    if (!cur || r.at > cur.at || (r.at === cur.at && cur.kind === 'item' && JSON.stringify(r.preset) > JSON.stringify(cur.preset)))
      pick.set(r.id, { kind: 'item', preset: r.preset, at: r.at })
  }
  for (const g of remote.gone) {
    const cur = pick.get(g.id)
    if (!cur || g.at >= cur.at) pick.set(g.id, { kind: 'gone', at: g.at })
  }

  // 3. Rekkefølgen her beholdes; nye fra de andre kommer til slutt.
  const order = [...local.map(x => x.id).filter(id => localIds.has(id)), ...remote.items.map(r => r.id)]
  const items: (PresetItem & { at: number })[] = []
  const goneOut: { id: string; at: number }[] = []
  const seen = new Set<string>()
  for (const id of [...order, ...pick.keys()]) {
    if (seen.has(id)) continue
    seen.add(id)
    const p = pick.get(id)
    if (!p) continue
    if (p.kind === 'item') items.push({ id, preset: p.preset, at: p.at })
    else if (now - p.at < GONE_KEEP_MS) goneOut.push({ id, at: p.at })
  }

  const state: MergeState = {
    known: Object.fromEntries(items.map(x => [x.id, JSON.stringify(x.preset)])),
    at: Object.fromEntries(items.map(x => [x.id, x.at])),
    gone: Object.fromEntries(goneOut.map(g => [g.id, g.at])),
  }
  const text = shared(items, goneOut)
  const out = items.map(x => ({ id: x.id, preset: x.preset }))
  return {
    items: out, state, text,
    send: remoteText === null ? items.length + goneOut.length > 0 : text !== shared(remote.items, remote.gone),
    localChanged: JSON.stringify(out) !== JSON.stringify(local),
  }
}
