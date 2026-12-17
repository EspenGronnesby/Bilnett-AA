import { useEffect, useMemo, useRef, useState } from 'react'
import { WebVocalStartAligner } from '../core/generated/rave-core.mjs'
import type { Party } from '../party/useParty'
import type { Lyrics } from './useLyrics'

/** Use the live Party audio only when it is actually listening; otherwise trust the timestamps. */
export function useVocalStartSync(trackId: string | null, lyrics: Lyrics, party: Party, playing: boolean,
  positionMs: () => number, manualOffsetMs: number): number {
  const [aligner] = useState(() => new WebVocalStartAligner())
  const first = useMemo(() => lyrics.lines.find(line =>
    line.words.length > 0 && !line.text.trimStart().startsWith('[')), [lyrics.lines])
  const [automatic, setAutomatic] = useState({ key: '', ms: 0 })
  const key = `${trackId ?? ''}|${manualOffsetMs}`
  const live = useRef({ first, party, positionMs, manualOffsetMs })
  live.current = { first, party, positionMs, manualOffsetMs }

  useEffect(() => { aligner.reset(); setAutomatic({ key, ms: 0 }) }, [aligner, key])
  useEffect(() => {
    if (!party.on || !party.listening || !playing) return
    return party.onFrame(() => {
      const current = live.current
      const first = current.first
      if (!first) return
      const ms = aligner.observe(current.positionMs() - current.manualOffsetMs, first.startMs,
        current.party.engine.vocal, current.party.engine.vocalHit, current.party.engine.screech)
      setAutomatic(old => old.key === key && old.ms === ms ? old : { key, ms })
    })
  }, [aligner, key, party.on, party.listening, party.onFrame, playing])
  return automatic.key === key ? automatic.ms : 0
}
