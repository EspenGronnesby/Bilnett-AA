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

    @Test fun stompsOnTheKickWithTheOtherFootEachStep() {
        val h = KokoHakken()
        val feet = mutableListOf<Boolean>()
        run(h, 0L, 4_000L, dropOn = true, heavy = .9f) { t -> if (t % 400L == 0L) feet += h.mirrored }
        assertTrue(h.active)
        // One step per kick, alternating feet.
        assertTrue(feet.size >= 8)
        feet.zipWithNext().forEach { (a, b) -> assertTrue(a != b, "every kick should switch foot: $feet") }
    }

    @Test fun landsOnTheKickThenKicksTheFootForward() {
        val h = KokoHakken()
        run(h, 0L, 2_000L, dropOn = true, heavy = .9f)
        h.update(2_000L, true, .9f, 1f, 150f)
        assertEquals(HAKKEN_FRAMES[0], h.frame, "landing frame on the kick")
        assertTrue(h.stomp > .9f)
        h.update(2_300L, true, .9f, 0f, 150f)
        assertEquals(HAKKEN_FRAMES.last(), h.frame, "foot forward late in the beat")
        assertTrue(h.stomp < .1f)
    }

    @Test fun goesBackToTheGlideAfterTheDrop() {
        val h = KokoHakken()
        run(h, 0L, 3_000L, dropOn = true, heavy = .9f)
        run(h, 3_000L, 3_000L + HAKKEN_HOLD_MS / 2, dropOn = false, heavy = 0f)
        assertTrue(h.active, "a short dip keeps stomping")
        run(h, 3_000L + HAKKEN_HOLD_MS / 2, 6_000L, dropOn = false, heavy = 0f)
        assertFalse(h.active)
        assertEquals(0f, h.stomp)
    }
}
