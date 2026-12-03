// Fletter notatbøker (sangkart) med SAMME kode som appen og nettsiden: node merge_records.mjs ut.txt inn1.txt inn2.txt …
// Filer som mangler eller er ødelagte hoppes over. Skriver bare når resultatet er nytt. Kalles av sync.py.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { WebPartyEngine } from '../../web/src/core/generated/rave-core.mjs'

const [out, ...inputs] = process.argv.slice(2)
const engine = new WebPartyEngine(2048)
const read = f => (existsSync(f) ? readFileSync(f, 'utf8') : '')
const old = read(out)
let text = old
for (const f of inputs) text = engine.mergeRecords(text, read(f), Date.now())
// Fast rekkefølge, så innholdet bare endres når noe faktisk er nytt.
text = text.split('\n').filter(Boolean).sort().map(l => l + '\n').join('')
if (text && text !== old) { writeFileSync(out + '.tmp', text); renameSync(out + '.tmp', out) }
console.log(`${text.split('\n').length - 1} sanger, ${engine.approvedCount(text)} godkjent`)
