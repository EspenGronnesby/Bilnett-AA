package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals

class VocalStartAlignerTest {
    @Test fun leavesOnTimeVocalsAlone() {
        val sync = VocalStartAligner()
        sync.observe(9_900, 10_000, .7f, 1f, 0f)
        sync.observe(10_700, 10_000, .8f, 1f, 0f)
        assertEquals(0, sync.delayMs)
    }

    @Test fun alignsTwoLateVocalOnsets() {
        val sync = VocalStartAligner()
        sync.observe(9_900, 10_000, 0f, 0f, 0f)
        sync.observe(11_000, 10_000, .5f, 1f, 0f)
        sync.observe(11_100, 10_000, .5f, 0f, 0f)
        sync.observe(11_400, 10_000, .5f, 1f, 0f)
        assertEquals(1_000, sync.delayMs)
    }

    @Test fun ignoresSingleLeadAndSeek() {
        val sync = VocalStartAligner()
        sync.observe(10_800, 10_000, .5f, 1f, 0f)
        sync.observe(11_100, 10_000, .1f, 0f, 0f)
        sync.observe(12_300, 10_000, .5f, 0f, 0f)
        assertEquals(0, sync.delayMs)
        sync.reset()
        sync.observe(8_000, 10_000, 0f, 0f, 0f)
        sync.observe(11_000, 10_000, .7f, 1f, 0f)
        assertEquals(0, sync.delayMs)
    }
}
