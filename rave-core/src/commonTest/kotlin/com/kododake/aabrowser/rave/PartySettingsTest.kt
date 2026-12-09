package com.kododake.aabrowser.rave

import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class PartySettingsTest {
    @Test
    fun defaultsGiveTheSameNumbersAsBefore() {
        val s = PartySettings()
        assertTrue(s.isDefault)
        // Standard = Party-nivå Middels. Skrudd ned 2026-12-09 («alt er for mye»): risting .1, ingen strobe, blink .1, aura .6 (etter «Lav kan være Middels»).
        PartyFx.entries.forEach { assertEquals(PartyLevel.MEDIUM.value(it), s[it], .001f, it.name) }
        val expected = mapOf(PartyFx.WAVE_STRENGTH to 0f, PartyFx.SHAKE to .1f, PartyFx.STROBE to 0f, PartyFx.FLASHES to .1f, PartyFx.AURA_SIZE to .6f)
        PartyFx.entries.forEach { assertEquals(expected[it] ?: 1f, it.default, .001f, it.name) }
        s[PartyFx.SHAKE] = 1f; s[PartyFx.STROBE] = 1f; s[PartyFx.FLASHES] = 1f
        assertEquals(0f, s.waveAlpha)
        s[PartyFx.WAVE_STRENGTH] = 1f
        assertEquals(WAVE_ALPHA, s.waveAlpha)
        assertEquals(WAVE_WIDTH_FROM, s.waveWidthFrom)
        assertEquals(WAVE_WIDTH_TO, s.waveWidthTo)
        assertEquals(RIPPLE_MIN_GAP_MS, s.rippleGapMs)
        assertEquals(1f, s.shake); assertEquals(1f, s.strobe); assertEquals(1f, s.flashes)
        // Ganger med 1 gir nøyaktig samme tall (ingen avrunding).
        listOf(.123f, .5f, 3.7f, 1e-6f).forEach { x -> assertEquals(x, x * s.shake); assertEquals(x, x * s.flashes) }
    }

    @Test
    fun valuesAreClampedToTheirRange() {
        val s = PartySettings()
        s[PartyFx.WAVE_STRENGTH] = -1f; assertEquals(0f, s[PartyFx.WAVE_STRENGTH])
        s[PartyFx.WAVE_STRENGTH] = 5f; assertEquals(2f, s[PartyFx.WAVE_STRENGTH])
        s[PartyFx.WAVE_WIDTH] = 0f; assertEquals(.5f, s[PartyFx.WAVE_WIDTH])
        s[PartyFx.WAVE_WIDTH] = 9f; assertEquals(2f, s[PartyFx.WAVE_WIDTH])
        s[PartyFx.WAVE_OFTEN] = .1f; assertEquals(.5f, s[PartyFx.WAVE_OFTEN])
        s[PartyFx.SHAKE] = Float.NaN; assertEquals(PartyFx.SHAKE.default, s[PartyFx.SHAKE], .001f)
        s[PartyFx.STROBE] = 0f; assertEquals(0f, s.strobe)
        s[PartyFx.FLASHES] = 2.5f; assertEquals(2f, s.flashes)
        assertTrue(!s.isDefault)
        s.reset()
        assertTrue(s.isDefault)
    }

    @Test
    fun effectNumbersFollowTheSettings() {
        val s = PartySettings()
        s[PartyFx.WAVE_STRENGTH] = 0f; assertEquals(0f, s.waveAlpha)
        s[PartyFx.WAVE_STRENGTH] = 2f; assertEquals(WAVE_ALPHA * 2f, s.waveAlpha)
        s[PartyFx.WAVE_WIDTH] = .5f
        assertEquals(WAVE_WIDTH_FROM * .5f, s.waveWidthFrom); assertEquals(WAVE_WIDTH_TO * .5f, s.waveWidthTo)
        // «Sjelden» = dobbelt så lenge mellom, «ofte» = halvparten.
        s[PartyFx.WAVE_OFTEN] = .5f; assertEquals(RIPPLE_MIN_GAP_MS * 2, s.rippleGapMs)
        s[PartyFx.WAVE_OFTEN] = 2f; assertEquals(RIPPLE_MIN_GAP_MS / 2, s.rippleGapMs)
    }

    @Test
    fun sliderMiddleIsExactlyOneAndEndsAreTheLimits() {
        PartyFx.entries.forEach { fx ->
            assertEquals(1f, fx.fromSlider(.5f), fx.name)
            assertEquals(1f, fx.fromSlider(.5f + PARTY_FX_SNAP / 2f), fx.name)
            assertEquals(fx.min, fx.fromSlider(0f), fx.name)
            assertEquals(fx.max, fx.fromSlider(1f), fx.name)
            assertTrue(abs(fx.toSlider(1f) - .5f) < 1e-5f, fx.name)
            // Fram og tilbake gir samme plass.
            listOf(.1f, .3f, .7f, .9f).forEach { p -> assertTrue(abs(fx.toSlider(fx.fromSlider(p)) - p) < 1e-4f, "${fx.name} $p") }
        }
        assertEquals(PartyFx.WAVE_OFTEN, PartyFx.of("bolger_ofte"))
        assertEquals(null, PartyFx.of("ukjent"))
    }

    @Test
    fun textIsShortAndPlain() {
        assertEquals("Av", partyFxText(0f))
        assertEquals("Myk", partyFxText(0f, PartyFx.AURA_SHARP))
        assertEquals("Av", partyFxText(0f, PartyFx.SHAKE))
        assertEquals("1×", partyFxText(1f))
        assertEquals("0,5×", partyFxText(.5f))
        assertEquals("1,3×", partyFxText(1.26f))
        assertEquals("2×", partyFxText(2f))
    }

    @Test fun partyLevelsMediumIsAsBeforeLowHasNoStrobeHighIsMore() {
        PartyFx.entries.forEach { assertEquals(it.default, PartyLevel.MEDIUM.value(it)) }
        assertEquals(0f, PartyLevel.LOW.value(PartyFx.STROBE)); assertTrue(PartyLevel.HIGH.value(PartyFx.STROBE) > 0f)
        PartyFx.entries.forEach { fx ->
            assertTrue(PartyLevel.LOW.value(fx) <= fx.default + 1e-6f, "lav ${fx.key}")
            assertTrue(PartyLevel.HIGH.value(fx) >= fx.default - 1e-6f, "høy ${fx.key}")
            assertEquals(fx.clamp(PartyLevel.HIGH.value(fx)), PartyLevel.HIGH.value(fx))
        }
        PartyLevel.entries.forEach { l -> assertEquals(l, PartyLevel.matching { l.value(it) }) }
        assertEquals(null, PartyLevel.matching { if (it == PartyFx.SHAKE) .7f else it.default })
    }

    @Test fun oldStrongerLevelsAreUpgradedToTheMilderOnes() {
        PartyLevel.entries.forEach { l ->
            assertEquals(l, PartyLevel.upgrade { PartyLevel.oldValue(0, l, it) })
            assertEquals(null, PartyLevel.upgrade { l.value(it) })
            PartyFx.entries.forEach { fx -> assertTrue(l.value(fx) <= PartyLevel.oldValue(0, l, fx) + 1e-6f, "${l.key} ${fx.key} er mildere") }
        }
    }

    @Test fun levelsMoveClearlyDifferentAndNeverMoreThanBefore() {
        val s = PartySettings()
        assertEquals(PartyLevel.MEDIUM.strength, s.strength)
        PartyLevel.entries.forEach { l -> PartyFx.entries.forEach { s[it] = l.value(it) }; assertEquals(l.strength, s.strength) }
        s[PartyFx.SHAKE] = .77f
        assertEquals(PartyLevel.MEDIUM.strength, s.strength)
        assertTrue(PartyLevel.LOW.strength <= PartyLevel.MEDIUM.strength && PartyLevel.MEDIUM.strength < PartyLevel.HIGH.strength)
        assertTrue(PartyLevel.HIGH.strength < .5f, "Høy under den gamle faste styrken")
        assertTrue(PartyLevel.LOW.motion < PartyLevel.MEDIUM.motion && PartyLevel.MEDIUM.motion < PartyLevel.HIGH.motion && PartyLevel.HIGH.motion < 1f)
        // Auraens tak: tydelig lavere for hvert steg ned.
        // Taket utenfor coveret (andel av coverbredden), og hvor kraftig bulene drives (bevegelse × utslag).
        val ceiling = PartyLevel.entries.associateWith { l -> PartyFx.entries.forEach { s[it] = l.value(it) }; ORB_REACH_MAX * s.auraSize * s.auraReach - ORB_GAP }
        val drive = PartyLevel.entries.associateWith { l -> PartyFx.entries.forEach { s[it] = l.value(it) }; s.motion * s.auraSize }
        assertTrue(ceiling.getValue(PartyLevel.MEDIUM) < .6f * ceiling.getValue(PartyLevel.HIGH))
        assertTrue(ceiling.getValue(PartyLevel.LOW) < .6f * ceiling.getValue(PartyLevel.MEDIUM))
        // Men ingen nivå skal miste auraen («nå er jo ingen aura»).
        assertTrue(ceiling.getValue(PartyLevel.LOW) > .04f && drive.getValue(PartyLevel.LOW) > .15f, "Lav: $ceiling $drive")
        assertTrue(drive.getValue(PartyLevel.MEDIUM) > .35f)
        assertTrue(PartyLevel.LOW.floor > PartyLevel.MEDIUM.floor && PartyLevel.MEDIUM.floor > PartyLevel.HIGH.floor)
        assertEquals(0f, PartyLevel.HIGH.floor)
        assertTrue(maxVolumeBoost(1f) <= 1.15f + 1e-6f)
    }

    @Test fun theMiddleFromBeforeBecomesTheNewMiddleAndTheOldLowIsTheNewMiddle() {
        assertEquals(PartyLevel.MEDIUM, PartyLevel.upgrade { PartyLevel.oldValue(1, PartyLevel.MEDIUM, it) })
        val oldLow = mapOf(PartyFx.SHAKE to .1f, PartyFx.FLASHES to .1f, PartyFx.AURA_SIZE to .6f)
        assertEquals(PartyLevel.MEDIUM, PartyLevel.matching { oldLow[it] ?: if (it == PartyFx.WAVE_STRENGTH || it == PartyFx.STROBE) 0f else 1f })
        assertTrue(PartyLevel.oldValue(1, PartyLevel.LOW, PartyFx.SHAKE).isNaN())
    }
}
