package com.kododake.aabrowser.rave

import java.net.URLEncoder
import java.time.Year
import org.json.JSONArray
import org.json.JSONObject

internal data class MusicItem(val id: String, val name: String, val by: String, val type: String,
    val image: String? = null, val sourcePosition: Int? = null) {
    val uri get() = "spotify:$type:$id"
}
internal data class MusicPage(val rows: List<MusicItem>, val next: Int? = null)
internal val musicGenres = linkedMapOf("Hardstyle" to "hardstyle", "EDM" to "edm", "Rap" to "hip hop",
    "Pop" to "pop", "Rock" to "rock", "Techno" to "techno", "Reggaeton" to "reggaeton", "Reggae" to "reggae")
internal val musicRatios = linkedMapOf(0 to "Kjente", 20 to "20 % nytt", 50 to "50 % nytt", 100 to "Årets")
internal val musicPeriods = linkedMapOf("short_term" to "4 uker", "medium_term" to "6 mnd.", "long_term" to "1 år", "saved" to "Likte")
internal val musicTypes = linkedMapOf("track" to "Låter", "artist" to "Artister", "album" to "Album")

internal fun musicSearch(query: String, kind: String) =
    "/search?type=$kind&q=" + URLEncoder.encode(query, "UTF-8")

internal fun musicRows(data: JSONObject, offset: Int): MusicPage {
    val page = listOf("tracks", "artists", "albums").firstNotNullOfOrNull { data.optJSONObject(it) } ?: data
    val items = page.optJSONArray("items") ?: return MusicPage(emptyList())
    val rows = (0 until items.length()).mapNotNull { i ->
        val wrapper = items.optJSONObject(i) ?: return@mapNotNull null
        val item = wrapper.optJSONObject("item") ?: wrapper.optJSONObject("track") ?: wrapper
        val type = item.optString("type")
        val id = item.optString("id")
        if (!id.matches(Regex("[A-Za-z0-9]+")) || id == "null" || wrapper.optBoolean("is_local") || item.optBoolean("is_local") ||
            !item.optBoolean("is_playable", true) || item.isNull("name") ||
            type !in listOf("track","album","playlist","artist")) return@mapNotNull null
        val artists = item.optJSONArray("artists") ?: JSONArray()
        val by = when (type) {
            "artist" -> "Artist"
            "playlist" -> item.optJSONObject("owner")?.optString("display_name")?.takeUnless { it == "null" } ?: "Spilleliste"
            else -> (0 until artists.length()).mapNotNull { artists.optJSONObject(it)?.optString("name") }.joinToString(", ")
        }
        val images = (item.optJSONObject("album") ?: item).optJSONArray("images")
        val image = images?.optJSONObject(if (images.length() > 1) 1 else 0)?.optString("url")
            ?.takeIf { it.startsWith("https://") }
        // Spotify counts all entries, including unplayable tracks and earlier copies of the same song.
        MusicItem(id, item.getString("name"), by, type, image, offset + i)
    }
    return MusicPage(rows, if (!page.isNull("next") && items.length() > 0 && !page.has("cursors")) offset + items.length() else null)
}

internal fun musicPlay(item: MusicItem, tracks: List<MusicItem>, playlist: MusicItem? = null): JSONObject {
    if (item.type != "track") return JSONObject().put("context_uri", item.uri)
    if (playlist?.type == "playlist" && item.sourcePosition != null) {
        return JSONObject().put("context_uri", playlist.uri)
            .put("offset", JSONObject().put("position", item.sourcePosition))
    }
    val start = tracks.indexOfFirst { it === item }
    val queue = if (start < 0) listOf(item) else tracks.drop(start).filter { it.type == "track" }.take(50)
    return JSONObject().put("uris", JSONArray(queue.map { it.uri }))
}

/** Which Spotify device is this phone? Null when it cannot be told, so Spotify's active device is used as before. */
internal fun phoneDevice(data: JSONObject, name: String): String? {
    val devices = data.optJSONArray("devices") ?: return null
    val phones = (0 until devices.length()).mapNotNull { devices.optJSONObject(it) }.filter {
        it.optString("type").equals("Smartphone", true) && !it.optBoolean("is_restricted") &&
            !it.isNull("id") && it.optString("id").isNotBlank()
    }
    val phone = phones.filter { it.optString("name").equals(name, true) }.singleOrNull() ?: phones.singleOrNull()
    return phone?.optString("id")
}

/** True when Spotify would play somewhere else than on a phone, such as Rave on the PC. */
internal fun playsElsewhere(data: JSONObject): Boolean {
    val devices = data.optJSONArray("devices") ?: return false
    return (0 until devices.length()).mapNotNull { devices.optJSONObject(it) }
        .any { it.optBoolean("is_active") && !it.optString("type").equals("Smartphone", true) }
}

internal const val PIN_SEARCH_LIMIT = 500

internal class MusicCatalog(private val get: suspend (String) -> JSONObject) {
    // Bounded to one visit to Min musikk. Changing ratios reuses the two source pages.
    private val pages = LinkedHashMap<String, MusicPage>()
    suspend fun page(path: String, offset: Int = 0): MusicPage {
        val size = if (path.startsWith("/search")) 10 else 50
        val suffix = if (path.startsWith("/me/player/recently-played")) "limit=50" else "limit=$size&offset=$offset"
        val key = path + (if ('?' in path) "&" else "?") + suffix
        synchronized(pages) { pages[key]?.let { return it } }
        val page = musicRows(get(key), offset)
        synchronized(pages) {
            if (pages.size >= 20) pages.remove(pages.keys.first())
            pages[key] = page
        }
        return page
    }

    /** The first page of the user's playlists, plus further pages until every pinned list is found.
     * All in one answer, so rows never move under a finger. */
    suspend fun playlists(pins: Set<String>): MusicPage {
        val path = "/me/playlists"
        var found = page(path)
        while (true) {
            val next = found.next ?: break
            if (next >= PIN_SEARCH_LIMIT || found.rows.mapTo(HashSet()) { it.id }.containsAll(pins)) break
            // Keep what we have if a later page fails. «Vis flere» continues from there.
            val more = try { page(path, next) } catch (_: java.io.IOException) { break }
            found = MusicPage(found.rows + more.rows, more.next)
        }
        return found
    }

    suspend fun mix(genre: String, ratio: Int, source: MusicItem?): MusicPage {
        val term = musicGenres[genre]?.let { "genre:\"$it\"" }
        val path = when {
            source != null -> "/playlists/${source.id}/items"
            term != null -> musicSearch(term, "track")
            else -> "/me/top/tracks?time_range=short_term"
        }
        val a = if (ratio == 100) emptyList() else page(path).rows
        val b = if (ratio == 0) emptyList() else page(musicSearch(
            listOfNotNull(term, "year:${Year.now().value}").joinToString(" "), "track")).rows
        val songs = (b + a).associateBy { it.id }
        val ids = musicMix(a.map { it.id }.toTypedArray(), b.map { it.id }.toTypedArray(), ratio)
        return MusicPage(ids.mapNotNull { songs[it] })
    }
}
