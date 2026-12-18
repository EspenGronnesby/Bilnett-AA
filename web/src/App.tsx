import { lazy, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CLIENT_ID, handleCallback, isLoggedIn, login, needsNewPermissions } from './spotify/auth'
import { useNowPlaying, type NowPlaying as Now } from './spotify/nowPlaying'
import { rememberSong, type QueueSong } from './spotify/queue'
import type { Track } from './spotify/playback'
import { LyricsPanel, ModeButtons } from './lyrics/LyricsPanel'
import { useLyrics } from './lyrics/useLyrics'
import { useVocalStartSync } from './lyrics/useVocalStartSync'
import { CLOCK_SIZES, useSettings } from './settings'
import { appliedPreset, setAppliedPreset, settingsFromLook } from './ui/presetLook'
import { accentOf, css, useCoverColors, useSmoothColors, type Rgb } from './ui/colors'
import { ColorWave, useCoverFlight } from './ui/SongSwap'
import { useVideos } from './video/useVideos'
import { VideoLayer } from './video/VideoLayer'
import { Controls, SongProgress, playerProblemText } from './ui/Controls'
import { useLayoutPreset } from './ui/useLayoutPreset'
import { useScreen } from './ui/scale'
import { LydTest } from './party/LydTest'
import { useFullscreen } from './ui/useFullscreen'
import { useIdle } from './ui/useIdle'
import { useTripleTap } from './ui/useTripleTap'
import { useWakeLock } from './ui/useWakeLock'
import { useReducedMotion } from './ui/useReducedMotion'
import { useShortcut } from './ui/useShortcut'
import { Clock } from './ui/Clock'
import { ShortcutsSheet } from './ui/Shortcuts'
import { PartyBanner, PartyCoverFx, PartyGrain, PartyParticles, PartyScene, PartyShaker } from './party/PartyLayers'
import { usePartyFx } from './party/PartySettings'
import { useParty, type Party } from './party/useParty'
import { useAnalysis } from './party/analysis'
import { TrackChange } from './party/TrackChange'
import { Koko } from './party/Koko'
import { DeferredPanel } from './ui/DeferredPanel'
import { useZone, ZoneLinger } from './ui/useZone'

const Trainer = lazy(() => import('./party/Trainer').then(m => ({ default: m.Trainer })))

const Music = lazy(() => import('./ui/Music').then(m => ({ default: m.Music })))
const Playlist = lazy(() => import('./ui/Playlist').then(m => ({ default: m.Playlist })))
const SettingsSheet = lazy(() => import('./ui/Settings').then(m => ({ default: m.SettingsSheet })))

export default function App() {
  const [ready, setReady] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  // Finish the Spotify login first if we just came back from it.
  useEffect(() => {
    handleCallback().then(err => { setLoginError(err); setReady(true) })
  }, [])

  // Party step P0: /?lydtest checks whether the page can hear the music (works on the live site).
  if (new URLSearchParams(location.search).has('lydtest')) return <LydTestScreen />
  // Dev only: /?demo shows a made-up song, to check the layout without logging in.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('demo')) return <NowPlaying demo />
  if (!CLIENT_ID) {
    return <Message title="Mangler Spotify-nøkkel" text="Legg inn VITE_SPOTIFY_CLIENT_ID i web/.env.local og start på nytt." />
  }
  if (!ready) return <div className="screen" />
  if (!isLoggedIn()) {
    return <Login error={loginError ?? (needsNewPermissions() ? 'Rave trenger ny tilgang for å kunne spille musikk. Logg inn én gang til.' : null)} />
  }
  return <NowPlaying />
}

function LydTestScreen() {
  useScreen()
  return <LydTest />
}

function Login({ error }: { error: string | null }) {
  useScreen()
  return (
    <div className="screen center">
      <div className="stack">
        <h1 className="title">Rave</h1>
        {error && <p className="muted">{error}</p>}
        <button className="pill" onClick={() => login()}>Logg inn med Spotify</button>
      </div>
    </div>
  )
}

function Message({ title, text, action }: { title: string; text: string; action?: { label: string; run: () => void } }) {
  useScreen()
  return <MessageBody title={title} text={text} action={action} />
}

function MessageBody({ title, text, action }: { title: string; text: string; action?: { label: string; run: () => void } }) {
  return (
    <div className="center fill">
      <div className="stack">
        <h1 className="title">{title}</h1>
        <p className="muted">{text}</p>
        {action && <button className="pill" onClick={action.run}>{action.label}</button>}
      </div>
    </div>
  )
}

const DEMO_COVER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='1' y2='1'%3E%3Cstop stop-color='%23ff3d7f'/%3E%3Cstop offset='1' stop-color='%23402aff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='10' height='10' fill='url(%23g)'/%3E%3C/svg%3E"
const DEMO_COVER_2 = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='1' y2='1'%3E%3Cstop stop-color='%23ffd23d'/%3E%3Cstop offset='1' stop-color='%2300b386'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='10' height='10' fill='url(%23g)'/%3E%3C/svg%3E"
const noop = () => {}
const DEMO: Now = {
  source: 'remote',
  status: 'playing',
  // ?song=hard → a hardstyle track (Party tests), else a well-known pop song with lyrics.
  track: new URLSearchParams(location.search).get('song') === 'hard'
    ? { id: 'demo-hard', title: 'Nothing Like The Oldschool', artist: 'D-Sturb, Sefa', album: '', coverUrl: DEMO_COVER, durationMs: 240_000, kind: 'track' }
    : { id: 'demo', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', coverUrl: DEMO_COVER, durationMs: 200_040, kind: 'track' },
  device: { id: 'phone', name: 'Pixel 9', type: 'Smartphone', volume: 70, supportsVolume: true },
  // Starts a minute into the song (or ?at=<seconds>) and runs in real time.
  positionMs: (() => { const t0 = performance.now(); const at = Number(new URLSearchParams(location.search).get('at') ?? 60) * 1000; return () => at + performance.now() - t0 })(),
  controls: { toggle: noop, next: noop, previous: noop, seek: noop, setVolume: noop, playHere: noop, unlock: noop },
  playerReady: true,
  raveDeviceId: null,
  playerProblem: null,
  otherTab: false,
}

/** Dev only: /?demo&cycle=<s> changes song every s seconds (each starts s seconds before its end), to watch the song change. */
function useDemoCycle(base: Now, seconds: number | null): Now {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!seconds) return
    const timer = window.setInterval(() => setCount(n => n + 1), seconds * 1000)
    return () => clearInterval(timer)
  }, [seconds])
  const [now] = useState(() => new Map<number, Now>())
  if (!seconds || !base.track) return base
  const cached = now.get(count)
  if (cached) return cached
  const songs = [base.track, { id: 'demo-2', title: 'Levels', artist: 'Avicii', album: '', coverUrl: DEMO_COVER_2, durationMs: 200_000, kind: 'track' as const }]
  const track = songs[count % 2], upcoming = songs[(count + 1) % 2]
  const t0 = performance.now()
  const result: Now = { ...base, track, nextSong: upcoming, queue: [{ ...upcoming, isNext: true }], positionMs: () => track.durationMs - seconds * 1000 + performance.now() - t0 }
  now.clear(); now.set(count, result)
  return result
}

function NowPlaying({ demo = false }: { demo?: boolean }) {
  const [stored, updateSettings] = useSettings()
  // Demo only: ?style=karaoke etc. picks the lyrics style for screenshots.
  const demoStyle = demo ? new URLSearchParams(location.search).get('style') : null
  const demoParams = demo ? new URLSearchParams(location.search) : null
  const preset = useLayoutPreset()
  // Oppsett v2: et oppsett som tas i bruk, kopierer innstillingene sine inn én gang (siden kan alt justeres fritt).
  const presetId = preset?.id ?? null
  useEffect(() => {
    if (demo) return
    const before = appliedPreset()
    if (before === presetId) return
    setAppliedPreset(presetId)
    if (before === undefined) return          // første gang etter oppdateringen: innstillingene står som de er
    if (preset?.look) updateSettings(settingsFromLook(preset.look))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetId])
  const { wide, scale: dp } = useScreen(stored.orientation, stored.nextCardSize)
  const variant = wide ? preset?.landscape : preset?.portrait
  const settings = {
    ...stored,
    ...(preset && variant ? { portraitLayout: preset.portrait.base, landscapeLayout: preset.landscape.base,
      clock: variant.showClock, lyricsScale: variant.lyrics } : {}),
    ...(demoStyle ? { lyricsStyle: demoStyle as typeof stored.lyricsStyle } : {}),
    // Demo only: ?party turns Party on with made-up sound, ?novideo hides the video.
    ...(demoParams?.has('party') ? { party: true } : {}),
    ...(demoParams?.has('novideo') ? { videoOn: false } : {}),
  }
  const live = useNowPlaying(!demo, settings.player, settings.volume, volume => updateSettings({ volume }))
  const demoNow = useDemoCycle(DEMO, demo ? Number(demoParams?.get('cycle')) || null : null)
  const now = demo ? demoNow : live
  const { status, track } = now
  const [fullscreen, toggleFullscreen] = useFullscreen(settings.autoFullscreen)
  const [musicOpen, setMusicOpen] = useState(() => !demo && location.hash === '#min-musikk')
  useEffect(() => {
    if (musicOpen && location.hash === '#min-musikk') history.replaceState(null, '', location.pathname + location.search)
  }, [musicOpen])
  useShortcut(['m'], () => setMusicOpen(true), !demo)
  const [playlistOpen, setPlaylistOpen] = useState(false)
  const recent = useRef<QueueSong[]>([])
  useEffect(() => {
    if (status === 'loggedOut') recent.current = []
    else if (track && status === 'playing' && (recent.current[0]?.id !== track.id || recent.current[0]?.kind !== track.kind))
      recent.current = rememberSong(recent.current, track)
  }, [status, track])
  useShortcut(['q'], () => setPlaylistOpen(true), !!track)
  const [settingsOpen, setSettingsOpen] = useState(() => demo && (demoParams!.has('settings') || demoParams!.has('partyfx')))
  useWakeLock(settings.keepAwake)
  // The mouse pointer hides after 3 s still; the buttons only show over their own area.
  const idle = useIdle(settings.autoHide && !settingsOpen && !playlistOpen && !musicOpen, settings.hideAfter * 1000)
  // Tre raske trykk viser Tekst/Video-knappene på skjermen, som i bilappen.
  const [mediaShown] = useTripleTap(!settingsOpen && !playlistOpen && !musicOpen)
  const autoHide = settings.autoHide && !settingsOpen && !playlistOpen && !musicOpen
  const problem = playerProblemText(now)
  const lyrics = useLyrics(track)
  // Keep the «Tekst» preference for the next track, but release the space after the notice.
  const [dismissedLyrics, setDismissedLyrics] = useState('')
  useEffect(() => {
    setDismissedLyrics('')
    if (!settings.showLyrics || lyrics.state !== 'none') return
    const timer = window.setTimeout(() => setDismissedLyrics(lyrics.key), 3600)
    return () => clearTimeout(timer)
  }, [settings.showLyrics, lyrics.key, lyrics.state])
  const artwork = useArtworkSwap(track?.coverUrl ?? null)
  // The next song's cover is fetched ahead, so the swap starts the moment the song changes.
  usePreloadImage(now.nextSong?.coverUrl ?? null)
  const reduceMotion = useReducedMotion()
  const newColors = useCoverColors(artwork.current)
  const coverColors = useSmoothColors(newColors, reduceMotion)
  const flight = useCoverFlight(artwork.current, artwork.previous, reduceMotion)
  const accent = accentOf(coverColors)
  const videos = useVideos(track, status === 'playing', settings.videoOn)
  const showVideo = settings.videoOn && videos.current !== null && videos.shown
  // Party: the volume that drives it (Rave PC's own, or the playing device's), as the phone volume in the app.
  const partyVolume = (now.device?.volume ?? (now.source === 'local' ? settings.volume : 100)) / 100
  const party = useParty({
    enabled: settings.party, source: settings.partySource, playing: status === 'playing', track,
    positionMs: now.positionMs, volume: partyVolume,
    setEnabled: on => updateSettings({ party: on }),
    setSource: kind => updateSettings({ partySource: kind }),
    demoSound: demo,
    calm: reduceMotion,
    trainerAuto: settings.trainerAuto, trainerReaction: settings.trainerReaction,
  })
  usePartyFx(party.engine, settings.partyFx, partyFx => updateSettings({ partyFx }))
  const deviceType = now.device?.type ?? 'Computer'
  const offsetMs = settings.lyricsOffsets[deviceType] ?? 0
  const automaticLyricsOffset = useVocalStartSync(track?.id ?? null, lyrics, party, status === 'playing', now.positionMs, offsetMs)
  const trainer = useAnalysis()
  const zoneHeight = useZoneHeight()
  const dockHeight = useDockHeight()
  // Each layout remembers its lyrics style: saved when it changes, restored when the layout changes
  // (choosing another layout or turning the screen).
  const layoutKey = wide ? `l:${settings.landscapeLayout}` : `p:${settings.portraitLayout}`
  const updateFromLyrics = (change: Partial<typeof settings>) => updateSettings(change.lyricsStyle && !change.lyricsStyleByLayout
    ? { ...change, lyricsStyleByLayout: { ...settings.lyricsStyleByLayout, [layoutKey]: change.lyricsStyle } }
    : change)
  useEffect(() => {
    const saved = settings.lyricsStyleByLayout[layoutKey]
    if (saved && saved !== settings.lyricsStyle) updateSettings({ lyricsStyle: saved })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey])
  const [keysOpen, setKeysOpen] = useState(false)
  useShortcut(['?'], () => setKeysOpen(true))
  // «Ren visning»: H switches it, Esc leaves it.
  useShortcut(['h'], () => updateSettings({ clean: !settings.clean }))
  useShortcut(['Escape'], () => updateSettings({ clean: false }), settings.clean)
  // The troubleshooting box (browser, full screen, sound) only with /?debug.
  const [debug] = useState(() => new URLSearchParams(location.search).has('debug'))
  const [fullscreenError, setFullscreenError] = useState('')
  useEffect(() => {
    const onError = (e: Event) => setFullscreenError((e as CustomEvent<string>).detail)
    window.addEventListener('rave-fullscreen-error', onError)
    return () => window.removeEventListener('rave-fullscreen-error', onError)
  }, [])
  // Demo only: let automated tests read the engine (window.__raveParty).
  if (demo) (window as unknown as { __raveParty?: unknown }).__raveParty = party.engine
  const hasCover = !!track?.coverUrl

  const mediaControls = <ModeButtons settings={settings} update={updateSettings} deviceType={now.device?.type ?? 'Computer'}
    hasLyrics={lyrics.state === 'ok' && lyrics.lines.length > 0}>
    <button className={settings.videoOn ? 'chip on' : 'chip'} aria-pressed={settings.videoOn} onClick={() => updateSettings({ videoOn: !settings.videoOn })}>Video</button>
    {settings.videoOn && videos.current && videos.clips.length > 1 && <button className="chip" onClick={videos.next}>Neste video · {videos.index + 1}/{videos.clips.length}</button>}
  </ModeButtons>

  if (status === 'loggedOut') return <Login error="Innloggingen gikk ut. Logg inn igjen." />
  if (status === 'loading') return <div className="screen" />

  // Everything below shares the settings button and sheet.
  const shell = (content: ReactNode, cover: string | null = null) => (
    <ZoneLinger.Provider value={Math.max(1_500, settings.hideAfter * 500)}>
    <div className={`screen${wide ? ` landscape-${settings.landscapeLayout}` : ` portrait-${settings.portraitLayout}`}${idle ? ' idle' : ''}${autoHide ? ' autohide' : ''}${settings.clean ? ' clean' : ''}${settings.clock ? ' with-clock' : ''}`}
      data-custom={variant ? 'true' : undefined} data-clock={variant ? variant.corner : settings.clock ? settings.clockCorner : undefined}
      style={{ '--cover-factor': (variant?.cover ?? 100) / 100, '--title-unit': `${dp * (variant?.title ?? 100) / 100}px`,
        '--clock-unit': `${dp * (variant ? variant.clock / 100 : CLOCK_SIZES[settings.clockSize].factor)}px`, '--section-a': `${variant?.split ?? 50}fr`,
        '--section-b': `${100 - (variant?.split ?? 50)}fr`, '--section-share': `${variant?.split ?? 50}%`, '--split': (variant?.split ?? 50) / 100,'--u-page' : `${dp}px`, '--u-lyrics': `${dp * settings.lyricsScale / 100}px`, '--lyrics-scale': settings.lyricsScale / 100, '--dim': settings.dim / 50 } as CSSProperties}>
      <Backdrop url={cover} outgoingUrl={artwork.previous} colors={coverColors} covered={showVideo} party={party.on} />
      <ColorWave swapKey={artwork.current} colors={newColors} off={reduceMotion} calm={!party.on} />
      {party.on && <PartyScene party={party} palette={coverColors} hasCover={hasCover} />}
      {settings.videoOn && videos.current && (
        <VideoLayer key={videos.current.url} url={videos.current.url} playing={status === 'playing'}
          visible={videos.shown} onFrame={videos.onFrame} onFail={videos.onFail} />
      )}
      {/* Dark veil over the video so cover, lyrics and buttons stay readable (as in the app). */}
      {showVideo && <div className="veil" aria-hidden />}
      {party.on && <PartyParticles party={party} palette={coverColors} hasCover={hasCover} volume={partyVolume} video={showVideo} dp={dp} />}
      {party.on && <PartyShaker party={party} dp={dp} />}
      {party.on && (settings.koko || demoParams?.has('koko')) && <Koko party={party} playing={status === 'playing'} volume={partyVolume} dp={dp} quick={!!demoParams?.has('koko')} />}
      {party.on && <PartyGrain />}
      {/* «NESTE» card in every mode (Espen 2026-12-02); the afterglow wash stays Party's. */}
      <TrackChange now={now} color={css(accent)} party={party.on} energetic={party.engine.dropOn && !reduceMotion} remoteQueue={!demo && !playlistOpen && !musicOpen} />
      {content}
      {flight.node}
      <PartyBanner party={party} />
      {settings.clock && <Clock />}
      {settingsOpen && debug && <details style={{ position: 'fixed', bottom: 8, left: 8, zIndex: 20, background: '#111', maxWidth: '90vw' }}><summary>Feilsøking</summary>
        <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify({ browser: navigator.userAgent, fullscreen: !!document.fullscreenElement, window: [innerWidth, innerHeight], screen: [screen.width, screen.height], audio: party.listening?.diagnostics(), error: party.error, fullscreenError }, null, 2)}</pre>
      </details>}
      {fullscreenError && <div className="banner" style={{ zIndex: 8, background: '#111', padding: 12 }}>Fullskjerm ble avvist. Prøv F11 i Chrome. <button onClick={() => setFullscreenError('')}>Lukk</button></div>}
      {mediaShown && !settingsOpen && <div className="media-overlay">{mediaControls}</div>}
      <Zone className="corner-zone">
      <div className="corner-buttons">
      <button className="icon-pill small-icon" aria-label="Innstillinger" title="Innstillinger" onClick={() => setSettingsOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d={GEAR} /></svg>
      </button>
      {!demo && <button className="icon-pill small-icon" aria-label="Min musikk" title="Min musikk (M)" onClick={() => setMusicOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 3v12.2a3.5 3.5 0 1 0 2 3.2V8l9-2v7.2a3.5 3.5 0 1 0 2 3.2V1zM2 4h2v11H2z" /></svg>
      </button>}
      {track && <button className="icon-pill small-icon" aria-label="Kø og historikk" title="Kø og historikk (Q)" onClick={() => setPlaylistOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M3 5h18v2H3zm0 6h11v2H3zm0 6h9v2H3zm13-6 6 4.5-6 4.5z" /></svg>
      </button>}
      <button data-fullscreen className="icon-pill small-icon" aria-label={fullscreen ? 'Avslutt fullskjerm' : 'Åpne fullskjerm'}
        title={fullscreen ? 'Avslutt fullskjerm' : 'Åpne fullskjerm'} aria-pressed={fullscreen} onClick={toggleFullscreen}>
        <svg viewBox="0 0 24 24" aria-hidden><path d={fullscreen ? EXIT_FULL : ENTER_FULL} /></svg>
      </button>
      </div>
      </Zone>
      {musicOpen && <DeferredPanel onClose={() => setMusicOpen(false)}>
        <Music device={now.device?.id ?? now.raveDeviceId} close={() => setMusicOpen(false)} />
      </DeferredPanel>}
      {playlistOpen && <DeferredPanel onClose={() => setPlaylistOpen(false)}>
        <Playlist now={now} demo={demo} recent={recent.current} onClose={() => setPlaylistOpen(false)} />
      </DeferredPanel>}
      {keysOpen && <ShortcutsSheet onClose={() => setKeysOpen(false)} />}
      {party.on && trainer.trainerOpen && (
        <DeferredPanel onClose={() => trainer.closeTrainer()}>
          <Trainer party={party} title={track?.title ?? ''} artist={track?.artist ?? ''} playing={status === 'playing'} positionMs={now.positionMs}
            durationMs={track?.durationMs ?? -1} seek={now.controls.seek} next={now.controls.next} togglePlay={now.controls.toggle}
            reaction={settings.trainerReaction} setReaction={trainerReaction => updateSettings({ trainerReaction })}
            onClose={() => trainer.closeTrainer()} cover={track?.coverUrl ?? null} />
        </DeferredPanel>
      )}
      {settingsOpen && (
        <DeferredPanel onClose={() => setSettingsOpen(false)}>
          <SettingsSheet now={now} settings={settings} baseSettings={stored} presetName={preset?.name} update={updateFromLyrics} wide={wide} party={party} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen}
            initialParty={!!demoParams?.has('partyfx')} mediaControls={mediaControls}
            onClose={() => setSettingsOpen(false)} />
        </DeferredPanel>
      )}
    </div>
    </ZoneLinger.Provider>
  )

  if (status === 'error' && !track) {
    return shell(<MessageBody title="Får ikke kontakt med Spotify" text="Sjekk nettet." action={{ label: 'Prøv igjen', run: () => location.reload() }} />)
  }
  if (!track || status === 'idle') {
    return shell(now.playerReady
      ? <MessageBody title="Spill noe i Spotify" text="Velg «Rave PC» i Spotify, eller trykk Spill her." action={{ label: 'Spill her', run: now.controls.playHere }} />
      : <MessageBody title="Spill noe i Spotify" text={problem ?? 'Rave viser det som spilles på PC-en eller telefonen.'} />)
  }

  const lyricsOn = settings.showLyrics && track.kind === 'track' && lyrics.key !== dismissedLyrics
  // «Bass-puls» and the word hits follow the music while Party listens (as the app's lyricsPulse).
  const pulse = () => (party.on ? Math.max(party.engine.kick, party.engine.bass * 0.6) : 0)
  const panel = (align: 'center' | 'start') => (
    <LyricsPanel key={lyrics.key} playing={status === 'playing'} lyrics={lyrics} positionMs={now.positionMs} offsetMs={offsetMs + automaticLyricsOffset} settings={settings}
      update={updateFromLyrics} accent={accent} pulse={pulse} align={align} />
  )
  const cover = (
    <Cover url={artwork.current} outgoingUrl={artwork.previous} party={party} flying={flight.flying}
      fx={party.on && <PartyCoverFx party={party} palette={coverColors} hasCover={hasCover} dp={dp} />} />
  )

  return shell(
    <>
      {wide && settings.landscapeLayout === 'party' ? (
        // Landscape Party-scene: title | the cover, big, in the middle of the screen | lyrics.
        <main data-layout="party" className={lyricsOn ? 'stage wide with-lyrics' : 'stage wide'}>
          <section className="side side-info">
            <Info track={track} compact={false} />
            {problem && <p className="notice">{problem}</p>}
          </section>
          <section className="party-center">{cover}</section>
          <section className="side side-lyrics">{lyricsOn && panel('start')}</section>
        </main>
      ) : wide ? (
        // Landscape: cover with title and buttons; lyrics in a panel on the right (as in the car).
        // Tekstfokus: narrow left column; Filmvisning: no cover, the video behind.
        <main data-layout={settings.landscapeLayout} className={lyricsOn ? 'stage wide split' : 'stage wide'}>
          <HeroColumn autoHide={autoHide} clean={settings.clean}
            top={<>{settings.landscapeLayout !== 'cinema' && cover}<Info track={track} compact /></>}
            rest={problem && <p className="notice hideable">{problem}</p>} />
          {lyricsOn && panel('start')}
        </main>
      ) : (
        // Portrait: cover on top (smaller with lyrics), title, lyrics filling the middle, buttons.
        <main ref={zoneHeight} data-layout={settings.portraitLayout} className={lyricsOn ? 'stage tall with-lyrics' : 'stage tall'}>
          <section className="hero">
            {settings.portraitLayout !== 'cinema' && cover}
            <Info track={track} compact={false} />
          </section>
          {lyricsOn && panel('center')}
          <Zone className="hero">
            {problem && <p className="notice hideable">{problem}</p>}
          </Zone>
        </main>
      )}
      <div ref={dockHeight} className="dock">
        <Zone className="dock-zone">
          <div className="hideable dock-controls"><Controls now={now} />{settings.progress && !playlistOpen && <SongProgress key={track?.id} now={now} />}</div>
        </Zone>
      </div>
      {now.playerProblem === 'autoplay' && (
        <button className="pill banner" onClick={now.controls.unlock}>Trykk for å starte lyden</button>
      )}
    </>,
    artwork.current,
  )
}

// Material «fullscreen» / «fullscreen_exit» icons (Apache-2.0).
// Party icon: a speaker with sound waves.
const ENTER_FULL = 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zm-3-12v2h3v3h2V5h-5z'
const EXIT_FULL = 'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z'
const GEAR = 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z' // Material «settings» icon (Apache-2.0)

/**
 * The background, as in the app: the blurred, dimmed album cover drifting slowly (Ken Burns,
 * 32 s round), three soft lights in the cover's colours drifting on their own paths, and a
 * vignette. All CSS animation, so it costs next to nothing to draw.
 */
function Backdrop({ url, outgoingUrl, colors, covered, party }: { url: string | null; outgoingUrl: string | null; colors: Rgb[]; covered: boolean; party: boolean }) {
  // Under a playing video the background can't be seen: stop its animations (saves the GPU).
  return (
    <div className={`backdrop${url || outgoingUrl ? ' with-cover' : ''}${covered ? ' covered' : ''}${party ? ' party' : ''}`} data-shake="overscan" aria-hidden>
      {url && <div className="backdrop-art"><img src={url} alt="" /></div>}
      {outgoingUrl && <div className="backdrop-art outgoing" key={outgoingUrl}><img src={outgoingUrl} alt="" /></div>}
      <div className="lights">
        {colors.slice(0, 3).map((c, i) => (
          // Same phase offset per light as the app (a = t + i·2.1 over a 32 s round).
          <div key={i} className="light-x" style={{ animationDelay: `${-(i * 2.1) / (2 * Math.PI) * 32}s` }}>
            <div className="light-y" style={{ animationDelay: `${-(i * 2.1 * 1.3) / (2 * Math.PI) * 32}s` }}>
              <div className="light" style={{ background: `radial-gradient(closest-side, ${css(c, 0.45)}, transparent)` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Cover({ url, outgoingUrl, party, fx, flying = false }: { url: string | null; outgoingUrl: string | null; party?: Party; fx?: ReactNode; flying?: boolean }) {
  // 5 quick taps on the cover switch Party on/off, as in the app.
  const taps = useRef({ count: 0, first: 0 })
  const tap = () => {
    if (!party) return
    const t = performance.now(), s = taps.current
    if (t - s.first > 1_500) { s.first = t; s.count = 0 }
    if (++s.count >= 5) { s.count = 0; party.toggle() }
  }
  return (
    <div className="cover-wrap" data-party-cover data-shake={party?.on ? '' : undefined} onClick={tap}>
      {fx}
      <div className={flying ? 'cover flying' : 'cover'}>
        {url ? <img key={url} className={outgoingUrl ? 'cover-arriving' : undefined} src={url} alt="" /> : <div className="cover-empty">♪</div>}
        {outgoingUrl && <img className="cover-outgoing" key={outgoingUrl} src={outgoingUrl} alt="" />}
      </div>
    </div>
  )
}

/** Fetch an image ahead into the browser's cache (the next song's cover). */
function usePreloadImage(url: string | null) {
  useEffect(() => {
    if (!url) return
    const image = new Image()
    image.decoding = 'async'
    image.src = url
  }, [url])
}

/** --swap-wide-ms in styles.css + 200 ms: then the old cover and background are fully faded out. */
const SWAP_DONE_MS = 1_100

/** Keep the old artwork visible until the next image is loaded, then blend the two. */
function useArtworkSwap(url: string | null) {
  const [artwork, setArtwork] = useState<{ current: string | null; previous: string | null }>({ current: url, previous: null })
  useEffect(() => {
    if (artwork.current === url) return
    let cancelled = false
    const show = () => { if (!cancelled) setArtwork(old => old.current === url ? old : { current: url, previous: old.current }) }
    if (!url) show()
    else {
      const image = new Image()
      image.onload = show
      image.onerror = show
      image.src = url
    }
    return () => { cancelled = true }
  }, [url, artwork.current])
  useEffect(() => {
    if (!artwork.previous) return
    const previous = artwork.previous
    // The longest swap animation (the background, --swap-wide-ms) plus a little margin.
    const timer = window.setTimeout(() => setArtwork(old => old.previous === previous ? { ...old, previous: null } : old), SWAP_DONE_MS)
    return () => clearTimeout(timer)
  }, [artwork.previous])
  return artwork
}

/**
 * Portrait: keeps the height of the button area (--zone-h, <main>'s last child) and of the title
 * (--info-h) on <main>, so the cover can shrink when they need the room instead of the lyrics
 * or the buttons ending up underneath it.
 */
function useZoneHeight() {
  const stop = useRef<(() => void) | null>(null)
  return useCallback((main: HTMLElement | null) => {
    stop.current?.()
    stop.current = null
    const zone = main?.lastElementChild as HTMLElement | null
    const hero = main?.firstElementChild as HTMLElement | null
    if (!main || !zone || !hero) return
    // The title is a new element for every song (key = track id): follow the current one.
    let info: HTMLElement | null = null
    const measure = () => {
      main.style.setProperty('--zone-h', `${zone.offsetHeight}px`)
      const now = hero.querySelector<HTMLElement>('.info')
      if (now !== info) {
        if (info) sizes.unobserve(info)
        if (now) sizes.observe(now)
        info = now
      }
      if (info) main.style.setProperty('--info-h', `${info.offsetHeight}px`)
    }
    const sizes = new ResizeObserver(measure)
    const swaps = new MutationObserver(measure)
    sizes.observe(zone)
    swaps.observe(hero, { childList: true, subtree: true })
    measure()
    stop.current = () => { sizes.disconnect(); swaps.disconnect() }
  }, [])
}

/**
 * The bottom bar's height as --dock-h on .screen (its parent), so every layout keeps that room free.
 * Also whether its buttons reach the bottom-right corner (data-dock-corner): only then does the «NESTE» card
 * stand above the bar; otherwise it sits low in the corner, as in the app (Espen 2026-12-07: «plassert veldig feil»).
 */
function useDockHeight() {
  const observer = useRef<ResizeObserver | null>(null)
  return useCallback((dock: HTMLElement | null) => {
    observer.current?.disconnect()
    observer.current = null
    const screen = dock?.parentElement
    if (!dock || !screen) return
    const measure = () => {
      screen.style.setProperty('--dock-h', `${dock.offsetHeight}px`)
      const root = getComputedStyle(document.documentElement)
      const u = parseFloat(root.getPropertyValue('--u')) || 1, cu = parseFloat(root.getPropertyValue('--cu')) || 1
      const right = Math.max(0, ...[...dock.querySelectorAll('button, input, select, a')]
        .map(e => e.getBoundingClientRect()).filter(r => r.width > 0).map(r => r.right))
      const cardLeft = screen.clientWidth - 16 * u - 150 * cu - 12 * u   // the card's left edge, with a little air
      screen.dataset.dockCorner = right > cardLeft ? 'busy' : 'free'
    }
    observer.current = new ResizeObserver(measure)
    observer.current.observe(dock)
    observer.current.observe(screen)
  }, [])
}

/** An area whose buttons only show while the mouse is over it (see useZone). */
function Zone({ className, children }: { className: string; children: ReactNode }) {
  const [awake, zone] = useZone()
  return <section className={`${className} zone${awake ? ' awake' : ''}`} {...zone}>{children}</section>
}

/**
 * Landscape cover column. When the buttons hide (mouse still), cover and title glide down by half
 * the buttons' height, so they sit centred next to the lyrics; they glide back when the mouse moves.
 * (Espen asked for this, 2026-11-18.)
 */
function HeroColumn({ autoHide, clean, top, rest }: { autoHide: boolean; clean: boolean; top: ReactNode; rest: ReactNode }) {
  const [awake, zone] = useZone()
  const restRef = useRef<HTMLDivElement>(null)
  const [restHeight, setRestHeight] = useState(0)
  useEffect(() => {
    const el = restRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setRestHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The gap between the two parts counts too (it disappears with the buttons).
  const gap = restRef.current ? parseFloat(getComputedStyle(restRef.current.parentElement!).rowGap) || 0 : 0
  // Nothing under the cover (Party off, no notice): nothing to make room for, so no glide either.
  const normal = autoHide && !awake && restHeight > 0 ? (restHeight + gap) / 2 : 0
  // «Ren visning» keeps the cover exactly where it was when it was switched on: it doesn't glide
  // when H is pressed, nor when the mouse passes.
  const frozen = useRef<number | null>(null)
  if (!clean) frozen.current = null
  else if (frozen.current === null) frozen.current = normal
  const shift = clean ? frozen.current ?? normal : normal
  return (
    <section className={awake ? 'hero zone awake' : 'hero zone'} {...zone}
      style={{ '--rest-h': `${restHeight}px` } as CSSProperties}>
      <div className="hero-top" style={{ transform: shift ? `translateY(${shift}px)` : undefined }}>{top}</div>
      <div className="hero-rest" ref={restRef}>{rest}</div>
    </section>
  )
}

/** The first song since the page opened gets no intro; each song change gets it once (as in the app). */
let introPlayedFor: string | null = null
/** The old title fades out this fast before the new one fades in (--swap-ms in total, as the cover). */
const TITLE_OUT_MS = 220

function Info({ track, compact }: { track: Track; compact: boolean }) {
  // New song: the old title and artist fade out quickly, then the new ones fade in and glide up (artist a
  // moment later). Re-showing the same song (turning the screen, switching layout) does not play it again.
  const [shown, setShown] = useState(track)
  const [phase, setPhase] = useState<'still' | 'out' | 'in'>(() => introPlayedFor !== null && track.id !== introPlayedFor ? 'in' : 'still')
  useEffect(() => { introPlayedFor = shown.id }, [shown.id])
  // Compared by value: the playing song arrives as a new object on many renders.
  const latest = useRef(track)
  latest.current = track
  useEffect(() => {
    if (track.id === shown.id) {
      if (track.title !== shown.title || track.artist !== shown.artist) setShown(latest.current)
      return
    }
    setPhase('out')
    const timer = window.setTimeout(() => { setShown(latest.current); setPhase('in') }, TITLE_OUT_MS)
    return () => clearTimeout(timer)
  }, [track.id, track.title, track.artist, shown])
  const motion = phase === 'in' ? ' intro' : phase === 'out' ? ' outro' : ''
  return (
    <div className={compact ? 'info compact' : 'info'}>
      <h1 key={shown.id} className={'song' + motion}>{shown.title}</h1>
      {shown.artist && <p key={shown.id + '|artist'} className={'artist' + motion + (phase === 'in' ? ' late' : '')}>{shown.artist}</p>}
    </div>
  )
}
