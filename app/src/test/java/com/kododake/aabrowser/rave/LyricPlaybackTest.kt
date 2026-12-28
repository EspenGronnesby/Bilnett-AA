package com.kododake.aabrowser.rave

import org.junit.Assert.*
import org.junit.Test

class LyricPlaybackTest {
    private fun line(start: Long) =
        LyricLine(start, start + 1000, "Hei", listOf(LyricWord("Hei", start, start + 1000, 1)))

    @Test fun waitsForActualTextEvenWithAnInstrumentalIntro() {
        val intro = listOf(line(0).copy(text = "  "), line(2000).copy(text = "♪"))
        assertTrue(standardLyricWindow(emptyList(), null).isEmpty())
        assertTrue(standardLyricWindow(intro, null).isEmpty())
        val window = standardLyricWindow(intro + line(9000).copy(words = emptyList()), null)
        assertFalse(8999L - LINE_LEAD_MS in window)
        assertTrue(9000L - LINE_LEAD_MS in window)
        assertTrue(0L in standardLyricWindow(listOf(line(0)), null))
    }

    @Test fun returnsToTitleOnlyAfterFinalLineAndUsesTimingGrace() {
        val lines = listOf(line(0), line(12000), line(15000).copy(text = "♪"))
        val window = standardLyricWindow(lines, LyricsTiming.WORDS)
        assertTrue(7000L in window)
        assertTrue(13700L in window)
        assertFalse(13701L in window)
        assertTrue(15000L in standardLyricWindow(lines, LyricsTiming.GUESSED))
        assertFalse(15001L in standardLyricWindow(lines, LyricsTiming.GUESSED))
    }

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

    @Test fun choosesLargestFittingWordSizeAndFallsBackForOversizedWords() {
        for (maximum in listOf(32, 42, 63)) for (limit in 0..70) {
            var probes = 0
            val actual = fittingWordSize(16, maximum) { size ->
                probes++
                size <= limit
            }
            assertEquals((16..maximum).lastOrNull { it <= limit }, actual)
            assertTrue("Too many layout passes: $probes", probes <= 7)
        }
    }
}
