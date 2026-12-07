// Prøver /api/sangkart mot en utrulling (helst forhåndsvisning: skriver bare i test/). Sletter alt i den filen til slutt.
//   node tools/party-analyse/sangkart_api_test.mjs <fil med RAVE_SYNC_SECRET> <fil med delingslenke fra Vercel>
// Delingslenken (23 t) slipper forbi Vercel-innloggingen på forhåndsvisninger. Krever 30–40 skrivinger av gratiskvoten (2 000/mnd).
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
const secret = readFileSync(process.argv[2], 'utf8').trim()
const share = new URL(readFileSync(process.argv[3], 'utf8').trim())
const base = share.origin
const tok = (id, role) => `${id}.${role}.${createHmac('sha256', secret).update(`${id}.${role}`).digest('base64url')}`
const A = tok('mac-test', 'a'), B = tok('telefon-test', 'd'), C = tok('pc-test', 'd')
// Slipp gjennom Vercel-innloggingen med delingslenken (cookie).
const r0 = await fetch(share, { redirect: 'manual' })
const cookie = (r0.headers.getSetCookie?.() ?? []).map(c => c.split(';')[0]).join('; ')
let fails = 0
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'OK ' : 'FEIL'} ${name} ${extra}`); if (!cond) fails++ }
async function call(method, auth, { body, headers = {}, query = '', ua } = {}) {
  const t = Date.now()
  const r = await fetch(`${base}/api/sangkart${query}`, { method, body, headers: { cookie, ...(auth ? { authorization: `Bearer ${auth}` } : {}), ...(ua ? { 'user-agent': ua } : {}), ...headers } })
  const text = await r.text(); let json = null; try { json = JSON.parse(text) } catch {}
  return { status: r.status, json, etag: r.headers.get('etag'), ms: Date.now() - t, cache: r.headers.get('cache-control') }
}
const box = s => JSON.stringify({ box: Buffer.from(s).toString('base64') })

ok('cookie fra delingslenke', cookie.length > 0)
let r = await call('GET'); ok('uten kode → 401', r.status === 401, r.status)
r = await call('GET', `mac-test.a.${'A'.repeat(43)}`); ok('falsk kode → 401', r.status === 401, r.status)
r = await call('DELETE', B); ok('telefon kan ikke slette → 403', r.status === 403, r.status)
r = await call('DELETE', A); ok('mac sletter (rent utgangspunkt)', r.status === 200, r.status)
r = await call('GET', B); ok('tom → 404', r.status === 404, `${r.status} ${r.ms} ms`)
// Stenging før første lagring skal ikke sperre første lagring, og sletting skal ikke åpne en stengt enhet.
r = await call('POST', A, { query: '?op=steng&id=pc-test' }); ok('stenger før første lagring', r.status === 200, r.status)
r = await call('GET', B); ok('  fortsatt tom → 404', r.status === 404, r.status)
r = await call('PUT', B, { body: box('tidlig'), headers: { 'if-none-match': '*' } }); ok('  første lagring virker likevel', r.status === 200, r.status)
r = await call('DELETE', A); ok('  mac sletter', r.status === 200, r.status)
r = await call('GET', C); ok('  stengt pc er fortsatt stengt etter sletting', r.status === 401, r.status)
r = await call('GET', B); ok('  telefon ser tom bok', r.status === 404, r.status)
r = await call('GET', C, { headers: { 'if-none-match': '"ikke gyldig\u00e5"'.replace('\\u00e5', 'x') + ' ; drop' } }); ok('  rart versjonsmerke gir ikke 500', r.status !== 500, r.status)
r = await call('POST', A, { query: '?op=aapne&id=pc-test' }); ok('  mac åpner pc', r.status === 200, r.status)
r = await call('DELETE', A); ok('  rent igjen', r.status === 200, r.status)
r = await call('PUT', B, { body: box('x') }); ok('uten If-Match → 428', r.status === 428, r.status)
r = await call('PUT', B, { body: box('første'), headers: { 'if-none-match': '*' } }); ok('første lagring', r.status === 200, `${r.status} ${r.ms} ms`)
let e1 = r.etag
r = await call('PUT', C, { body: box('også første'), headers: { 'if-none-match': '*' } }); ok('første igjen → 412', r.status === 412, r.status)
r = await call('GET', C); ok('henter', r.status === 200 && Buffer.from(r.json.box, 'base64').toString() === 'første' && r.etag === e1, `${r.status} ${r.ms} ms ${r.cache}`)
r = await call('GET', C, { headers: { 'if-none-match': e1 } }); ok('uendret → 304', r.status === 304, `${r.status} ${r.ms} ms`)
r = await call('GET', C, { ua: 'okhttp/5.5.0' }); ok('OkHttp-navn slipper gjennom', r.status === 200, r.status)
// To enheter lagrer samtidig fra samme utgangspunkt: nøyaktig én skal vinne, hver runde.
let etag = e1
for (let i = 0; i < 4; i++) {
  const [x, y] = await Promise.all([call('PUT', B, { body: box(`b${i}`), headers: { 'if-match': etag } }), call('PUT', C, { body: box(`c${i}`), headers: { 'if-match': etag } })])
  const winners = [x, y].filter(z => z.status === 200)
  ok(`samtidig runde ${i + 1}: én vinner`, winners.length === 1 && [x, y].some(z => z.status === 412), `${x.status}/${y.status}`)
  if (winners[0]) etag = winners[0].etag
  const g = await call('GET', A); const want = x.status === 200 ? `b${i}` : `c${i}`
  ok(`  vinneren er det som ligger`, Buffer.from(g.json.box, 'base64').toString() === want && g.etag === etag)
}
r = await call('PUT', B, { body: box('gammel'), headers: { 'if-match': e1 } }); ok('gammel etag → 412', r.status === 412, r.status)
r = await call('PUT', B, { body: JSON.stringify({ box: 'A'.repeat(5 * 1024 * 1024) }), headers: { 'if-match': etag } }); ok('for stor → 413', r.status === 413, r.status)
// Stor boks (komprimeres → svak ETag fra lageret, som i produksjon fra ~9 sanger): sending etter sending og stenging skal virke.
etag = (await call('GET', B)).etag
for (let i = 0; i < 2; i++) {
  r = await call('PUT', B, { body: JSON.stringify({ box: 'QUJD'.repeat(50_000) + i }), headers: { 'if-match': etag } })
  ok(`stor boks, sending ${i + 1} → 200`, r.status === 200, `${r.status} ${r.json?.error ?? ''}`)
  const g = await call('GET', C); ok('  henter med samme etag', g.status === 200 && g.etag === r.etag, `${g.etag} / ${r.etag}`)
  etag = g.etag
}
r = await call('GET', C, { headers: { 'if-none-match': etag } }); ok('  etag slik klienten fikk den (ofte W/) → 304', r.status === 304, r.status)
r = await call('POST', B, { query: '?op=steng&id=pc-test' }); ok('telefon kan ikke stenge → 403', r.status === 403, r.status)
r = await call('POST', A, { query: '?op=steng&id=pc-test' }); ok('mac stenger pc', r.status === 200, r.status)
r = await call('GET', C); ok('stengt pc → 401', r.status === 401 && r.json?.error === 'stengt', r.status)
r = await call('GET', C, { headers: { 'if-none-match': (await call('GET', B)).etag } }); ok('  stengt pc med gyldig etag → 401, ikke 304', r.status === 401, r.status)
etag = (await call('GET', B)).etag
r = await call('PUT', C, { body: box('stengt'), headers: { 'if-match': etag } }); ok('stengt pc kan ikke lagre', r.status === 401, r.status)
r = await call('POST', A, { query: '?op=aapne&id=pc-test' }); ok('mac åpner igjen', r.status === 200, r.status)
r = await call('GET', C); ok('pc henter igjen', r.status === 200, r.status)
// Tak per døgn: telefonen har lagret noen ganger alt; fortsett til 429.
let n = 0, last
for (; n < 20; n++) { etag = (await call('GET', B)).etag; last = await call('PUT', B, { body: box(`t${n}`), headers: { 'if-match': etag } }); if (last.status !== 200) break }
ok('tak per døgn → 429', last.status === 429, `etter ${n} til`)
r = await call('GET', C); ok('  andre enheter kan fortsatt lagre', r.status === 200)
r = await call('PUT', C, { body: box('pc'), headers: { 'if-match': r.etag } }); ok('  pc lagrer', r.status === 200, r.status)
r = await call('DELETE', A); ok('mac sletter alt', r.status === 200, r.status)
r = await call('GET', B); ok('borte → 404', r.status === 404, r.status)
console.log(fails ? `${fails} FEIL` : 'ALT OK')
process.exit(fails ? 1 : 0)
