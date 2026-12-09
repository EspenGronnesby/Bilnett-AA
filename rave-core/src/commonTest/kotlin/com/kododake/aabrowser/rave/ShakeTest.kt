package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class ShakeTest {
    @Test fun shakeOnlyOnTheBeat() {
        assertEquals(0f, shakeHit(null))          // no locked beat yet: no shake, however loud the bass
        assertEquals(1f, shakeHit(1f))
        assertEquals(0f, shakeHit(Float.NaN))
        assertEquals(1f, shakeHit(3f))
        assertTrue(SHAKE_MAX_DP < SHAKE_PUNCH_DP + SHAKE_PUNCH_LOUD_DP)
    }
}
