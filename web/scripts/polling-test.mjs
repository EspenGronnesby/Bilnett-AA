import assert from 'node:assert/strict'
import { startPolling } from '../src/spotify/polling.ts'

let serial = 0
let now = 0
const timers = new Map()
globalThis.performance = { now: () => now }
globalThis.window = Object.assign(new EventTarget(), {
  setTimeout(fn, ms) { timers.set(++serial, { fn, ms }); return serial },
})
globalThis.clearTimeout = id => timers.delete(id)
globalThis.document = Object.assign(new EventTarget(), { hidden: false })
const flush = () => new Promise(resolve => setImmediate(resolve))
function next(ms) {
  assert.equal(timers.size, 1)
  const timer = [...timers.values()][0]
  assert.equal(timer.ms, ms)
  now += ms
  timer.fn()
}

let calls = 0, errors = 0, finish
const polling = startPolling(async signal => {
  calls++
  if (calls === 1) throw new SyntaxError('invalid response')
  if (calls === 2) return polling.backoff('8')
  if (calls === 3) return 3000
  return new Promise(resolve => {
    finish = () => { assert.ok(signal.aborted); resolve(3000) }
  })
}, () => errors++, 10000)
await flush()
assert.equal(errors, 1)
assert.equal([...timers.values()][0].ms, 10000)
window.dispatchEvent(new Event('online'))
await flush()
now += 2000
document.dispatchEvent(new Event('visibilitychange'))
polling.refresh()
assert.equal(calls, 2)
next(6000)
polling.refresh()
polling.refresh()
await flush()
assert.equal(calls, 3)
next(0)
polling.stop()
finish()
window.dispatchEvent(new Event('online'))
await flush()
assert.equal(timers.size, 0)
assert.equal(calls, 4)
console.log('OK: retry, reconnect, Retry-After, coalesced controls and cancellation')
