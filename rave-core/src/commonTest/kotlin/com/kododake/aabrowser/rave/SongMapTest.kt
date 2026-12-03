package com.kododake.aabrowser.rave

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SongMapTest {
    private val bar = 1600f
    private fun p(a: Long, b: Long, part: SongPart, fake: Boolean = false, conf: Float = 1f, src: MapSource = MapSource.REVIEW) =
        MapPart(a, b, part, fake, conf, src)

    private fun song(src: MapSource = MapSource.REVIEW) = SongMap(180_000L, true, listOf(
        p(0, 30_000, SongPart.INTRO, src = src), p(30_000, 40_000, SongPart.BUILDUP, src = src),
        p(40_000, 43_000, SongPart.DROP, fake = true, src = src), p(43_000, 50_000, SongPart.BUILDUP, src = src),
        p(50_000, 80_000, SongPart.DROP, src = src), p(80_000, 110_000, SongPart.BREAKDOWN, src = src),
        p(110_000, 120_000, SongPart.BUILDUP, src = src), p(120_000, 150_000, SongPart.DROP, src = src),
        p(150_000, 180_000, SongPart.OUTRO, src = src)))

    /** Spiller kartet jevnt med 20 ms steg; [hits] er tidene lyden smeller. */
    private fun play(f: SongMapFollower, from: Long, to: Long, hits: List<Long> = emptyList(), delay: Long = 0L): List<Pair<Long, SongPart?>> =
        (from..to step 20).map { t -> t to f.update(t, hits.any { t - it in 0L until 20L }, bar) }

    @Test fun tellsWhatComes() {
        val a = assertNotNull(song().at(45_000))
        assertEquals(SongPart.BUILDUP, a.part); assertEquals(SongPart.DROP, a.nextPart); assertFalse(a.nextFake)
        assertEquals(5_000L, a.msToDrop); assertEquals(0, a.dropNumber); assertEquals(2, a.dropCount)
        // Et fake drop teller ikke som neste drop.
        assertEquals(15_000L, assertNotNull(song().at(35_000)).msToDrop)
        assertTrue(assertNotNull(song().at(35_000)).nextFake)
        assertEquals(2, assertNotNull(song().at(130_000)).dropNumber)
        assertEquals(-1L, assertNotNull(song().at(130_000)).msToDrop)
        assertNull(song().at(200_000))
    }

    @Test fun textRoundTripAndBrokenText() {
        val m = song(); val back = assertNotNull(SongMap.decode(m.encode()))
        assertEquals(m.parts, back.parts); assertTrue(back.complete); assertEquals(180_000L, back.durationMs)
        for (bad in listOf("", "x", "2;1;1;0,1,DROP,0,100,TAP", "1;1000;1", "1;1000;1;0,500,KAOS,0,100,TAP", "1;1000;1;a,500,DROP,0,100,TAP", "1;1000;1;500,100,DROP,0,100,TAP"))
            assertNull(SongMap.decode(bad), bad)
    }

    @Test fun overlapIsCut() {
        val m = SongMap(60_000, true, listOf(p(0, 60_000, SongPart.INTRO), p(20_000, 40_000, SongPart.DROP)))
        assertEquals(20_000L, m.parts[0].endMs)
        assertNull(m.at(50_000))
    }

    @Test fun seekAndJoinInTheMiddle() {
        val f = SongMapFollower(); f.setMap(song())
        assertEquals(SongPart.DROP, play(f, 60_000, 61_000).last().second)          // kom inn midt i dropet
        assertEquals(SongPart.BREAKDOWN, play(f, 90_000, 91_000).last().second)     // spolte frem
        assertEquals(SongPart.INTRO, play(f, 5_000, 6_000).last().second)           // spolte tilbake
    }

    @Test fun smallBackwardsJitterDoesNotFlipThePart() {
        val f = SongMapFollower(); f.setMap(song())
        play(f, 79_000, 80_100)
        assertEquals(SongPart.BREAKDOWN, f.update(79_900, false, bar))
    }

    @Test fun dropStartsOnTheRealSlam() {
        val f = SongMapFollower(); f.setMap(song())
        val r = play(f, 48_000, 52_000, hits = listOf(49_600))
        assertEquals(49_600L, r.first { it.second == SongPart.DROP }.first)
        assertTrue(r.filter { it.first >= 49_600 }.all { it.second == SongPart.DROP })
    }

    @Test fun dropWithoutAudibleSlamStillStarts() {
        val f = SongMapFollower(); f.setMap(song())
        val r = play(f, 48_000, 52_000)
        assertTrue(r.first { it.second == SongPart.DROP }.first in 50_250L..50_280L, "ventet litt på smellet")
        assertEquals(SongPart.BUILDUP, r.first { it.first == 50_100L }.second)
    }

    @Test fun slamFarFromAKnownDropIsNotADrop() {
        val f = SongMapFollower(); f.setMap(song())
        assertTrue(play(f, 85_000, 100_000, hits = listOf(90_000, 95_000)).all { it.second == SongPart.BREAKDOWN })
    }

    @Test fun fakeDropIsShownAsBuildUp() {
        val f = SongMapFollower(); f.setMap(song())
        assertTrue(play(f, 39_000, 48_000, hits = listOf(40_000)).all { it.second == SongPart.BUILDUP })
    }

    @Test fun learnsTheDelayFromTwoSureHits() {
        val f = SongMapFollower(); f.setMap(song())
        play(f, 48_000, 52_000, hits = listOf(50_300)); assertEquals(0L, f.offsetMs)
        play(f, 118_000, 122_000, hits = listOf(120_300)); assertTrue(f.offsetMs in 290L..330L, "${f.offsetMs}")
        // Neste sang på samme anlegg: smellet ventes på riktig sted fra start.
        f.setMap(song())
        val r = play(f, 48_000, 52_000)
        assertTrue(r.first { it.second == SongPart.DROP }.first in 50_500L..50_600L)
    }

    @Test fun automaticMapThatDoesNotFitIsSwitchedOff() {
        val f = SongMapFollower(); f.autoMayControl = true; f.setMap(song(MapSource.AUTO))
        play(f, 45_000, 60_000); assertFalse(f.rejected)
        play(f, 115_000, 125_000); assertTrue(f.rejected)
        assertNull(f.update(126_000, false, bar)); assertNull(f.ahead)
        // Det Espen har godkjent, slås aldri av.
        val g = SongMapFollower(); g.setMap(song()); play(g, 45_000, 60_000); play(g, 115_000, 125_000); assertFalse(g.rejected)
    }

    @Test fun automaticMapsOnlyShadowUntilTheGate() {
        val f = SongMapFollower(); f.setMap(song(MapSource.AUTO))
        assertTrue(play(f, 0, 60_000).all { it.second == null }); assertNull(f.ahead)
    }

    @Test fun unsureAutomaticPartLeavesItToTheSound() {
        val f = SongMapFollower(); f.autoMayControl = true
        f.setMap(SongMap(60_000, true, listOf(p(0, 60_000, SongPart.BREAKDOWN, conf = .4f, src = MapSource.AUTO))))
        assertNull(f.update(1_000, false, bar))
    }

    @Test fun tapsBecomeASparseMap() {
        val m = assertNotNull(SongMap.fromTaps(listOf(MapTap(30_000, SongPart.BUILDUP), MapTap(40_000, SongPart.DROP), MapTap(44_000, SongPart.BUILDUP),
            MapTap(50_000, SongPart.DROP), MapTap(120_000, SongPart.BREAKDOWN)), 180_000))
        assertFalse(m.complete)
        assertEquals(listOf(29_400L, 39_400L, 43_400L, 49_400L, 119_400L), m.parts.map { it.startMs })   // reaksjonstid én gang
        assertEquals(listOf(false, true, false, false, false), m.parts.map { it.fake })
        assertEquals(49_400L + SongMap.TAP_HOLD_MS, m.parts[3].endMs)
        assertNull(m.at(90_000))                                                                          // hull → live bestemmer
        assertNull(SongMap.fromTaps(emptyList(), 1))
    }

    @Test fun exactTapsKeepTheirTime() = assertEquals(40_000L, assertNotNull(SongMap.fromTaps(listOf(MapTap(40_000, SongPart.DROP, true)), 1)).dropStarts[0])

    @Test fun overlayOnlyChangesWhatTheTopKnows() {
        val m = song().overlay(SongMap(180_000, false, listOf(p(85_000, 95_000, SongPart.DROP, src = MapSource.TAP))))
        assertEquals(SongPart.BREAKDOWN, m.at(82_000)?.part); assertEquals(SongPart.DROP, m.at(90_000)?.part)
        assertEquals(SongPart.BREAKDOWN, m.at(100_000)?.part); assertTrue(m.complete); assertEquals(3, m.dropStarts.size)
    }

    @Test fun seekingIntoDropsIsNotAMiss() {
        val f = SongMapFollower(); f.autoMayControl = true; f.setMap(song(MapSource.AUTO))
        repeat(3) { play(f, 52_500, 54_500); play(f, 121_800, 124_500) }
        assertFalse(f.rejected)
    }

    @Test fun aBigDelayIsLearnedToo() {
        val f = SongMapFollower(); f.setMap(song())
        play(f, 48_000, 53_000, hits = listOf(51_200)); play(f, 118_000, 123_000, hits = listOf(121_200))
        assertTrue(f.offsetMs in 1_180L..1_230L, "${f.offsetMs}")
    }

    @Test fun seekFromOneDropToAnotherGivesTheRightKind() {
        val s = HardstyleStructure(); s.newTrack(1_000); s.setMap(song())
        for (t in 130_000L..131_000L step 20) s.update(frame(1), t, t, 180_000)
        assertEquals(DropKind.LAST, s.dropKind); assertEquals(2, s.drops)
        for (t in 60_000L..61_000L step 20) s.update(frame(1), t + 72_000, t, 180_000)
        assertEquals(DropKind.FIRST, s.dropKind); assertEquals(1, s.drops)
    }

    @Test fun aDropIsNotTheLastWhenTheMapKnowsOfMore() {
        val s = HardstyleStructure(); s.newTrack(1_000)
        s.setMap(SongMap(100_000, false, listOf(p(65_000, 75_000, SongPart.DROP), p(75_000, 80_000, SongPart.BREAKDOWN), p(80_000, 95_000, SongPart.DROP))))
        for (t in 66_000L..67_000L step 20) s.update(frame(1), t, t, 100_000)
        assertEquals(DropKind.FIRST, s.dropKind)
        for (t in 82_000L..83_000L step 20) s.update(frame(1), t, t, 100_000)
        assertEquals(DropKind.LAST, s.dropKind)
    }

    @Test fun aTapOnTheThirdDropIsNotTheFirst() {
        val s = HardstyleStructure(); s.newTrack(1_000)
        for (t in listOf(10_000L, 30_000L)) { s.force(SongPart.DROP, t, "test"); s.force(SongPart.BREAKDOWN, t + 9_000, "test") }
        assertEquals(2, s.drops)
        s.force(SongPart.DROP, 50_000, "test")
        s.setMap(SongMap(200_000, false, listOf(p(50_000, 76_000, SongPart.DROP, src = MapSource.TAP))))
        for (t in 65_000L..70_000L step 20) s.update(frame(1), t, t, 200_000)
        assertEquals(3, s.drops); assertEquals(DropKind.MIDDLE, s.dropKind)
    }

    @Test fun automaticPartsInTheShadowDoNotCount() {
        val auto = song(MapSource.AUTO)
        val m = auto.overlay(SongMap(180_000, false, listOf(p(50_000, 60_000, SongPart.DROP, src = MapSource.TAP))))
        val f = SongMapFollower(); f.setMap(m); play(f, 55_000, 56_000)
        val a = assertNotNull(f.ahead)
        assertEquals(1, a.dropCount); assertEquals(-1L, a.msToDrop); assertFalse(assertNotNull(f.active).complete)
        assertTrue(assertNotNull(f.map).hasAuto)
    }

    @Test fun noPositionMeansNoMap() { val f = SongMapFollower(); f.setMap(song()); assertNull(f.update(-1, true, bar)) }

    // ---- nøkkel ----
    @Test fun sameSongSameKeyAcrossPlayers() {
        assertEquals("pop smoke|dior", SongKey.base("Dior", "Pop Smoke • Lossless"))
        assertEquals(SongKey.base("Destiny - Edit", "Headhunterz"), SongKey.base("Destiny", "Headhunterz"))
        assertEquals("ynw melly|suicidal remix", SongKey.base("Suicidal (feat. Juice WRLD) - Remix", "YNW Melly"))
        assertEquals("blåsemafian|børs café", SongKey.base("Børs & Café", "BLÅSEMAFIAN").replace("børs  café", "børs café"))
    }
    @Test fun versionsAreKeptApart() {
        assertFalse(SongKey.base("Outside (Slowed)", "Voltak") == SongKey.base("Outside", "Voltak"))
        assertFalse(SongKey.base("Titanium (Extended Mix)", "A") == SongKey.base("Titanium", "A"))
        val a = SongKey.versioned("Titanium (Radio Edit)", "A", 180_400); val b = SongKey.versioned("Titanium", "A", 240_000)
        assertEquals("a|titanium|180", a); assertFalse(a == b)
        assertEquals("", SongKey.versioned("Titanium", "A", 0))
        assertTrue(a in SongKey.lookups("Titanium", "A", 180_600)); assertFalse(b in SongKey.lookups("Titanium", "A", 180_600))
    }

    // ---- sammen med strukturanalysen ----
    private fun frame(beat: Int) = HardstyleFrame(subLevel = 30f, air = 12f, presence = 12f, bpm = 150f, beat = beat)

    @Test fun structureFollowsTheMapWithoutWaitingForProof() {
        val s = HardstyleStructure(); s.newTrack(1_000); s.setMap(song())
        var firstDrop = -1L; var dip = 0; var maxBuild = 0f
        for (t in 30_000L..60_000L step 20) {
            s.update(frame((t / 400).toInt()), t + 1_000, t, 180_000)
            if (firstDrop < 0 && s.part == SongPart.DROP) { firstDrop = t; assertTrue(s.effectsAllowed); assertEquals(DropKind.FIRST, s.dropKind) }
            if (s.part == SongPart.BUILDUP && s.hud.ready && s.hud.barInPhrase == 8) { dip++; assertTrue(t > 48_300, "dip for tidlig: $t") }
            if (s.part == SongPart.BUILDUP && t < 48_000) maxBuild = maxOf(maxBuild, s.hud.build)
            if (t in 40_000L..43_000L) { assertEquals(SongPart.BUILDUP, s.part); assertFalse(s.effectsAllowed) }
        }
        assertTrue(firstDrop in 50_000L..50_300L, "$firstDrop"); assertTrue(dip > 0); assertTrue(maxBuild <= MAP_BUILD_CAP)
        assertEquals(1, s.drops)
    }

    /** Regnestykket appen og nettsiden bruker for strobe, risting og bølger, ved full strukturvekt. */
    @Test fun theFirstDropReachesTheEffects() {
        for (step in listOf(8L, 11L, 16L, 33L)) {
            val s = HardstyleStructure(); s.newTrack(1_000)   // uten fake drop først: det gir dropet ekstra styrke
            s.setMap(SongMap(180_000, false, listOf(p(0, 40_000, SongPart.INTRO), p(40_000, 50_000, SongPart.BUILDUP), p(50_000, 80_000, SongPart.DROP), p(130_000, 160_000, SongPart.DROP))))
            var pi = 0f; var t = 30_000L
            while (t < 54_000L) { pi = 1f + (s.update(frame((t / 400).toInt()), t + 1_000, t, 180_000) - 1f) * 1f; t += step }
            assertEquals(DropKind.FIRST, s.dropKind); assertTrue(s.effectsAllowed)
            assertTrue(pi >= SHOW_DROP_FROM, "$step ms: $pi"); assertTrue(pi < .901f, "første drop skal ikke bli sterkere: $pi")
        }
    }

    @Test fun espensTapGoesBeforeTheMap() {
        val s = HardstyleStructure(); s.newTrack(1_000); s.setMap(song())
        for (t in 60_000L..62_000L step 20) s.update(frame(1), t, t, 180_000)
        assertEquals(SongPart.DROP, s.part); assertTrue(s.byMap)
        s.force(SongPart.BREAKDOWN, 62_020, "test")
        for (t in 62_040L..65_000L step 20) s.update(frame(1), t, t, 180_000)
        assertEquals(SongPart.BREAKDOWN, s.part); assertFalse(s.byMap)
    }

    @Test fun manualModeIgnoresTheMap() {
        val s = HardstyleStructure(); s.newTrack(1_000); s.manual = true; s.setMap(song())
        for (t in 60_000L..62_000L step 20) s.update(frame(1), t, t, 180_000)
        assertEquals(SongPart.INTRO, s.part); assertFalse(s.byMap)
    }

    @Test fun newSongForgetsTheMap() {
        val s = HardstyleStructure(); s.newTrack(1_000); s.setMap(song()); s.newTrack(2_000)
        for (t in 60_000L..61_000L step 20) s.update(frame(1), t, t, 180_000)
        assertNull(s.ahead); assertFalse(s.byMap)
    }
}
