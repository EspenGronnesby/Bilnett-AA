import { useEffect, useRef, useState } from 'react'
import { whileVisible } from '../ui/whileVisible'
import { spotifyFetch } from '../spotify/api'
import type { NowPlaying } from '../spotify/nowPlaying'
import { accentOf, css, useCoverColors } from '../ui/colors'

export interface NextSong { id: string; title: string; artist: string; coverUrl: string | null }

export function TrackChange({ now, color, party, energetic, remoteQueue }: {
  now: NowPlaying; color: string; party: boolean; energetic: boolean; remoteQueue: boolean
}) {
  const id = now.track?.id
  const active = now.status === 'playing'
  const latest = useRef(now)
  latest.current = now
  const [endingId, setEndingId] = useState<string | null>(null)
  const nearEnd = active && endingId !== null && endingId === id
  const [remote, setRemote] = useState<{ forId: string; song: NextSong } | null>(null)
  useEffect(() => {
    if (!active || !id) { setEndingId(null); return }
    const check = () => {
      const remaining = (latest.current.track?.durationMs ?? 0) - latest.current.positionMs()
      setEndingId(remaining > 0 && remaining <= 8000 ? id : null)
    }
    const onHide = () => { if (document.hidden) setEndingId(null) }
    document.addEventListener('visibilitychange', onHide)
    const stop = whileVisible(check, 200)
    return () => { stop(); document.removeEventListener('visibilitychange', onHide) }
  }, [active, id])
  useEffect(() => {
    setRemote(null)
    if (!active || !nearEnd || !remoteQueue || now.source !== 'remote' || !id) return
    const controller = new AbortController()
    let timer = 0
    async function refresh() {
      try {
        const res = await spotifyFetch('/me/player/queue', { signal: controller.signal })
        if (!res.ok) return
        const data = await res.json()
        const t = data.currently_playing?.id === id && data.queue?.[0]
        if (!controller.signal.aborted) setRemote(t?.type === 'track' && id ? { forId: id, song: {
          id: t.id, title: t.name, artist: t.artists.map((a: { name: string }) => a.name).join(', '),
          coverUrl: t.album?.images?.[0]?.url ?? null,
        } } : null)
      } catch { /* Playback continues when the queue is unavailable. */ }
      if (!controller.signal.aborted) timer = window.setTimeout(refresh, 3000)
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [active, nearEnd, remoteQueue, now.source, id])
  const remaining = (now.track?.durationMs ?? 0) - now.positionMs()
  const next = active && nearEnd && remaining > 0 && remaining <= 8000 ? now.nextSong ?? (remote?.forId === id ? remote?.song : null) : null
  const previewColors = useCoverColors(next?.coverUrl ?? null)
  // The card fades in, and fades out (instead of vanishing) when the song changes.
  const [card, setCard] = useState<{ song: NextSong; leaving: boolean } | null>(null)
  const nextId = next?.id
  useEffect(() => {
    if (next) { setCard({ song: next, leaving: false }); return }
    setCard(c => (c && !c.leaving ? { ...c, leaving: true } : c))
    const timer = window.setTimeout(() => setCard(c => (c?.leaving ? null : c)), 300)
    return () => clearTimeout(timer)
    // Keyed on the id only: `next` is a new object on every render.
  }, [nextId])
  const previous = useRef({ id, color, energetic, nextId: next?.id, nextColor: '' })
  const [wash, setWash] = useState<{ id: string; from: string; to: string; ring: boolean } | null>(null)
  useEffect(() => {
    const old = previous.current
    if (id && old.id && old.id !== id) setWash({ id, from: old.color, to: old.nextId === id ? old.nextColor : '', ring: old.energetic })
    previous.current = { id, color, energetic, nextId: next?.id, nextColor: css(accentOf(previewColors)) }
  }, [id, color, energetic, next, previewColors])
  return <>
    {party && wash && wash.id === id && <div key={id} aria-hidden className={'track-afterglow' + (wash.ring ? ' strong' : '')}
      style={{ background: 'radial-gradient(ellipse at center, ' + wash.from + ' 0%, ' + (wash.to || color) + ' 45%, transparent 85%)' }}
      onAnimationEnd={() => setWash(null)} />}
    {card && <NextCard key={card.song.id} song={card.song} leaving={card.leaving} now={latest} />}
  </>
}

/** Share one clock between the text and progress bar. Stop it as the card fades out. */
function NextCard({ song, leaving, now }: { song: NextSong; leaving: boolean; now: { current: NowPlaying } }) {
  const left = () => Math.max(0, (now.current.track?.durationMs ?? 0) - now.current.positionMs())
  const [ms, setMs] = useState(left)
  useEffect(() => {
    if (!leaving) return whileVisible(() => setMs(left()), 100)
  }, [leaving])
  return (
    <aside className={leaving ? 'next-song leaving' : 'next-song'}>
      {song.coverUrl ? <img src={song.coverUrl} alt="" /> : <div className="next-song-cover" aria-hidden>♫</div>}
      <div className="next-song-info">
        <small>NESTE{!leaving && <span className="next-song-time"> · {Math.min(9, Math.ceil(ms / 1000))} s</span>}</small>
        <strong>{song.title}</strong><span>{song.artist}</span>
      </div>
      {!leaving && <i className="next-song-progress" aria-hidden style={{ transform: `scaleX(${Math.max(0, 1 - ms / 8000)})` }} />}
    </aside>
  )
}
