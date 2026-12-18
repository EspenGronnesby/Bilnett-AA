import { useEffect, useRef, useState } from 'react'
import type { NowPlaying } from '../spotify/nowPlaying'
import { spotifyFetch } from '../spotify/api'
import { startPolling } from '../spotify/polling'
import { queueUri, readQueue, type QueueSong, type Upcoming } from '../spotify/queue'
import { Controls, SongProgress } from './Controls'
import './playlist.css'

function Song({ song }: { song: QueueSong }) {
  return <span className="pl-song"><strong>{song.title}</strong><span>{song.artist}</span></span>
}

function Thumbnail({ song, index }: { song: QueueSong; index: number }) {
  const [failed, setFailed] = useState(false)
  return song.coverUrl && !failed
    ? <img alt="" loading="lazy" src={song.coverUrl} onError={() => setFailed(true)} />
    : <span className="pl-number" aria-hidden>{index + 1}</span>
}

function RemoteQueue({ now, demo, past, history }: {
  now: NowPlaying; demo: boolean; past: boolean; history: QueueSong[]
}) {
  const id = now.track?.id
  const [queue, setQueue] = useState<Upcoming[] | null>(null)
  const [problem, setProblem] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const poll = useRef<ReturnType<typeof startPolling> | null>(null)
  const local = now.source === 'local'
  const device = now.device?.id
  useEffect(() => {
    if (!id || demo || local || past) return
    setQueue(null)
    setProblem('')
    const polling = startPolling(async signal => {
      if (document.hidden) return null
      const res = await spotifyFetch('/me/player/queue', { signal })
      if (signal.aborted) return null
      if (res.status === 429) {
        setProblem('Spotify ber oss vente litt.')
        return polling.backoff(res.headers.get('Retry-After'))
      }
      if (res.status === 403) {
        setProblem('Spotify gir ikke tilgang til køen på denne enheten.')
        return null
      }
      if (!res.ok) throw new Error()
      const result = readQueue(await res.json(), id)
      if (signal.aborted) return null
      setQueue(result)
      setProblem(result ? '' : 'Spotify oppdaterer køen.')
      return result ? 15000 : 4000
    }, () => { setProblem('Kunne ikke hente køen.') }, 30000)
    poll.current = polling
    return () => { polling.stop(); poll.current = null }
  }, [id, device, local, demo, past])

  async function enqueue(song: QueueSong) {
    const uri = queueUri(song)
    if (!uri || sending || demo) return
    setSending(true)
    setMessage('')
    const params = new URLSearchParams({ uri })
    if (device) params.set('device_id', device)
    try {
      const result = await spotifyFetch('/me/player/queue?' + params, { method: 'POST' })
      setMessage(result.ok ? 'Lagt i kø · ' + song.title : 'Spotify kunne ikke legge sangen i køen.')
    } catch {
      setMessage('Kunne ikke bekrefte endringen. Sjekk køen.')
    } finally { setSending(false) }
  }
  const future = demo || local ? now.queue ?? [] : queue
  const songs = past ? history : future
  return <>
    {problem && !past && <div className="pl-message" role="status">{problem}
      <button type="button" onClick={() => poll.current?.refresh()}>Prøv igjen</button>
    </div>}
    {past && message && <div className="pl-message" role="status">{message}</div>}
    {!songs?.length ? <div className="pl-empty">{past ? 'Ingen tidligere sanger i denne økten.' :
      problem ? null : songs ? 'Ingen flere sanger i køen.' : 'Henter køen …'}</div> :
    <ol className="pl-rows" key={past ? 'history' : 'queue'} aria-label={past ? 'Nylig spilt' : 'Kommende sanger'}>
      {songs.map((song, index) => <li key={song.id + '-' + index}>
        <Thumbnail key={song.coverUrl} song={song} index={index} />
        <Song song={song} />
        {song.durationMs > 0 && <time>{Math.floor(song.durationMs / 60000)}:{String(Math.floor(song.durationMs / 1000) % 60).padStart(2, '0')}</time>}
        {past && !demo && queueUri(song) && <button className="pl-action" disabled={sending} title="Legg i kø"
          aria-label={'Legg i kø · ' + song.title} onClick={() => void enqueue(song)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" /></svg>
        </button>}
        {!past && index === 0 && future?.[0]?.isNext && !demo && !now.skipBlocked && !problem && <button className="pl-action" title="Hopp til neste" aria-label={'Hopp til ' + song.title}
          onClick={now.controls.next}><svg viewBox="0 0 24 24" aria-hidden><path d="M7 4.5v15L20 12z" /></svg></button>}
      </li>)}
    </ol>}
  </>
}

export function Playlist({ now, demo, recent, onClose }: {
  now: NowPlaying; demo: boolean; recent: QueueSong[]; onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [past, setPast] = useState(false)
  const track = now.track
  const [large, setLarge] = useState(false)
  useEffect(() => {
    const screen = matchMedia('(min-width: 801px) and (min-height: 571px) and (orientation: landscape)')
    const update = () => setLarge(screen.matches)
    update()
    screen.addEventListener('change', update)
    return () => screen.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={dialog} className="playlist" role="dialog" aria-label="Kø og historikk" onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <section>
      <header><h2>Kø og historikk</h2><button onClick={onClose}>Ferdig</button></header>
      <div className="pl-body">
        {track && <div className="pl-player">
          {track.coverUrl && <div className="pl-art"><img className="pl-cover" src={track.coverUrl} alt="" /></div>}
          <Song song={track} />
          <Controls now={now} compact />
          {large && <SongProgress key={track.id} now={now} />}
        </div>}
        <div className="pl-library">
          <div className="pl-options" role="group" aria-label="Vis sanger">
            {['Kø', 'Historikk'].map((choice, i) => <button key={choice} aria-pressed={past === !!i} onClick={() => setPast(!!i)}>
              {past === !!i && <svg viewBox="0 0 24 24" aria-hidden><path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="2" fill="none" /></svg>}
              {choice}
            </button>)}
          </div>
          {track && (now.status === 'playing' || now.status === 'paused')
            ? <RemoteQueue key={[now.source, now.device?.id, track.id].join('|')} now={now} demo={demo} past={past}
                history={recent.filter(t => t.id !== track.id || t.kind !== track.kind)} />
            : <div className="pl-empty">Start en sang i Spotify for å se køen.</div>}
        </div>
      </div>
    </section>
  </dialog>
}
