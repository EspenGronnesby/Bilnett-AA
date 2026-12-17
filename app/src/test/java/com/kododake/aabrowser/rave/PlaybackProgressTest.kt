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
