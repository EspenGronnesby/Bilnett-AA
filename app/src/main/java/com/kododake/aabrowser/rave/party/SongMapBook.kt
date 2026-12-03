package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.MapSource
import com.kododake.aabrowser.rave.SongKey
import com.kododake.aabrowser.rave.SongMap
import com.kododake.aabrowser.rave.SongMapper
import com.kododake.aabrowser.rave.SongPart
import java.io.File
import java.util.concurrent.Executors

/**
 * Sangkartene på telefonen (bare tider, aldri lyd). To filer med én sang per linje (`nøkkel<TAB>kart`, se [SongMap.encode]):
 * `song-maps.txt` skriver appen selv, `song-maps-mac.txt` pushes fra Mac-en og leses bare.
 * Rekkefølge: det Espen har godkjent → trykkene hans → automatisk kart. Leses og endres på hovedtråden, lagres i bakgrunnen.
 */
internal class SongMapBook(private val file: File, private val macFile: File) {
    private val io = Executors.newSingleThreadExecutor { r -> Thread(r, "song-maps").apply { isDaemon = true } }
    private val own = LinkedHashMap<String, SongMap>()
    private var loaded = false
    private var mac: Map<String, SongMap> = emptyMap()
    private var macAt = -1L

    /** Beste kart for denne versjonen av sangen, eller null. [taps]: Espens husketrykk ([SongMarks]). */
    fun lookup(title: String, artist: String, durationMs: Long, taps: List<SongMarks.Mark> = emptyList()): SongMap? {
        load()
        val found = SongKey.lookups(title, artist, durationMs).flatMap { listOfNotNull(own[it], mac[it]) }.filter { fits(it, durationMs) }
        fun from(s: MapSource) = found.firstOrNull { m -> m.parts.any { it.source == s } }
        from(MapSource.REVIEW)?.let { return it }
        // Trykkene dekker bare små biter: resten fylles av det andre vi vet.
        val base = from(MapSource.TAP) ?: from(MapSource.AUTO)
        val top = fromTaps(taps, durationMs)
        return base?.overlay(top) ?: top
    }

    /** Nytt automatisk kart etter en avspilling. Overskriver aldri noe Espen har godkjent. */
    fun saveAuto(title: String, artist: String, durationMs: Long, fresh: SongMap) {
        load()
        val key = SongKey.versioned(title, artist, durationMs).ifEmpty { return }
        put(key, SongMapper.merge(own[key], fresh))
    }

    /** Espen har sett og godkjent kartet. */
    fun saveReviewed(title: String, artist: String, durationMs: Long, map: SongMap) {
        load()
        val key = SongKey.versioned(title, artist, durationMs).ifEmpty { return }
        put(key, SongMap(map.durationMs, map.complete, map.parts.map { it.copy(conf = 1f, source = MapSource.REVIEW) }))
    }

    /** Espen retter mens sangen spiller: gjelder med en gang, og blir husket også når kartet er godkjent fra før. */
    fun correct(title: String, artist: String, durationMs: Long, current: SongMap?, taps: List<SongMarks.Mark>, newest: SongMarks.Mark): SongMap? {
        if (current == null || current.parts.none { it.source == MapSource.REVIEW }) return lookup(title, artist, durationMs, taps)
        // I et godkjent kart vet vi hvor delen slutter: rettelsen gjelder resten av den, ikke bare noen sekunder.
        val tap = fromTaps(listOf(newest), durationMs)
        val from = tap?.parts?.firstOrNull()
        val here = from?.let { p -> current.indexAt(p.startMs).takeIf { it >= 0 }?.let { current.parts[it] } }
        val fixed = current.overlay(if (from == null || here == null) tap else SongMap(durationMs, false, listOf(from.copy(endMs = here.endMs))))
        SongKey.versioned(title, artist, durationMs).takeIf { it.isNotEmpty() }?.let { put(it, fixed) }
        return fixed
    }

    /** «Stemmer ikke»: bare det automatiske glemmes. */
    fun forgetAuto(title: String, artist: String, durationMs: Long) {
        load()
        for (k in SongKey.lookups(title, artist, durationMs)) if (own[k]?.parts?.all { it.source == MapSource.AUTO } == true) own.remove(k)
        save()
    }

    private fun fits(m: SongMap, durationMs: Long) = kotlin.math.abs(m.durationMs - durationMs) <= MAX_LENGTH_DIFF_MS
    private fun fromTaps(taps: List<SongMarks.Mark>, durationMs: Long) =
        SongMap.fromTaps(taps.mapNotNull { t -> SongPart.entries.firstOrNull { it.name == t.part }?.let { com.kododake.aabrowser.rave.MapTap(t.positionMs, it, t.exact) } }, durationMs)

    private fun put(key: String, map: SongMap) {
        own.remove(key); own[key] = map          // sist brukte sist
        // Fullt: glem automatiske kart først, aldri Espens.
        while (own.size > MAX_SONGS) own.remove(own.entries.firstOrNull { e -> e.value.parts.all { it.source == MapSource.AUTO } }?.key ?: own.keys.first())
        save()
    }

    /** Leser filen i bakgrunnen ved oppstart, så første sang ikke venter på den. */
    fun preload() { io.execute { load() } }

    @Synchronized private fun load() {
        if (!loaded) { loaded = true; own.putAll(read(file)) }
        val m = macFile.lastModified()
        if (m != macAt) { macAt = m; mac = read(macFile) }
    }

    private fun save() {
        val text = own.entries.joinToString("") { "${it.key}\t${it.value.encode()}\n" }
        io.execute {
            try { val tmp = File(file.parentFile, file.name + ".tmp"); tmp.writeText(text); tmp.renameTo(file) } catch (_: Exception) { }
        }
    }

    /** Venter til alt er skrevet (tester). */
    internal fun flush() { io.submit { }.get() }

    internal companion object {
        const val MAX_SONGS = 600
        const val MAX_LENGTH_DIFF_MS = 2_000L
        /** Ødelagte linjer hoppes over, resten leses. */
        fun read(f: File): Map<String, SongMap> = try {
            if (!f.exists()) emptyMap() else f.readLines().mapNotNull { l ->
                val i = l.indexOf('\t'); if (i <= 0) null else SongMap.decode(l.substring(i + 1))?.let { l.substring(0, i) to it }
            }.toMap()
        } catch (_: Exception) { emptyMap() }
    }
}
