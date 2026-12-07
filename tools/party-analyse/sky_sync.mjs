// Mac-en deler notatboka (song-records.txt) med skyen. Kalles av sync.py hvert minutt; gjør bare noe når boka er endret
// eller det har gått 30 min. Samme fletting som appen og nettsiden (SongRecords.sync via WebPartyEngine) og samme låsing (songBox.ts).
//   node sky_sync.mjs <notatbok> <tilstandsfil> <kopimappe> [--na]   (--na: ikke vent på 30 min)
// Skriver én linje til stdout med hva som skjedde (sync.py logger den). Exit 0 også når ingenting skjedde.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { WebPartyEngine } from '../../web/src/core/generated/rave-core.mjs'
import { boxKey, lock, unlock } from '../../web/src/party/songBox.ts'
import { api, macCode, parseCode } from './sky.mjs'

const [bookPath, statePath, copyDir] = process.argv.slice(2)
const now = Date.now()
const CHECK_MS = 30 * 60_000
/** Mac-en sender høyst så ofte (serveren tar 15 per døgn per enhet). */
const SEND_GAP_MS = 20 * 60_000
const SENDS_PER_DAY = 12
const KEEP_COPIES = 14
/** Etter en feil (stengt, feil nøkkel, nyere format, serverfeil): neste forsøk tidligst om en time. */
const RETRY_MS = 60 * 60_000

const say = msg => { console.log(msg); process.exit(0) }
const read = f => (existsSync(f) ? readFileSync(f, 'utf8') : '')
const writeAtomic = (f, text) => { writeFileSync(f + '.tmp', text); renameSync(f + '.tmp', f) }
let state = {}
try { state = JSON.parse(read(statePath) || '{}') } catch { /* ny */ }
const saveState = () => writeAtomic(statePath, JSON.stringify(state))
/** Runden gikk galt: boka regnes som sett (ellers prøves det hvert minutt), og det egne sendes når feilen er borte. */
const fail = msg => { state.failed = now; state.pending = true; state.bookTime = existsSync(bookPath) ? statSync(bookPath).mtimeMs : 0; saveState(); say(msg) }

const code = macCode()
if (!code) say('sky: ikke koblet til (kjør kobling.mjs start)')
const c = parseCode(code)
if (!c) say('sky: koblingskoden i nøkkelringen er ugyldig')
const key = await boxKey(c.key)

const bookTime = existsSync(bookPath) ? statSync(bookPath).mtimeMs : 0
const changed = bookTime > (state.bookTime ?? 0)
// Noe venter på å bli sendt (grensen eller en feil): prøv igjen når ventetiden er over, ikke hvert minutt.
const retry = state.pending && now - Math.max(state.sent ?? 0, state.checked ?? 0) >= SEND_GAP_MS
if (state.failed && now - state.failed < RETRY_MS && !process.argv.includes('--na')) process.exit(0)
if (!changed && !retry && now - (state.checked ?? 0) < CHECK_MS && !process.argv.includes('--na')) process.exit(0)

// Daglig kopi av boka (angreknappen hvis en enhet sender søppel).
if (copyDir && existsSync(bookPath)) {
  mkdirSync(copyDir, { recursive: true })
  const today = join(copyDir, `${new Date(now).toISOString().slice(0, 10)}.txt`)
  if (!existsSync(today)) copyFileSync(bookPath, today)
  for (const f of readdirSync(copyDir).filter(f => /^\d{4}-\d\d-\d\d\.txt$/.test(f)).sort().slice(0, -KEEP_COPIES)) rmSync(join(copyDir, f))
}

const engine = new WebPartyEngine(2048)
const day = new Date(now).toISOString().slice(0, 10)
if (state.day !== day) { state.day = day; state.sends = 0 }

for (let attempt = 0; attempt < 3; attempt++) {
  // Ingen endring her: spør bare om skyen er endret (304 koster nesten ingenting).
  const got = await api('GET', code, { headers: !changed && !state.pending && state.etag ? { 'if-none-match': state.etag } : {} })
  state.checked = now
  if (got.status === 304) { state.failed = 0; saveState(); say('sky: uendret') }
  if (got.status === 401) { state.stopped = got.json?.error === 'stengt' ? 'Mac-en er stengt' : 'feil kode'; fail(`sky: ${state.stopped}`) }
  if (got.status !== 200 && got.status !== 404) fail(`sky: henting feilet (${got.status})`)
  let fetched = null
  if (got.status === 200) {
    fetched = await unlock(got.json.box, key)
    if (fetched === null) { state.stopped = 'kan ikke låse opp skyen (feil nøkkel?)'; fail(`sky: ${state.stopped}`) }
  }
  const serverNow = Number(got.json?.now) || now
  const local = read(bookPath)
  const [text, sendFlag, problem] = engine.syncRecords(local, fetched, serverNow)
  const send = sendFlag === '1'                                      // «0» er sann i JS
  if (problem) { state.stopped = problem === 'nyere' ? 'skyen har noe denne Rave ikke forstår' : problem; fail(`sky: ${state.stopped}`) }
  state.stopped = null; state.failed = 0
  if (text !== local) writeAtomic(bookPath, text)
  state.bookTime = existsSync(bookPath) ? statSync(bookPath).mtimeMs : 0
  state.etag = got.status === 200 ? got.json.etag : null
  state.pending = false
  if (!send) { saveState(); say(`sky: hentet${text !== local ? ' nytt' : ''}, ingenting å sende`) }
  if (state.sends >= SENDS_PER_DAY || now - (state.sent ?? 0) < SEND_GAP_MS) { state.pending = true; saveState(); say('sky: venter med å sende (grense)') }

  const put = await api('PUT', code, {
    body: JSON.stringify({ box: await lock(text, key) }),
    headers: got.status === 200 ? { 'if-match': got.json.etag } : { 'if-none-match': '*' },
  })
  if (put.status === 412) continue                                   // noen andre lagret først: hent og flett på nytt
  if (put.status !== 200) fail(`sky: sending feilet (${put.status}${put.json?.error ? ' ' + put.json.error : ''})`)
  state.etag = put.json.etag; state.sent = now; state.sends++
  saveState()
  say(`sky: sendt (${engine.approvedCount(text)} godkjent, ${text.split('\n').length - 1} sanger)`)
}
state.pending = true; saveState()
say('sky: ga opp etter 3 forsøk (412)')
