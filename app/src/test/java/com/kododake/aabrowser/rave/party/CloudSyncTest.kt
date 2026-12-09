package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.*
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import java.io.File

class CloudSyncTest {
    private var clock = 1_800_000_000_000L
    private val d = 180_000L
    private val key = "AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8"

    /** Som /api/sangkart: én boks, ETag, If-Match / If-None-Match, stengte enheter. */
    private class FakeServer(val now: () -> Long) : CloudSync.Http {
        var box: String? = null; var etag = 0; val closed = mutableSetOf<String>(); var puts = 0; var gets = 0
        override fun call(method: String, token: String, headers: Map<String, String>, body: String?, query: String): Pair<Int, JSONObject?> {
            val id = token.substringBefore('.')
            if (id in closed) return 401 to JSONObject().put("error", "stengt")
            val tag = "\"$etag\""
            if (method == "GET") {
                gets++
                if (box == null) return 404 to JSONObject().put("now", now())
                if (headers["If-None-Match"] == tag) return 304 to null
                return 200 to JSONObject().put("box", box).put("etag", tag).put("now", now())
            }
            val first = headers["If-None-Match"] == "*"
            if (if (first) box != null else headers["If-Match"] != tag) return 412 to JSONObject().put("error", "endret")
            box = JSONObject(body!!).getString("box"); etag++; puts++
            return 200 to JSONObject().put("etag", "\"$etag\"")
        }
    }

    private inner class Phone(name: String, val server: FakeServer, connected: Boolean = true) {
        val dir = kotlin.io.path.createTempDirectory("phone-$name").toFile().also { it.deleteOnExit() }
        val noBackup = File(dir, "no_backup").also { it.mkdirs() }
        val book = SongMapBook(dir) { clock }
        val sync = CloudSync(noBackup, book, { it.run() }, server) { clock }
        init {
            if (connected) File(noBackup, "rave-sync.txt").writeText("rave1.$key.$name.d.${"A".repeat(43)}")
            book.onChange = { sync.changed(it) }
        }
        fun round(hiding: Boolean = false) { book.flush(); sync.flush(); sync.round(hiding); book.flush() }
        fun approve(title: String, drop: Long) {
            File(dir, "song-records.txt").appendText("${SongKey.versioned(title, "B", d)}\t${SongRecord().approved(map(drop), clock).encode()}\n")
        }
        fun drop(title: String) = book.lookup(title, "B", d)?.dropStarts
    }
    private fun map(drop: Long) = SongMap(d, true, listOf(MapPart(0, drop, SongPart.INTRO, source = MapSource.REVIEW), MapPart(drop, d, SongPart.DROP, source = MapSource.REVIEW)))

    @Test fun twoPhonesEndUpKnowingTheSameAndThenStop() {
        val server = FakeServer { clock }
        val a = Phone("a", server); val b = Phone("b", server)
        a.approve("Sang en", 40_000); b.approve("Sang to", 60_000)
        a.sync.changed(true); b.sync.changed(true)
        a.round(); assertEquals(1, server.puts)
        b.round(); assertEquals(2, server.puts)                     // B har noe nytt: sendes
        clock += CloudSync.CHECK_MS
        a.round()
        assertEquals(listOf(60_000L), a.drop("Sang to")); assertEquals(listOf(40_000L), b.drop("Sang en"))
        assertEquals("ingenting nytt å sende", 2, server.puts)
        val gets = server.gets
        a.round(); b.round()
        assertEquals(2, server.puts); assertEquals(gets + 2, server.gets)   // bare spørsmål (304), ingen sending
    }

    @Test fun aTapWaitsForTheGapAndIsSentWhenRaveCloses() {
        val server = FakeServer { clock }
        val a = Phone("a", server)
        a.approve("Sang en", 40_000); a.sync.changed(true); a.round()
        assertEquals(1, server.puts)
        a.book.start("Sang en", "B", d)
        clock += 1_000
        a.book.correct("Sang en", "B", d, 90_000, SongPart.BREAKDOWN, true)   // trykk i bilen
        clock += 2 * 60_000
        a.round(); assertEquals("20 min mellom sendinger", 1, server.puts)
        clock += 60_000
        a.sync.stop(); a.sync.flush()
        assertEquals("sendes når Rave legges bort", 2, server.puts)
        val b = Phone("b", server); b.round()
        assertEquals(SongPart.BREAKDOWN, b.book.lookup("Sang en", "B", d)!!.at(95_000)!!.part)
    }

    @Test fun closedWrongOrMissingCodeSendsNothing() {
        val server = FakeServer { clock }
        val off = Phone("av", server, connected = false); off.approve("Sang en", 40_000); off.sync.changed(true); off.round()
        assertEquals(0, server.gets)
        val a = Phone("a", server); server.closed += "a"; a.approve("Sang en", 40_000); a.sync.changed(true); a.round()
        assertEquals("stengt", a.sync.problem); assertEquals(0, server.puts)
        val b = Phone("b", server); b.approve("Sang to", 50_000); b.sync.changed(true); b.round()
        File(b.noBackup, "rave-sync.txt").writeText("rave1.${"B".repeat(43)}.b.d.${"A".repeat(43)}")   // feil låsnøkkel
        clock += CloudSync.CHECK_MS; b.sync.changed(true); b.round()
        assertEquals("kan ikke låse opp", b.sync.problem); assertEquals(1, server.puts)
    }

    @Test fun afterAProblemItWaitsAnHourInsteadOfAskingEveryMinute() {
        val server = FakeServer { clock }
        val a = Phone("a", server); server.closed += "a"
        a.approve("Sang en", 40_000); a.sync.changed(true); a.round()
        val gets = server.gets
        repeat(59) { clock += 60_000; a.sync.tick() }
        assertEquals("ingen nye spørsmål den første timen", gets, server.gets)
        server.closed -= "a"; clock += 60_000; a.sync.tick()
        assertEquals(1, server.puts); assertNull(a.sync.problem)
        clock += CloudSync.SEND_GAP_MS; a.sync.tick()
        assertEquals("ingen evig sending", 1, server.puts)
    }

    @Test fun aNewlyConnectedPhoneSendsWhatItHasRightAway() {
        val server = FakeServer { clock }
        val a = Phone("a", server, connected = false); a.approve("Sang en", 40_000)
        File(a.noBackup, "rave-sync.txt").writeText("rave1.$key.a.d.${"A".repeat(43)}")   // Mac-en kobler til (kobling.mjs telefon)
        a.sync.tick(); clock += CloudSync.AFTER_CHANGE_MS; a.sync.tick()
        assertEquals(1, server.puts)
    }

    @Test fun somethingNewerInTheCloudIsLeftAlone() {
        val server = FakeServer { clock }
        server.box = SongBox.lock("x|y|180\tR2|nytt|format\n", SongBox.key(key)!!); server.etag = 7
        val a = Phone("a", server); a.approve("Sang en", 40_000); a.sync.changed(true); a.round()
        assertEquals("nyere", a.sync.problem); assertEquals(0, server.puts)
        assertEquals(listOf(40_000L), a.drop("Sang en"))
    }

    @Test fun connectionFileWithServerLineAndWithout() {
        val dir = kotlin.io.path.createTempDirectory("conn").toFile().also { it.deleteOnExit() }
        assertNull(CloudSync.readConnection(dir))
        val code = "rave1.$key.enhet-abc123.d.${"A".repeat(43)}"
        File(dir, "rave-sync.txt").writeText(code)                                     // fra kobling.mjs telefon: bare koden
        assertEquals(code to CloudSync.HOME, CloudSync.readConnection(dir))
        CloudSync.writeConnection(dir, code, "https://min-rave.vercel.app")           // fra en lenke: koden + serveren
        assertEquals(code to "https://min-rave.vercel.app", CloudSync.readConnection(dir))
        assertFalse(File(dir, "rave-sync.tmp").exists())
        for (bad in listOf("http://min-rave.vercel.app", "https://min-rave.vercel.app/sti", "https://bruker@x.app", "https://localhost")) {
            File(dir, "rave-sync.txt").writeText("$code\n$bad\n")
            assertNull(bad, CloudSync.readConnection(dir))
        }
    }

    @Test fun syncUsesTheServerFromTheCodeFile() {
        val server = FakeServer { clock }
        val phone = Phone("telefon", server, connected = false)
        CloudSync.writeConnection(phone.noBackup, "rave1.$key.telefon.d.${"A".repeat(43)}", "https://min-rave.vercel.app")
        phone.approve("Sang", 60_000)
        phone.round()
        assertEquals(1, server.puts)
    }

    /** Som /api/sangkart?bok=oppsett: egen boks, `bok` i svaret (en eldre server: [old] = true, svarer som uten bok). */
    private class PresetServer(val now: () -> Long, val old: Boolean = false) : CloudSync.Http {
        var box: String? = null; var etag = 0; var puts = 0
        override fun call(method: String, token: String, headers: Map<String, String>, body: String?, query: String): Pair<Int, JSONObject?> {
            val presets = query == "?bok=oppsett" && !old
            val tag = "\"$etag\""
            fun mark(o: JSONObject) = if (presets) o.put("bok", "oppsett") else o
            if (method == "GET") {
                if (box == null) return 404 to mark(JSONObject().put("now", now()))
                if (headers["If-None-Match"] == tag) return 304 to null
                return 200 to mark(JSONObject().put("box", box).put("etag", tag).put("now", now()))
            }
            if (!presets) return 500 to null
            val first = headers["If-None-Match"] == "*"
            if (if (first) box != null else headers["If-Match"] != tag) return 412 to JSONObject().put("error", "endret")
            box = JSONObject(body!!).getString("box"); etag++; puts++
            return 200 to JSONObject().put("etag", "\"$etag\"").put("bok", "oppsett")
        }
    }
    private class Library(var text: String?) : CloudSync.PresetLibrary {
        override fun read() = text
        override fun replace(expected: String?, json: String) = (text == expected).also { if (it) text = json }
    }
    private fun presetDevice(name: String, server: CloudSync.Http, lib: Library): CloudSync {
        val dir = kotlin.io.path.createTempDirectory("p-$name").toFile().also { it.deleteOnExit() }
        val noBackup = File(dir, "no_backup").also { it.mkdirs() }
        File(noBackup, "rave-sync.txt").writeText("rave1.$key.$name.d.${"A".repeat(43)}")
        return CloudSync(noBackup, SongMapBook(dir) { clock }, { it.run() }, server, lib) { clock }
    }
    private val preset = """{"version":1,"name":"Bil-natt","portrait":{"base":"original","cover":100,"title":100,"lyrics":100,"clock":100,"split":50,"corner":"tl","showClock":false},"landscape":{"base":"party","cover":100,"title":100,"lyrics":100,"clock":100,"split":50,"corner":"tl","showClock":false},"look":{"dim":70}}"""

    @Test fun presetsFollowToTheOtherPhoneAndDeletionsToo() {
        val server = PresetServer({ clock })
        val libA = Library("""{"active":"p1","items":[{"id":"p1","preset":$preset}]}"""); val libB = Library(null)
        val a = presetDevice("a", server, libA); val b = presetDevice("b", server, libB)
        a.tick(); a.flush(); assertEquals(1, server.puts)
        b.tick(); b.flush()
        val got = JSONObject(libB.text!!)
        assertEquals("Bil-natt", got.getJSONArray("items").getJSONObject(0).getJSONObject("preset").getString("name"))
        assertTrue("aktivt oppsett deles ikke", got.isNull("active"))
        assertEquals("ingenting å sende fra B", 1, server.puts)
        // B sletter; A får vite det ved neste henting.
        libB.text = """{"active":null,"items":[]}"""
        clock += 2 * 60_000
        b.tick(); b.flush(); assertEquals(2, server.puts)
        clock += CloudSync.CHECK_MS
        a.tick(); a.flush()
        assertEquals(0, JSONObject(libA.text!!).getJSONArray("items").length())
        assertTrue(JSONObject(libA.text!!).isNull("active"))
    }

    @Test fun anOlderServerIsNeverWrittenTo() {
        val server = PresetServer({ clock }, old = true)
        val lib = Library("""{"active":null,"items":[{"id":"p1","preset":$preset}]}""")
        val a = presetDevice("a", server, lib)
        a.tick(); a.flush()
        assertEquals(0, server.puts)
    }
}
