package com.kododake.aabrowser.rave

import kotlin.math.abs
import kotlin.test.*

class SongMapperTest {
    /** Laget sang, 400 ms slag: intro, build-up, drop, breakdown, build-up, drop, avslutning. */
    private fun slots(falseHitAt: Int = -100): List<MapSlot> = (0 until 400).map { i ->
        val drop = i in 100 until 164 || i in 260 until 340
        val build = i in 84 until 100 || i in 244 until 260
        val live = when { drop || i in falseHitAt until falseHitAt + 6 -> SongPart.DROP; i < 60 -> SongPart.INTRO; else -> SongPart.BREAKDOWN }
        val w = (i % 4) * .2f
        MapSlot(i * 400L + 400, 400f, if (drop) 40f + w else if (build) 8f + w else 22f + w, if (drop) 30f + w else if (build) 18f + w else 12f + w,
            if (drop) 30f + w else 14f + w, if (drop) 1f else 0f, if (build) 2f else 0f, FloatArray(12) { b -> if (drop) .8f else if (build) .05f * b else .2f }, live)
    }

    @Test fun findsDropsAndTheBuildUpBeforeThem() {
        val m = assertNotNull(SongMapper.build(slots(), 160_000, true))
        assertEquals(2, m.dropStarts.size, m.encode())
        assertTrue(abs(m.dropStarts[0] - 40_000) <= 400 && abs(m.dropStarts[1] - 104_000) <= 400, m.dropStarts.toString())
        assertEquals(SongPart.BUILDUP, m.at(38_000)?.part); assertEquals(SongPart.BUILDUP, m.at(102_000)?.part)
        assertEquals(SongPart.INTRO, m.at(5_000)?.part); assertEquals(SongPart.BREAKDOWN, m.at(80_000)?.part)
        assertEquals(SongPart.OUTRO, m.at(158_000)?.part)
        assertTrue(m.parts.all { it.source == MapSource.AUTO })
    }
    @Test fun liveHitThatNeverBecameFullIsDropped() {
        val m = assertNotNull(SongMapper.build(slots(falseHitAt = 200), 160_000, true))
        assertEquals(2, m.dropStarts.size); assertNotEquals(SongPart.DROP, m.at(81_500)?.part)
    }
    @Test fun evenOrShortSoundGivesNoMap() {
        val s = slots()
        assertNull(SongMapper.build(s.map { MapSlot(it.posMs, 400f, 20f, 20f, 20f, 0f, 0f, FloatArray(12) { .3f }, SongPart.INTRO) }, 160_000, true))
        assertNull(SongMapper.build(s.take(40), 160_000, true))
    }
    @Test fun theMapSurvivesSaving() { val m = assertNotNull(SongMapper.build(slots(), 160_000, true)); assertEquals(m.parts, assertNotNull(SongMap.decode(m.encode())).parts) }
    @Test fun twoPlaysThatAgreeAreSurer() {
        val m = assertNotNull(SongMapper.build(slots(), 160_000, true))
        assertTrue(SongMapper.merge(m, m).parts[0].conf > m.parts[0].conf)
        val other = SongMap(160_000, true, listOf(MapPart(0, 60_000, SongPart.INTRO, conf = .65f, source = MapSource.AUTO), MapPart(60_000, 160_000, SongPart.DROP, conf = .65f, source = MapSource.AUTO)))
        assertEquals(.5f, SongMapper.merge(m, other).parts[0].conf)
        val espen = SongMap(160_000, true, listOf(MapPart(1, 2_000, SongPart.DROP)))
        assertSame(espen, SongMapper.merge(espen, m)); assertSame(m, SongMapper.merge(null, m))
    }
    @Test fun aPlayOfAnotherPieceNeverMixesIn() {
        fun piece(a: Long, b: Long, p: SongPart) = SongMap(160_000, false, listOf(MapPart(a, b, p, conf = .5f, source = MapSource.AUTO)))
        val whole = assertNotNull(SongMapper.build(slots(), 160_000, true)); val half = piece(0, 90_000, SongPart.BREAKDOWN)
        assertSame(whole, SongMapper.merge(whole, half)); assertSame(whole, SongMapper.merge(half, whole))
        assertSame(half, SongMapper.merge(half, piece(100_000, 160_000, SongPart.DROP)))                    // lengst
        val later = piece(80_000, 160_000, SongPart.DROP); assertSame(later, SongMapper.merge(piece(0, 80_000, SongPart.INTRO), later)) // like langt: nyest
    }
    @Test fun onlyTheLongestUnbrokenPieceIsUsed() {
        val l = SongListener(); l.newTrack(0); val r = SongMapRecorder()
        fun play(from: Long, to: Long) { for (t in from..to step 20) { val f = HardstyleFrame(subLevel = 20f, spectrum = List(48) { .5f }, bpm = 150f); l.update(f, t, t); r.feed(f, l, SongPart.INTRO, t) } }
        play(0, 30_000); play(60_000, 90_000)
        assertNull(SongMapper.build(r, 100_000)) // to stykker på 30 % er ikke 60 %
    }
    @Test fun recorderCountsEachPlaceOnceAndKnowsHowMuchItHeard() {
        val r = SongMapRecorder(); val l = SongListener(); l.newTrack(0)
        fun play(from: Long, to: Long, clock: Long) { for (t in from..to step 20) { val f = HardstyleFrame(subLevel = 20f, spectrum = List(48) { .5f }, bpm = 150f); l.update(f, clock + t - from, t); r.feed(f, l, SongPart.INTRO, t) } }
        play(0, 40_000, 1); val one = r.ordered().size
        assertTrue(r.coverage(80_000) in .4f..0.55f, "${r.coverage(80_000)}")
        play(20_000, 40_000, 40_100)
        assertTrue(abs(r.ordered().size - one) <= 3, "${r.ordered().size} $one")
        assertTrue(r.ordered().zipWithNext().all { (a, b) -> b.posMs > a.posMs })
        assertNull(SongMapper.build(r, 80_000)); r.newTrack(); assertEquals(0f, r.coverage(80_000))
    }
}
