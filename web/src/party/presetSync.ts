import { boxKey, lock, unlock, PRESET_AAD } from './songBox'
import { emptyMergeState, mergePresets, type MergeState, type PresetItem } from './presetMerge'

// «Mine oppsett» delt med de andre enhetene (2026-12-09) gjennom /api/sangkart?bok=oppsett, låst som notatboka (egen merkelapp).
// Går sammen med sangkart-delingen (cloudSync.ts kaller tick hvert minutt mens siden vises): hentes hvert 30. min, og ett minutt
// etter at noe er endret i Mine oppsett. Høyst 12 sendinger i døgnet. En eldre Rave-server (uten `bok` i svaret) røres ikke.

const LIBRARY_KEY = 'rave.layouts.v1'
const STATE_KEY = 'rave.layouts.sync'
const CHECK_MS = 30 * 60_000
const AFTER_CHANGE_MS = 60_000
const RETRY_MS = 60 * 60_000
const UNSUPPORTED_MS = 24 * 3_600_000
const SENDS_PER_DAY = 12

type Call = (method: 'GET' | 'PUT', token: string, headers: Record<string, string>, body?: string, query?: string) =>
  Promise<{ status: number; json: Record<string, unknown> | null }>

interface State extends MergeState { etag: string | null; checked: number; failed: number; unsupported: number; day: string; sends: number; who: string }
const fresh = (): State => ({ ...emptyMergeState(), etag: null, checked: 0, failed: 0, unsupported: 0, day: '', sends: 0, who: '' })
function load(): State { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(STATE_KEY) ?? '{}') } } catch { return fresh() } }
function save(s: State) { try { localStorage.setItem(STATE_KEY, JSON.stringify(s)) } catch { /* prøves neste gang */ } }

function library(): { active: string | null; items: PresetItem[] } {
  try {
    const l = JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? 'null')
    if (l && Array.isArray(l.items)) return { active: typeof l.active === 'string' ? l.active : null, items: l.items }
  } catch { /* ødelagt: tom */ }
  return { active: null, items: [] }
}

/** Endret i Mine oppsett siden forrige fletting? */
function dirty(s: State): boolean {
  const items = library().items
  if (items.length !== Object.keys(s.known).length) return true
  return items.some(x => s.known[x.id] !== JSON.stringify(x.preset))
}

let running = false
let changedAt = 0
window.addEventListener('storage', e => { if (e.key === LIBRARY_KEY) changedAt = Date.now() })

async function round(code: { key: string; token: string }, call: Call) {
  const key = await boxKey(code.key)
  if (!key) return
  let s = load()
  const who = code.token.split('.')[0]
  // Ny kobling: alt her er nytt for skyen (det som står der fra før, flettes inn).
  if (s.who !== who) { s = { ...fresh(), who }; save(s) }
  for (let attempt = 0; attempt < 3; attempt++) {
    s = load()
    const got = await call('GET', code.token, !dirty(s) && s.etag ? { 'if-none-match': s.etag } : {}, undefined, '?bok=oppsett')
    s = load()
    s.checked = Date.now()
    if (got.status === 304) { s.failed = 0; save(s); return }
    if ((got.status === 200 || got.status === 404 || got.status === 400) && got.json?.bok !== 'oppsett') { s.unsupported = Date.now(); save(s); return }
    if (got.status !== 200 && got.status !== 404) { s.failed = Date.now(); save(s); return }
    let fetched: string | null = null
    if (got.status === 200) {
      fetched = await unlock(String(got.json?.box ?? ''), key, PRESET_AAD)
      if (fetched === null) { s.failed = Date.now(); save(s); return }
    }
    const lib = library()
    const res = mergePresets(lib.items, s, fetched, Number(got.json?.now) || Date.now())
    if (res.problem) { s.failed = Date.now(); save(s); return }
    // Noe endret i editoren mens vi ventet på svaret: ta det neste runde.
    if (JSON.stringify(library().items) !== JSON.stringify(lib.items)) { save(s); return }
    if (res.localChanged) {
      const active = lib.active && res.items.some(x => x.id === lib.active) ? lib.active : null
      localStorage.setItem(LIBRARY_KEY, JSON.stringify({ active, items: res.items }))
      window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY }))
    }
    s = { ...s, known: res.state.known, at: res.state.at, gone: res.state.gone, failed: 0 }
    s.etag = got.status === 200 ? String(got.json?.etag ?? '') || null : null
    const day = new Date().toISOString().slice(0, 10)
    if (s.day !== day) { s.day = day; s.sends = 0 }
    if (!res.send || s.sends >= SENDS_PER_DAY) { save(s); return }
    save(s)
    const put = await call('PUT', code.token, s.etag ? { 'if-match': s.etag } : { 'if-none-match': '*' },
      JSON.stringify({ box: await lock(res.text, key, undefined, PRESET_AAD) }), '?bok=oppsett')
    s = load()
    if (put.status === 412) continue
    if (put.status !== 200) {
      s.failed = Date.now()
      if (put.status === 429) s.sends = SENDS_PER_DAY
      save(s); return
    }
    s.etag = String(put.json?.etag ?? '') || null
    s.sends++
    save(s); return
  }
  const s2 = load(); s2.failed = Date.now(); save(s2)
}

export const presetSync = {
  /** Hvert minutt mens siden vises og delingen er på (fra cloudSync). */
  tick(code: { key: string; token: string }, call: Call) {
    if (running || !navigator.onLine) return
    const s = load(), now = Date.now()
    if (s.unsupported && now - s.unsupported < UNSUPPORTED_MS) return
    if (s.failed && now - s.failed < RETRY_MS) return
    const due = now - s.checked >= CHECK_MS || (now - changedAt >= AFTER_CHANGE_MS && now - s.checked >= AFTER_CHANGE_MS && dirty(s))
    if (!due) return
    running = true
    const go = () => round(code, call).catch(() => { /* nettet: neste gang */ }).finally(() => { running = false })
    if (!navigator.locks) { void go(); return }
    void navigator.locks.request('rave-oppsett-sync', { ifAvailable: true }, l => {
      if (l) return go()
      running = false
      return undefined
    })
  },
  /** Koblet fra: glem tilstanden (oppsettene blir liggende her). */
  forget() { try { localStorage.removeItem(STATE_KEY) } catch { /* ok */ } },
}
