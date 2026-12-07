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

    // ---- Deling med skyen (2026-12-07) ----
    private val serverNow = 1_800_000_000_000L
    private fun real(r: Random) = r.nextLong(serverNow - 9_000_000, serverNow)
    /** Som [random], men med ekte tider og av og til en enhet med klokka tre døgn fram. */
    private fun realRecord(r: Random, ahead: Boolean): SongRecord {
        fun t() = real(r) + if (ahead && r.nextInt(3) == 0) 3 * 86_400_000L else 0L
        var x = SongRecord()
        repeat(r.nextInt(5)) { x = x.withNotes(listOf(note("n${r.nextInt(9)}", r.nextLong(0, 170_000), SongPart.entries[r.nextInt(4)], t()))) }
        if (r.nextBoolean()) x = x.approved(map(MapSource.REVIEW, r.nextLong(10_000, 70_000)), t())
        if (r.nextBoolean()) x = x.drafted(map(MapSource.AUTO, r.nextLong(10_000, 70_000)), t())
        if (r.nextInt(4) == 0) x = x.denied(t())
        return x
    }
    private fun realBook(r: Random, ahead: Boolean) = SongRecords.encode((0 until r.nextInt(1, 5)).associate { "s${r.nextInt(4)}|a|180" to realRecord(r, ahead) })

    /**
     * Tre enheter (én med klokka tre døgn fram) deler i tilfeldig rekkefølge, noen ganger med en gammel henting (svar 412: hent og prøv igjen).
     * Til slutt har skyen og alle enhetene samme bok, ingen sender mer, og ingenting en enhet hadde er borte.
     */
    @Test fun threeDevicesEndUpWithTheSameBookAndThenStopSending() {
        val r = Random(11)
        repeat(40) {                                                // Node-testene har 2 s per test
            val devices = Array(3) { realBook(r, ahead = it == 0) }
            val start = devices.copyOf()
            var cloud: String? = null
            var sends = 0
            fun share(i: Int, seen: String?) {
                val s = SongRecords.sync(devices[i], seen, serverNow)
                assertNull(s.problem); devices[i] = s.text
                if (!s.send) return
                if (seen != cloud) { share(i, cloud); return }      // 412: noen andre lagret først
                cloud = s.text; sends++
            }
            var previous: String? = null                         // det skyen var før siste lagring: en gammel henting
            repeat(9) { val i = r.nextInt(3); val before = cloud; share(i, if (r.nextInt(3) == 0) previous else cloud); if (cloud != before) previous = before }
            repeat(2) { for (i in 0 until 3) share(i, cloud) }
            for (i in 0 until 3) {
                val s = SongRecords.sync(devices[i], cloud, serverNow)
                assertFalse(s.send, "ingen evig sending"); assertEquals(cloud ?: "", s.text, "samme bok")
            }
            assertTrue(sends <= 9 + 6)
            // Ingenting borte: hvert notat og hver godkjenning fra start finnes (eller er erstattet av nyere) i skyen.
            val all = SongRecords.decode(cloud ?: "", serverNow)
            for (b in start) for ((k, rec) in SongRecords.decode(b, serverNow)) {
                val got = assertNotNull(all[k], "sang $k")
                assertTrue(rec.notes.all { n -> got.notes.any { it.id == n.id && it.at >= n.at } }, "notater i $k")
                assertTrue(got.reviewAt >= rec.reviewAt)
            }
        }
    }

    @Test fun aWrongClockOnTheSameSongDoesNotSendInCircles() {
        val ahead = serverNow + 3 * 86_400_000L
        val pc = SongRecords.encode(mapOf("x|y|180" to SongRecord().approved(map(MapSource.REVIEW, 20_000), ahead)))
        val phone = SongRecords.encode(mapOf("x|y|180" to SongRecord().approved(map(MapSource.REVIEW, 60_000), serverNow - 1_000)))
        var cloud: String? = null
        var devices = arrayOf(pc, phone)
        var sends = 0
        repeat(6) { round -> val i = round % 2; val s = SongRecords.sync(devices[i], cloud, serverNow); devices[i] = s.text; if (s.send) { cloud = s.text; sends++ } }
        assertTrue(sends <= 2, "sendte $sends ganger")
        assertEquals(devices[0], devices[1]); assertEquals(cloud, devices[0])
        assertEquals(60_000, SongRecords.decode(cloud!!).getValue("x|y|180").review!!.dropStarts[0], "riktig klokke vinner")
    }

    @Test fun nothingIsSentOrOverwrittenWhenSomethingIsNewer() {
        val local = SongRecords.encode(mapOf("a|b|180" to SongRecord().approved(map(MapSource.REVIEW), 5)))
        val newer = "a|b|180\tR2|helt|nytt|format\n"
        for (s in listOf(SongRecords.sync(local, newer, 0L), SongRecords.sync(local, "#versjon 2\n", 0L), SongRecords.sync(local + newer, local, 0L))) {
            assertFalse(s.send); assertEquals(SyncResult.NEWER, s.problem)
        }
        assertEquals(local + newer, SongRecords.sync(local + newer, local, 0L).text, "enhetens egen bok blir som den var")
        assertFalse(SongRecords.sync("", "", 0L).send, "tom bok sendes ikke")
        assertFalse(SongRecords.sync("", null, 0L).send)
        assertTrue(SongRecords.sync(local, "", 0L).send); assertTrue(SongRecords.sync(local, null, 0L).send)
        // Samme sang to ganger i skyen (to enheter skrev hver sin linje): leses som én.
        assertFalse(SongRecords.sync(local, local + local, 0L).send)
    }

    @Test fun aDeviceWithRoomForFewerSongsLosesNothingInTheCloud() {
        val all = (0 until 700).associate { "s$it|a|180" to SongRecord().drafted(map(MapSource.AUTO), it + 1L) }
        val cloud = SongRecords.encode(all)
        val first = SongRecords.sync(SongRecords.encode(all.entries.drop(100).associate { it.key to it.value }), cloud, 0L)
        assertNull(first.problem); assertFalse(first.send); assertEquals(700, SongRecords.decode(first.text).size)
        // Telefonen kutter til 600 igjen og får en ny sang: skyen får den nye og beholder alle 700.
        val trimmed = SongRecords.decode(first.text).entries.drop(101).associate { it.key to it.value } + ("ny|a|180" to SongRecord().approved(map(MapSource.REVIEW), 9))
        val next = SongRecords.sync(SongRecords.encode(trimmed), cloud, 0L)
        assertTrue(next.send); assertEquals(701, SongRecords.decode(next.text).size)
        assertFalse(SongRecords.sync(SongRecords.encode(trimmed), next.text, 0L).send)
    }

    @Test fun moreThan200NotesOnOneSongStillAgree() {
        fun device(prefix: String, from: Long) = SongRecords.encode(mapOf("a|b|180" to
            (0 until 150).fold(SongRecord()) { r, i -> r.withNotes(listOf(note("$prefix$i", i * 1_000L, SongPart.DROP, from + i * 2))) }))
        val a = device("a", 1L); val b = device("b", 2L)
        val one = SongRecords.sync(a, null, 0L); val two = SongRecords.sync(b, one.text, 0L)
        val back = SongRecords.sync(one.text, two.text, 0L)
        assertFalse(back.send); assertEquals(two.text, back.text)
        assertEquals(SongRecord.MAX_NOTES, SongRecords.decode(two.text).getValue("a|b|180").notes.size)
    }
}
