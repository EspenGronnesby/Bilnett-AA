package com.kododake.aabrowser.rave

import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONObject

private val trackUri = Regex("spotify:track:[a-zA-Z0-9]{22}(?![a-zA-Z0-9])")
internal fun spotifyTrack(value: String?) = value?.let { trackUri.find(it)?.value }

internal data class QueueTrack(val uri: String?, val title: String, val artist: String) {
    fun matches(item: JSONObject): Boolean {
        if (uri != null) return item.optString("uri") == uri
        if (title.isBlank() || !title.trim().equals(item.optString("name").trim(), true)) return false
        val artists = item.optJSONArray("artists") ?: return artist.isBlank()
        return artist.isBlank() || (0 until artists.length()).any { i ->
            val name = artists.optJSONObject(i)?.optString("name").orEmpty()
            name.isNotBlank() && artist.split(", ").any { it.trim().equals(name, true) }
        }
    }
}

/** A partial /play request permanently drops unmatched rows from the new playback context.
 * Only send an unambiguous URI for every occurrence, including the current song. */
internal suspend fun resolveQueue(current: QueueTrack, order: List<QueueTrack>,
    fetch: suspend () -> JSONObject): List<String>? {
    if (order.isEmpty()) return null
    if (current.uri != null && order.all { it.uri != null }) return listOf(current.uri) + order.map { it.uri!! }
    val data = fetch()
    val now = data.optJSONObject("currently_playing") ?: return null
    if (!current.matches(now)) return null
    val playing = spotifyTrack(now.optString("uri")) ?: return null
    val queue = data.optJSONArray("queue") ?: return null
    val pool = (0 until queue.length()).mapNotNull { queue.optJSONObject(it) }.toMutableList()
    // Reserve exact matches before resolving entries without a Spotify id.
    order.filter { it.uri != null }.forEach { track ->
        val at = pool.indexOfFirst(track::matches)
        if (at < 0) return null
        pool.removeAt(at)
    }
    return listOf(playing) + order.map { track ->
        track.uri ?: run {
            val matches = pool.filter(track::matches)
            val uri = matches.map { it.optString("uri") }.distinct().singleOrNull() ?: return null
            pool.remove(matches.first())
            spotifyTrack(uri) ?: return null
        }
    }
}

// Waiting for a library request must be cancellable. Once play succeeds, restore
// pause before releasing the session lock, even if a second drag has arrived.
internal suspend fun Mutex.sendQueue(play: suspend () -> Boolean, pause: suspend () -> Unit) {
    withLock {
        currentCoroutineContext().ensureActive()
        if (play()) withContext(NonCancellable) { pause() }
    }
}
