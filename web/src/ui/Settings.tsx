import { whileVisible } from './whileVisible'
import { updateNow, useNewVersion } from './useNewVersion'
import { DeviceControls } from './Controls'
import type { Party } from '../party/useParty'
import { PartyControls } from '../party/PartyLayers'
import { PartyLevelPicker } from '../party/PartySettings'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getDevices, getMe, transfer, type DeviceInfo, type Me } from '../spotify/api'
import { logout } from '../spotify/auth'
import type { NowPlaying } from '../spotify/nowPlaying'
import { ShortcutList } from './Shortcuts'
import { cloudSync, type SyncDevice, type SyncView } from '../party/cloudSync'
import { Qr } from './Qr'
import { saveAsNewPreset, saveLookToActive } from './presetLook'
import { CLOCK_CORNERS, CLOCK_SIZES, DEFAULTS, LYRICS_STYLES, LANDSCAPE_LAYOUTS, NEXT_CARD, PORTRAIT_LAYOUTS, type Settings as SettingsData } from '../settings'

// Settings sheet, as in Timetracker: a short overview (icon, title, current value, ›). A row swaps the
// content of the same sheet to that part, with «‹ Innstillinger» back — never a sheet on top of a sheet.
// Opens over a dark scrim (fade only); Esc goes back, and closes from the overview.

interface Props {
  now: NowPlaying
  baseSettings: SettingsData
  /** Name of the active «Mine oppsett» layout, which then decides layout, clock and text size. */
  presetName?: string
  settings: SettingsData
  update: (change: Partial<SettingsData>) => void
  /** The screen is laid out in landscape now (to name the layout in use). */
  wide: boolean
  party: Party
  initialParty: boolean
  mediaControls: ReactNode
  fullscreen: boolean
  toggleFullscreen: () => void
  onClose: () => void
}

type Section = 'layouts' | 'party' | 'account' | 'screen' | 'look' | 'keys' | 'sync'
const TITLES: Record<Section, string> = { layouts: 'Mine oppsett', party: 'Party', account: 'Konto og enhet', screen: 'Skjerm', look: 'Utseende', keys: 'Hurtigtaster', sync: 'Deling' }
// Material icons (Apache-2.0), 24 × 24: person, desktop, palette, keyboard.
const ICONS: Record<Section, string> = {
  layouts: 'M3 4h18v16H3zm2 2v12h6V6zm8 0v12h6V6z',
  party: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z',
  account: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  screen: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z',
  look: 'M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z',
  // Material «sync» (Apache-2.0).
  sync: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
  keys: 'M20 5H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z',
}
const ORIENTATION_LABEL: Record<SettingsData['orientation'], string> = { auto: 'Automatisk', landscape: 'Liggende', portrait: 'Stående' }

export function SettingsSheet({ now, settings, baseSettings, presetName, update, wide, party, initialParty, mediaControls, fullscreen, toggleFullscreen, onClose }: Props) {
  const [section, setSection] = useState<Section | null>(initialParty ? 'party' : null)
  const [me, setMe] = useState<Me | null | undefined>(undefined)
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let stopped = false
    getMe().then(m => { if (!stopped) setMe(m) }).catch(() => { if (!stopped) setMe(null) })
    return () => { stopped = true }
  }, [])

  useEffect(() => {
    const trigger = document.activeElement
    sheet.current?.focus({ preventScroll: true })
    return () => { if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true }) }
  }, [])

  const open = (next: Section | null) => {
    setSection(next)
    sheet.current?.scrollTo({ top: 0 })
    // The row/back button that had focus disappears: keep keyboard focus in the sheet.
    sheet.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && sheet.current) {
        const nodes = [...sheet.current.querySelectorAll<HTMLElement>(
          'button, input, select, textarea, a[href], summary, iframe, [tabindex]'
        )].filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length)
        const index = nodes.indexOf(document.activeElement as HTMLElement)
        if (nodes.length && (index < 0 || (e.shiftKey ? index === 0 : index === nodes.length - 1))) {
          e.preventDefault()
          nodes[e.shiftKey ? nodes.length - 1 : 0].focus()
        }
        return
      }
      if (e.key !== 'Escape') return
      // In an open drop-down Esc only closes the list.
      if (e.target instanceof HTMLElement && e.target.closest('select')) return
      if (section) open(section === 'layouts' ? 'screen' : null)
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    // Esc inside the Mine oppsett editor (an iframe) arrives as a message from it.
    const onMessage = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === 'rave-preset-escape' && section === 'layouts') open('screen')
    }
    window.addEventListener('message', onMessage)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('message', onMessage) }
  }, [onClose, section])

  return (
    <div className="scrim" onClick={onClose}>
      <div ref={sheet} tabIndex={-1} className="sheet settings-sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={e => e.stopPropagation()}>
        <div className="sheet-head settings-head">
          {section && <button className="text-button sheet-back" aria-label={section === 'layouts' ? 'Tilbake til Skjerm' : 'Tilbake til Innstillinger'}
            onClick={() => open(section === 'layouts' ? 'screen' : null)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>}
          <h2 id="settings-title">{section ? TITLES[section] : 'Innstillinger'}</h2>
          <button className="text-button done" onClick={onClose}>Ferdig</button>
        </div>
        {section === null && <>
          <Overview settings={settings} me={me} wide={wide} onOpen={open} />
          <UpdateRow />
          <Reset settings={settings} update={update} />
        </>}
        {section === 'account' && <Account now={now} me={me} settings={settings} update={update} />}
        {section === 'layouts' && <iframe className="preset-editor" title="Rediger oppsett" src={'/oppsett/index.html?' + new URLSearchParams({
          landscape: baseSettings.landscapeLayout, portrait: baseSettings.portraitLayout, side: wide ? 'landscape' : 'portrait',
          clock: String(baseSettings.clock), lyrics: String(baseSettings.lyricsScale),
        })} />}
        {section === 'screen' && <><div className="card">
          <NavRow section="layouts" value={presetName ?? ''} onOpen={open} />
          <SavePreset settings={baseSettings} presetName={presetName} />
          <button data-fullscreen className="row choice" onClick={toggleFullscreen}>{fullscreen ? 'Avslutt fullskjerm' : 'Åpne fullskjerm'}</button>
          <Toggle label="Ren visning" on={settings.clean} onChange={clean => update({ clean })} />
        </div>{presetName && <PresetNote name={presetName} />}<Screen settings={settings} update={update} /></>}
        {section === 'look' && <><section className="group"><h3>Tekst og video</h3>{mediaControls}</section>{presetName && <PresetNote name={presetName} />}<Look settings={settings} update={update} /></>}
        {section === 'party' && <section className="group">
          <div className="card" data-audio-choice><Toggle label="Party-modus" on={party.on} onChange={() => party.toggle()} /></div>
          <div className="card"><PartyLevelPicker engine={party.engine} values={settings.partyFx} onChange={partyFx => update({ partyFx })} /></div>
          <div className="card">
        <Toggle label="Koko, det dansende spøkelset i Party" on={settings.koko} onChange={koko => update({ koko })} />
          </div>
          {party.on && <>
            <h3>Lyd</h3>
            <PartyControls party={party} onTrainer={onClose} />
          </>}
        </section>}
        {section === 'keys' && <section className="group"><ShortcutList /></section>}
        {section === 'sync' && <Sync />}
      </div>
    </div>
  )
}

function Overview({ settings, me, wide, onOpen }: Pick<Props, 'settings' | 'wide'> & { me: Me | null | undefined; onOpen: (s: Section) => void }) {
  const landscape = settings.orientation === 'landscape' || (settings.orientation === 'auto' && wide)
  const layout = landscape ? LANDSCAPE_LAYOUTS[settings.landscapeLayout] : PORTRAIT_LAYOUTS[settings.portraitLayout]
  return (
    <>
      <section className="group">
        <div className="card">
          <NavRow section="account" value={me === undefined ? '' : me?.name || 'Spotify'} onOpen={onOpen} />
          <div className="divider" />
          <NavRow section="screen" value={`${ORIENTATION_LABEL[settings.orientation]} · ${layout}`} onOpen={onOpen} />
          <div className="divider" />
          <NavRow section="party" value={settings.party ? 'På' : 'Av'} onOpen={onOpen} />
          <div className="divider" />
          <NavRow section="look" value={`Tekst ${settings.lyricsScale} % · Bakgrunn ${settings.dim} %`} onOpen={onOpen} />
        </div>
      </section>
      <section className="group">
        <div className="card">
          <NavRow section="sync" value={syncLabel(useSyncView())} onOpen={onOpen} />
          <div className="divider" />
          <NavRow section="keys" value="" onOpen={onOpen} />
        </div>
      </section>
    </>
  )
}

function useSyncView(): SyncView {
  const [v, setV] = useState(cloudSync.view)
  useEffect(() => cloudSync.subscribe(() => setV(cloudSync.view())), [])
  return v
}
const syncLabel = (v: SyncView) => (v.kind === 'off' ? 'Av' : v.kind === 'ok' ? 'Delt' : 'Stoppet')
const clock = (t: number) => new Date(t).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })

/**
 * Sangkartene delt med de andre enhetene. To veier inn: koblingskode fra Mac-en (kobling.mjs ny) eller lenke fra en annen enhet,
 * eller «Start deling» på en egen Rave (hemmeligheten fra Deploy-skjemaet). Den som startet, legger til og stenger enheter.
 */
function Sync() {
  const v = useSyncView()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  if (v.kind === 'off') {
    const connect = async () => {
      setBusy(true)
      const link = code.indexOf('#koble=')
      if (link >= 0) {
        const r = await cloudSync.join(code.slice(link + '#koble='.length))
        setMsg(r === 'ok' ? null : r === 'brukt' ? 'Lenken er brukt eller utløpt. Lag en ny.' : r === 'feil' ? 'Lenken hører ikke til denne Rave-siden.' : 'Fikk ikke kontakt. Prøv igjen.')
      } else setMsg((await cloudSync.connect(code)) ? null : 'Koden stemmer ikke. Lim inn hele.')
      setBusy(false)
    }
    const start = async () => {
      setBusy(true)
      const r = await cloudSync.startOwn(secret)
      setMsg(r === 'ok' ? null : r === 'feil' ? 'Hemmeligheten stemmer ikke, eller den mangler i Vercel.' : r === 'startet' ? 'Delingen er startet fra før. Koble til med en lenke fra den enheten.' : 'Fikk ikke kontakt. Prøv igjen.')
      if (r === 'ok') setSecret('')
      setBusy(false)
    }
    return (
      <section className="group">
        <div className="card">
          <form className="row sync-row" onSubmit={e => { e.preventDefault(); void connect() }}>
            <input className="grow sync-code" value={code} onChange={e => { setCode(e.target.value); setMsg(null) }}
              placeholder="Koblingskode eller lenke" aria-label="Koblingskode eller lenke" autoComplete="off" spellCheck={false} />
            <button className="text-button" disabled={!code.trim() || busy}>Koble til</button>
          </form>
          <div className="divider" />
          {!starting ? <button className="row choice" onClick={() => { setStarting(true); setMsg(null) }}>Start deling på denne Rave</button> : (
            <form className="row sync-row" onSubmit={e => { e.preventDefault(); void start() }}>
              <input className="grow sync-code" type="password" value={secret} onChange={e => { setSecret(e.target.value); setMsg(null) }}
                placeholder="RAVE_SYNC_SECRET" aria-label="Hemmeligheten fra Vercel" autoComplete="off" spellCheck={false} autoFocus />
              <button className="text-button" disabled={!secret.trim() || busy}>Start</button>
            </form>
          )}
        </div>
        {msg && <p className="group-hint">{msg}</p>}
      </section>
    )
  }
  return (
    <>
      <section className="group">
        <div className="card">
          <div className="row">
            <span className="grow">{v.kind === 'ok' ? 'Sangkartene deles' : v.message}</span>
            {v.kind === 'ok' && v.at && <span className="nav-value">{clock(v.at)}</span>}
          </div>
          <div className="divider" />
          {cloudSync.isAdmin() && <><CopyRow label="Kopier administratorkode" text={() => cloudSync.code() ?? ''} /><div className="divider" /></>}
          <Disconnect />
        </div>
        {cloudSync.isAdmin() && <p className="group-hint">Ta vare på administratorkoden i en passordbehandler. Lim den inn under Deling for å styre delingen fra en annen nettleser.</p>}
      </section>
      {cloudSync.isAdmin() && <SyncDevices />}
    </>
  )
}

function CopyRow({ label, text }: { label: string; text: () => string }) {
  const [copied, setCopied] = useState(false)
  return <button className="row choice" onClick={() => { void navigator.clipboard.writeText(text()); setCopied(true) }}>{copied ? 'Kopiert' : label}</button>
}

/** Den som styrer delingen, må bekrefte: uten administratorkoden kan ingen legge til eller stenge enheter mer. */
function Disconnect() {
  const [asking, setAsking] = useState(false)
  if (!asking || !cloudSync.isAdmin()) return (
    <button className="row choice" onClick={() => (cloudSync.isAdmin() ? setAsking(true) : cloudSync.disconnect())}>Koble fra denne nettleseren</button>
  )
  return (
    <div className="row confirm">
      <span className="grow">Kopierte du administratorkoden?</span>
      <button className="text-button" onClick={() => setAsking(false)}>Avbryt</button>
      <button className="text-button danger" onClick={() => cloudSync.disconnect()}>Koble fra</button>
    </div>
  )
}

/** Administrator: lenke/QR for en ny enhet, og enhetene med «Steng». */
function SyncDevices() {
  const [invite, setInvite] = useState<{ link: string; exp: number } | null>(null)
  const [devices, setDevices] = useState<SyncDevice[] | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const refresh = () => { void cloudSync.devices().then(setDevices) }
  useEffect(refresh, [])
  // Lenken er brukt eller utløpt etter 15 min: ta den bort og se om en ny enhet har kommet til.
  useEffect(() => {
    if (!invite) return
    const t = window.setTimeout(() => { setInvite(null); refresh() }, Math.max(0, invite.exp - Date.now()))
    return () => window.clearTimeout(t)
  }, [invite])
  const add = async () => {
    setMsg(null); setCopied(false)
    const r = await cloudSync.invite()
    if (r) setInvite(r); else setMsg('Fikk ikke laget lenke. Prøv igjen.')
  }
  const toggle = async (d: SyncDevice) => {
    if (await cloudSync.setClosed(d.id, !d.closed)) refresh(); else setMsg('Fikk ikke kontakt. Prøv igjen.')
  }
  return (
    <section className="group">
      <h3>Enheter</h3>
      <div className="card">
        {!invite ? <button className="row choice" onClick={add}>Legg til enhet</button> : (
          <>
            <div className="row invite"><Qr text={invite.link} label="QR-kode for ny enhet" /></div>
            <div className="divider" />
            <button className="row choice" onClick={() => { void navigator.clipboard.writeText(invite.link); setCopied(true) }}>
              <span className="grow">{copied ? 'Kopiert' : 'Kopier lenke'}</span>
              <span className="nav-value">til {clock(invite.exp)}</span>
            </button>
            <div className="divider" />
            <button className="row choice" onClick={() => { setInvite(null); refresh() }}>Ferdig</button>
          </>
        )}
        {devices?.map(d => (
          <div key={d.id}>
            <div className="divider" />
            <div className={`row${d.closed ? ' muted-row' : ''}`}>
              <span className="grow">{d.name}</span>
              <span className="nav-value">{d.at}</span>
              <button className={`text-button${d.closed ? '' : ' danger'}`} onClick={() => toggle(d)}>{d.closed ? 'Åpne' : 'Steng'}</button>
            </div>
          </div>
        ))}
      </div>
      {invite && <p className="group-hint">Lenken gir tilgang til sangkartene. Bruk den selv, og send den bare privat.</p>}
      {msg && <p className="group-hint">{msg}</p>}
    </section>
  )
}

/** One row of the overview: grey icon box, title, current value, ›. */
function NavRow({ section, value, onOpen }: { section: Section; value: string; onOpen: (s: Section) => void }) {
  return (
    <button className="row choice nav-row" onClick={() => onOpen(section)}>
      <span className="nav-icon" aria-hidden><svg viewBox="0 0 24 24"><path d={ICONS[section]} /></svg></span>
      <span className="grow">{TITLES[section]}</span>
      {value && <span className="nav-value">{value}</span>}
      <span className="nav-chevron" aria-hidden>›</span>
    </button>
  )
}

function Account({ now, me, settings, update }: Pick<Props, 'now' | 'settings' | 'update'> & { me: Me | null | undefined }) {
  const [devices, setDevices] = useState<DeviceInfo[] | null>(null)

  const [movingTo, setMovingTo] = useState<string | null>(null)
  const [transferFailed, setTransferFailed] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  useEffect(() => {
    let stopped = false
    let busy = false
    const load = async () => {
      if (busy) return
      busy = true
      try {
        const list = await getDevices()
        if (!stopped) { setDevices(list); setLoadFailed(false) }
      } catch {
        if (!stopped) setLoadFailed(true)
      } finally {
        busy = false
      }
    }
    const stop = whileVisible(load, 5000)
    return () => { stopped = true; stop() }
  }, [])

  const choose = async (d: DeviceInfo) => {
    if (d.active || movingTo) return
    setTransferFailed(false)
    setMovingTo(d.id)
    try {
      const moved = d.id === now.raveDeviceId ? await now.controls.playHere() : (await transfer(d.id, true)).ok
      if (!moved) { setTransferFailed(true); return }
      setDevices(list => list?.map(x => ({ ...x, active: x.id === d.id })) ?? null)
    } catch {
      setTransferFailed(true)
    } finally {
      setMovingTo(null)
    }
  }

  return (
    <section className="group">
      <div className="card">
        <div className="row">
          {me?.imageUrl ? <img className="avatar" src={me.imageUrl} alt="" /> : <div className="avatar" />}
          <span className="grow">{me === undefined ? 'Henter …' : me?.name || 'Spotify-konto'}</span>
          <button className="text-button" onClick={() => { logout(); location.reload() }}>Logg ut</button>
        </div>
        <div className="divider" />
        <DeviceControls now={now} />
        {loadFailed && <div role="status" className="row muted-row">Fikk ikke hentet enheter fra Spotify. Prøver igjen om litt.</div>}
        {!loadFailed && devices === null && <div className="row muted-row">Henter enheter …</div>}
        {!loadFailed && devices?.length === 0 && <div className="row muted-row">Ingen enheter. Åpne Spotify på telefonen eller PC-en.</div>}
        {transferFailed && <div role="alert" className="row">Kunne ikke bytte enhet. Åpne Spotify på enheten og prøv igjen.</div>}
        {devices?.map(d => (
          <button key={d.id} className={d.active ? 'row choice selected' : 'row choice'} onClick={() => choose(d)} disabled={d.restricted || movingTo !== null} aria-pressed={d.active}>
            <span className="grow">{d.id === now.raveDeviceId ? `${d.name} (denne siden)` : d.name}</span>
            <span className="kind">{movingTo === d.id ? 'Kobler til …' : deviceKind(d.type)}</span>
            <span className="check" aria-hidden>{d.active ? '✓' : ''}</span>
          </button>
        ))}
        <div className="divider" />
        <Toggle label="La denne siden spille musikk (Rave PC)" on={settings.player} onChange={player => update({ player })} />
      </div>
    </section>
  )
}

/**
 * Oppsett v2: ta innstillingene slik de er nå (tekst, video, mørkere bakgrunn, Koko, Party-effekter) med inn i det aktive
 * oppsettet, eller lag et nytt oppsett av dem. Navnet endres under Mine oppsett → Rediger.
 */
function SavePreset({ settings, presetName }: { settings: SettingsData; presetName?: string }) {
  const [done, setDone] = useState<string | null>(null)
  useEffect(() => {
    if (!done) return
    const t = window.setTimeout(() => setDone(null), 2_500)
    return () => clearTimeout(t)
  }, [done])
  return <>
    {presetName && <><div className="divider" />
      <button className="row choice" onClick={() => setDone(saveLookToActive(settings) ? `Lagret i «${presetName}»` : 'Fant ikke oppsettet')}>
        <span className="grow">{done ?? `Lagre innstillingene i «${presetName}»`}</span>
      </button></>}
    <div className="divider" />
    <button className="row choice" onClick={() => setDone(`Lagret som «${saveAsNewPreset(settings)}»`)}>
      <span className="grow">{presetName ? 'Lagre som nytt oppsett' : done ?? 'Lagre som nytt oppsett'}</span>
    </button>
  </>
}

/** With a layout of your own active, its values win: say so instead of letting the controls look broken. */
function PresetNote({ name }: { name: string }) {
  return <p className="hint preset-note">«{name}» styrer oppsett, klokke og tekststørrelse. Velg «Bruk grunnoppsett» under Mine oppsett for å endre dem her.</p>
}

function Screen({ settings, update }: Pick<Props, 'settings' | 'update'>) {
  const options: { value: SettingsData['orientation']; label: string }[] = [
    { value: 'auto', label: 'Automatisk' },
    { value: 'landscape', label: 'Liggende' },
    { value: 'portrait', label: 'Stående' },
  ]
  return (
    <section className="group">
      <div className="card">
        <div className="row">
          <span className="grow">Retning</span>
          <div className="segmented" role="radiogroup" aria-label="Retning">
            {options.map(o => (
              <button key={o.value} role="radio" aria-checked={settings.orientation === o.value}
                className={settings.orientation === o.value ? 'seg selected' : 'seg'}
                onClick={() => update({ orientation: o.value })}>{o.label}</button>
            ))}
          </div>
        </div>
        <div className="divider" />
        <div className="row"><span className="grow">Stående oppsett</span>
          <select aria-label="Stående oppsett" value={settings.portraitLayout} onChange={e => { update({ portraitLayout: e.target.value as SettingsData['portraitLayout'] }); e.currentTarget.blur() }}>
            {Object.entries(PORTRAIT_LAYOUTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="divider" />
        <div className="row"><span className="grow">Liggende oppsett</span>
          <select aria-label="Liggende oppsett" value={settings.landscapeLayout} onChange={e => { update({ landscapeLayout: e.target.value as SettingsData['landscapeLayout'] }); e.currentTarget.blur() }}>
            {Object.entries(LANDSCAPE_LAYOUTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="divider" />
        <Toggle label="Fullskjerm automatisk (ved første klikk eller tast)" on={settings.autoFullscreen} onChange={autoFullscreen => update({ autoFullscreen })} />
        <div className="divider" />
        <Toggle label="Hold skjermen våken" on={settings.keepAwake} onChange={keepAwake => update({ keepAwake })} />
        <div className="divider" />
        <Toggle label="Tidslinje (hvor langt sangen har kommet)" on={settings.progress} onChange={progress => update({ progress })} />
        <div className="divider" />
        <Toggle label="Vis knappene bare når musa er over dem" on={settings.autoHide} onChange={autoHide => update({ autoHide })} />
        <div className="divider" />
        <div className={settings.autoHide ? 'row' : 'row disabled'}><span className="grow">Skjul knapper og musepeker etter</span>
          <select aria-label="Skjul knapper og musepeker etter" value={settings.hideAfter} disabled={!settings.autoHide}
            onChange={e => { update({ hideAfter: Number(e.target.value) }); e.currentTarget.blur() }}>
            {[3, 6, 10].map(s => <option key={s} value={s}>{s} sekunder</option>)}
          </select>
        </div>
      </div>
    </section>
  )
}

function Look({ settings, update }: Pick<Props, 'settings' | 'update'>) {
  return (
    <section className="group">
      <div className="card">
        <label className="row"><span className="grow">Tekststil</span>
          <select value={settings.lyricsStyle} onChange={e => update({ lyricsStyle: e.target.value as SettingsData['lyricsStyle'] })}>
            {LYRICS_STYLES.map(style => <option key={style.id} value={style.id}>{style.label}</option>)}
          </select>
        </label>
        <Slider label="Tekststørrelse" value={settings.lyricsScale} min={80} max={150} step={5}
          format={v => `${v} %`} onChange={lyricsScale => update({ lyricsScale })} />
        <div className="divider" />
        <Slider label="Mørkere bakgrunn" value={settings.dim} min={0} max={100} step={5}
          format={v => `${v} %`} onChange={dim => update({ dim })} />
        <div className="divider" />
        <label className="row"><span className="grow">Klokke</span>
          <select value={settings.clock ? settings.clockCorner : 'off'} onChange={e => {
            const v = e.target.value
            update(v === 'off' ? { clock: false } : { clock: true, clockCorner: v as SettingsData['clockCorner'] })
            e.currentTarget.blur()
          }}>
            <option value="off">Av</option>
            {Object.entries(CLOCK_CORNERS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {settings.clock && <>
          <div className="divider" />
          <label className="row"><span className="grow">Størrelse på klokka</span>
            <select value={settings.clockSize} onChange={e => { update({ clockSize: e.target.value as SettingsData['clockSize'] }); e.currentTarget.blur() }}>
              {Object.entries(CLOCK_SIZES).map(([id, size]) => <option key={id} value={id}>{size.label}</option>)}
            </select>
          </label>
        </>}
        <div className="divider" />
        <Slider label="NESTE-kort" value={Math.round(settings.nextCardSize * 100)} min={NEXT_CARD.min * 100} max={NEXT_CARD.max * 100} step={NEXT_CARD.step * 100}
          format={v => `${v} %`} onChange={v => update({ nextCardSize: v / 100 })} />

      </div>
    </section>
  )
}

/** Everything back to the defaults, except the lyrics sync per device (measured for each device). */
/** «Oppdater Rave»: henter den nyeste versjonen (den installerte appen har ingen last-på-nytt-knapp). */
function UpdateRow() {
  const newer = useNewVersion()
  return (
    <section className="group">
      <div className="card">
        <button className="row choice" onClick={updateNow}>
          <span className="grow">Oppdater Rave</span>
          <span className={newer ? 'update-state newer' : 'update-state'}>{newer ? 'Ny versjon' : 'Nyeste'}</span>
        </button>
      </div>
    </section>
  )
}

function Reset({ settings, update }: Pick<Props, 'settings' | 'update'>) {
  const [asking, setAsking] = useState(false)
  return (
    <section className="group">
      <div className="card">
        {asking
          ? <div className="row confirm">
              <span className="grow">Er du sikker? Alle valg settes tilbake.</span>
              <button className="text-button" onClick={() => setAsking(false)}>Avbryt</button>
              <button className="text-button danger" onClick={() => { update({ ...DEFAULTS, lyricsOffsets: settings.lyricsOffsets }); setAsking(false) }}>Ja</button>
            </div>
          : <button className="row choice danger" onClick={() => setAsking(true)}><span className="grow">Tilbakestill innstillinger</span></button>}
      </div>
    </section>
  )
}

function Slider({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number
  format: (value: number) => string; onChange: (value: number) => void
}) {
  return (
    <label className="row slider">
      <span className="grow">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={e => onChange(Number(e.currentTarget.value))} />
      <span className="slider-value">{format(value)}</span>
    </label>
  )
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button className="row choice" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="grow">{label}</span>
      <span className={on ? 'switch on' : 'switch'} aria-hidden><span /></span>
    </button>
  )
}

function deviceKind(type: string): string {
  switch (type.toLowerCase()) {
    case 'computer': return 'PC'
    case 'smartphone': return 'Telefon'
    case 'speaker': return 'Høyttaler'
    case 'tv': return 'TV'
    case 'automobile': return 'Bil'
    case 'tablet': return 'Nettbrett'
    default: return type
  }
}
