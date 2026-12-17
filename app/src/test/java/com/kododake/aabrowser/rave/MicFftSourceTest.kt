package com.kododake.aabrowser.rave

import org.junit.Assert.*
import org.junit.Test

class MicFftSourceTest {
    @Test fun partialReadsFillExactlyOneBlock() {
        val requests = mutableListOf<Pair<Int, Int>>()
        assertTrue(readMicBlock(8) { offset, remaining ->
            requests.add(offset to remaining)
            minOf(3, remaining)
        })
        assertEquals(listOf(0 to 8, 3 to 5, 6 to 2), requests)
    }

    @Test fun noRetryAfterFailedOrStoppedInput() {
        for (result in listOf(-6, -3, 0)) {
            var calls = 0
            assertFalse(readMicBlock(8) { _, _ ->
                when (++calls) {
                    1 -> 3
                    2 -> result
                    else -> error("Read again after audio input failed")
                }
            })
            assertEquals(2, calls)
        }
    }
}
