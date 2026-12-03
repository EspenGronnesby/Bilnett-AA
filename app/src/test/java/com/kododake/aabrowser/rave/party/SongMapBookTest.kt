package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.*
import org.junit.Assert.*
import org.junit.Test
import java.io.File

class SongMapBookTest {
    private val dir = kotlin.io.path.createTempDirectory("maps").toFile().also { it.deleteOnExit() }
    private var clock = 1_800_000_000_000L
    private fun book() = SongMapBook(dir) { ++clock }
    private val d = 180_000L
    private fun map(src: MapSource, drop: Long = 50_000, dur: Long = d) =
        SongMap(dur, true, listOf(MapPart(0, drop, SongPart.INTRO, source = src, conf = .65f), MapPart(drop, dur, SongPart.DROP, source = src, conf = .65f)))
    private fun write(name: String, text: String) { File(dir, name).writeText(text) }
    private fun approved(m: SongMap = map(MapSource.REVIEW)) = SongRecord().approved(m, clock)

    @Test fun remembersAcrossRestarts() {
        book().apply { saveDraft("Dior", "Pop Smoke • Lossless", d, map(MapSource.AUTO)); flush() }
        assertNotNull(book().lookup("Dior", "Pop Smoke", d + 400))
        assertNull("annen lengde = annen versjon", book().lookup("Dior", "Pop Smoke", 240_000))
        assertNull("ukjent lengde", book().lookup("Dior", "Pop Smoke", 0))
    }
    @Test fun whatEspenApprovedIsNeverOverwritten() {
        write("song-records.txt", "b|a|180\t${approved(map(MapSource.REVIEW, 60_000)).encode()}\n")
        val b = book(); b.start("A", "B", d); b.saveDraft("A", "B", d, map(MapSource.AUTO, 20_000))
        val m = b.lookup("A", "B", d)!!
        assertEquals(listOf(60_000L), m.dropStarts); assertEquals(MapSource.REVIEW, m.parts[0].source)
    }
    @Test fun aTapOnlyCoversItsOwnPieceOfTheDraft() {
        val b = book(); b.start("A", "B", d); b.saveDraft("A", "B", d, map(MapSource.AUTO))
        val m = b.correct("A", "B", d, 10_600, SongPart.BREAKDOWN, false)!!
        assertEquals(MapSource.TAP, m.at(12_000)!!.source); assertEquals(SongPart.BREAKDOWN, m.at(12_000)!!.part)
        assertEquals(SongPart.INTRO, m.at(40_000)!!.part); assertEquals(SongPart.DROP, m.at(60_000)!!.part)
    }
    @Test fun aCorrectionInAnApprovedMapCoversTheRestOfThePart() {
        write("song-records.txt", "b|a|180\t${approved().encode()}\n")
        book().apply { correct("A", "B", d, 60_000, SongPart.BREAKDOWN, true); flush() }
        val m = book().lookup("A", "B", d)!!
        assertEquals(SongPart.BREAKDOWN, m.at(61_000)!!.part); assertEquals(SongPart.BREAKDOWN, m.at(179_000)!!.part); assertEquals(SongPart.INTRO, m.at(40_000)!!.part)
    }
    @Test fun theSamePlaySavedTwiceCountsOnce() {
        val b = book(); b.start("A", "B", d); repeat(3) { b.saveDraft("A", "B", d, map(MapSource.AUTO)) }
        assertEquals(.65f, b.lookup("A", "B", d)!!.parts[0].conf)
        b.start("A", "B", d); b.saveDraft("A", "B", d, map(MapSource.AUTO))
        assertEquals(.8f, b.lookup("A", "B", d)!!.parts[0].conf, .01f)
    }
    @Test fun oldFilesAreReadOnceAndLeftAlone() {
        write("song-maps.txt", "b|a|180\t${map(MapSource.REVIEW).encode()}\nsøppel\n")
        write("song-marks.json", """{"y|x|180":[{"t":90000,"p":"DROP"},{"t":95000,"p":"TULL"}],"gammel|nøkkel":[{"t":5,"p":"DROP"}]}""")
        book().apply { assertNotNull(lookup("A", "B", d)); flush() }
        val b = book()
        assertEquals(listOf(50_000L), b.lookup("A", "B", d)!!.dropStarts)
        assertEquals(listOf(89_400L), b.lookup("X", "Y", d)!!.dropStarts)
        // En gammel nøkkel uten lengde følger med når sangen spilles, og bare én gang.
        repeat(2) { b.start("Z", "Q", d, listOf(SongMarks.Mark(30_000, "DROP"))) }
        assertEquals(1, b.lookup("Z", "Q", d)!!.parts.size)
        assertTrue(File(dir, "song-maps.txt").exists() && File(dir, "song-marks.json").exists())
    }
    @Test fun notesFromTheMacAreMergedIn() {
        val b = book(); b.correct("A", "B", d, 20_000, SongPart.BUILDUP, true)
        write("song-records-mac.txt", "b|a|180\t${SongRecord().withNotes(listOf(SongNote("w1", 90_000, SongPart.DROP, true, clock))).encode()}\nsøppel\n")
        val m = b.lookup("A", "B", d)!!
        assertEquals(SongPart.BUILDUP, m.at(21_000)!!.part); assertEquals(SongPart.DROP, m.at(91_000)!!.part)
        b.flush(); File(dir, "song-records-mac.txt").delete()
        assertEquals(SongPart.DROP, book().lookup("A", "B", d)!!.at(91_000)!!.part)
    }
    @Test fun aMacMapIsSeen() {
        val b = book(); assertNull(b.lookup("A", "B", d))
        write("song-maps-mac.txt", "søppel\nc|d|10\tødelagt\nb|a|180\t${map(MapSource.REVIEW).encode()}\n")
        assertNotNull(b.lookup("A", "B", d))
    }
    @Test fun aCutOffFileIsRepairedFromTheBackup() {
        fun tap(title: String) = book().apply { correct(title, "B", d, 20_000, SongPart.DROP, true); flush() }
        tap("En"); tap("To")                                             // reservekopien: bare «En»
        val f = File(dir, "song-records.txt"); f.writeText(f.readText().take(30))
        book().apply { assertNotNull(lookup("En", "B", d)); correct("Tre", "B", d, 20_000, SongPart.DROP, true); flush() }
        assertTrue(File(dir, "song-records.txt.broken").exists())
        assertNotNull(book().lookup("En", "B", d)); assertNotNull(book().lookup("Tre", "B", d))
        f.writeText(""); assertNotNull(book().lookup("En", "B", d))
        f.delete(); assertNotNull(book().lookup("En", "B", d))
    }
    @Test fun anUnreadableFileIsNeverOverwritten() {
        val f = File(dir, "song-records.txt"); f.mkdir()                 // finnes, men kan ikke leses som tekst
        book().apply { correct("A", "B", d, 20_000, SongPart.DROP, true); flush() }
        assertTrue(f.isDirectory)
        assertEquals(listOf("song-records.txt"), dir.list()!!.toList())
    }
    @Test fun neighbourLengthsAreTheSameSong() {
        write("song-records.txt", "b|a|181\t${approved().encode()}\n")
        val b = book(); b.correct("A", "B", d, 5_000, SongPart.BUILDUP, true)
        val m = b.lookup("A", "B", d)!!
        assertEquals(SongPart.BUILDUP, m.at(6_000)!!.part); assertEquals(SongPart.DROP, m.at(60_000)!!.part)
    }
    @Test fun fullBookForgetsDraftsFirst() {
        val b = book(); b.correct("Espens", "X", d, 20_000, SongPart.DROP, true)
        repeat(SongMapBook.MAX_SONGS + 5) { b.saveDraft("sang $it", "X", d, map(MapSource.AUTO)) }
        assertNotNull(b.lookup("Espens", "X", d)); assertNull(b.lookup("sang 0", "X", d))
    }
}
