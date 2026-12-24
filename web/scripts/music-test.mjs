import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMusic, playBody, searchPath, mixPage, pinnedPage, deniedText, problemText, MusicProblem, NEEDS_ACCESS } from '../src/spotify/music.ts'

const track = id => ({ name:id, type:'track', id })
test('beholder sangens plass og bruker rå sidelengde etter filtrering', () => {
  const page = parseMusic({items:[{track:track('one')}, null, {item:track('one')}, {track:{...track('a'),is_local:true}}],next:'page'}, 8)
  assert.equal(page.next,12)
  assert.equal(page.items.length,2)
  assert.deepEqual(playBody(page.items[1], page.items),{uris:['spotify:track:one']})
  assert.deepEqual(playBody({type:'playlist',id:'list'},[]),{context_uri:'spotify:playlist:list'})
})
test('søk koder spesialtegn', () => {
  assert.equal(new URLSearchParams(searchPath('B & C + Æ').split('?')[1]).get('q'),'B & C + Æ')
})
test('siste synlige låt fortsetter i Spotify-listen fra riktig forekomst på side to', () => {
  const playlist = { type:'playlist', id:'list' }
  const page = parseMusic({items:[
    {track:track('same')}, null, {item:{...track('unavailable'), is_playable:false}}, {item:track('same')},
  ], next:'page'}, 50)
  assert.equal(page.next,54)
  assert.deepEqual(playBody(page.items[1], page.items, playlist),
    {context_uri:'spotify:playlist:list', offset:{position:53}})
  assert.deepEqual(playBody(playlist, page.items, playlist), {context_uri:'spotify:playlist:list'})
  assert.deepEqual(playBody(page.items[1], page.items, null), {uris:['spotify:track:same']})
})
test('festede lister etter side én blir funnet, uten unødige kall', async () => {
  const calls = []
  const read = failAt => async from => {
    calls.push(from)
    if (from === failAt) throw Error('offline')
    return { items:Array.from({length:50}, (_,i) => ({type:'playlist',id:'p'+(from+i)})), next:from+50 }
  }
  const page = await pinnedPage(['p3','p120'], read())
  assert.deepEqual(calls.splice(0),[0,50,100])
  assert.equal(page.items.length,150)
  assert.equal(page.next,150)
  await pinnedPage([], read())
  assert.deepEqual(calls.splice(0),[0])
  await pinnedPage(['slettet'], read())
  assert.equal(calls.splice(0).length,10)
  const partial = await pinnedPage(['p120'], read(50))
  assert.equal(partial.items.length,50)
  assert.equal(partial.next,50)
})
test('feil vises på norsk og sier hva du kan gjøre', () => {
  assert.equal(problemText(new MusicProblem('Prøv igjen.')),'Prøv igjen.')
  assert.match(problemText(Error('logged out')),/logget ut/)
  for (const e of [Error('token renewal failed'), new TypeError('Failed to fetch'), new DOMException('signal timed out','TimeoutError')])
    assert.match(problemText(e),/Sjekk nettet/)
  assert.equal(deniedText('/me/playlists?limit=50',false),NEEDS_ACCESS)
  assert.notEqual(deniedText('/playlists/a/items',false),NEEDS_ACCESS)
  assert.match(deniedText('/search?type=track&q=a',false),/søk/)
  assert.match(deniedText('/me/player/play',true),/Premium/)
})
test('felles Kotlin-kjerne velger én ny per fire fra grunnlisten', async () => {
  const page = await mixPage('Hardstyle',20,{id:'list'}, async url => {
    if (url === '/playlists/list/items') return {items:['a','b','c','d','e'].map(track)}
    assert.match(url,/genre%3A%22hardstyle%22.*year%3A/)
    return {items:['b','new'].map(track)}
  })
  assert.deepEqual(page.items.map(t=>t.id),['a','b','c','d','new'])
})
