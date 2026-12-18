package com.kododake.aabrowser.rave

import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class SpotifyQueueTest {
    private val now = "spotify:track:" + "a".repeat(22)
    private val first = "spotify:track:" + "b".repeat(22)
    private val second = "spotify:track:" + "c".repeat(22)
    private val current = QueueTrack(now, "Now", "M")
    private val unknown = QueueTrack(null, "Song", "A")
    private fun song(uri: String, artist: String = "A") = JSONObject().put("name","Song").put("uri",uri)
        .put("artists", JSONArray().put(JSONObject().put("name",artist)))
    private fun snapshot(vararg items: JSONObject) = JSONObject().put("currently_playing",song(now))
        .put("queue", JSONArray(items.toList()))

    @Test fun knownUrisNeedNoLookup() = runBlocking {
        val order = listOf(first, second, first).map { unknown.copy(uri = it) }
        assertEquals(listOf(now, first, second, first), resolveQueue(current, order) { error("Unexpected network call") })
    }

    @Test fun noPartialOrAmbiguousReplacement() = runBlocking {
        assertNull(resolveQueue(current, listOf(unknown, unknown)) { snapshot(song(first)) })
        assertNull(resolveQueue(current, listOf(unknown)) { snapshot(song(first), song(second)) })
        assertNull(resolveQueue(current, listOf(unknown)) { snapshot(song(first, "B")) })
        assertNull(resolveQueue(current.copy(uri = second), listOf(unknown)) { snapshot(song(first)) })
        assertNull(resolveQueue(current, listOf(unknown)) { snapshot(song("spotify:episode:123")) })
    }

    @Test fun rejectChangedQueueEvenWhenTheMissingTrackHadAKnownId() = runBlocking {
        val known = unknown.copy(uri = first)
        assertNull(resolveQueue(current, listOf(known, unknown)) { snapshot(song(second)) })
        assertNull(resolveQueue(current, listOf(known, known, unknown)) { snapshot(song(first), song(second)) })
    }

    @Test fun undoWhileWaitingNeverStartsPlayback() = runBlocking {
        val lock = Mutex(locked = true)
        val job = launch(start = CoroutineStart.UNDISPATCHED) {
            lock.sendQueue({ error("Cancelled order reached Spotify") }, { error("Unexpected pause") })
        }
        job.cancel()
        lock.unlock()
        job.join()
        assertTrue(job.isCancelled)
    }

    @Test fun cancellationAfterPlayStillRestoresPause() = runBlocking {
        val lock = Mutex()
        var restored = false
        launch {
            lock.sendQueue(play = { cancel(); true }, pause = {
                yield()
                restored = lock.isLocked
            })
        }.join()
        assertTrue(restored)
        assertFalse(lock.isLocked)
    }

    @Test fun matchesArtistsAndReservesExactOccurrences() = runBlocking {
        assertEquals(listOf(now, second), resolveQueue(current, listOf(unknown)) { snapshot(song(first, "B"), song(second)) })
        assertEquals(listOf(now, second, first), resolveQueue(current, listOf(unknown, unknown.copy(uri = first))) {
            snapshot(song(first), song(second))
        })
        assertEquals(listOf(now, first, first), resolveQueue(current, listOf(unknown, unknown)) { snapshot(song(first), song(first)) })
    }
}
