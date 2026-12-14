// Prøver /api/sangkart lokalt med et falskt lager i minnet (ingen Vercel, ingen kvote): invitasjon, bli med, enheter, stenging.
//   node web/scripts/sangkart-local-test.mjs
// Den ekte prøven mot en utrulling er tools/party-analyse/sangkart_api_test.mjs.
import { createHmac } from 'node:crypto'
import { register } from 'node:module'

// '@vercel/blob' byttes med et lager i minnet (ETag, ifMatch, «finnes allerede» som det ekte).
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  if (spec === '@vercel/blob') return { url: 'data:text/javascript,' + encodeURIComponent(${JSON.stringify(`
    export class BlobPreconditionFailedError extends Error {}
    const files = globalThis.__blob = new Map(); let n = 0
    export async function get(path) {
      const f = files.get(path); if (!f) return null
      return { statusCode: 200, stream: new Response(f.text).body, blob: { etag: f.etag } }
    }
    export async function put(path, text, o) {
      const f = files.get(path)
      if (o.ifMatch ? !f || f.etag !== o.ifMatch : f) throw o.ifMatch ? new BlobPreconditionFailedError('pre') : new Error('blob already exists')
      const etag = '"' + (++n) + '"'; files.set(path, { text, etag }); return { etag }
    }
    export async function del(path) { files.delete(path) }
  `)}), shortCircuit: true }
  return next(spec, ctx)
}`))

const SECRET = 'x'.repeat(43)
globalThis.process.env.RAVE_SYNC_SECRET = SECRET
const api = await import('../api/sangkart.ts')
const tok = (id, role) => `${id}.${role}.${createHmac('sha256', SECRET).update(`${id}.${role}`).digest('base64url')}`
const ADMIN = tok('nett-aaaaaa', 'a'), PHONE = tok('telefon-x', 'd')
let fails = 0
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'OK ' : 'FEIL'} ${name} ${extra}`); if (!cond) fails++ }
async function call(method, auth, { query = '', body } = {}) {
  const r = await api[method](new Request(`https://rave.test/api/sangkart${query}`, {
    method, body, headers: { ...(auth ? { authorization: `Bearer ${auth}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) } }))
  let json = null; try { json = await r.json() } catch {}
  return { status: r.status, json }
}
const join = (inv, navn = 'Windows') => call('POST', null, { query: '?op=bli-med', body: JSON.stringify({ inv, navn }) })

let r = await call('POST', null, { query: '?op=inviter' }); ok('inviter uten kode → 401', r.status === 401, r.status)
r = await call('POST', PHONE, { query: '?op=inviter' }); ok('vanlig enhet kan ikke invitere → 403', r.status === 403, r.status)
r = await call('GET', ADMIN); ok('tom server → 404 (Start deling kan begynne)', r.status === 404, r.status)
r = await call('POST', ADMIN, { query: '?op=enheter' }); ok('ingen enheter ennå', r.status === 200 && r.json.devices.length === 0, JSON.stringify(r.json))
r = await call('POST', ADMIN, { query: '?op=inviter' }); ok('admin får invitasjon', r.status === 200 && /^enhet-[0-9a-f]{6}\.[0-9a-z]+\.[A-Za-z0-9_-]{43}$/.test(r.json.inv), r.json?.inv)
const inv = r.json.inv, exp = r.json.exp
ok('  gjelder ca. 15 min', Math.abs(exp - Date.now() - 15 * 60_000) < 5000)
r = await join(inv.slice(0, -2) + 'AA'); ok('falsk signatur → 401', r.status === 401, r.status)
r = await join(inv.replace(/^enhet-[0-9a-f]{6}/, 'enhet-ffffff')); ok('annen id med samme signatur → 401', r.status === 401, r.status)
r = await join(inv.replace(/\.[0-9a-z]+\./, `.${(Date.now() + 60 * 60_000).toString(36)}.`)); ok('lengre gyldighet med samme signatur → 401', r.status === 401, r.status)
r = await call('POST', null, { query: '?op=bli-med', body: 'ikke json' }); ok('rart innhold → 400', r.status === 400, r.status)
r = await call('POST', null, { query: '?op=bli-med', body: JSON.stringify({ inv: 'x'.repeat(2000) }) }); ok('for langt → 413', r.status === 413, r.status)
r = await join(inv, '<b>Windows</b> 💥 ' + 'x'.repeat(50)); ok('bli med → fast kode', r.status === 200 && /^enhet-[0-9a-f]{6}\.d\.[A-Za-z0-9_-]{43}$/.test(r.json.token), r.json?.token)
const NEW = r.json.token
ok('  koden er gyldig (samme form som kobling.mjs)', NEW === tok(NEW.split('.')[0], 'd'))
r = await join(inv); ok('samme invitasjon igjen → 410 (én gang)', r.status === 410 && r.json.error === 'brukt', r.status)
r = await call('GET', NEW); ok('ny enhet kan hente (tom → 404)', r.status === 404, r.status)
r = await call('PUT', NEW, { body: JSON.stringify({ box: 'QUJD' }) }); ok('  uten If-Match → 428', r.status === 428, r.status)
const putFirst = await api.PUT(new Request('https://rave.test/api/sangkart', { method: 'PUT', body: JSON.stringify({ box: 'QUJD' }), headers: { 'if-none-match': '*', authorization: `Bearer ${NEW}` } }))
ok('  ny enhet lagrer første gang', putFirst.status === 200, putFirst.status)
r = await call('GET', ADMIN); ok('admin henter boka', r.status === 200 && r.json.box === 'QUJD', r.status)
r = await call('POST', ADMIN, { query: '?op=enheter' })
const dev = r.json.devices[0]
ok('enheten står i lista med vasket navn', r.json.devices.length === 1 && dev.id === NEW.split('.')[0] && dev.name.length <= 24 && !/[<>💥]/u.test(dev.name) && !dev.closed, JSON.stringify(dev))
r = await call('POST', ADMIN, { query: `?op=steng&id=${dev.id}` }); ok('admin stenger enheten', r.status === 200, r.status)
r = await call('GET', NEW); ok('  stengt enhet → 401 stengt', r.status === 401 && r.json.error === 'stengt', r.status)
r = await call('POST', ADMIN, { query: '?op=enheter' }); ok('  lista viser stengt', r.json.devices[0].closed === true)
r = await call('POST', ADMIN, { query: `?op=aapne&id=${dev.id}` }); r = await call('GET', NEW); ok('åpnes igjen', r.status === 200, r.status)
// «Mine oppsett» (?bok=oppsett): egen fil, samme adgang, aldri notatboka.
const putH = (auth, query, box, h) => api.PUT(new Request(`https://rave.test/api/sangkart${query}`, { method: 'PUT', body: JSON.stringify({ box }), headers: { ...h, authorization: `Bearer ${auth}` } }))
r = await call('GET', ADMIN, { query: '?bok=oppsett' }); ok('oppsett: tom → 404 med bok', r.status === 404 && r.json.bok === 'oppsett', JSON.stringify(r.json))
r = await call('GET', ADMIN, { query: '?bok=tull' }); ok('ukjent bok → 400', r.status === 400, r.status)
let pr = await putH(ADMIN, '?bok=tull', 'T1BQ', { 'if-none-match': '*' }); ok('  PUT ukjent bok → 400 (notatboka urørt)', pr.status === 400, pr.status)
pr = await putH(NEW, '?bok=oppsett', 'T1BQ', { 'if-none-match': '*' }); ok('oppsett: første lagring', pr.status === 200, pr.status)
const presetEtag = (await pr.json()).etag
r = await call('GET', ADMIN, { query: '?bok=oppsett' }); ok('  admin henter oppsettene', r.status === 200 && r.json.box === 'T1BQ' && r.json.bok === 'oppsett', JSON.stringify(r.json))
r = await call('GET', ADMIN); ok('  notatboka er urørt', r.status === 200 && r.json.box === 'QUJD', r.json?.box)
pr = await putH(NEW, '?bok=oppsett', 'T1BR', { 'if-match': '"999"' }); ok('  feil If-Match → 412', pr.status === 412, pr.status)
pr = await putH(NEW, '?bok=oppsett', 'A'.repeat(300 * 1024), { 'if-match': presetEtag }); ok('  over 256 KB → 413', pr.status === 413, pr.status)
await call('POST', ADMIN, { query: `?op=steng&id=${dev.id}` })
r = await call('GET', NEW, { query: '?bok=oppsett' }); ok('  stengt enhet får ikke oppsettene', r.status === 401 && r.json.error === 'stengt', r.status)
pr = await putH(NEW, '?bok=oppsett', 'T1BS', { 'if-match': presetEtag }); ok('  stengt enhet kan ikke lagre oppsett', pr.status === 401, pr.status)
await call('POST', ADMIN, { query: `?op=aapne&id=${dev.id}` })
r = await call('DELETE', ADMIN); ok('sletting', r.status === 200, r.status)
r = await call('GET', ADMIN, { query: '?bok=oppsett' }); ok('  oppsettene slettes også', r.status === 404, r.status)
r = await call('POST', ADMIN, { query: '?op=enheter' }); ok('  enhetene blir stående etter sletting', r.json.devices.length === 1)
r = await join(inv); ok('  brukt invitasjon forblir brukt etter sletting', r.status === 410, r.status)
// Utløpt: lag en invitasjon, og flytt klokka 16 min fram.
r = await call('POST', ADMIN, { query: '?op=inviter' }); const inv2 = r.json.inv
const realNow = Date.now; Date.now = () => realNow() + 16 * 60_000
r = await join(inv2); ok('utløpt invitasjon → 410', r.status === 410 && r.json.error === 'utløpt', r.status)
Date.now = realNow
delete globalThis.process.env.RAVE_SYNC_SECRET
r = await join(inv2); ok('uten hemmelighet på serveren → 401', r.status === 401, r.status)

// ---- /api/youtube (2026-12-10): samme koder, stengte enheter avvises, grense per enhet og døgn ----
globalThis.process.env.RAVE_SYNC_SECRET = SECRET
globalThis.process.env.YOUTUBE_API_KEY = 'test-key'
globalThis.__blob.set('test/sangkart/bok.json', { text: JSON.stringify({ v: 1, box: '', closed: ['telefon-stengt'], writes: {} }), etag: '"yt"' })
const yt = await import('../api/youtube.ts')
const realFetch = globalThis.fetch
let google = 0, sent = null
globalThis.fetch = async (url, init) => { google++; sent = init.headers
  return new Response(JSON.stringify({ items: [{ id: { videoId: 'abc' }, snippet: { title: 'Rock &amp; Roll', channelTitle: 'K' } }, { id: {} }] })) }
const search = (auth, q = 'test') => yt.GET(new Request('https://rave.test/api/youtube?q=' + q, { headers: auth ? { authorization: `Bearer ${auth}` } : {} }))
ok('youtube: uten kode → 401', (await search(null)).status === 401)
ok('youtube: falsk kode → 401', (await search('telefon-x.d.' + 'A'.repeat(43))).status === 401)
ok('youtube: stengt enhet → 401', (await search(tok('telefon-stengt', 'd'))).status === 401)
ok('youtube: avviste spør ikke Google', google === 0, google)
r = await search(PHONE); let yj = await r.json()
ok('youtube: ekte kode → treff', r.status === 200 && yj.items.length === 1 && yj.items[0].title === 'Rock & Roll', JSON.stringify(yj))
ok('youtube: sender appens avtrykk', sent['X-Android-Package'] === 'no.espen.bilnett.aa' && sent['X-Android-Cert'].length === 40)
ok('youtube: tomt søk → 400', (await search(PHONE, '')).status === 400)
for (let i = 0; i < 59; i++) await search(PHONE)
ok('youtube: søk 60 går', google === 60, google)
ok('youtube: søk 61 samme døgn → 429', (await search(PHONE)).status === 429)
ok('youtube: annen enhet har egen grense', (await search(ADMIN)).status === 200)
globalThis.fetch = async () => new Response('{}', { status: 403 })
ok('youtube: Googles kvote brukt opp → 429', (await search(ADMIN)).status === 429)
globalThis.fetch = realFetch

console.log(fails ? `\n${fails} FEIL` : '\nAlt OK')
process.exit(fails ? 1 : 0)
