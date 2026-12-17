import { useEffect, useRef, useState } from 'react'
import { whileVisible } from '../ui/whileVisible'
import { accessToken } from './auth'
import { transfer } from './api'

// «Rave PC»: the page itself becomes a Spotify Connect speaker via the Web Playback SDK.
// Only one tab creates the player (navigator.locks), so two tabs never show up as two devices.

const SDK_URL = 'https://sdk.scdn.co/spotify-player.js'
/** If the player hasn't said «ready» by then, playing here doesn't work for this app (plan B). */
const CONNECT_TIMEOUT_MS = 20_000

let sdkPromise: Promise<void> | null = null

function loadSdk(): Promise<void> {
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise<void>((resolve, reject) => {
    if (window.Spotify) return resolve()
    const script = document.createElement('script')
    script.src = SDK_URL
    script.async = true
    const fail = () => {
      clearTimeout(timer)
      script.remove()
      sdkPromise = null
      reject(new Error('sdk'))
    }
    const timer = window.setTimeout(fail, CONNECT_TIMEOUT_MS)
    window.onSpotifyWebPlaybackSDKReady = () => { clearTimeout(timer); script.onerror = null; resolve() }
    script.onerror = fail
    document.head.appendChild(script)
  })
  return sdkPromise
}

/** Why playing here doesn't work right now, in a form the screen can explain. */
export type PlayerProblem = 'premium' | 'drm' | 'auth' | 'autoplay' | 'timeout' | 'offline' | null

export interface RavePlayer {
  /** Spotify's id for «Rave PC», once it is ready. */
  deviceId: string | null
  /** What plays on Rave PC, or null when another device (or nothing) plays. */
  state: Spotify.WebPlaybackState | null
  /** performance.now() when [state] was received, for estimating the position. */
  stateAt: number
  problem: PlayerProblem
  /** Another Rave tab already is «Rave PC». */
  otherTab: boolean
  player: Spotify.Player | null
  /**
   * The volume the player really uses (0–1), or null before it is known. Spotify can change it
   * without us (another device's volume buttons, moving the music here), so it is read again.
   */
  actualVolume: number | null
}

/** How often «Rave PC»'s real volume is read (local call, no network). */
const VOLUME_READ_MS = 1_000

export function useRavePlayer(enabled: boolean, volume = 0.8): RavePlayer {
  const [deviceId, setDeviceId] = useState<string | null>(null)
  const [state, setState] = useState<Spotify.WebPlaybackState | null>(null)
  const [problem, setProblem] = useState<PlayerProblem>(null)
  const [otherTab, setOtherTab] = useState(false)
  const [actualVolume, setActualVolume] = useState<number | null>(null)
  const playerRef = useRef<Spotify.Player | null>(null)
  const stateAt = useRef(performance.now())
  const [attempt, setAttempt] = useState(0)
  const volumeRef = useRef(volume)
  volumeRef.current = volume

  useEffect(() => {
    if (!enabled || (problem !== 'offline' && problem !== 'timeout')) return
    const retry = () => setAttempt(i => i + 1)
    window.addEventListener('online', retry)
    const timer = window.setTimeout(() => { if (navigator.onLine) retry() }, 30_000)
    return () => { clearTimeout(timer); window.removeEventListener('online', retry) }
  }, [enabled, problem, attempt])

  useEffect(() => {
    if (!enabled) return
    setProblem(null)
    let cancelled = false
    let release = () => {}
    const held = new Promise<void>(r => { release = r })
    let timeout = 0
    let stopReads = () => {}
    let revision = 0
    let ready = false

    const start = async () => {
      try { await loadSdk() } catch { if (!cancelled) setProblem('offline'); return }
      if (cancelled || !window.Spotify) return
      const player = new window.Spotify.Player({
        name: 'Rave PC',
        getOAuthToken: cb => { accessToken().then(t => { if (t) cb(t) }).catch(() => {}) },
        volume: volumeRef.current,
        enableMediaSession: true,
      })
      playerRef.current = player
      player.addListener('ready', ({ device_id }) => {
        if (cancelled) return
        clearTimeout(timeout)
        ready = true
        setDeviceId(device_id)
        setProblem(null)
      })
      player.addListener('not_ready', () => {
        if (cancelled) return
        ready = false
        revision++
        setState(null)
        setDeviceId(null)
        setActualVolume(null)
        setProblem('offline')
      })
      player.addListener('player_state_changed', s => {
        if (cancelled || !ready) return
        revision++
        stateAt.current = performance.now()
        setState(s)
        if (s && !s.paused) setProblem(p => (p === 'autoplay' ? null : p))
      })
      player.addListener('autoplay_failed', () => !cancelled && setProblem('autoplay'))
      player.addListener('account_error', () => !cancelled && setProblem('premium'))
      player.addListener('initialization_error', () => !cancelled && setProblem('drm'))
      player.addListener('authentication_error', async () => {
        // Renew the token once; if that fails too, the user has to log in again.
        if (cancelled) return
        try { if (!(await accessToken(true)) && !cancelled) setProblem('auth') } catch { /* no network: the SDK asks again */ }
      })
      player.addListener('playback_error', e => console.warn('Rave PC:', e.message))
      timeout = window.setTimeout(() => { if (!cancelled) setProblem(p => p ?? 'timeout') }, CONNECT_TIMEOUT_MS)
      const ok = await player.connect()
      if (cancelled) return
      if (!ok) { setProblem(p => p ?? 'offline'); return }
      // Do not let an old read overwrite a newer track, seek or disconnect event.
      let reading = false
      const drift = whileVisible(async () => {
        if (!ready || reading) return
        const version = revision
        reading = true
        try {
          const s = await player.getCurrentState()
          if (cancelled || version !== revision) return
          stateAt.current = performance.now()
          setState(s)
        } catch { /* A later event or read will correct the position. */ }
        finally { reading = false }
      }, 5000)
      const volumeRead = whileVisible(async () => {
        if (!ready) return
        try {
          const v = await player.getVolume()
          if (!cancelled && ready && Number.isFinite(v)) setActualVolume(v)
        } catch { /* not ready yet: try again next time */ }
      }, VOLUME_READ_MS)
      stopReads = () => { drift(); volumeRead() }
    }
    const connect = () => start().catch(() => {
      if (!cancelled) setProblem(p => p ?? 'offline')
    })

    // One «Rave PC» per browser: wait for the lock (another tab may hold it). If it isn't ours
    // within a moment, say so; the cleanup aborts the wait, so a quick re-run never deadlocks.
    const abort = new AbortController()
    let otherTabTimer = 0
    if (navigator.locks) {
      otherTabTimer = window.setTimeout(() => { if (!cancelled) setOtherTab(true) }, 1_500)
      navigator.locks.request('rave-player', { signal: abort.signal }, async () => {
        clearTimeout(otherTabTimer)
        if (cancelled) return
        setOtherTab(false)
        void connect()
        await held // keep the lock as long as this page uses the player
      }).catch(() => { /* aborted by the cleanup */ })
    } else {
      void connect()
    }

    return () => {
      cancelled = true
      abort.abort()
      clearTimeout(otherTabTimer)
      setOtherTab(false)
      clearTimeout(timeout)
      stopReads()
      setActualVolume(null)
      playerRef.current?.disconnect()
      playerRef.current = null
      setDeviceId(null)
      setState(null)
      release()
    }
  }, [enabled, attempt])

  return { deviceId, state, stateAt: stateAt.current, problem, otherTab, player: playerRef.current, actualVolume }
}

/**
 * Moves the music to «Rave PC». Must be called directly from a click: the browser only lets
 * a page start sound after the user did something, and activateElement() marks that moment.
 */
export async function playHere(player: Spotify.Player | null, deviceId: string | null) {
  if (!player || !deviceId) return false
  try {
    await player.activateElement()
    return (await transfer(deviceId, true)).ok
  } catch { return false }
}
