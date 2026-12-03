package com.kododake.aabrowser.rave

/**
 * Which song is this? One recipe for the app and the website, so a song map made in the car fits on the PC.
 * (Moved here 2026-12-03 from `LyricsSource.cleanTitle` and `GenreBook`, unchanged; those call this.)
 */
object SongKey {
    /** One or more trailing player badges, e.g. « • Lossless • Dolby Atmos». */
    private val BADGES = Regex("""(\s*[•·]\s*(hi-?res\s+)?(lossless|dolby atmos|atmos|spatial audio|hi-?res|explicit))+\s*$""", RegexOption.IGNORE_CASE)
    private val IN_PARENS = Regex("""\s*[\(\[].*?(feat|with|remaster|version|edit|live).*?[\)\]]""", RegexOption.IGNORE_CASE)
    private val AFTER_DASH = Regex("""\s+-\s+.*(remaster|version|edit|live).*$""", RegexOption.IGNORE_CASE)
    private val NOT_WORD = Regex("""[^\p{L}\p{N}]+""")

    fun cleanArtist(a: String?): String? = a?.replace(BADGES, "")?.trim()?.takeIf { it.isNotBlank() }
    fun cleanTitle(t: String): String = t.replace(IN_PARENS, "").replace(AFTER_DASH, "").trim()
    fun norm(s: String): String = s.lowercase().replace(NOT_WORD, " ").trim()

    /** artist|title, the same whether or not the player added a badge or «(feat. …)». */
    fun base(title: String, artist: String): String = "${norm(cleanArtist(artist) ?: artist)}|${norm(cleanTitle(title))}"

    /**
     * Base plus the length in whole seconds: [cleanTitle] folds «(Radio Edit)» and «(Live)» into one song,
     * but a map is positions in ms, so each version needs its own. No length known → no map ("").
     */
    fun versioned(title: String, artist: String, durationMs: Long): String {
        val b = base(title, artist)
        return if (durationMs <= 0L || b.length < 3) "" else "$b|${seconds(durationMs)}"
    }

    fun seconds(durationMs: Long): Long = (durationMs + 500L) / 1000L

    /** The keys to look under, best first: players round the length differently (±1 s). */
    fun lookups(title: String, artist: String, durationMs: Long): List<String> {
        if (versioned(title, artist, durationMs).isEmpty()) return emptyList()
        val b = base(title, artist); val s = seconds(durationMs)
        return listOf("$b|$s", "$b|${s - 1}", "$b|${s + 1}")
    }
}
