package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.MapPart
import com.kododake.aabrowser.rave.MapSource
import com.kododake.aabrowser.rave.SongMap
import com.kododake.aabrowser.rave.SongPart
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import java.io.File

class SongMapBookTest {
    private val dir = kotlin.io.path.createTempDirectory("maps").toFile().also { it.deleteOnExit() }
    private fun book() = SongMapBook(File(dir, "song-maps.txt"), File(dir, "song-maps-mac.txt"))
    private fun map(src: MapSource, drop: Long = 50_000, dur: Long = 180_000) =
        SongMap(dur, true, listOf(MapPart(0, drop, SongPart.INTRO, source = src, conf = .65f), MapPart(drop, drop + 30_000, SongPart.DROP, source = src, conf = .65f)))

    @Test fun remembersAcrossRestarts() {
        book().apply { saveAuto("Dior", "Pop Smoke • Lossless", 180_000, map(MapSource.AUTO)); flush() }
        assertNotNull(book().lookup("Dior", "Pop Smoke", 180_400))
        assertNull("annen lengde = annen versjon", book().lookup("Dior", "Pop Smoke", 240_000))
        assertNull("ukjent lengde", book().lookup("Dior", "Pop Smoke", 0))
    }
    @Test fun whatEspenApprovedIsNeverOverwritten() {
        val b = book()
        b.saveReviewed("A", "B", 180_000, map(MapSource.AUTO, 60_000))
        b.saveAuto("A", "B", 180_000, map(MapSource.AUTO, 20_000)); b.forgetAuto("A", "B", 180_000)
        val m = b.lookup("A", "B", 180_000, listOf(SongMarks.Mark(10_000, "DROP")))!!
        assertEquals(listOf(60_000L), m.dropStarts); assertEquals(MapSource.REVIEW, m.parts[0].source)
    }
    @Test fun tapsGoBeforeAutomaticMaps() {
        val b = book(); b.saveAuto("A", "B", 180_000, map(MapSource.AUTO))
        assertEquals(MapSource.TAP, b.lookup("A", "B", 180_000, listOf(SongMarks.Mark(10_600, "DROP")))!!.at(11_000)!!.source)
        assertEquals(MapSource.AUTO, b.lookup("A", "B", 180_000, listOf(SongMarks.Mark(10_600, "TULL")))!!.parts[0].source)
    }
    @Test fun aTapOnlyCoversItsOwnPieceOfTheAutomaticMap() {
        val b = book(); b.saveAuto("A", "B", 180_000, map(MapSource.AUTO))
        val m = b.lookup("A", "B", 180_000, listOf(SongMarks.Mark(10_600, "BREAKDOWN")))!!
        assertEquals(SongPart.BREAKDOWN, m.at(12_000)!!.part); assertEquals(SongPart.INTRO, m.at(40_000)!!.part); assertEquals(SongPart.DROP, m.at(60_000)!!.part)
    }
    @Test fun aCorrectionDuringTheSongIsKeptInAnApprovedMap() {
        val b = book(); b.saveReviewed("A", "B", 180_000, map(MapSource.AUTO))
        val tap = SongMarks.Mark(60_000, "BREAKDOWN", exact = true)
        assertEquals(SongPart.BREAKDOWN, b.correct("A", "B", 180_000, b.lookup("A", "B", 180_000), listOf(tap), tap)!!.at(61_000)!!.part)
        assertEquals(SongPart.BREAKDOWN, b.lookup("A", "B", 180_000)!!.at(61_000)!!.part)
        assertEquals(SongPart.BREAKDOWN, b.lookup("A", "B", 180_000)!!.at(79_000)!!.part) // resten av delen, ikke bare noen sekunder
    }
    @Test fun doesNotFitForgetsTheAutomaticMap() {
        val b = book(); b.saveAuto("A", "B", 180_000, map(MapSource.AUTO)); b.forgetAuto("A", "B", 181_000)
        assertNull(b.lookup("A", "B", 180_000))
    }
    @Test fun brokenLinesAreSkippedAndAMacPushIsSeen() {
        val b = book(); assertNull(b.lookup("A", "B", 180_000))
        File(dir, "song-maps-mac.txt").writeText("søppel\nc|d|10\tødelagt\nb|a|180\t${map(MapSource.REVIEW).encode()}\n")
        assertNotNull(b.lookup("A", "B", 180_000))
    }
    @Test fun fullBookForgetsAutomaticMapsFirst() {
        val b = book(); b.saveReviewed("Espens", "X", 180_000, map(MapSource.REVIEW))
        repeat(SongMapBook.MAX_SONGS + 5) { b.saveAuto("sang $it", "X", 180_000, map(MapSource.AUTO)) }
        assertNotNull(b.lookup("Espens", "X", 180_000)); assertNull(b.lookup("sang 0", "X", 180_000))
    }
}
