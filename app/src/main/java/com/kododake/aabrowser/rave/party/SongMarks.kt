package com.kododake.aabrowser.rave.party

import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Locale
import java.util.concurrent.Executors

/**
 * The OLD store (until 2026-12-03, now [SongMapBook]; only read, and kept as a backup).
 * Espen's corrections of the song part («nå er det DROP» …), remembered per song so the next time
 * the song plays the analysis switches there by itself. Stored in `filesDir/song-marks.json`
 * (phone only). Read and changed on the main thread; saved on a background thread.
 */
internal class SongMarks(private val file: File) {
    data class Mark(val positionMs: Long, val part: String,
        /** The time is already corrected («startet for 4 s siden»): no reaction time to subtract. */
        val exact: Boolean = false)

    private val io = Executors.newSingleThreadExecutor { r -> Thread(r, "song-marks").apply { isDaemon = true } }
    private val songs = LinkedHashMap<String, MutableList<Mark>>()
    private var loaded = false

    /**
     * The genre book's song key ([com.kododake.aabrowser.rave.GenreBook.key], like the style teacher) plus the
     * length in seconds: that key folds «(Radio Edit)», «(Extended)» … into one song, but the marks are positions
     * in ms, so each version keeps its own.
     */
    fun key(artist: String, title: String, durationMs: Long): String {
        val base = com.kododake.aabrowser.rave.GenreBook.key(title, artist)
        return if (durationMs > 0L) "$base|${(durationMs + 500L) / 1000L}" else base
    }

    /** The key used before 2026-11-19 (title not cleaned); only to move old marks over, see [migrate]. */
    fun legacyKey(artist: String, title: String) =
        "${(com.kododake.aabrowser.rave.cleanArtist(artist) ?: artist).trim().lowercase(Locale.ROOT)}|${title.trim().lowercase(Locale.ROOT)}"

    /**
     * Moves a song's marks from its old key to the new one the first time the song plays again. If the new key
     * already has marks they are merged, and the newer mark wins within ±4 s (as in [add]).
     */
    fun migrate(artist: String, title: String, durationMs: Long) {
        load()
        val old = legacyKey(artist, title); val new = key(artist, title, durationMs)
        if (old == new) return
        val moved = songs.remove(old) ?: return
        val list = songs.getOrPut(new) { mutableListOf() }
        moved.filter { m -> list.none { kotlin.math.abs(it.positionMs - m.positionMs) < SAME_MARK_MS } }.forEach { list.add(it) }
        list.sortBy { it.positionMs }
        save()
    }

    fun marks(key: String): List<Mark> { load(); return songs[key].orEmpty() }
    fun keys(): List<String> { load(); return songs.keys.toList() }

    private fun load() {
        if (loaded) return
        loaded = true
        try {
            if (!file.exists()) return
            val root = JSONObject(file.readText())
            for (k in root.keys()) {
                val arr = root.getJSONArray(k)
                songs[k] = MutableList(arr.length()) { i ->
                    val o = arr.getJSONObject(i); Mark(o.getLong("t"), o.getString("p"), o.optBoolean("x"))
                }
            }
        } catch (_: Exception) { songs.clear() }
    }

    private fun save() {
        val root = JSONObject()
        for ((k, list) in songs) root.put(k, JSONArray().apply {
            list.forEach { put(JSONObject().put("t", it.positionMs).put("p", it.part).apply { if (it.exact) put("x", true) }) }
        })
        val text = root.toString()
        io.execute { try { file.writeText(text) } catch (_: Exception) { } }
    }

    private companion object {
        const val SAME_MARK_MS = 4_000L
    }
}
