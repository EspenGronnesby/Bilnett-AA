package com.kododake.aabrowser.rave

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** The «NESTE» card shrinks as a whole: one unit for everything, so its shape is the same on every screen. */
class NextCardUnitTest {
    private fun width(k: Float) = NEXT_CARD_W * k
    private fun height(k: Float) = NEXT_CARD_H * k

    @Test fun carGetsItsFullSize() {
        // 6.8" Kenwood through Android Auto: about 720×480 dp, Rave scale 1.0.
        val k = nextCardUnit(1f, 720f, 480f, NEXT_CARD_SIZE_CAR)
        assertEquals(2.5f, k, 1e-4f)
        assertEquals(375f, width(k), .5f)
    }

    @Test fun phoneGetsItsSizeBothWays() {
        // Pixel 9 in landscape (923×411 dp) and portrait: Rave scale ≈ 1.03 both ways, card ≈ 216 dp wide.
        assertEquals(1.442f, nextCardUnit(1.03f, 923f, 411f, NEXT_CARD_SIZE_PHONE), 1e-3f)
        assertEquals(1.442f, nextCardUnit(1.03f, 411f, 923f, NEXT_CARD_SIZE_PHONE), 1e-3f)
    }

    @Test fun plusStopsWhenTheScreenIsFull() {
        // Car at 300 %: wider than the screen allows, so the width decides (the − / + step up is then ignored).
        val k = nextCardUnit(1f, 720f, 480f, NEXT_CARD_SIZE_CAR * NEXT_CARD_MAX)
        assertEquals((720f - 32f) / NEXT_CARD_W, k, 1e-4f)
    }

    @Test fun tooNarrowShrinksTheWholeCard() {
        val k = nextCardUnit(1f, 300f, 900f, NEXT_CARD_SIZE_CAR)
        assertEquals((300f - 32f) / NEXT_CARD_W, k, 1e-4f)
        assertTrue(width(k) <= 300f - 32f + .01f)
    }

    @Test fun tooShortShrinksTheWholeCard() {
        val k = nextCardUnit(1f, 1200f, 200f, NEXT_CARD_SIZE_CAR)
        assertEquals(NEXT_CARD_MAX_H * 200f / NEXT_CARD_H, k, 1e-4f)
        assertTrue(height(k) <= NEXT_CARD_MAX_H * 200f + .01f)
    }
}
