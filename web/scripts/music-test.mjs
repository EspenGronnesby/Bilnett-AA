import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMusic, playBody, searchPath, mixPage } from '../src/spotify/music.ts'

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
test('felles Kotlin-kjerne velger én ny per fire fra grunnlisten', async () => {
  const page = await mixPage('Hardstyle',20,{id:'list'}, async url => {
    if (url === '/playlists/list/items') return {items:['a','b','c','d','e'].map(track)}
    assert.match(url,/genre%3A%22hardstyle%22.*year%3A/)
    return {items:['b','new'].map(track)}
  })
  assert.deepEqual(page.items.map(t=>t.id),['a','b','c','d','new'])
})
