package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.*
import org.junit.Assert.*
import org.junit.Test

class SongMapEditTest {
    private val d = 180_000L
    private var clock = 1_800_000_000_000L
    private val dir = kotlin.io.path.createTempDirectory("edit").toFile().also { it.deleteOnExit() }
    private fun book() = SongMapBook(dir) { ++clock }
    private fun part(from: Long, to: Long, p: SongPart, src: MapSource = MapSource.AUTO) = MapPart(from, to, p, conf = .65f, source = src)
    private val guess = SongMap(d, true, listOf(part(0, 30_000, SongPart.INTRO), part(30_000, 50_000, SongPart.BUILDUP), part(50_000, d, SongPart.DROP)))

    @Test fun onlyWhatEspenTouchedIsSaidByHim() {
        val e = SongMapEdit.setPart(guess, 1, SongPart.BREAKDOWN)!!
        assertEquals(listOf(SongPart.BREAKDOWN), e.map.parts.map { it.part })
        assertFalse("resten er fortsatt gjetning", e.map.complete)
        assertEquals(40_000L, e.at)
    }
    @Test fun movingAnEdgeMovesTheNeighbourToo() {
        val start = SongMapEdit.moveStart(guess, 2, 52_000)!!.map
        assertEquals(listOf(30_000L to 52_000L, 52_000L to d), start.parts.map { it.startMs to it.endMs })
        val end = SongMapEdit.moveEnd(guess, 0, 28_000)!!.map
        assertEquals(listOf(0L to 28_000L, 28_000L to 50_000L), end.parts.map { it.startMs to it.endMs })
    }
    @Test fun edgesStopAtTheNeighbourAndTheSong() {
        assertEquals(31_000L, SongMapEdit.moveStart(guess, 2, 0)!!.map.parts.last().startMs)
        assertEquals(49_000L, SongMapEdit.moveEnd(guess, 0, d)!!.map.parts.first().endMs)
        assertNull("kan ikke starte før sangen", SongMapEdit.moveStart(guess, 0, -5_000))
        assertNull("kan ikke slutte etter sangen", SongMapEdit.moveEnd(guess, 2, d + 5_000))
    }
    @Test fun aGapIsNotFilledByMoving() {
        val holes = SongMap(d, false, listOf(part(0, 20_000, SongPart.INTRO, MapSource.REVIEW), part(40_000, 60_000, SongPart.DROP, MapSource.REVIEW)))
        assertEquals(listOf(0L to 20_000L, 35_000L to 60_000L), SongMapEdit.moveStart(holes, 1, 35_000)!!.map.parts.map { it.startMs to it.endMs })
        assertEquals(20_000L, SongMapEdit.moveStart(holes, 1, 5_000)!!.map.parts[1].startMs)
    }
    @Test fun deleteGivesThePartBackToTheAi() {
        assertNull("AI-ens egen del", SongMapEdit.delete(guess, 0))
        val mine = SongMap(d, true, guess.parts.map { it.copy(source = MapSource.REVIEW) })
        val rest = SongMapEdit.delete(mine, 1)!!
        assertEquals(2, rest.parts.size); assertFalse(rest.complete)
        assertNull("siste del", SongMapEdit.delete(SongMap(d, false, mine.parts.take(1)), 0))
    }
    @Test fun editsSurviveARestartAndTheAiFillsTheRest() {
        val b = book(); b.start("A", "B", d); b.saveDraft("A", "B", d, guess)
        val shown = b.preview("A", "B", d, null)!!
        b.approve("A", "B", d, SongMapEdit.moveStart(shown, 2, 60_000)!!.map)!!
        b.flush()
        val m = book().lookup("A", "B", d)!!
        assertEquals(listOf(60_000L), m.dropStarts)
        assertEquals(listOf(MapSource.AUTO, MapSource.REVIEW, MapSource.REVIEW), m.parts.map { it.source })
        // Et nytt utkast rører ikke det han har sagt, og en ny retting bygger på den forrige.
        val c = book(); c.start("A", "B", d); c.saveDraft("A", "B", d, guess)
        val again = c.approve("A", "B", d, SongMapEdit.setPart(c.lookup("A", "B", d)!!, 0, SongPart.BREAKDOWN)!!.map)!!
        assertEquals(listOf(60_000L), again.dropStarts); assertEquals(SongPart.BREAKDOWN, again.parts[0].part); assertFalse(again.hasAuto)
    }
    @Test fun previewSavesNothingAndAnEmptyMapIsRefused() {
        val b = book(); b.start("A", "B", d)
        assertEquals(3, b.preview("A", "B", d, guess)!!.parts.size)
        assertNull(b.lookup("A", "B", d))
        assertNull(b.approve("A", "B", d, SongMap(d, false, emptyList())))
        assertNull(b.lookup("A", "B", d))
    }
    @Test fun aWholeSongCanBeApproved() {
        val b = book(); b.start("A", "B", d)
        val m = b.approve("A", "B", d, SongMap(d, true, b.preview("A", "B", d, guess)!!.parts))!!
        assertTrue(m.complete); assertFalse(m.hasAuto)
    }
    @Test fun textsAreShort() {
        assertEquals("1:23,4", songTime(83_450)); assertEquals("0:00,0", songTime(-5))
        fun e(reason: String, o: Genre? = null) = GenreBook.Entry("T", "A", "Rock", "Rap", "ROCK", reason, 0L, o)
        assertEquals("ROCK · Apple: Rock · Deezer: Rap", genreStory(e("Apple: Rock")))
        assertEquals("ROCK · lyd · Apple: Rock · Deezer: Rap", genreStory(e("lyd")))
        assertEquals("RAP (du) · Apple: Rock · Deezer: Rap", genreStory(e("Apple: Rock", Genre.RAP)))
    }
}
