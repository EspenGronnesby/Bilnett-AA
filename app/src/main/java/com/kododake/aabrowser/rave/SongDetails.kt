package com.kododake.aabrowser.rave

import android.content.Context
import android.util.Log
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runInterruptible
import kotlinx.coroutines.withTimeoutOrNull

/** One job per version of a song. All UI callbacks run on the caller's main scope. */
internal fun CoroutineScope.loadSongDetails(
    app: Context, title: String, artist: String, durationMs: Long,
    onFacts: (DeezerLookup.TrackFacts?) -> Unit,
    onGenre: (String?, Boolean, List<String>, Genre?) -> Unit,
    onLyrics: (LyricsResult?, Float) -> Unit
): Job = launch {
    // Spotify often delivers the title, artist and duration in separate callbacks.
    delay(180)
    val facts = async {
        if (artist.isBlank()) null else runInterruptible(Dispatchers.IO) {
            try { DeezerLookup.track(artist, title, durationMs / 1000L) } catch (_: Exception) { null }
        }
    }
    launch { onFacts(facts.await()) }
    if (artist.isNotBlank()) launch {
        val (apple, exact) = runInterruptible(Dispatchers.IO) {
            try { SpotifyVideoLookup.appleGenre(title, artist) } catch (_: Exception) { null to false }
        }
        val genres = withTimeoutOrNull(3_000) { facts.await() }?.genres.orEmpty()
        val chosen = runInterruptible(Dispatchers.IO) {
            try { GenreBook.overrideFor(app, title, artist) } catch (_: Exception) { null }
        }
        onGenre(apple, exact, genres, chosen)
    }
    val result = try {
        LyricsSource.load(title, artist, durationMs) {
            withTimeoutOrNull(3_000) { facts.await() }?.bpm ?: 0f
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.d("Rave", "tekst feilet: $e")
        null
    }
    onLyrics(result, result?.let { LyricsSource.sylPerSec(it.lines) } ?: 0f)
}
