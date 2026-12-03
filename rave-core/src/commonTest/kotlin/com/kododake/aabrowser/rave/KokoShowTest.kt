package com.kododake.aabrowser.rave

import com.kododake.aabrowser.rave.KokoShow.Act
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class KokoShowTest {
    /** A made-up song at 150 BPM, 16 ms at a time like the screen. */
    private class Song(val show: KokoShow = KokoShow(firstWaitMs = 1_000_000L)) {
        var t = 1_000L
        /** Every act he went through, in order. */
        val acts = mutableListOf<Act>()
        val frames = mutableListOf<Pair<Act, Int>>()
        var visibility = 0f

        fun play(seconds: Double, part: SongPart, confirmed: Boolean = part == SongPart.DROP, kicks: Boolean = part == SongPart.DROP,
                 model: Float = 0f, playing: Boolean = true, hardstyle: Boolean = true, heavy: Float = 0f, kickLevel: Float = 1f): Song {
            val end = t + (seconds * 1000).toLong()
            while (t < end) {
                val kick = if (kicks && t % 400L < 30L) kickLevel else 0f
                visibility = show.update(KokoInput(t, playing, hardstyle, part, confirmed, model, kick, kick, heavy, 150f))
                if (acts.lastOrNull() != show.act) acts += show.act
                frames += show.act to show.glideFrame
                if (show.stomping && hardstyle) assertTrue(part == SongPart.DROP || part == SongPart.ANTI_CLIMAX, "hakken only in the drop")
                t += 16L
            }
            return this
        }
    }

    @Test fun theWholeShow() {
        val s = Song().play(10.0, SongPart.BREAKDOWN).play(8.0, SongPart.BUILDUP)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE), s.acts, "ordinary dance in the build-up")
        assertEquals(1f, s.visibility)
        s.play(1.0, SongPart.DROP, confirmed = false).play(15.0, SongPart.DROP)
        assertEquals(Act.HAKKEN, s.acts.last(), "hakken from the first kick")
        s.play(12.0, SongPart.BREAKDOWN)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.HAKKEN, Act.OUTRO, Act.BOW, Act.EXIT, Act.HIDDEN), s.acts)
        assertEquals(0f, s.visibility)
    }

    @Test fun ordinaryDanceRunsStraightIntoTheBow() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(15.0, SongPart.DROP).play(12.0, SongPart.BREAKDOWN)
        val outro = s.frames.filter { it.first == Act.OUTRO }.map { it.second }.distinct()
        assertEquals(KOKO_OUTRO_FROM, outro.first())
        assertEquals(KOKO_OUTRO_TO, outro.last())
        val bow = s.frames.filter { it.first == Act.BOW }.map { it.second }.distinct()
        assertEquals((KOKO_BOW_FROM until KOKO_FRAME_COUNT).toList(), bow)
        assertTrue(s.frames.filter { it.first == Act.EXIT }.all { it.second == KOKO_FRAME_COUNT - 1 }, "slides off in the bow")
    }

    @Test fun theNextVisitGoesOnWhereTheBuildUpDanceStopped() {
        val s = Song().play(6.0, SongPart.BUILDUP).play(15.0, SongPart.DROP)
        val stopped = s.frames.last { it.first == Act.GLIDE }.second
        s.play(20.0, SongPart.BREAKDOWN).play(15.0, SongPart.DROP).play(20.0, SongPart.BREAKDOWN)
        val from = s.frames.size
        s.play(3.0, SongPart.BUILDUP)
        val next = s.frames.drop(from).first { it.first == Act.GLIDE }.second
        assertTrue(stopped > 40 && next in stopped..stopped + 1, "stopped at $stopped, next visit at $next")
    }

    @Test fun theBowIsSavedForTheEnd() {
        val s = Song().play(2.0, SongPart.BUILDUP)
        // Kept on screen by a drop without kicks, longer than the whole clip.
        repeat(4) { s.play(1.0, SongPart.DROP, confirmed = false, kicks = true).play(6.0, SongPart.DROP, confirmed = false, kicks = false) }
        assertTrue(s.frames.filter { it.first != Act.BOW }.all { it.second < KOKO_BOW_FROM })
    }

    @Test fun waitsForAKickReallyHeard() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(3.0, SongPart.DROP, kicks = false)
        assertEquals(Act.GLIDE, s.acts.last(), "a drop without kicks: still the ordinary dance")
        s.play(2.0, SongPart.DROP, kickLevel = .85f)
        assertEquals(Act.GLIDE, s.acts.last(), "filled-in kicks don't start it")
        s.play(1.0, SongPart.DROP)
        assertEquals(Act.HAKKEN, s.acts.last())
        s.play(3.0, SongPart.DROP, kickLevel = .85f)
        assertEquals(Act.HAKKEN, s.acts.last(), "filled-in kicks keep it going")
        s.play(3.0, SongPart.DROP, kicks = false)
        assertEquals(Act.GLIDE, s.acts.last(), "the kick is gone: a pause in the drop")
    }

    @Test fun oneBarOfBuildUpInsideTheDropGivesNoBow() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(10.0, SongPart.DROP).play(1.6, SongPart.BUILDUP, kicks = true).play(6.0, SongPart.DROP)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.HAKKEN, Act.OUTRO, Act.HAKKEN), s.acts)
    }

    @Test fun fakeDropGivesNoBow() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(1.6, SongPart.DROP, confirmed = false).play(8.0, SongPart.BREAKDOWN)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.HAKKEN, Act.OUTRO, Act.GLIDE), s.acts)
        s.play(20.0, SongPart.BREAKDOWN)
        assertEquals(Act.HIDDEN, s.acts.last())
        assertFalse(Act.BOW in s.acts)
    }

    @Test fun leavesWithoutABowWhenNoDropCame() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(30.0, SongPart.BREAKDOWN)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.EXIT, Act.HIDDEN), s.acts)
        s.play(10.0, SongPart.BUILDUP)
        assertEquals(Act.HIDDEN, s.acts.last(), "rests")
        // It is still his turn.
        s.play(10.0, SongPart.BUILDUP)
        assertEquals(Act.GLIDE, s.acts.last())
    }

    @Test fun staysThroughALongBuildUpButNotForever() {
        val s = Song().play(40.0, SongPart.BUILDUP)
        assertEquals(Act.GLIDE, s.acts.last())
        s.play(10.0, SongPart.BUILDUP)
        assertEquals(Act.HIDDEN, s.acts.last())
    }

    @Test fun givingUpOnABuildUpDoesntCostHimTheDrop() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(26.0, SongPart.BREAKDOWN).play(3.0, SongPart.DROP)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.EXIT, Act.HIDDEN, Act.GLIDE, Act.HAKKEN), s.acts)
    }

    @Test fun everySecondDrop() {
        val s = Song()
        val came = (1..4).map {
            val from = s.acts.size
            s.play(20.0, SongPart.BREAKDOWN).play(10.0, SongPart.BUILDUP).play(20.0, SongPart.DROP).play(12.0, SongPart.BREAKDOWN)
            Act.BOW in s.acts.drop(from)
        }
        assertEquals(listOf(true, false, true, false), came)
    }

    @Test fun shortFalseDropsDontUseUpTheTurn() {
        val s = Song().play(20.0, SongPart.BREAKDOWN).play(10.0, SongPart.BUILDUP).play(20.0, SongPart.DROP).play(20.0, SongPart.BREAKDOWN)
        // Not his: a real drop. A 2 s «drop» before it must not count.
        s.play(2.0, SongPart.DROP).play(20.0, SongPart.BREAKDOWN)
        val from = s.acts.size
        s.play(20.0, SongPart.DROP).play(20.0, SongPart.BREAKDOWN)
        assertFalse(Act.HAKKEN in s.acts.drop(from), "the second real drop is not his")
        s.play(20.0, SongPart.DROP)
        assertEquals(Act.HAKKEN, s.acts.last(), "the third is")
    }

    @Test fun comesStraightIntoADropWithoutABuildUpOnceItIsReal() {
        val s = Song().play(20.0, SongPart.BREAKDOWN).play(1.5, SongPart.DROP, confirmed = false)
        assertEquals(listOf(Act.HIDDEN), s.acts)
        s.play(5.0, SongPart.DROP)
        assertEquals(Act.HAKKEN, s.acts.last())
    }

    @Test fun theSameDropComingBackDoesntStartTheShowAgain() {
        val s = Song().play(20.0, SongPart.DROP).play(7.0, SongPart.BREAKDOWN).play(30.0, SongPart.DROP)
        assertEquals(1, s.acts.count { it == Act.BOW })
        assertEquals(Act.HIDDEN, s.acts.last())
    }

    @Test fun theModelsBuildUpCountsToo() {
        val s = Song().play(20.0, SongPart.BREAKDOWN).play(.8, SongPart.BREAKDOWN, model = .9f)
        assertEquals(listOf(Act.HIDDEN), s.acts)
        s.play(.4, SongPart.BREAKDOWN, model = .9f)
        assertEquals(Act.GLIDE, s.acts.last())
    }

    @Test fun pauseEndsTheVisitWithoutABow() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(10.0, SongPart.DROP).play(3.0, SongPart.DROP, playing = false)
        assertEquals(Act.HIDDEN, s.acts.last())
        assertFalse(Act.BOW in s.acts)
        assertFalse(s.show.visible)
    }

    @Test fun aPausedDropIsStillTheSameDrop() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(8.0, SongPart.DROP).play(30.0, SongPart.DROP, playing = false)
        s.play(8.0, SongPart.DROP)
        assertEquals(Act.HAKKEN, s.acts.last(), "back in his drop after the pause")
        s.play(20.0, SongPart.BREAKDOWN)
        val from = s.acts.size
        s.play(10.0, SongPart.DROP).play(10.0, SongPart.BREAKDOWN)
        assertFalse(Act.HAKKEN in s.acts.drop(from), "the next one is not his")
    }

    @Test fun aLongDropWithoutKicksDoesntMakeHimComeAndGo() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(120.0, SongPart.DROP, kicks = false)
        assertEquals(listOf(Act.HIDDEN, Act.GLIDE, Act.EXIT, Act.HIDDEN), s.acts)
    }

    @Test fun otherGenresKeepTheShortVisits() {
        val s = Song(KokoShow(firstWaitMs = 1_000L)).play(4.0, SongPart.DROP, hardstyle = false, heavy = .2f)
        assertTrue(s.show.visible)
        assertFalse(s.show.stomping, "light drop: keep gliding")
        s.play(1.0, SongPart.DROP, hardstyle = false, heavy = .9f)
        assertTrue(s.show.stomping)
        s.play(1.0, SongPart.DROP, hardstyle = false, heavy = 0f)
        assertFalse(s.show.stomping)
        s.play(8.0, SongPart.DROP, hardstyle = false)
        assertFalse(s.show.visible)
        assertEquals(listOf(Act.HIDDEN), s.acts)
    }

    @Test fun theAppDecodesTheJumpsAhead() {
        val s = Song().play(5.0, SongPart.BUILDUP).play(6.0, SongPart.DROP)
        assertEquals(List(4) { KOKO_OUTRO_FROM + it }, s.show.upcomingGlide(4).toList(), "the outro while he stomps")
        s.play(3.6, SongPart.BREAKDOWN)
        val ahead = s.show.upcomingGlide(16)
        assertTrue(KOKO_BOW_FROM in ahead.toList(), "the bow before the outro ends: ${ahead.toList()}")
        assertTrue(ahead.all { it <= KOKO_OUTRO_TO || it >= KOKO_BOW_FROM })
    }
}
