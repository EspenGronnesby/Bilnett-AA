import assert from 'node:assert/strict'
import { whileVisible } from '../src/ui/whileVisible.ts'

const timers = new Map()
let serial = 0
globalThis.window = {
  setInterval(fn, ms) {
    assert.equal(ms, 250)
    timers.set(++serial, fn)
    return serial
  },
  clearInterval(id) { timers.delete(id) },
}
globalThis.document = Object.assign(new EventTarget(), { hidden: true })
function show(visible) {
  document.hidden = !visible
  document.dispatchEvent(new Event('visibilitychange'))
}

let updates = 0
const stop = whileVisible(() => updates++, 250)
assert.equal(timers.size, 0)
assert.equal(updates, 0)
show(true)
assert.equal(updates, 1)
for (const fn of timers.values()) fn()
assert.equal(updates, 2)
show(false)
assert.equal(timers.size, 0)
show(true)
assert.equal(updates, 3)
assert.equal(timers.size, 1)
stop()
show(false)
show(true)
assert.equal(timers.size, 0)
assert.equal(updates, 3)
console.log('OK: hidden, visible, periodic refresh, resume and cleanup')
