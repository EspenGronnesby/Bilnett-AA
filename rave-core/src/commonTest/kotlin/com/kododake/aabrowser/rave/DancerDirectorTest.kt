package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals

class DancerDirectorTest {
    @Test fun hardstyleVisitStaysForTheDropAndGlidesAfterIt() {
        val dancer = DancerDirector(firstWaitMs = 0L)
        dancer.update(1_000L, true, .8f, true, SongPart.BUILDUP)
        assertEquals(DancerDirector.Phase.ENTER, dancer.phase)
        dancer.update(2_200L, true, .8f, true, SongPart.DROP)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase)
        dancer.update(20_000L, true, .8f, true, SongPart.DROP)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase, "the drop keeps him on screen")
        dancer.update(20_001L, true, 0f, true, SongPart.BREAKDOWN)
        dancer.update(26_000L, true, 0f, true, SongPart.BREAKDOWN)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase, "glide between drops")
        dancer.update(27_100L, true, 0f, true, SongPart.BREAKDOWN)
        assertEquals(DancerDirector.Phase.EXIT, dancer.phase)
    }

    @Test fun shortVisitGetsEnoughTimeForTheOtherDance() {
        val dancer = DancerDirector(firstWaitMs = 0L)
        dancer.update(1_000L, true, .8f, true, SongPart.DROP)
        dancer.update(2_200L, true, .8f, true, SongPart.DROP)
        dancer.update(2_500L, true, 0f, true, SongPart.GROOVE)
        dancer.update(10_000L, true, 0f, true, SongPart.GROOVE)
        assertEquals(DancerDirector.Phase.DANCE, dancer.phase, "minimum visit is longer than 8 s")
        dancer.update(13_000L, true, 0f, true, SongPart.GROOVE)
        assertEquals(DancerDirector.Phase.EXIT, dancer.phase)
    }
}
