package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals

class DancerDirectorTest {
    @Test fun ordinaryVisitDancesEightSecondsAndLeaves() {
        val dancer = DancerDirector(firstWaitMs = 0L)
        dancer.update(1_000L, true, 0f)
        assertEquals(DancerDirector.Phase.ENTER, dancer.phase)
        dancer.update(2_200L, true, 0f)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase)
        dancer.update(10_100L, true, 0f)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase)
        dancer.update(10_200L, true, 0f)
        assertEquals(DancerDirector.Phase.EXIT, dancer.phase)
        assertEquals(0f, dancer.update(11_400L, true, 0f))
    }
}
