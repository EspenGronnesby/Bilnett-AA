import { useEffect, useRef, useState } from 'react'
import type { NowPlaying } from '../spotify/nowPlaying'

// Previous / play-pause / next, volume, where it plays, and «Spill her».
// Only buttons react to a press (scale .97); nothing else moves.

const Icon = {
  prev: <path d="M6 5h2v14H6zM20 5v14L9 12z" />,
  next: <path d="M16 5h2v14h-2zM4 5v14l11-7z" />,
  play: <path d="M7 4.5v15L20 12z" />,
  pause: <path d="M6 5h4v14H6zM14 5h4v14h-4z" />,
  volume: <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />,
}

/**
 * Safety net: if Spotify never reports the sent volume, the slider follows the device again
 * after this long. Another device is polled every 3 s (and again just after a change).
 */
const VOLUME_SETTLE_MS = 8_000

function IconButton({ label, icon, onClick, big = false }: { label: string; icon: JSX.Element; onClick: () => void; big?: boolean }) {
  return (
    <button className={big ? 'icon-pill big' : 'icon-pill'} aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden>{icon}</svg>
    </button>
  )
}

export function Controls({ now }: { now: NowPlaying }) {
  const { controls, status } = now
  const playing = status === 'playing'
  return (
    <div className="transport">
      <IconButton label="Forrige" icon={Icon.prev} onClick={controls.previous} />
      <IconButton label={playing ? 'Pause' : 'Spill'} icon={playing ? Icon.pause : Icon.play} onClick={controls.toggle} big />
      <IconButton label="Neste" icon={Icon.next} onClick={controls.next} />
      <VolumeControl now={now} />
    </div>
  )
}

function VolumeControl({ now }: { now: NowPlaying }) {
  const { controls, device, source } = now
  // Dragging the slider fires many changes: send only the last one (Spotify rate-limits).
  const volumeTimer = useRef(0)
  // The slider shows the device's real volume, so a change made elsewhere is visible. While
  // dragging, and until Spotify reports the value that was sent, it shows the dragged one.
  const [dragged, setDragged] = useState<number | null>(null)
  const sent = useRef<number | null>(null)
  const releaseTimer = useRef(0)
  useEffect(() => () => { clearTimeout(volumeTimer.current); clearTimeout(releaseTimer.current) }, [])
  const actual = device?.volume ?? null
  useEffect(() => {
    // ±1: some devices round the volume.
    if (dragged !== null && sent.current === dragged && actual !== null && Math.abs(actual - dragged) <= 1) {
      clearTimeout(releaseTimer.current)
      setDragged(null)
    }
  }, [actual, dragged])
  const onVolume = (p: number) => {
    setDragged(p)
    sent.current = null
    clearTimeout(volumeTimer.current)
    volumeTimer.current = window.setTimeout(() => { sent.current = p; controls.setVolume(p) }, source === 'local' ? 0 : 200)
    clearTimeout(releaseTimer.current)
    releaseTimer.current = window.setTimeout(() => setDragged(null), VOLUME_SETTLE_MS)
  }

  if (!device?.supportsVolume || device.volume === null) return null
  return (
    <div className="volume-control">
      <svg className="volume-icon" viewBox="0 0 24 24" aria-hidden="true">{Icon.volume}</svg>
      <input className="volume" type="range" min={0} max={100} step={1}
        aria-label="Volum" value={dragged ?? device.volume}
        onChange={e => onVolume(Number(e.currentTarget.value))} />
    </div>
  )
}

export function DeviceControls({ now }: { now: NowPlaying }) {
  const { controls, device, source } = now
  const canPlayHere = source === 'remote' && now.playerReady
  return (
    <div className="controls">
      <div className="where">
        {device && <span>Spiller på {device.name}</span>}
        {canPlayHere && <button className="pill small" onClick={controls.playHere}>Spill her</button>}
      </div>
    </div>
  )
}

/** A short explanation when «Rave PC» can't play here; null when all is well. */
export function playerProblemText(now: NowPlaying): string | null {
  if (now.otherTab) return 'Rave spiller i en annen fane.'
  switch (now.playerProblem) {
    case 'premium': return 'Å spille her krever Spotify Premium.'
    case 'drm': return 'Nettleseren blokkerer avspilling. Slå på «Beskyttet innhold» i innstillingene.'
    case 'auth': return 'Innloggingen gikk ut. Logg inn igjen.'
    case 'timeout': return 'Rave PC fikk ikke kontakt med Spotify. Rave viser fortsatt det som spilles.'
    case 'offline': return 'Fikk ikke lastet Spotify-spilleren. Sjekk nettet.'
    default: return null
  }
}
