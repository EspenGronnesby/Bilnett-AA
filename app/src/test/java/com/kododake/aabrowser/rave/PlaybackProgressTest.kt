package com.kododake.aabrowser.rave

import org.junit.Assert.assertEquals
import org.junit.Test

class PlaybackProgressTest {
    @Test fun invalidSessionTimestampsNeverAddDeviceUptime() {
        assertEquals(4200L, playbackPosition(4200L, 0L, 90000000L, 1f))
        assertEquals(4200L, playbackPosition(4200L, 600L, 500L, 1f))
        assertEquals(0L, playbackPosition(-1L, 200L, 500L, 1f))
        assertEquals(4200L, playbackPosition(4200L, 200L, 500L, Float.NaN))
    }

    @Test fun positionFollowsSpeedAndStaysStillOnPause() {
        assertEquals(4650L, playbackPosition(4200L, 200L, 500L, 1.5f))
        assertEquals(4200L, playbackPosition(4200L, 200L, 500L, 0f))
        assertEquals(0L, playbackPosition(200L, 200L, 500L, -1f))
    }

    @Test fun nextCardWaitsForTheEightSecondWindowAtPlaybackSpeed() {
        assertEquals(232000L, nextCardDelayMs(240000L, 1f))
        assertEquals(1000L, nextCardDelayMs(10000L, 2f))
        assertEquals(2000L, nextCardDelayMs(9000L, .5f))
        assertEquals(1L, nextCardDelayMs(8001L, 2f))
        assertEquals(100L, nextCardDelayMs(8000L, 1f))
        assertEquals(35L, nextCardDelayMs(70L, 2f))
    }

    @Test fun nextCardDoesNotPollWhenStoppedOrWithoutAValidClock() {
        for (speed in listOf(0f, -1f, Float.NaN, Float.POSITIVE_INFINITY)) {
            assertEquals(null, nextCardDelayMs(5000L, speed))
        }
        assertEquals(null, nextCardDelayMs(0L, 1f))
        assertEquals(null, nextCardDelayMs(-1L, 1f))
    }

    @Test fun seekMatchesDrawnEndpoints() {
        for (x in listOf(-5f, 8f)) assertEquals(0f, seekFraction(x, 116, 8f), 0f)
        assertEquals(.25f, seekFraction(33f, 116, 8f), 0f)
        for (x in listOf(108f, 120f)) assertEquals(1f, seekFraction(x, 116, 8f), 0f)
        assertEquals(0f, seekFraction(0f, 0, 8f), 0f)
    }

    @Test fun clockClampsUnknownPositionsAndPadsSeconds() {
        assertEquals("0:00", playbackClock(-1))
        assertEquals("0:59", playbackClock(59_999))
        assertEquals("1:00", playbackClock(60_000))
        assertEquals("60:01", playbackClock(3_601_000))
    }
}
