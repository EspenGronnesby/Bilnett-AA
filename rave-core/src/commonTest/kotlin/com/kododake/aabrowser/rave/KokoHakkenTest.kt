package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class KokoHakkenTest {
    /** 150 BPM hardstyle: a kick every 400 ms, 30 ms long. Steps 16 ms at a time like the screen. */
    private fun run(h: KokoHakken, fromMs: Long, toMs: Long, dropOn: Boolean, heavy: Float, onStep: (Long) -> Unit = {}) {
        var t = fromMs
        while (t < toMs) {
            val kick = if ((t % 400L) < 30L) 1f else 0f
            h.update(t, dropOn, heavy, kick, 150f)
            onStep(t)
            t += 16L
        }
    }

    @Test fun glidesOutsideHardDrops() {
        val h = KokoHakken()
        run(h, 0L, 4_000L, dropOn = true, heavy = .2f)
        assertFalse(h.active, "light drop: keep gliding")
        run(h, 4_000L, 8_000L, dropOn = false, heavy = .9f)
        assertFalse(h.active, "heavy but no drop: keep gliding")
    }

    @Test fun startsEachBeatOfTheClipOnAKick() {
        val h = KokoHakken()
        val onKick = mutableListOf<Int>()
        run(h, 0L, 4_000L, dropOn = true, heavy = .9f) { t -> if (t % 400L == 0L) onKick += h.frame }
        assertTrue(h.active)
        // Every kick shows the first frame of the next beat of the clip.
        assertEquals(List(onKick.size) { it * HAKKEN_FRAMES_PER_BEAT }, onKick)
    }

    @Test fun playsThroughTheBeatBeforeTheNextKick() {
        val h = KokoHakken()
        run(h, 0L, 2_000L, dropOn = true, heavy = .9f)
        h.update(2_000L, true, .9f, 1f, 150f)
        val first = h.frame
        assertEquals(0, first % HAKKEN_FRAMES_PER_BEAT)
        h.update(2_200L, true, .9f, 0f, 150f)
        assertEquals(first + HAKKEN_FRAMES_PER_BEAT / 2, h.frame, "half way through the beat")
        h.update(2_390L, true, .9f, 0f, 150f)
        assertEquals(first + HAKKEN_FRAMES_PER_BEAT - 1, h.frame, "last frame of the beat just before the kick")
    }

    @Test fun loopsTheClipAndGoesOnWhereTheLastDropStopped() {
        val h = KokoHakken()
        // One beat more than the clip: back at the start.
        run(h, 0L, 400L * HAKKEN_CLIP_BEATS + 1L, dropOn = true, heavy = .9f)
        assertEquals(0, h.frame)
        run(h, 400L * HAKKEN_CLIP_BEATS + 1L, 400L * HAKKEN_CLIP_BEATS + 1_201L, dropOn = true, heavy = .9f)
        val before = h.frame / HAKKEN_FRAMES_PER_BEAT
        // The drop ends, then a new one starts: the clip goes on from the next beat.
        run(h, 20_000L, 30_000L, dropOn = false, heavy = 0f)
        assertFalse(h.active)
        h.update(30_000L, true, .9f, 1f, 150f)
        assertEquals((before + 1) % HAKKEN_CLIP_BEATS, h.frame / HAKKEN_FRAMES_PER_BEAT)
    }

    @Test fun goesBackToTheGlideAfterTheDrop() {
        val h = KokoHakken()
        run(h, 0L, 3_000L, dropOn = true, heavy = .9f)
        run(h, 3_000L, 3_000L + HAKKEN_HOLD_MS / 2, dropOn = false, heavy = 0f)
        assertTrue(h.active, "a short dip keeps dancing")
        run(h, 3_000L + HAKKEN_HOLD_MS / 2, 6_000L, dropOn = false, heavy = 0f)
        assertFalse(h.active)
    }

    @Test fun selectedHardstyleVisitFinishesFootworkThenGlides() {
        val h = KokoHakken()
        h.update(1_000L, dropOn = false, heavy = 0f, kick = 1f, bpm = 150f,
            selectedVisit = true, sectionDrop = true)
        assertTrue(h.active)
        h.update(1_000L + HAKKEN_HOLD_MS - 1L, dropOn = false, heavy = 0f, kick = 0f, bpm = 150f,
            selectedVisit = true, sectionDrop = false)
        assertTrue(h.active, "short break: keep the hakken clip")
        h.update(1_000L + HAKKEN_HOLD_MS + 1L, dropOn = false, heavy = 0f, kick = 0f, bpm = 150f,
            selectedVisit = true, sectionDrop = false)
        assertFalse(h.active, "no drop: return to the glide")
    }

    @Test fun keepsDancingInTempoWhenTheKicksAreMissed() {
        val h = KokoHakken()
        val beats = mutableListOf<Int>()
        var t = 0L
        while (t < 4_200L) { h.update(t, true, .9f, 0f, 150f); beats += h.frame / HAKKEN_FRAMES_PER_BEAT; t += 16L }
        // No kick at all: a new beat about every 420 ms (not every 500), so he doesn't fall behind.
        val beatChanges = beats.zipWithNext().count { (a, b) -> a != b }
        assertTrue(beatChanges >= 9, "beats: ${beats.distinct()}")
    }

    @Test fun aKickJustAfterATempoStepLinesUpTheSameBeat() {
        val h = KokoHakken()
        var t = 0L
        while (t <= 420L) { h.update(t, true, .9f, 0f, 150f); t += 4L }
        val beat = h.frame / HAKKEN_FRAMES_PER_BEAT
        // The kick is a little late: same beat, started again from its first frame.
        h.update(440L, true, .9f, 1f, 150f)
        assertEquals(beat * HAKKEN_FRAMES_PER_BEAT, h.frame)
    }

    @Test fun findsTheTempoFromTheKicksWithoutABpm() {
        val h = KokoHakken()
        // 200 BPM kicks (300 ms) and no tempo from the detector.
        var t = 0L
        while (t < 3_000L) { h.update(t, true, .9f, if (t % 300L < 30L) 1f else 0f, 0f); t += 10L }
        h.update(3_000L, true, .9f, 1f, 0f)
        val start = h.frame
        h.update(3_290L, true, .9f, 0f, 0f)
        assertEquals(start + HAKKEN_FRAMES_PER_BEAT - 1, h.frame, "a whole beat in 300 ms")
    }

    @Test fun framesStayInsideTheClip() {
        val h = KokoHakken()
        run(h, 0L, 60_000L, dropOn = true, heavy = .9f) { assertTrue(h.frame in 0 until HAKKEN_FRAME_COUNT, "frame ${h.frame}") }
    }
}
