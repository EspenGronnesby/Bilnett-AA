import { useCallback, useEffect, useState } from 'react'

// Rave's settings, kept in this browser (localStorage). Shared between tabs: a change in one
// tab shows up in the others through the «storage» event.

export const PORTRAIT_LAYOUTS = { poster: 'Original (musikkplakat)', original: 'Tidligere original', lyrics: 'Tekstfokus', party: 'Party-scene', cinema: 'Filmvisning' } as const
export const LANDSCAPE_LAYOUTS = { standard: 'Standard', lyrics: 'Tekstfokus', cinema: 'Filmvisning', party: 'Party-scene' } as const
/** What choosing a layout (portrait or landscape, same ids) switches on/off; can be changed afterwards as usual. */
const LAYOUT_PRESETS: Partial<Record<string, Partial<Settings>>> = {
  cinema: { videoOn: true, showLyrics: true, lyricsGlass: false },
  lyrics: { showLyrics: true },
  party: { videoOn: false },
}
export interface Settings {
  portraitLayout: keyof typeof PORTRAIT_LAYOUTS
  landscapeLayout: keyof typeof LANDSCAPE_LAYOUTS
  portraitLayoutVersion: number
  /** Layout: follow the window, or force landscape / portrait. */
  orientation: 'auto' | 'landscape' | 'portrait'
  /** Keep the screen from sleeping while Rave is open. */
  keepAwake: boolean
  /** Hide buttons and the mouse pointer after a few seconds without movement. */
  autoHide: boolean
  /** Go full screen on the first click or key press after the page opens (browsers allow no more). */
  autoFullscreen: boolean
  /** Volume for «Rave PC», 0–100. */
  volume: number
  /** Let this page be a Spotify speaker («Rave PC»). */
  player: boolean
  /** Lyrics on/off (the «Tekst» button). */
  showLyrics: boolean
  /** Lyrics style, as in the app (swipe or ←/→ to change). */
  lyricsStyle: LyricsStyle
  /** Lyrics on frosted glass (true) or open without a box. Double-click the lyrics to switch. */
  lyricsGlass: boolean
  /** Lyrics sync in ms per kind of device (the phone lags differently than this PC). */
  lyricsOffsets: Record<string, number>
  /** Silent music video behind everything (the «Video» button). */
  videoOn: boolean
  /** Party mode (5 taps on the cover, or the Party button). */
  party: boolean
  /** Where Party listens: the PC's sound (screen sharing), this tab, or a microphone. */
  partySource: 'system' | 'tab' | 'mic'
  /** Vibe slider per genre, as the app's «styrke_<GENRE>»; missing = Auto. */
  partyStrength: Record<string, number>
  /** Koko the dancing ghost in Party (off by default, as in the app). */
  koko: boolean
  /** Party-innstillinger (lysbølger, risting, strobe, hvite blink) per nøkkel i rave-core; mangler = 1× (som før). */
  partyFx: Record<string, number>
  /** Calm Party: no strobe or white flashes (ring, particles and shake stay). */
  noFlash: boolean
  /** «AI-trener» åpnes av seg selv når Analyse slås på. */
  trainerAuto: boolean
  /** Sekunder før knappetrykket en del regnes å ha startet (reaksjonstid), 0–3. */
  trainerReaction: number
  /** Size of the lyrics text in % (80–150); the buttons under the lyrics keep their size. */
  lyricsScale: number
  /** How dark the background behind the text is, 0–100 (50 = the original look). */
  dim: number
  /** Seconds before the mouse pointer hides (3, 6 or 10); the buttons stay half that after the mouse leaves. */
  hideAfter: number
  /** «Ren visning»: only the cover and the visuals (title, buttons and lyrics hidden). Key H. Not saved. */
  clean: boolean
  /** The clock on/off (without «Mine oppsett»; an active layout decides it itself). */
  clock: boolean
  /** Where the clock stands, as the app's «Klokke» (top left / centre / right). */
  clockCorner: 'tl' | 'tc' | 'tr'
  /** The clock's size, as the app's «Størrelse på klokka». */
  clockSize: keyof typeof CLOCK_SIZES
  /** The «NESTE» card's size, 0.5–3 (1 = as before), as the app's «NESTE-kort». */
  nextCardSize: number
  /** The lyrics style last used in each layout («p:poster», «l:party» …), restored when switching. */
  lyricsStyleByLayout: Record<string, LyricsStyle>
}

/** Same sizes as the app's ClockSize (RaveActivity.kt). */
export const CLOCK_SIZES = { small: { label: 'Liten', factor: 1 }, medium: { label: 'Medium', factor: 1.4 }, large: { label: 'Stor', factor: 1.9 } } as const
export const CLOCK_CORNERS = { tl: 'Øverst til venstre', tc: 'Øverst i midten', tr: 'Øverst til høyre' } as const
/** Same limits as the app's NEXT_CARD_MIN/MAX/STEP. */
export const NEXT_CARD = { min: 0.5, max: 3, step: 0.1 } as const

export const LYRICS_STYLES = [
  { id: 'scroll', label: 'Myk rulling' },
  { id: 'words', label: 'Ord for ord' },
  { id: 'karaoke', label: 'Karaoke-fyll' },
  { id: 'big', label: 'Én stor linje' },
  { id: 'bass', label: 'Bass-puls' },
] as const
export type LyricsStyle = typeof LYRICS_STYLES[number]['id']

const KEY = 'rave.settings'
export const DEFAULTS: Settings = {
  portraitLayoutVersion: 1, portraitLayout: 'poster', landscapeLayout: 'standard', orientation: 'auto', keepAwake: true, autoHide: true, autoFullscreen: false, volume: 80, player: true,
  showLyrics: true, lyricsStyle: 'scroll', lyricsGlass: true, lyricsOffsets: {}, videoOn: true,
  party: false, partySource: 'system', partyStrength: {}, partyFx: {}, koko: false, noFlash: false, trainerAuto: true, trainerReaction: 1, lyricsScale: 100, dim: 50, hideAfter: 3, clean: false, clock: false, clockCorner: 'tl', clockSize: 'small', nextCardSize: 1, lyricsStyleByLayout: {},
}

function read(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    const saved = JSON.parse(raw) as Partial<Settings>
    const next = { ...DEFAULTS, ...saved }
    next.clean = false
    // Party-innstillinger: bare endelige tall; noe ødelagt lagret gir standard (1×) i stedet for krasj.
    const fx: unknown = saved.partyFx
    next.partyFx = fx && typeof fx === 'object' && !Array.isArray(fx)
      ? Object.fromEntries(Object.entries(fx).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)))
      : {}
    // Klokke og NESTE-kort: noe ukjent eller ødelagt lagret gir standard.
    if (!Object.hasOwn(CLOCK_CORNERS, next.clockCorner)) next.clockCorner = DEFAULTS.clockCorner
    if (!Object.hasOwn(CLOCK_SIZES, next.clockSize)) next.clockSize = DEFAULTS.clockSize
    next.nextCardSize = typeof next.nextCardSize === 'number' && Number.isFinite(next.nextCardSize)
      ? Math.min(NEXT_CARD.max, Math.max(NEXT_CARD.min, next.nextCardSize)) : DEFAULTS.nextCardSize
    if (saved.portraitLayoutVersion !== 1) {
      if (!saved.portraitLayout || saved.portraitLayout === 'original') next.portraitLayout = 'poster'
      next.portraitLayoutVersion = 1
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* keep settings in memory */ }
    }
    return next
  } catch { return DEFAULTS }
}

export function useSettings(): [Settings, (change: Partial<Settings>) => void] {
  const [settings, setSettings] = useState<Settings>(read)

  useEffect(() => {
    // Another tab changed the settings; «Ren visning» belongs to this tab and stays as it is.
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setSettings(prev => ({ ...read(), clean: prev.clean })) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((change: Partial<Settings>) => {
    setSettings(prev => {
      const layout = change.portraitLayout ?? change.landscapeLayout
      const preset = layout ? LAYOUT_PRESETS[layout] ?? {} : {}
      const next = { ...prev, ...preset, ...change }
      // «Ren visning» is not saved: after a reload Rave always starts with everything showing.
      const { clean: _clean, ...saved } = next
      try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* private mode: keep in memory */ }
      return next
    })
  }, [])

  return [settings, update]
}
