package com.kododake.aabrowser.rave

import kotlin.random.Random
import kotlin.test.*

class SongRecordTest {
    private val dur = 180_000L
    private fun map(src: MapSource, drop: Long = 50_000, complete: Boolean = true) = SongMap(dur, complete, listOf(
        MapPart(0, drop, SongPart.INTRO, source = src), MapPart(drop, 80_000, SongPart.DROP, source = src), MapPart(80_000, dur, SongPart.BREAKDOWN, source = src)))
    private fun note(id: String, pos: Long, part: SongPart, at: Long, end: Long = 0L) = SongNote(id, pos, part, true, at, end)

    private fun random(r: Random): SongRecord {
        var x = SongRecord()
        repeat(r.nextInt(5)) { i -> x = x.withNotes(listOf(note("n${r.nextInt(9)}", r.nextLong(0, 170_000), SongPart.entries[r.nextInt(4)], r.nextLong(1, 60)))) }
        if (r.nextBoolean()) x = x.approved(map(MapSource.REVIEW, r.nextLong(10_000, 70_000)), r.nextLong(1, 20))
        if (r.nextBoolean()) x = x.drafted(map(MapSource.AUTO, r.nextLong(10_000, 70_000)), r.nextLong(1, 20))
        if (r.nextBoolean()) x = x.denied(r.nextLong(1, 20))
        return x
    }

    @Test fun mergeGivesTheSameAnswerInAnyOrder() {
        val r = Random(7)
        repeat(500) {
            val a = random(r); val b = random(r); val c = random(r)
            assertEquals(a.merge(b).encode(), b.merge(a).encode(), "rekkefølge")
            assertEquals(a.merge(b).merge(c).encode(), a.merge(b.merge(c)).encode(), "tre enheter")
            val m = a.merge(b); assertEquals(m.encode(), m.merge(a).merge(b).merge(m).encode(), "flere ganger")
            assertEquals(m.encode(), assertNotNull(SongRecord.decode(m.encode())).encode(), "lagring")
            assertEquals(a.merge(b).map(dur)?.encode(), b.merge(a).map(dur)?.encode())
        }
    }

    @Test fun layersGoInOrder() {
        val draft = SongRecord().drafted(map(MapSource.AUTO, 20_000), 5)
        assertEquals(MapSource.AUTO, draft.map(dur)!!.at(30_000)!!.source)
        val tapped = draft.withNotes(listOf(note("a", 90_000, SongPart.DROP, 6)))
        assertEquals(SongPart.DROP, tapped.map(dur)!!.at(95_000)!!.part); assertEquals(SongPart.BREAKDOWN, tapped.map(dur)!!.at(110_000)!!.part)
        val ok = tapped.approved(map(MapSource.AUTO), 10)
        assertEquals(MapSource.REVIEW, ok.map(dur)!!.at(95_000)!!.source)                 // eldre trykk gjelder ikke lenger
        val fixed = ok.withNotes(listOf(note("b", 90_000, SongPart.DROP, 11)))
        assertEquals(SongPart.DROP, fixed.map(dur)!!.at(170_000)!!.part)                  // resten av delen
    }

    @Test fun deniedDraftStaysAwayUntilANewOneComes() {
        val d = SongRecord().drafted(map(MapSource.AUTO), 5).denied(6)
        assertNull(d.map(dur)); assertNull(d.merge(SongRecord().drafted(map(MapSource.AUTO), 5)).map(dur))
        assertNotNull(d.drafted(map(MapSource.AUTO), 7).map(dur))
    }

    @Test fun newerNoteReplacesNearbyAndCoveredOnes() {
        val r = SongRecord().withNotes(listOf(note("a", 60_000, SongPart.BREAKDOWN, 1), note("b", 42_000, SongPart.BUILDUP, 1)))
            .withNotes(listOf(note("c", 41_000, SongPart.DROP, 2, 100_000)))
        val m = r.map(dur)!!
        assertEquals(1, m.parts.size); assertEquals(SongPart.DROP, m.at(99_000)!!.part)
    }

    @Test fun reactionTimeIsSubtractedOnce() {
        val r = SongRecord().withNotes(listOf(SongNote("a", 50_000, SongPart.DROP, false, 1)))
        val again = SongRecord.decode(SongRecord.decode(r.encode())!!.encode())!!.merge(r)
        assertEquals(listOf(50_000L - SongMap.TAP_REACTION_MS), again.map(dur)!!.dropStarts)
    }

    @Test fun oldMixedMapLooksTheSameAfterMigration() {
        val review = map(MapSource.REVIEW)
        val mixed = review.overlay(SongMap(dur, false, listOf(MapPart(90_000, dur, SongPart.DROP, source = MapSource.TAP))))
        val auto = map(MapSource.AUTO).overlay(SongMap(dur, false, listOf(MapPart(20_000, 33_000, SongPart.BUILDUP, source = MapSource.TAP))))
        for (m in listOf(review, mixed, auto, map(MapSource.AUTO))) {
            val back = SongRecord.fromMap(m).map(dur)!!
            for (t in 0L until dur step 500) assertEquals(m.at(t)?.part, back.at(t)?.part, "$t")
        }
        assertTrue(SongRecord.fromMap(review).review!!.complete)
    }

    @Test fun aMarkFromBeforeTheApprovalNeverOverridesIt() {
        val marks = listOf(note("w5-0", 60_000, SongPart.DROP, 5, 90_000))
        val r = SongRecord().withNotes(marks).approved(map(MapSource.REVIEW, 62_000), 9).withNotes(marks).withNotes(marks)
        assertEquals(1, r.notes.size); assertEquals(listOf(62_000L), r.map(dur)!!.dropStarts)
    }
    @Test fun marksFromOnePlayMayBeClose() {
        val r = SongRecord().withNotes(listOf(note("w5-0", 58_000, SongPart.BUILDUP, 5, 60_000), note("w5-1", 60_000, SongPart.DROP, 6, 80_000)))
        assertEquals(SongPart.BUILDUP, r.map(dur)!!.at(59_000)?.part)
        val next = r.withNotes(listOf(note("w9-0", 61_000, SongPart.DROP, 9, 80_000)))
        assertEquals(listOf(61_000L), next.map(dur)!!.dropStarts)
    }
    @Test fun tooManyNotesForgetTheOldestAndTheDraftFillsHoles() {
        var r = SongRecord(); repeat(SongRecord.MAX_NOTES + 20) { r = r.withNotes(listOf(note("n$it", it * 100L, SongPart.DROP, it + 1L))) }
        assertEquals(SongRecord.MAX_NOTES, r.notes.size); assertTrue(r.notes.any { it.id == "n219" } && r.notes.none { it.id == "n0" })
        val part = SongMap(dur, false, listOf(MapPart(0, 40_000, SongPart.BUILDUP)))
        val m = SongRecord().approved(part, 5).drafted(map(MapSource.AUTO), 6).map(dur)!!
        assertEquals(SongPart.BUILDUP, m.at(20_000)!!.part); assertEquals(MapSource.AUTO, m.at(60_000)!!.source); assertFalse(m.complete)
    }
    @Test fun wrongClockAndBrokenTextDoNotWin() {
        val future = SongRecord().approved(map(MapSource.REVIEW, 20_000), 9_000_000_000_000)
        val now = 1_800_000_000_000
        val ok = SongRecord().approved(map(MapSource.REVIEW, 60_000), now - 1_000)
        val text = SongRecords.merge("a|b|180\t${ok.encode()}\nsøppel\nx|y|9\tR1|tull\n", "a|b|180\t${future.encode()}\n", now)
        assertEquals(60_000, SongRecords.decode(text).getValue("a|b|180").review!!.dropStarts[0])
        assertEquals(1, SongRecords.decode(text).size); assertEquals(1, SongRecords.approvedCount(SongRecords.decode(text)))
    }
}
