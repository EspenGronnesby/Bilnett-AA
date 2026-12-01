package com.kododake.aabrowser.rave

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class LayoutPresetsTest {
    private fun side(base: String, cover: Any = 120, split: Any = 55) =
        """{"base":"$base","cover":$cover,"title":100,"lyrics":90,"clock":110,"showClock":true,"corner":"br","split":$split}"""
    private fun lib(portrait: String = side("original"), landscape: String = side("party"), active: String = "\"a\"") =
        """{"active":$active,"items":[{"id":"b","preset":{"name":"Annen","portrait":${side("lyrics")},"landscape":${side("standard")}}},
           {"id":"a","preset":{"version":1,"name":"Bil","portrait":$portrait,"landscape":$landscape}}]}"""

    @Test fun readsTheActiveLayout() {
        val p = LayoutPresets.parseActive(lib())!!
        assertEquals("Bil", p.name)
        assertEquals("party", p.landscape.base)
        assertEquals(1.2f, p.landscape.coverF, 1e-6f)
        assertEquals(.55f, p.landscape.splitF, 1e-6f)
        assertEquals(false, p.landscape.clockTop)
        assertEquals(false, p.landscape.clockLeft)
    }

    @Test fun nothingActiveOrBrokenMeansTheNormalLayout() {
        assertNull(LayoutPresets.parseActive(null))
        assertNull(LayoutPresets.parseActive("ikke json"))
        assertNull(LayoutPresets.parseActive(lib(active = "null")))
        assertNull(LayoutPresets.parseActive(lib(active = "\"finnes-ikke\"")))
    }

    @Test fun refusesValuesTheEditorWouldNeverWrite() {
        assertNull(LayoutPresets.parseActive(lib(landscape = side("standard", cover = 300))))
        assertNull(LayoutPresets.parseActive(lib(landscape = side("standard", cover = 99.5))))
        assertNull(LayoutPresets.parseActive(lib(landscape = side("standard", split = 20))))
        // Keep a web-only base in the shared file while Android displays its closest layout.
        assertEquals("poster", LayoutPresets.parseActive(lib(portrait = side("poster")))?.portrait?.base)
        assertEquals(RaveMode.STANDARD, LayoutPresets.modeFor("poster", portrait = true))
        assertNull(LayoutPresets.parseActive(lib(landscape = side("original"))))
    }
}
