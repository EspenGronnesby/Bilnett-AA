package com.kododake.aabrowser.rave

import kotlin.test.*

class SongBoxTest {
    // Samme vektor som web/scripts/songbox-test.mjs: appen og nettsiden må låse likt.
    private val key = SongBox.key("AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8")!!
    private val plain = "s|a|180\tR1|0||0||0|\næøå 🎵\n"
    private val vector = "AQABAgMEBQYHCAkKCzR+t2f03fIS33Dru82VSBH/5vs+M92cxPvCxXWC57W4fugjHEJlIR1nXOmMT5tFnw=="

    @Test fun sameAsTheWebsite() {
        assertEquals(vector, SongBox.lock(plain, key, ByteArray(12) { it.toByte() }))
        assertEquals(plain, SongBox.unlock(vector, key))
    }

    @Test fun everyLockIsDifferentButOpensTheSame() {
        val a = SongBox.lock(plain, key); val b = SongBox.lock(plain, key)
        assertNotEquals(a, b); assertEquals(plain, SongBox.unlock(a, key)); assertEquals(plain, SongBox.unlock(b, key))
    }

    @Test fun wrongKeyOrBrokenBoxGivesNothing() {
        assertNull(SongBox.unlock(vector, ByteArray(32)))
        val bytes = java.util.Base64.getDecoder().decode(vector)
        bytes[20] = (bytes[20] + 1).toByte()
        assertNull(SongBox.unlock(java.util.Base64.getEncoder().encodeToString(bytes), key))
        bytes[0] = 2
        assertNull(SongBox.unlock(java.util.Base64.getEncoder().encodeToString(bytes), key), "ukjent versjon")
        assertNull(SongBox.unlock("ikke base64!", key)); assertNull(SongBox.unlock("", key))
        assertNull(SongBox.key("for kort")); assertNull(SongBox.key(""))
    }
}
