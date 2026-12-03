import { useEffect, useRef, useState } from 'react'
import type { Party } from './useParty'
import { analysis, MARK_LABEL, type MarkPart } from './analysis'
import { songMaps, type MapPiece, type MapTrack } from './songMaps'

// Kartet over HELE sangen: det Rave husker (Espens eget eller et automatisk utkast). Dra i grensene, trykk på en del for
// å bytte den, og godkjenn. Virker også for sangen som nettopp var ferdig.

const PARTS = Object.keys(MARK_LABEL) as MarkPart[]
const KNOWN = new Set<string>(PARTS)
/** Deler kartet kan inneholde som ikke har egen knapp, vises som nærmeste. */
const asMark = (p: string): MarkPart => (KNOWN.has(p) ? p as MarkPart : 'BREAKDOWN')
const MIN_PIECE_MS = 1000
/** Så mange godkjente sanger trengs før automatikken kan trenes. */
const GOAL = 20

interface Props {
  party: Party
  track: MapTrack
  positionMs: () => number
  say: (text: string) => void
}

export function SongMapStrip({ party, track, positionMs, say }: Props) {
  const e = party.engine
  const [showPrev, setShowPrev] = useState(false)
  const prev = songMaps.previous
  const t = showPrev && prev ? prev : track
  const id = `${t.artist}|${t.title}|${Math.round(t.durationMs)}`
  const now = t === track
  const [draft, setDraft] = useState<MapPiece[] | null>(null)
  const [sel, setSel] = useState<{ i: number; at: number } | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  // Ny sang: ingen halvferdige endringer fra forrige følger med.
  useEffect(() => { setDraft(null); setSel(null) }, [id])
  useEffect(() => { if (!prev) setShowPrev(false) }, [prev])

  const saved = songMaps.pieces(e, t, now ? analysis.marks : [], now ? analysis.heardUntil : 0)
  const pieces = draft ?? saved.pieces
  if (t.durationMs <= 0 || (!pieces.length && !(showPrev || prev))) return null

  const at = (x: number) => { const r = bar.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)) * t.durationMs }
  const moveEdge = (i: number, ms: number) => setDraft(() => {
    const p = pieces.map(q => ({ ...q }))
    const x = Math.round(Math.max(p[i - 1].start + MIN_PIECE_MS, Math.min(p[i].end - MIN_PIECE_MS, ms)))
    p[i - 1].end = x; p[i].start = x
    return p
  })
  const setPart = (part: MarkPart) => {
    if (!sel) return
    setDraft(pieces.map((p, i) => (i === sel.i ? { ...p, part, fake: false } : p))); setSel(null)
  }
  const split = () => {
    if (!sel) return
    const p = pieces[sel.i]
    if (sel.at - p.start < MIN_PIECE_MS || p.end - sel.at < MIN_PIECE_MS) { say('For nær kanten'); return }
    const x = Math.round(sel.at)
    setDraft([...pieces.slice(0, sel.i), { ...p, end: x }, { ...p, start: x, fake: false }, ...pieces.slice(sel.i + 1)]); setSel(null)
  }
  const whole = pieces.length > 0 && pieces[0].start <= 15_000 && t.durationMs - pieces[pieces.length - 1].end <= 15_000 && pieces.every((p, i) => i === 0 || p.start - pieces[i - 1].end <= 500)
  const approve = () => {
    const map = songMaps.approve(e, t, pieces, whole)
    if (!map) { say('Ikke lagret'); return }
    if (now) e.setSongMap(map)
    setDraft(null); setSel(null)
    say(whole ? 'Husket. Neste gang vet Rave hva som kommer' : 'Husket. Delene som mangler, gjettes fortsatt')
  }
  const deny = () => {
    songMaps.deny(e, t)
    if (now) e.setSongMap(songMaps.load(e, t))
    setDraft(null); setSel(null); say('Glemt. Rave lærer sangen på nytt neste gang')
  }
  const approved = songMaps.approvedCount(e)
  const name = pieces.length ? (draft ? 'Ditt utkast' : saved.mine ? (saved.complete ? 'Godkjent av deg' : 'Ditt kart') : 'Forslag fra AI-en') : 'Ingen kart ennå'

  return (
    <div className="tr-map">
      <div className="tr-map-head">
        <span className="tr-hint">{now ? 'Hele sangen' : t.title} · {name}</span>
        {approved > 0 && <span className="tr-hint tr-map-count">{approved < GOAL ? `${approved} av ${GOAL} sanger godkjent` : `${approved} sanger godkjent`}</span>}
        {prev && <button className="tr-link" onClick={() => setShowPrev(v => !v)}>{showPrev ? 'Sangen nå' : 'Forrige sang'}<b>›</b></button>}
      </div>
      {pieces.length > 0 && (
        <>
          <div className="tr-map-bar" ref={bar}
            onPointerMove={ev => { if (drag.current !== null) moveEdge(drag.current, at(ev.clientX)) }}
            onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
            {pieces.map((p, i) => (
              <button key={`${i}-${p.part}`} className={sel?.i === i ? 'tr-map-part on' : 'tr-map-part'} data-part={asMark(p.part)}
                style={{ left: `${(p.start / t.durationMs) * 100}%`, width: `${((p.end - p.start) / t.durationMs) * 100}%` }}
                title={p.fake ? 'Fake drop' : MARK_LABEL[asMark(p.part)]} aria-label={p.fake ? 'Fake drop' : MARK_LABEL[asMark(p.part)]}
                onClick={ev => setSel(s => (s?.i === i ? null : { i, at: ev.clientX > 0 ? at(ev.clientX) : (p.start + p.end) / 2 }))} />
            ))}
            {pieces.map((p, i) => i > 0 && p.start - pieces[i - 1].end <= 500 && (
              <div key={`e${i}`} className="tr-map-edge" style={{ left: `${(p.start / t.durationMs) * 100}%` }}
                onPointerDown={ev => { ev.preventDefault(); setSel(null); drag.current = i; bar.current?.setPointerCapture(ev.pointerId) }} />
            ))}
            {now && <div className="tr-map-now" style={{ left: `${Math.max(0, Math.min(1, positionMs() / t.durationMs)) * 100}%` }} />}
          </div>
          <div className="tr-row">
            {sel && pieces[sel.i] ? (
              <>
                {PARTS.map(p => <button key={p} className={asMark(pieces[sel.i].part) === p && !pieces[sel.i].fake ? 'tr-btn sm on' : 'tr-btn sm'} onClick={() => setPart(p)}>{MARK_LABEL[p]}</button>)}
                <button className="tr-link" onClick={split}>Del her</button>
              </>
            ) : (
              <>
                {(draft || !saved.mine || !saved.complete) && <button className="tr-btn sm" onClick={approve}>Kartet stemmer</button>}
                {draft && <button className="tr-link" onClick={() => { setDraft(null); setSel(null) }}>Forkast</button>}
                {saved.auto && !draft && <button className="tr-link" onClick={deny}>Stemmer ikke</button>}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
