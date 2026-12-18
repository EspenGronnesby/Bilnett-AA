import { useEffect, useRef, useState } from 'react'
import { startPolling } from './polling'
import { accessToken } from './auth'

// What Spotify plays right now, on any device (the web player on the PC or the app on the phone).
// Polls GET /v1/me/player every 3 s while playing (10 s when paused or the tab is hidden) and
// estimates the position in between, like positionMs() in RaveActivity.kt.

export interface Track {
  id: string
  title: string
  artist: string
  album: string
  coverUrl: string | null
  durationMs: number
  kind: 'track' | 'episode'
}

export interface Device { id: string | null; name: string; type: string; volume: number | null; supportsVolume: boolean }

export type Status = 'loading' | 'idle' | 'ad' | 'playing' | 'paused' | 'error' | 'loggedOut'

export interface Playback {
  status: Status
  track: Track | null
  device: Device | null
  /** Current position in ms, estimated between polls (call it while drawing). */
  positionMs: () => number
  /** Ask Spotify again right away (after a control call). */
  refresh: () => void
}

const POLL_PLAYING_MS = 3_000
const POLL_IDLE_MS = 10_000
/** Near the end of a song: ask again just after it should end, so the screen changes with the music. */
const NEAR_END_MS = 5_000
const AFTER_END_MS = 250
const MIN_FAST_MS = 400
const CHASE_MS = 600
/** At most this many quick polls per song (Spotify's crossfade or a stuck position must not cause a loop). */
const MAX_FAST_POLLS = 12

/** When to poll next while a song plays: normally every 3 s, quickly around the song's end. */
export function playingPollDelay(durationMs: number, positionMs: number, fastPollsSoFar: number): number {
  if (durationMs <= 0 || fastPollsSoFar >= MAX_FAST_POLLS) return POLL_PLAYING_MS
  const remaining = durationMs - positionMs
  if (remaining > NEAR_END_MS) return POLL_PLAYING_MS
  if (remaining > 0) return Math.min(POLL_PLAYING_MS, Math.max(MIN_FAST_MS, remaining + AFTER_END_MS))
  return CHASE_MS
}
/** Only move the anchor when the estimate is off by more than this, so lyrics don't jitter. */
const REANCHOR_MS = 250

interface Anchor { pos: number; at: number; playing: boolean }

export function usePlayback(enabled = true): Playback {
  const [status, setStatus] = useState<Status>('loading')
  const [track, setTrack] = useState<Track | null>(null)
  const [device, setDevice] = useState<Device | null>(null)
  const anchor = useRef<Anchor>({ pos: 0, at: performance.now(), playing: false })
  const currentTrack = useRef<Track | null>(null)
  // Paused lyrics/progress have no clock. Notify them when a remote seek changes only the anchor.
  const [, setPausedAt] = useState(0)
  const fastPolls = useRef(0)
  const lastMeasured = useRef(0)
  const pollNow = useRef<() => void>(() => {})

  const positionMs = () => {
    const a = anchor.current
    return a.playing ? a.pos + (performance.now() - a.at) : a.pos
  }

  useEffect(() => {
    if (!enabled) return
    const polling = startPolling(pollOnce, () => setStatus(s => s === 'loading' ? 'error' : s), POLL_IDLE_MS)
    pollNow.current = polling.refresh

    async function pollOnce(signal: AbortSignal, rejected?: string): Promise<number | null> {
      const token = await accessToken(rejected)
      if (signal.aborted) return null
      if (!token) { setStatus('loggedOut'); return null }
      const sentAt = performance.now()
      const res = await fetch('https://api.spotify.com/v1/me/player?additional_types=episode', {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
      })
      if (signal.aborted) return null
      const rtt = performance.now() - sentAt
      if (res.status === 401) {
        // Token rejected early: renew once and try again; a second 401 means the login is gone.
        if (!rejected) return pollOnce(signal, token)
        setStatus('loggedOut')
        return null
      }
      if (res.status === 429) return polling.backoff(res.headers.get('Retry-After'))
      if (res.status === 204) {
        // No active device: nothing is playing anywhere.
        anchor.current = { pos: 0, at: performance.now(), playing: false }
        setStatus('idle'); setDevice(null)
        return POLL_IDLE_MS
      }
      if (!res.ok) {
        setStatus(s => (s === 'loading' ? 'error' : s))
        return POLL_IDLE_MS
      }
      const json = await res.json()
      if (signal.aborted) return null
      const updated = json.device ? {
        id: json.device.id ?? null, name: json.device.name, type: json.device.type,
        volume: typeof json.device.volume_percent === 'number' ? json.device.volume_percent : null,
        supportsVolume: !!json.device.supports_volume,
      } : null
      setDevice(d => d && updated && d.id === updated.id && d.name === updated.name && d.type === updated.type &&
        d.volume === updated.volume && d.supportsVolume === updated.supportsVolume ? d : updated)

      if (json.currently_playing_type === 'ad') {
        // Keep the last song on screen during ads.
        anchor.current = { ...anchor.current, pos: positionMs(), playing: false }
        setStatus('ad')
        return POLL_PLAYING_MS
      }
      const item = json.item
      if (!item) {
        anchor.current = { pos: 0, at: performance.now(), playing: false }
        setStatus('idle')
        return POLL_IDLE_MS
      }

      const id = item.id ?? item.uri ?? JSON.stringify([item.name, item.artists, item.duration_ms])
      const next: Track = item.type === 'episode'
        ? {
            id, title: item.name, artist: item.show?.name ?? '', album: '',
            coverUrl: item.images?.[0]?.url ?? item.show?.images?.[0]?.url ?? null,
            durationMs: item.duration_ms ?? 0, kind: 'episode',
          }
        : {
            id, title: item.name,
            artist: (item.artists ?? []).map((a: { name: string }) => a.name).join(', '),
            album: item.album?.name ?? '',
            coverUrl: item.album?.images?.[0]?.url ?? null,
            durationMs: item.duration_ms ?? 0, kind: 'track',
          }
      const playing = !!json.is_playing
      // The position was measured roughly halfway through the request.
      const measured = (json.progress_ms ?? 0) + (playing ? rtt / 2 : 0)
      const old = currentTrack.current
      const changed = next.id !== old?.id
      const a = anchor.current
      const drift = Math.abs(positionMs() - measured)
      if (changed || playing !== a.playing || drift > (playing ? REANCHOR_MS : 0)) {
        anchor.current = { pos: measured, at: performance.now(), playing }
        if (!playing) setPausedAt(measured)
      }
      // A new song, or the same one again (repeat, seeking back): the quick polls at its end are available again.
      if (changed || measured < lastMeasured.current - 2_000) fastPolls.current = 0
      lastMeasured.current = measured
      if (!old || changed || next.durationMs !== old.durationMs || next.coverUrl !== old.coverUrl ||
          next.title !== old.title || next.artist !== old.artist || next.album !== old.album || next.kind !== old.kind) {
        currentTrack.current = next
        setTrack(next)
      }
      setStatus(playing ? 'playing' : 'paused')
      if (!playing || document.hidden) return POLL_IDLE_MS
      const delay = playingPollDelay(next.durationMs, measured, fastPolls.current)
      if (delay < POLL_PLAYING_MS) fastPolls.current++
      return delay
    }

    return () => {
      polling.stop()
      pollNow.current = () => {}
    }
  }, [enabled])

  return { status, track, device, positionMs, refresh: () => pollNow.current() }
}
