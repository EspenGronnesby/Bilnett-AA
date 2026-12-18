package com.kododake.aabrowser.rave

import kotlin.test.*

class MusicMixTest {
    private val base = arrayOf("1", "2", "2", "3", "4", "5")
    private val releases = arrayOf("1", "A", "A", "B")
    @Test fun sourceOrderAndOverlap() {
        assertContentEquals(arrayOf("1", "2", "3", "4", "5"), musicMix(base, releases, 0))
        assertContentEquals(arrayOf("1", "2", "3", "4", "A"), musicMix(base, releases, 20))
        assertContentEquals(arrayOf("1", "A", "2", "B"), musicMix(base, releases, 50))
        assertContentEquals(arrayOf("A", "B"), musicMix(base, releases, 100))
    }

    @Test fun insufficientReleasesNeverSilentlyReplaced() {
        assertTrue(musicMix(base, base, 20).isEmpty())
        assertTrue(musicMix(emptyArray(), releases, 50).isEmpty())
        assertFailsWith<IllegalArgumentException> { musicMix(base, releases, 23) }
    }
}
