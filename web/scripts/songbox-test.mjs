// Låsingen på nettsiden/Mac gir nøyaktig det samme som appen (SongBoxTest.kt). node web/scripts/songbox-test.mjs
import assert from 'node:assert/strict'
import { boxKey, lock, unlock } from '../src/party/songBox.ts'

const key = await boxKey('AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8')
const plain = 's|a|180\tR1|0||0||0|\næøå 🎵\n'
const vector = 'AQABAgMEBQYHCAkKCzR+t2f03fIS33Dru82VSBH/5vs+M92cxPvCxXWC57W4fugjHEJlIR1nXOmMT5tFnw=='
assert.equal(await lock(plain, key, Uint8Array.from({ length: 12 }, (_, i) => i)), vector)
assert.equal(await unlock(vector, key), plain)
const a = await lock(plain, key), b = await lock(plain, key)
assert.notEqual(a, b); assert.equal(await unlock(a, key), plain)
assert.equal(await unlock(vector, await boxKey('A'.repeat(43))), null)
const bytes = Buffer.from(vector, 'base64'); bytes[20] ^= 1
assert.equal(await unlock(bytes.toString('base64'), key), null)
bytes[20] ^= 1; bytes[0] = 2
assert.equal(await unlock(bytes.toString('base64'), key), null, 'ukjent versjon')
assert.equal(await unlock('ikke base64!', key), null)
assert.equal(await boxKey('for kort'), null)
console.log('songBox: lik appen')
