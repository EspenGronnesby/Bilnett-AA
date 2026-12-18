package com.kododake.aabrowser.rave

import org.junit.Assert.assertEquals
import org.junit.Test

class PlaylistTest {
    private val songs = listOf(10L to "a", 11L to "b", 12L to "a", 13L to "c")
    private fun index(id: Long?, media: String?) = activeIndex(songs, id, media, { it.first }, { it.second })

    @Test fun duplicateTracksUseTheirOccurrence() {
        assertEquals(2, index(12, "a"))
        assertEquals(0, index(10, "a"))
        assertEquals(-1, index(-1, "a"))
    }

    @Test fun noJumpOnOutdatedQueue() {
        assertEquals(-1, index(48, "b"))
        assertEquals(-1, index(null, null))
        assertEquals(-1, index(null, ""))
    }

    @Test fun uniqueTrackIsFallbackWhenSessionOmitsActiveId() {
        assertEquals(1, index(-1, "b"))
        assertEquals(3, index(null, "c"))
    }
}
