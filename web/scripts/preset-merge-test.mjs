// Fletting av «Mine oppsett» (src/party/presetMerge.ts) mot testtilfellene i preset-merge-cases.json.
//   node web/scripts/preset-merge-test.mjs
import { readFileSync } from 'node:fs'
import { mergePresets } from '../src/party/presetMerge.ts'

const { cases } = JSON.parse(readFileSync(new URL('./preset-merge-cases.json', import.meta.url), 'utf8'))
let fails = 0
for (const c of cases) {
  const r = mergePresets(c.local, c.before, c.remote === null ? null : JSON.stringify(c.remote), c.now)
  const e = c.expect, bad = []
  if (e.problem) { if (r.problem !== e.problem) bad.push(`problem ${r.problem}`) }
  else if (r.problem) bad.push(`problem ${r.problem}`)
  else {
    const ids = r.items.map(x => x.id).join(','), gone = Object.keys(r.state.gone).sort().join(',')
    if (ids !== e.ids.join(',')) bad.push(`ids ${ids}`)
    if (gone !== e.gone.join(',')) bad.push(`gone ${gone}`)
    if (r.send !== e.send) bad.push(`send ${r.send}`)
    if (r.localChanged !== e.localChanged) bad.push(`localChanged ${r.localChanged}`)
    for (const [id, t] of Object.entries(e.at ?? {})) if (r.state.at[id] !== t) bad.push(`at ${id}=${r.state.at[id]}`)
    for (const [id, x] of Object.entries(e.x ?? {})) if (r.items.find(i => i.id === id)?.preset.x !== x) bad.push(`x ${id}`)
    // Fletter vi svaret en gang til (som neste runde), skal ingenting mer skje.
    const again = mergePresets(r.items, r.state, r.text, c.now + 1)
    if (again.problem || again.send || again.localChanged) bad.push('ikke stabil')
  }
  console.log(`${bad.length ? 'FEIL' : 'OK '} ${c.name}${bad.length ? ' – ' + bad.join(', ') : ''}`)
  fails += bad.length ? 1 : 0
}
console.log(fails ? `\n${fails} FEIL` : '\nAlt OK')
process.exit(fails ? 1 : 0)
