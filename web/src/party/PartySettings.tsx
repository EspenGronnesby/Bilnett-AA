import { useEffect } from 'react'
import type { WebPartyEngine } from '../core/generated/rave-core.mjs'

// Party-nivå (Espen 2026-12-09): Lav / Middels / Høy i stedet for åtte glidebrytere. Tallene står i rave-core
// (PartySettings.kt, PartyLevel), som i appen. Middels = slik Party alltid har sett ut. Lagres som de åtte tallene
// (`partyFx`), så Mine oppsett tar dem med som før.

/** Gir de lagrede verdiene til motoren (mangler = standard). Virker fra neste bilde.
 *  Står de på et nivå med de gamle, sterkere tallene (før 2026-12-09), byttes de til de nye for samme nivå. */
export function usePartyFx(engine: WebPartyEngine, values: Record<string, number>, onChange: (values: Record<string, number>) => void) {
  useEffect(() => {
    if (currentLevel(engine, values) === null) {
      // En manglende nøkkel betydde standarden da (= Middels i den utgaven).
      for (let gen = 0; gen < engine.partyLevelOldGenerations; gen++) {
        const was = (level: string, key: string) => engine.partyLevelOldValue(gen, level, key)
        const old = engine.partyLevelKeys.find(level => !Number.isNaN(was(level, engine.partyFxKeys[0])) &&
          engine.partyFxKeys.every(key => Math.abs((values[key] ?? was('middels', key)) - was(level, key)) < 1e-3))
        if (old) { onChange(levelValues(engine, old)); return }
      }
    }
    for (const key of engine.partyFxKeys) engine.setPartyFx(key, values[key] ?? engine.partyFxDefault(key))
  }, [engine, values])
}

/** Tallene for et nivå (bare de som ikke er standard, så Middels = {}). */
function levelValues(engine: WebPartyEngine, level: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const key of engine.partyFxKeys) {
    const v = engine.partyLevelValue(level, key)
    if (Math.abs(v - engine.partyFxDefault(key)) > 1e-3) out[key] = v
  }
  return out
}

/** Nivået de lagrede tallene tilsvarer, eller null (egne tall fra glidebryterne før). */
function currentLevel(engine: WebPartyEngine, values: Record<string, number>): string | null {
  return engine.partyLevelKeys.find(level => engine.partyFxKeys.every(key =>
    Math.abs((values[key] ?? engine.partyFxDefault(key)) - engine.partyLevelValue(level, key)) < 1e-3)) ?? null
}

export function PartyLevelPicker({ engine, values, onChange }: {
  engine: WebPartyEngine
  values: Record<string, number>
  onChange: (values: Record<string, number>) => void
}) {
  const now = currentLevel(engine, values)
  return (
    <div className="row">
      <span className="grow">Effekter</span>
      <div className="segmented" role="radiogroup" aria-label="Effekter">
        {engine.partyLevelKeys.map(level => (
          <button key={level} role="radio" aria-checked={now === level} className={now === level ? 'seg selected' : 'seg'}
            onClick={() => onChange(levelValues(engine, level))}>{engine.partyLevelLabel(level)}</button>
        ))}
      </div>
    </div>
  )
}
