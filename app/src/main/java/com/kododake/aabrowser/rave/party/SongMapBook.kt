package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.MapSource
import com.kododake.aabrowser.rave.SongKey
import com.kododake.aabrowser.rave.SongMap
import com.kododake.aabrowser.rave.SongMapper
import com.kododake.aabrowser.rave.SongNote
import com.kododake.aabrowser.rave.SongPart
import com.kododake.aabrowser.rave.SongRecord
import com.kododake.aabrowser.rave.SongRecords
import java.io.File
import java.util.concurrent.Executors

/**
 * Notatene om sangene på telefonen (bare tider, aldri lyd): én [SongRecord] per sang i `song-records.txt`, samme format som nettsiden.
 * `song-records-mac.txt` legges inn av Mac-en (sync.py, notater fra nettsiden) og FLETTES inn; appens egen fil overskrives aldri utenfra.
 * `song-maps-mac.txt` er ferdige kart fra Mac-en og leses bare. Den gamle `song-maps.txt` og [SongMarks] leses inn én gang og blir
 * liggende som sikkerhetskopi. Brukes på hovedtråden, lagres i bakgrunnen.
 */
internal class SongMapBook(private val dir: File, private val now: () -> Long = System::currentTimeMillis) {
    private val file = File(dir, "song-records.txt")
    private val backup = File(dir, "song-records.bak")
    private val io = Executors.newSingleThreadExecutor { r -> Thread(r, "song-maps").apply { isDaemon = true } }
    private val own = LinkedHashMap<String, SongRecord>()
    private var loaded = false
    private var mac: Map<String, SongMap> = emptyMap()
    private var macAt = 0L
    private var incomingAt = 0L
    /** Sangen som spiller og utkastet slik det var da den startet: samme avspilling kan lagres flere ganger uten å telle dobbelt. */
    /** Notatfila finnes, men lot seg ikke lese: da skrives det ikke over den. */
    private var unreadable = false
    private var backedUp = false
    private var session: Pair<String, SongMap?>? = null
    /** Noe er endret: true = noe Espen har sagt (trykk), false = et automatisk utkast. Brukes av delingen ([CloudSync]). */
    var onChange: (mine: Boolean) -> Unit = {}

    /** Sangen starter: kartet som skal følges, eller null. [legacy]: trykkene fra den gamle filen, hvis sangen har noen. */
    fun start(title: String, artist: String, durationMs: Long, legacy: List<SongMarks.Mark> = emptyList()): SongMap? {
        load()
        val key = keyOf(title, artist, durationMs)
        if (key != null) { importMarks(key, legacy); session = key to record(title, artist, durationMs).draft }
        return lookup(title, artist, durationMs)
    }

    fun lookup(title: String, artist: String, durationMs: Long): SongMap? {
        load()
        val m = SongKey.lookups(title, artist, durationMs).firstNotNullOfOrNull { k -> mac[k]?.takeIf { fits(it, durationMs) } }
        return record(title, artist, durationMs).map(durationMs, m)
    }

    /** Utkast av det som er hørt så langt i denne avspillingen. Rører aldri det Espen har sagt. */
    fun saveDraft(title: String, artist: String, durationMs: Long, fresh: SongMap) {
        load()
        val key = keyOf(title, artist, durationMs) ?: return
        val rec = record(title, artist, durationMs); val s = session
        val base = if (s != null && s.first == key) s.second else rec.draft
        put(key, rec.drafted(SongMapper.merge(base, fresh), now()))
        onChange(false)
    }

    /** Ny lydkilde midt i sangen: det som høres fra nå av er en ny avspilling. */
    fun newSession() { session = session?.let { it.first to own[it.first]?.draft } }

    /** Espen retter mens sangen spiller: gjelder med en gang og huskes. */
    fun correct(title: String, artist: String, durationMs: Long, positionMs: Long, part: SongPart, exact: Boolean): SongMap? {
        load()
        val key = keyOf(title, artist, durationMs) ?: return null
        if (positionMs < 0L) return lookup(title, artist, durationMs)
        val t = now()
        put(key, record(title, artist, durationMs).withNotes(listOf(SongNote("a$t-$positionMs", positionMs, part, exact, t))))
        onChange(true)
        return lookup(title, artist, durationMs)
    }

    /**
     * Espen har rettet delene for hånd (Analyse): [map] er det HAN har sagt, og erstatter det han sa før. Gjelder med en gang og deles.
     * Et kart uten deler lagres aldri (det kan ikke leses igjen).
     */
    fun approve(title: String, artist: String, durationMs: Long, map: SongMap): SongMap? {
        load()
        if (map.parts.isEmpty()) return null
        val key = keyOf(title, artist, durationMs) ?: return null
        val rec = record(title, artist, durationMs)
        put(key, rec.approved(map, maxOf(now(), rec.reviewAt + 1L)))
        onChange(true)
        return lookup(title, artist, durationMs)
    }

    /** Kartet slik det ville blitt om [fresh] (det som er hørt så langt) ble lagret nå. Lagrer ingenting. */
    fun preview(title: String, artist: String, durationMs: Long, fresh: SongMap?): SongMap? {
        load()
        if (fresh == null) return lookup(title, artist, durationMs)
        val key = keyOf(title, artist, durationMs) ?: return null
        val rec = record(title, artist, durationMs); val s = session
        val base = if (s != null && s.first == key) s.second else rec.draft
        val m = SongKey.lookups(title, artist, durationMs).firstNotNullOfOrNull { k -> mac[k]?.takeIf { fits(it, durationMs) } }
        return rec.drafted(SongMapper.merge(base, fresh), maxOf(now(), rec.deniedAt + 1L)).map(durationMs, m)
    }

    /** Alt vi vet om sangen: spillere runder lengden ulikt, så nabonøklene (±1 s) er samme sang. */
    private fun record(title: String, artist: String, durationMs: Long): SongRecord =
        SongKey.lookups(title, artist, durationMs).mapNotNull { own[it] }.reduceOrNull { a, b -> a.merge(b) } ?: SongRecord()

    /** Nøkkelen notatet ligger under (lengden kan være ±1 s hos ulike spillere); ny sang får sin egen. */
    private fun keyOf(title: String, artist: String, durationMs: Long): String? {
        val keys = SongKey.lookups(title, artist, durationMs)
        return keys.firstOrNull { own[it]?.mine == true } ?: keys.firstOrNull { it in own } ?: keys.firstOrNull()
    }

    private fun fits(m: SongMap, durationMs: Long) = kotlin.math.abs(m.durationMs - durationMs) <= MAX_LENGTH_DIFF_MS

    private fun importMarks(key: String, marks: List<SongMarks.Mark>): Boolean {
        val have = own[key]?.notes.orEmpty().map { it.id }.toSet()
        val new = marks.mapNotNull { m ->
            val part = SongPart.entries.firstOrNull { it.name == m.part } ?: return@mapNotNull null
            SongNote("k${m.positionMs}${m.part}", m.positionMs, part, m.exact, 1L).takeIf { it.id !in have }
        }
        if (new.isEmpty()) return false
        put(key, (own[key] ?: SongRecord()).withNotes(new)); return true
    }

    private fun put(key: String, r: SongRecord) {
        own.remove(key); own[key] = r          // sist brukte sist
        trim(); save()
    }

    /** Fullt: glem automatiske utkast først, aldri det Espen har sagt (så lenge det finnes noe annet). */
    private fun trim() { while (own.size > MAX_SONGS) own.remove(own.entries.firstOrNull { !it.value.mine }?.key ?: own.keys.first()) }

    /**
     * Det delingen har hentet og som er nytt her (bare de sangene som er endret). Hovedtråden. Fletter, så ingenting som er
     * sagt her i mellomtiden går tapt; sangene som spiller nå får det nye først ved neste [start].
     */
    fun absorb(updates: Map<String, SongRecord>) {
        load()
        var changed = false
        for ((k, r) in updates) {
            val merged = own[k]?.merge(r) ?: r
            if (merged != own[k]) { own[k] = merged; changed = true }
        }
        if (changed) { trim(); save() }
    }

    /**
     * Boka slik den er lagret, lest etter alle lagringer som venter. For delingen, fra en annen tråd enn hovedtråden (venter på io-tråden).
     * null: filen finnes, men lar seg ikke lese; da skal ingenting deles.
     */
    internal fun savedText(): String? = io.submit<String?> {
        if (unreadable) null else try { if (file.exists()) file.readText() else "" } catch (_: Exception) { null }
    }.get()

    /** Leser filene i bakgrunnen ved oppstart, så første sang ikke venter på dem. */
    fun preload() { io.execute { load() } }

    @Synchronized private fun load() {
        if (!loaded) {
            loaded = true
            readOwn()
        }
        val m = File(dir, "song-maps-mac.txt")
        if (m.lastModified() != macAt) { macAt = m.lastModified(); mac = readMaps(m) }
        val incoming = File(dir, "song-records-mac.txt")
        if (incoming.lastModified() != incomingAt) {
            incomingAt = incoming.lastModified()
            var changed = false
            for ((k, r) in SongRecords.decode(text(incoming), now())) {
                val merged = own[k]?.merge(r) ?: r
                if (merged.encode() != own[k]?.encode()) { own[k] = merged; changed = true }
            }
            if (changed) { trim(); save() }
        }
    }

    private fun readOwn() {
        if (!file.exists() && !backup.exists()) { migrate(); if (own.isNotEmpty()) save(); return }
        val text = try { if (file.exists()) file.readText() else "" } catch (_: Exception) { unreadable = true; "" }
        own.putAll(SongRecords.decode(text, now()))
        if (own.isNotEmpty() && own.size == text.lines().count { it.isNotBlank() }) return
        // Avkortet eller ødelagt: ta vare på den slik den er, og hent det som mangler fra reservekopien.
        backedUp = true
        if (text.isNotEmpty()) try { File(dir, file.name + ".broken").writeText(text) } catch (_: Exception) { }
        for ((k, r) in SongRecords.decode(text(backup), now())) own[k] = own[k]?.merge(r) ?: r
        if (own.isEmpty()) migrate()
    }

    /** Før lagene (2026-12-03): blandede kart i `song-maps.txt` og trykk i `song-marks.json`. Filene blir liggende. */
    private fun migrate() {
        for ((k, m) in readMaps(File(dir, "song-maps.txt"))) own[k] = SongRecord.fromMap(m)
        val marks = SongMarks(File(dir, "song-marks.json"))
        for (k in marks.keys()) if (VERSIONED.containsMatchIn(k)) importMarks(k, marks.marks(k))
    }

    private fun save() {
        if (unreadable) return
        val text = SongRecords.encode(own); val first = !backedUp; backedUp = true
        io.execute {
            try {
                // Én reservekopi per oppstart: slik boka var da appen startet.
                if (first && file.exists()) replace(backup, file.readText())
                replace(file, text)
            } catch (_: Exception) { }
        }
    }

    private fun replace(to: File, text: String) {
        val tmp = File(dir, to.name + ".tmp")
        tmp.outputStream().use { it.write(text.toByteArray()); it.flush(); it.fd.sync() }
        if (!tmp.renameTo(to)) throw java.io.IOException("rename ${to.name}")
    }

    /** Venter til alt er skrevet (tester). */
    internal fun flush() { io.submit { }.get() }

    internal companion object {
        const val MAX_SONGS = 600
        const val MAX_LENGTH_DIFF_MS = 2_000L
        private val VERSIONED = Regex("""\|.*\|\d+$""")
        private fun text(f: File) = try { if (f.exists()) f.readText() else "" } catch (_: Exception) { "" }
        /** Ødelagte linjer hoppes over, resten leses. */
        private fun readMaps(f: File): Map<String, SongMap> = text(f).lines().mapNotNull { l ->
            val i = l.indexOf('\t'); if (i <= 0) null else SongMap.decode(l.substring(i + 1))?.let { l.substring(0, i) to it }
        }.toMap()
    }
}
