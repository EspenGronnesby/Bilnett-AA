import { useEffect, useRef, useState } from 'react'
import { spotifyFetch } from '../spotify/api'
import { hasLibraryAccess, login } from '../spotify/auth'
import { genres, mixPage, parseMusic, pinnedPage, playBody, searchPath, type MusicItem, type MusicPage } from '../spotify/music'
import './playlist.css'
import './music.css'

const tiles = {
  Favoritter: 'M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z',
  Spillelister: 'M3 5h18M3 11h10M3 17h8m5-6 6 4.5-6 4.5z',
  Sjangre: 'M3 10v4m5-9v14m5-17v20m5-16v12m4-9v6',
  Oppdag: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 17l3-7 7-3-3 7Z',
  Historikk: 'M3 10a9 9 0 1 1 1 7M2 5v6h6m4-4v6l4 2',
  Søk: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
}
const periods = {short_term:'4 uker', medium_term:'6 mnd.', long_term:'1 år', saved:'Likte'}
const kinds = {track:'Låter', artist:'Artister', album:'Album'}
const pinKey = 'rave.music.pins'
function readPins(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(pinKey) ?? '[]')
    return Array.isArray(ids) ? ids.filter(i => typeof i === 'string') : []
  } catch { return [] }
}

let waitUntil = 0
async function call(path: string, init: RequestInit) {
  if (Date.now() < waitUntil) throw Error('Spotify ber oss vente. Prøv igjen senere.')
  const res = await spotifyFetch(path, init)
  if (res.status === 429) {
    waitUntil = Date.now() + (Number(res.headers.get('Retry-After')) || 30) * 1000
    throw Error('Spotify ber oss vente. Prøv igjen senere.')
  }
  if (res.status === 404) throw Error(init.method === 'PUT' ? 'Start Spotify på en enhet først.' : 'Spotify deler ikke låtene i denne listen.')
  if (res.status === 403) throw Error(init.method === 'PUT' ? 'Sjekk Spotify Premium og avspillingsenheten.' : 'Spotify gir ikke tilgang til dette innholdet.')
  if (!res.ok) throw Error('Spotify kunne ikke fullføre. Prøv igjen.')
  return res
}

export function Music({ device, close }: { device?: string | null; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [section, setSection] = useState('')
  const [genre, setGenre] = useState('')
  const [ratio, setRatio] = useState(0)
  const [period, setPeriod] = useState('short_term')
  const [kind, setKind] = useState('track')
  const [query, setQuery] = useState('')
  const [list, setList] = useState<MusicItem | null>(null)
  const [source, setSource] = useState<MusicItem | null>(null)
  const [pick, setPick] = useState(false)
  const [pins, setPins] = useState(readPins)
  const [offset, setOffset] = useState(0)
  const [page, setPage] = useState<MusicPage>({items:[]})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [sending, setSending] = useState(false)
  const [playError, setPlayError] = useState('')
  const cache = useRef(new Map<string, MusicPage>())
  const allowed = hasLibraryAccess()
  const mix = !pick && (!!genre || section === 'Oppdag')
  const title = pick ? 'Velg grunnliste' : list?.name || genre || section || 'Min musikk'
  const path = pick ? '/me/playlists' : list ? '/playlists/' + list.id + '/items' :
    section === 'Spillelister' ? '/me/playlists' : mix ? 'mix' :
    section === 'Favoritter' ? period === 'saved' ? '/me/tracks' : '/me/top/tracks?time_range=' + period :
    section === 'Historikk' ? '/me/player/recently-played' :
    section === 'Søk' && query ? searchPath(query, kind) : ''
  function reset() {
    setPage({items:[]}); setOffset(0); setError(''); setPlayError('')
  }
  function back() {
    reset()
    if (pick) setPick(false)
    else if (list) setList(null)
    else if (genre) { setGenre(''); setSource(null) }
    else { setSection(''); setQuery(''); setSource(null) }
  }
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    if (!allowed || !path) return
    const controller = new AbortController()
    const signal = controller.signal
    async function read(route: string, from = mix ? 0 : offset): Promise<MusicPage> {
      const url = route + (route.includes('?') ? '&' : '?') + (route.startsWith('/me/player/recently') ? 'limit=50' :
        'limit=' + (route.startsWith('/search') ? 10 : 50) + '&offset=' + from)
      const cached = cache.current.get(url)
      if (cached) return cached
      const res = await call(url, {signal})
      const result = parseMusic(await res.json(), from)
      signal.throwIfAborted()
      if (cache.current.size >= 20) cache.current.delete(cache.current.keys().next().value!)
      cache.current.set(url, result)
      return result
    }
    setBusy(true)
    setError('')
    const load = mix ? mixPage(genre, ratio, source, read) :
      path === '/me/playlists' && !offset ? pinnedPage(readPins(), from => read(path, from)) : read(path)
    load.then(next => {
      if (!signal.aborted) setPage(old => offset ? { ...next, items: [...old.items, ...next.items] } : next)
    }).catch(e => {
      if (!signal.aborted) setError(e instanceof TypeError ? 'Sjekk nettforbindelsen.' : e.message)
    }).finally(() => { if (!signal.aborted) setBusy(false) })
    return () => controller.abort()
  }, [allowed, path, mix, genre, ratio, source, offset, retry])

  function pin(id: string) {
    const next = pins.includes(id) ? pins.filter(i => i !== id) : [...pins,id]
    setPins(next)
    try { localStorage.setItem(pinKey, JSON.stringify(next)) } catch { setPlayError('Kunne ikke huske festede lister.') }
  }
  async function play(item: MusicItem) {
    if (sending) return
    setSending(true); setPlayError('')
    try {
      await call('/me/player/play' + (device ? '?device_id=' + encodeURIComponent(device) : ''),
        { method:'PUT', body:JSON.stringify(playBody(item, page.items, list)) })
      close()
    } catch (e) { setPlayError(e instanceof Error && !(e instanceof TypeError) ? e.message : 'Sjekk nettforbindelsen.') }
    finally { setSending(false) }
  }
  const rows = path === '/me/playlists' ? [...page.items].sort((a,b) => Number(pins.includes(b.id)) - Number(pins.includes(a.id))) : page.items
  const options = mix ? { 0: genre && !source ? 'Treff' : 'Kjente', 20:'20 % nytt', 50:'50 % nytt', 100:'Årets' } :
    section === 'Favoritter' ? periods : section === 'Søk' ? kinds : {}
  const value = mix ? String(ratio) : section === 'Søk' ? kind : period
  return <dialog className="playlist music" role="dialog" ref={dialog} aria-label="Min musikk" onCancel={close}
    onClick={e => { if (e.target === e.currentTarget) close() }}>
    <section>
      <header>{section && <button aria-label="Tilbake" onClick={back}>←</button>}<h2>{title}</h2><button onClick={close}>Ferdig</button></header>
      {!allowed ? <div className="pl-empty"><p>Gi Rave tilgang til spillelister, topplåter, historikk og likte sanger.</p>
        <button onClick={() => void login(true)}>Koble til Spotify</button></div> :
      !section || (section === 'Sjangre' && !genre) ?
        <div className="music-grid">{Object.keys(section ? genres : tiles).map(label =>
          <button key={label} onClick={() => {
            reset()
            if (section) setGenre(label)
            else { setSection(label); setRatio(label === 'Oppdag' ? 50 : 0) }
          }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={section ? tiles.Sjangre : tiles[label as keyof typeof tiles]} /></svg>
            {label}
          </button>)}</div> :
        <>
          {section === 'Søk' && <form onSubmit={e => {
            e.preventDefault()
            const next = String(new FormData(e.currentTarget).get('q') ?? '').trim()
            if (next !== query) { reset(); setQuery(next) } else if (error) setRetry(n => n + 1)
          }}><input type="search" name="q" aria-label="Søk i Spotify" maxLength={100} placeholder="Søk i Spotify" autoFocus />
            <button>Søk</button></form>}
          {!!Object.keys(options).length && <div className="pl-options">{Object.entries(options).map(([id,label]) =>
            <button key={id} aria-pressed={value === id} onClick={() => {
              if (id === value) return
              reset()
              if (mix) setRatio(Number(id))
              else if (section === 'Søk') setKind(id)
              else setPeriod(id)
            }}>{label}</button>)}</div>}
          {mix && ratio !== 100 && <button className="music-source" onClick={() => { reset(); if (source) setSource(null); else setPick(true) }}>
            {source ? source.name + ' · Fjern' : (genre ? 'Sjangersøk' : 'Topplåter fra 4 uker') + ' · Velg liste'}</button>}
          {list && <button className="music-source" onClick={() => void play(list)}>Spill hele listen</button>}
          {playError && <p role="alert">{playError}</p>}
          {error && <div className="pl-message" role="alert">{error}<button onClick={() => setRetry(n => n + 1)}>Prøv igjen</button></div>}
          {!!path && !rows.length && !error && !page.next && <p className="pl-empty">{busy ? 'Henter fra Spotify …' :
            mix ? 'For få ulike låter. Prøv en annen liste eller andel.' : 'Ingen treff.'}</p>}
          <ol className="pl-rows" key={path + ratio}>{rows.map((song,i) =>
            <li key={song.id + i}>
              <button className="music-row" disabled={sending} onClick={() => {
                if (pick) { reset(); setSource(song); setPick(false) }
                else if (song.type === 'playlist') { reset(); setList(song) }
                else void play(song)
              }}>
                {song.image ? <img src={song.image} alt="" loading="lazy" /> : <span className="pl-number">{i+1}</span>}
                <span className="pl-song"><strong>{song.name}</strong><span>{song.by}</span></span>
                {song.type !== 'playlist' && <svg viewBox="0 0 24 24" aria-hidden><path d="M7 4.5v15L20 12z" /></svg>}
              </button>
              {!pick && song.type === 'playlist' && <>
                <button aria-label={'Fest ' + song.name} aria-pressed={pins.includes(song.id)} onClick={() => pin(song.id)}>{pins.includes(song.id) ? '★' : '☆'}</button>
                <button className="pl-action" aria-label={'Spill ' + song.name} disabled={sending} onClick={() => void play(song)}>
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M7 4.5v15L20 12z" /></svg>
                </button></>}
            </li>)}
            {page.next != null && !error && <li><button disabled={busy} onClick={() => setOffset(page.next!)}>{busy ? 'Henter …' : 'Vis flere'}</button></li>}
          </ol>
        </>}
    </section>
  </dialog>
}
