import assert from 'node:assert/strict'
import test from 'node:test'
import { queueUri, readQueue, rememberSong } from '../src/spotify/queue.ts'

const next = { type: 'track', id: 'two', name: 'Morgenlys', artists: [{ name: 'Nordhavn' }] }
const response = (...queue) => ({ currently_playing: { id: 'one' }, queue })

test('utdaterte og ufullstendige svar kan ikke forveksles med tom kø', () => {
  assert.equal(readQueue(response(next), 'other'), null)
  assert.equal(readQueue({ currently_playing: { id: 'one' } }, 'one'), null)
  assert.deepEqual(readQueue(response(), 'one'), [])
})

test('gjentatte spor og podkaster beholder rekkefølgen', () => {
  const songs = readQueue(response(next, { type: 'episode', id: 'pod', name: '12', show: { name: 'Lyd' } }, next), 'one')
  assert.deepEqual(songs.map(s => s.artist), ['Nordhavn', 'Lyd', 'Nordhavn'])
  assert.deepEqual(songs.map(s => s.isNext), [true, false, false])
  assert.equal(queueUri(songs[1]), 'spotify:episode:pod')
})

test('ingen snarvei til feil sang når første element mangler', () => {
  const [song] = readQueue(response(null, { type: 'ad' }, next), 'one')
  assert.equal(song.isNext, false)
  assert.equal(queueUri({ ...song, id: 'spotify:local:file' }), null)
})

test('historikken legger sist spilte først og beholder maks 50 unike innslag', () => {
  let history = []
  for (let i = 0; i < 60; i++) history = rememberSong(history, { id: i, kind: 'track' })
  history = rememberSong(history, { id: 10, kind: 'track' })
  assert.equal(history.length, 50)
  assert.equal(history[0].id, 10)
  assert.equal(history[1].id, 59)
  assert.equal(history.filter(t => t.id === 10).length, 1)
})
