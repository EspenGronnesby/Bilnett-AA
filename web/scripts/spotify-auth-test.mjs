import test from 'node:test'
import assert from 'node:assert/strict'
import { login, handleCallback, isLoggedIn, hasLibraryAccess, accessToken, logout, TemporaryError } from '../src/spotify/auth.ts'

test('én innlogging gir både avspilling og Min musikk, også etter fornyelse', async () => {
  const storage = new Map()
  globalThis.localStorage = {
    setItem: (k,v) => storage.set(k,v), getItem: k => storage.get(k), removeItem: k => storage.delete(k),
  }
  let consent
  globalThis.location = { origin:'http://127.0.0.1:5173', assign: url => { consent = new URL(url) } }
  globalThis.history = { replaceState() {} }
  await login()
  const scope = consent.searchParams.get('scope')
  assert.ok(scope.includes('playlist-read-private'))
  assert.ok(scope.includes('streaming'))
  location.pathname = '/callback'
  location.href = location.origin + '/callback?code=test&state=' + consent.searchParams.get('state')
  globalThis.fetch = async () => Response.json({ access_token:'one', refresh_token:'test', expires_in:3600, scope })
  assert.equal(await handleCallback(), null)
  assert.ok(isLoggedIn() && hasLibraryAccess())
  globalThis.fetch = async () => Response.json({ access_token:'two', expires_in:3600 })
  assert.equal(await accessToken(true), 'two')
  assert.ok(isLoggedIn() && hasLibraryAccess())
  globalThis.fetch = async () => Response.json({ error:'invalid_client' }, { status:401 })
  await assert.rejects(accessToken(true), TemporaryError)
  assert.ok(hasLibraryAccess())
  globalThis.fetch = async () => {
    logout()
    return Response.json({ access_token:'late', expires_in:3600 })
  }
  assert.equal(await accessToken(true), null)
  assert.equal(hasLibraryAccess(), false)
})
