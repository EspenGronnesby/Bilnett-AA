import { buildMusicMix } from '../core/generated/rave-core.mjs'

export type MusicItem = { id: string; type: 'album' | 'track' | 'artist' | 'playlist'; name: string; by: string; image?: string; position?: number }
export type MusicPage = { items: MusicItem[]; next?: number }
export const genres: Record<string, string> = {
  Hardstyle: 'hardstyle', EDM: 'edm', Rap: 'hip hop', Pop: 'pop', Rock: 'rock', Techno: 'techno', Reggaeton: 'reggaeton', Reggae: 'reggae',
}
/** A problem with a text that can be shown as it is. */
export class MusicProblem extends Error {}
export const NEEDS_ACCESS = 'Spotify sa nei. Prøv «Oppdater tilgang». Hjelper det ikke, er dette sperret for kontoen din.'

/** What the user can do after a 403. A new login cannot open a single list that Spotify keeps closed. */
export const deniedText = (path: string, put: boolean) => put ? 'Sjekk Spotify Premium og avspillingsenheten.' :
  path.startsWith('/playlists/') ? 'Spotify gir ikke tilgang til låtene i denne listen.' :
  path.startsWith('/search') ? 'Spotify tillater ikke søk for denne kontoen.' : NEEDS_ACCESS

/** Never show internal or browser error texts, which are in English. */
export function problemText(e: unknown): string {
  if (e instanceof MusicProblem) return e.message
  if (e instanceof Error && e.message === 'logged out') return 'Du er logget ut av Spotify. Logg inn igjen.'
  return 'Får ikke kontakt med Spotify. Sjekk nettet.'
}

type Image = { url: string }
type Raw = {
  item?: Raw; track?: Raw; type?: MusicItem['type']; id?: string; name?: string; artists?: { name: string }[]
  images?: Image[]; album?: { images?: Image[] }; owner?: { display_name?: string }; is_playable?: boolean; is_local?: boolean
}
type ResponsePage = { items?: (Raw | null)[]; next?: string; cursors?: object }

export function parseMusic(data: ResponsePage & { tracks?: ResponsePage; albums?: ResponsePage; artists?: ResponsePage }, offset: number): MusicPage {
  const page = data.tracks ?? data.albums ?? data.artists ?? data
  const raw = page.items ?? []
  const items = raw.flatMap((entry, index): MusicItem[] => {
    const t = entry?.item ?? entry?.track ?? entry
    if (!t?.name || !t.id || !/^[a-zA-Z0-9]+$/.test(t.id) || !t.type || !['track', 'playlist', 'album', 'artist'].includes(t.type)
      || t.is_local || t.is_playable === false) return []
    const images = t.album?.images ?? t.images
    const image = images?.[1]?.url ?? images?.[0]?.url
    return [{ type: t.type, id: t.id, name: t.name, position: offset + index, image: image?.startsWith('https://') ? image : undefined,
      by: t.type === 'playlist' ? t.owner?.display_name || 'Spilleliste' : t.type === 'artist' ? 'Artist' : t.artists?.map(a => a.name).join(', ') ?? '' }]
  })
  return { items, next: page.next && raw.length && !page.cursors ? offset + raw.length : undefined }
}

export const searchPath = (q: string, type = 'track') => '/search?' + new URLSearchParams({ type, q })

/** The first page of playlists, plus further pages until every pinned list is found (at most 500 lists). */
export async function pinnedPage(pins: string[], read: (offset: number) => Promise<MusicPage>): Promise<MusicPage> {
  let found = await read(0)
  while (found.next != null && found.next < 500 && pins.some(id => !found.items.some(item => item.id === id))) {
    let more: MusicPage
    // Keep what we have if a later page fails. «Vis flere» continues from there.
    try { more = await read(found.next) } catch { break }
    found = { items: [...found.items, ...more.items], next: more.next }
  }
  return found
}

export async function mixPage(genre: string, percent: number, source: MusicItem | null, read: (path: string) => Promise<MusicPage>): Promise<MusicPage> {
  const term = genres[genre] ? 'genre:"' + genres[genre] + '"' : ''
  const base = source ? '/playlists/' + source.id + '/items' : term ? searchPath(term) : '/me/top/tracks?time_range=short_term'
  const a = percent === 100 ? [] : (await read(base)).items
  const b = percent === 0 ? [] : (await read(searchPath((term + ' year:' + new Date().getFullYear()).trim()))).items
  const items = new Map([...b, ...a].map(song => [song.id, song]))
  return { items: buildMusicMix(a.map(x => x.id), b.map(x => x.id), percent).map(id => items.get(id)!) }
}

export function playBody(item: MusicItem, songs: MusicItem[], playlist?: MusicItem | null) {
  if (item.type !== 'track') return { context_uri: 'spotify:' + item.type + ':' + item.id }
  // Keep Spotify's full playlist, including unseen pages. The raw index disambiguates duplicates.
  if (playlist?.type === 'playlist' && item.position != null) {
    return { context_uri: 'spotify:playlist:' + playlist.id, offset: { position: item.position } }
  }
  const start = songs.indexOf(item)
  return { uris: (start === -1 ? [item] : songs.slice(start)).filter(s => s.type === 'track').slice(0, 50).map(s => 'spotify:track:' + s.id) }
}
