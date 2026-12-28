package com.kododake.aabrowser.rave

private fun lyricGraceMs(timing: LyricsTiming?) =
    if (timing == LyricsTiming.GUESSED) PAUSE_AFTER_GUESSED_MS else PAUSE_AFTER_MS

/** Show metadata during the intro and outro, without switching back between verses. */
internal fun standardLyricWindow(lines: List<LyricLine>, timing: LyricsTiming?): LongRange {
    fun hasText(line: LyricLine) = line.text.isNotBlank() && line.text.trim() != "♪"
    val first = lines.firstOrNull(::hasText) ?: return LongRange.EMPTY
    val last = lines.last(::hasText)
    return (first.startMs - LINE_LEAD_MS)..(last.endMs + lyricGraceMs(timing))
}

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
    return current.words.isEmpty() || heardMs > current.endMs + lyricGraceMs(timing)
}

/** Largest whole sp size that fits. Fall back to normal line wrapping if none do. */
internal inline fun fittingWordSize(minSp: Int, maxSp: Int, fits: (Int) -> Boolean): Int? {
    if (fits(maxSp)) return maxSp
    var low = minSp
    var high = maxSp - 1
    while (low <= high) {
        val mid = (low + high) / 2
        if (fits(mid)) low = mid + 1 else high = mid - 1
    }
    return high.takeIf { it >= minSp }
}
