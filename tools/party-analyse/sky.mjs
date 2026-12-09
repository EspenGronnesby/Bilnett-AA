// Felles for kobling.mjs og sky_sync.mjs: koblingskoder, nøkkelringen og kall til /api/sangkart.
// Plan: ~/.claude/plans/sangkart-automatisk-deling.md. Ingen hemmeligheter i filer eller git: alt ligger i macOS nøkkelring
// (tjeneste «rave-sangkart»). For prøving kan RAVE_SYNC_CODE / RAVE_SYNC_ADMIN / RAVE_SYNC_SECRET / RAVE_SYNC_URL / RAVE_SYNC_COOKIE settes.
import { execFileSync } from 'node:child_process'
import { createHmac, randomBytes } from 'node:crypto'

export const SERVICE = 'rave-sangkart'
export const URL_BASE = process.env.RAVE_SYNC_URL ?? 'https://rave-espen.vercel.app'

/** Koblingskoden en enhet får: `rave1.<låsnøkkel>.<id>.<rolle>.<signatur>` (bare tegn som tåler kopiering). */
export function makeCode(secret, key, id, role = 'd') {
  const sig = createHmac('sha256', secret).update(`${id}.${role}`).digest('base64url')
  return `rave1.${key}.${id}.${role}.${sig}`
}
export function parseCode(code) {
  const m = /^rave1\.([A-Za-z0-9_-]{43})\.([a-z0-9-]{1,24})\.([da])\.([A-Za-z0-9_-]{43})$/.exec((code ?? '').trim())
  return m ? { key: m[1], id: m[2], role: m[3], token: `${m[2]}.${m[3]}.${m[4]}` } : null
}
export const newSecret = () => randomBytes(32).toString('base64url')
export const newId = name => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 15) || 'enhet'}-${randomBytes(3).toString('hex')}`

// ---- macOS nøkkelring ----
export function keychainGet(account) {
  try { return execFileSync('/usr/bin/security', ['find-generic-password', '-s', SERVICE, '-a', account, '-w'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || null }
  catch { return null }
}
export function keychainSet(account, value) {
  execFileSync('/usr/bin/security', ['add-generic-password', '-U', '-s', SERVICE, '-a', account, '-w', value], { stdio: 'ignore' })
}

/** Mac-ens egen koblingskode (vanlig enhet) og Mac-ens administratorkode (stenge, slette). */
export const macCode = () => process.env.RAVE_SYNC_CODE ?? keychainGet('mac')
export const adminCode = () => process.env.RAVE_SYNC_ADMIN ?? keychainGet('admin')

// ---- serveren ----
export async function api(method, code, { body, headers = {}, query = '' } = {}) {
  const c = parseCode(code)
  if (!c) throw new Error('ugyldig koblingskode')
  const cookie = process.env.RAVE_SYNC_COOKIE
  const r = await fetch(`${URL_BASE}/api/sangkart${query}`, {
    method, body,
    headers: { authorization: `Bearer ${c.token}`, ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...headers },
    signal: AbortSignal.timeout(20_000),
  })
  let json = null
  try { json = await r.json() } catch { /* 304 og tomme svar */ }
  return { status: r.status, json }
}

/** Slipper forbi Vercel-innloggingen på en forhåndsvisning (delingslenke fra Vercel), bare for prøving. */
export async function previewCookie(shareUrl) {
  const r = await fetch(shareUrl, { redirect: 'manual' })
  return r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ')
}
