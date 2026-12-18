import test from 'node:test'
import assert from 'node:assert/strict'
import { login, handleCallback, isLoggedIn, hasLibraryAccess, accessToken, logout, TemporaryError } from '../src/spotify/auth.ts'

function storageForTest() {
  const storage = new Map()
  globalThis.localStorage = {
    setItem: (k,v) => storage.set(k,v), getItem: k => storage.get(k), removeItem: k => storage.delete(k),
  }
}

test('én innlogging gir både avspilling og Min musikk, også etter fornyelse', async () => {
  storageForTest()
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

test('samtidige og forsinkede 401 for samme nøkkel fornyer bare én gang', async () => {
  storageForTest()
  localStorage.setItem('rave.spotify.tokens', JSON.stringify({
    access:'old', refresh:'same', expiresAt:Date.now() + 3600000,
  }))
  let calls = 0
  globalThis.fetch = async () => Response.json({ access_token:'new' + ++calls, expires_in:3600 })
  assert.deepEqual(await Promise.all([accessToken('old'), accessToken('old')]), ['new1', 'new1'])
  assert.equal(await accessToken('old'), 'new1')
  assert.equal(calls, 1)
})

test('et sent avslag kan ikke logge ut en nyere økt med samme fornyelsesnøkkel', async () => {
  storageForTest()
  const store = access => localStorage.setItem('rave.spotify.tokens', JSON.stringify({
    access, refresh:'same', expiresAt:Date.now() + 3600000,
  }))
  store('old')
  localStorage.setItem('rave.music.pins', '["list"]')
  globalThis.fetch = async () => {
    store('new')
    return Response.json({ error:'invalid_grant' }, { status:400 })
  }
  assert.equal(await accessToken('old'), 'new')
  assert.equal(localStorage.getItem('rave.music.pins'), '["list"]')
})
