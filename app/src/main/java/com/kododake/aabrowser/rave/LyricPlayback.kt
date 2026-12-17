package com.kododake.aabrowser.rave

/** Both lyrics parsers sort by start time. Use the last match even for duplicate timestamps.
 * -1 denotes the intro, before the first line is due. Works equally for forward and backward seeks.
 */
internal fun lyricIndexAt(lines: List<LyricLine>, heardMs: Long): Int {
    val until = heardMs + LINE_LEAD_MS
    var lo = 0
    var hi = lines.size
    while (lo < hi) {
        val mid = (lo + hi) ushr 1
        if (lines[mid].startMs <= until) lo = mid + 1 else hi = mid
    }
    return lo - 1
}

internal fun lyricPauseAt(lines: List<LyricLine>, index: Int, heardMs: Long, timing: LyricsTiming?): Boolean {
    val current = lines.getOrNull(index) ?: return true
    val next = lines.getOrNull(index + 1)
    if (next != null && next.startMs - heardMs <= PAUSE_BEFORE_NEXT_MS) return false
    val grace = if (timing == LyricsTiming.GUESSED) PAUSE_AFTER_GUESSED_MS else PAUSE_AFTER_MS
    return current.words.isEmpty() || heardMs > current.endMs + grace
}
