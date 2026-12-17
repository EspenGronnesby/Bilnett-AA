package com.kododake.aabrowser.rave

import org.junit.Assert.*
import org.junit.Test

class LyricPlaybackTest {
    private fun line(start: Long) =
        LyricLine(start, start + 1000, "Hei", listOf(LyricWord("Hei", start, start + 1000, 1)))

    @Test fun handlesIntroDuplicatesAndSeeksInBothDirections() {
        val lines = listOf(line(1000), line(5000), line(5000), line(9000))
        assertEquals(-1, lyricIndexAt(emptyList(), 10L))
        assertEquals(-1, lyricIndexAt(lines, 999 - LINE_LEAD_MS))
        assertEquals(0, lyricIndexAt(lines, 1000 - LINE_LEAD_MS))
        assertEquals(3, lyricIndexAt(lines, 20000))
        assertEquals(2, lyricIndexAt(lines, 5000 - LINE_LEAD_MS))
        assertEquals(0, lyricIndexAt(lines, 4999 - LINE_LEAD_MS))
        assertEquals(-1, lyricIndexAt(lines, -500))
    }

    @Test fun timestampsAgreeWithLastMatchingLineAcrossALongTrack() {
        val lines = List(500) { line(it * 1020L) }
        for (time in 520000L downTo -500L step 233) {
            assertEquals(lines.indexOfLast { it.startMs <= time + LINE_LEAD_MS }, lyricIndexAt(lines, time))
        }
    }

    @Test fun pauseRespectsEstimatedWordsAndApproachingLines() {
        val lines = listOf(line(0), line(7000))
        assertTrue(lyricPauseAt(lines, -1, -500, null))
        assertFalse(lyricPauseAt(lines, 0, 1700, LyricsTiming.WORDS))
        assertTrue(lyricPauseAt(lines, 0, 1701, LyricsTiming.WORDS))
        assertFalse(lyricPauseAt(lines, 0, 2000, LyricsTiming.GUESSED))
        assertTrue(lyricPauseAt(lines, 0, 3001, LyricsTiming.GUESSED))
        assertFalse(lyricPauseAt(lines, 0, 5500, LyricsTiming.WORDS))
        assertTrue(lyricPauseAt(lines, 1, 9000, LyricsTiming.ENHANCED))
        assertTrue(lyricPauseAt(listOf(LyricLine(0, 10000, "♪", emptyList())), 0, 1, null))
    }
}
