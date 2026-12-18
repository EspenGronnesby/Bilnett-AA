import type { Track } from './playback'

export type QueueSong = Pick<Track, 'id' | 'title' | 'artist' | 'coverUrl' | 'kind' | 'durationMs'>
export type Upcoming = QueueSong & { isNext: boolean }

interface SpotifyItem {
  id?: string | null
  type?: string
  name?: string
  artists?: { name: string }[]
  show?: { name: string; images?: { url: string }[] }
  album?: { images?: { url: string }[] }
  images?: { url: string }[]
  duration_ms?: number
}

/** An ad or a missing first track must not turn a later row into a skip target. */
export function upcoming(items: SpotifyItem[]): Upcoming[] {
  return items.flatMap((item, index): Upcoming[] => {
    if (!item?.id || !item.name || (item.type !== 'track' && item.type !== 'episode')) return []
    return [{
      id: item.id, title: item.name, kind: item.type, isNext: index === 0,
      durationMs: item.duration_ms ?? 0,
      artist: item.artists?.map(a => a.name).join(', ') || item.show?.name || '',
      coverUrl: item.album?.images?.[0]?.url ?? item.images?.[0]?.url ?? item.show?.images?.[0]?.url ?? null,
    }]
  })
}

/** Null means stale or incomplete. An empty array is a confirmed end of queue. */
export function readQueue(data: { currently_playing?: { id?: string }; queue?: SpotifyItem[] }, id: string): Upcoming[] | null {
  if (data?.currently_playing?.id !== id || !Array.isArray(data.queue)) return null
  return upcoming(data.queue)
}

/** Local files and display-only fallback IDs cannot be added to the Spotify queue. */
export function queueUri(song: QueueSong): string | null {
  return /^[a-zA-Z0-9]+$/.test(song.id) ? 'spotify:' + song.kind + ':' + song.id : null
}

/** Session only. No listening history is written to storage. */
export function rememberSong(history: QueueSong[], song: QueueSong): QueueSong[] {
  return [song, ...history.filter(t => t.id !== song.id || t.kind !== song.kind)].slice(0, 50)
}
