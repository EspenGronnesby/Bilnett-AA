// Den låste boksen som deles i skyen: notatboka låst med AES-256-GCM i nettleseren, så serveren aldri kan lese sangene.
// Samme format som appen (rave-core SongBox.kt): base64 av `1 | nonce (12) | låst tekst + kontrollsum (16)`.
// Brukes også av Mac-en (Node kjører TypeScript direkte). Testvektor: web/scripts/songbox-test.mjs.

const VERSION = 1
const NONCE = 12
const AAD = new TextEncoder().encode('rave-sangkart-1')
/** «Mine oppsett» låses med egen merkelapp: en oppsett-boks kan aldri åpnes som notatbok, eller omvendt. */
export const PRESET_AAD = new TextEncoder().encode('rave-oppsett-1')

const toB64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
const fromB64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))

/** Låsnøkkelen fra koblingskoden (32 byte, base64url), eller null når den er feil. */
export async function boxKey(text: string): Promise<CryptoKey | null> {
  try {
    const raw = fromB64(text.trim().replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - text.trim().length % 4) % 4))
    if (raw.length !== 32) return null
    return await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
  } catch { return null }
}

export async function lock(plain: string, key: CryptoKey, nonce: Uint8Array<ArrayBuffer> = crypto.getRandomValues(new Uint8Array(NONCE)), aad: Uint8Array<ArrayBuffer> = AAD): Promise<string> {
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: aad }, key, new TextEncoder().encode(plain)))
  const all = new Uint8Array(1 + NONCE + sealed.length)
  all[0] = VERSION; all.set(nonce, 1); all.set(sealed, 1 + NONCE)
  return toB64(all)
}

/** Teksten, eller null ved feil nøkkel, ødelagt boks eller ukjent versjon (da skal ingenting sendes). */
export async function unlock(box: string, key: CryptoKey, aad: Uint8Array<ArrayBuffer> = AAD): Promise<string | null> {
  try {
    const all = fromB64(box)
    if (all.length < 1 + NONCE + 16 || all[0] !== VERSION) return null
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(1, 1 + NONCE), additionalData: aad }, key, all.subarray(1 + NONCE))
    return new TextDecoder('utf-8', { fatal: true }).decode(plain)
  } catch { return null }
}
