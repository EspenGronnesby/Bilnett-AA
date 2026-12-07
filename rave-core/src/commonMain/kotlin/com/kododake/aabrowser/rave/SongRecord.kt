package com.kododake.aabrowser.rave

import kotlin.math.abs

// ---- Alt vi vet om én sang, i lag (2026-12-03) ----
// Telefonen og nettsiden lagrer det samme, så notatene kan slås sammen uten at noe Espen har sagt går tapt.
// Sammenslåingen gir samme svar uansett rekkefølge og hvor mange ganger den kjøres (se SongRecordTest).

/** Et trykk eller merke. [posMs] er rå tid (reaksjonstiden trekkes fra først når kartet bygges). [endMs] 0 = ukjent slutt. */
data class SongNote(val id: String, val posMs: Long, val part: SongPart, val exact: Boolean, val at: Long, val endMs: Long = 0L)

data class SongRecord(
    /** Godkjent av Espen. Det nyeste vinner helt. */
    val review: SongMap? = null, val reviewAt: Long = 0L,
    /** Automatisk utkast. Det nyeste vinner (et nytt utkast bygger alltid på det forrige). */
    val auto: SongMap? = null, val autoAt: Long = 0L,
    /** «Stemmer ikke»: utkast som er like gamle eller eldre gjelder ikke. */
    val deniedAt: Long = 0L,
    val notes: List<SongNote> = emptyList()
) {
    val draft: SongMap? get() = auto?.takeIf { autoAt > deniedAt }
    val mine: Boolean get() = review != null || notes.isNotEmpty()

    /** Kartet som følges: godkjent → trykk → utkast i hullene. [mac]: Espens merker i gamle opptak (bare lest), foran et utkast. */
    fun map(durationMs: Long, mac: SongMap? = null): SongMap? {
        val approved = review ?: mac?.takeIf { m -> m.parts.any { it.source == MapSource.REVIEW } }
        if (approved != null) {
            val newer = live(notes.filter { it.at > if (review != null) reviewAt else 0L })
            // I et godkjent kart vet vi hvor delen slutter: et trykk gjelder resten av den, ikke bare noen sekunder.
            val top = newer.map { n ->
                val here = approved.indexAt(n.start).takeIf { it >= 0 }?.let { approved.parts[it] }
                if (n.endMs > 0L || here == null) n else n.copy(endMs = here.endMs)
            }
            val said = approved.overlay(notesMap(top, durationMs))
            return if (said.complete) said else SongMap(said.durationMs, false, draft?.overlay(said)?.parts ?: said.parts)
        }
        val base = mac ?: draft
        val top = notesMap(live(notes), durationMs)
        return base?.overlay(top) ?: top
    }

    /** Nye eller endrede notater fra DENNE enheten: samme id erstattes. */
    fun withNotes(new: List<SongNote>): SongRecord { val ids = new.map { it.id }.toSet(); return copy(notes = union(notes.filter { it.id !in ids }, new)) }
    fun approved(map: SongMap, now: Long) =
        copy(review = SongMap(map.durationMs, map.complete, map.parts.map { it.copy(conf = 1f, source = MapSource.REVIEW) }), reviewAt = now)
    fun drafted(map: SongMap, now: Long) = copy(auto = map, autoAt = now)
    fun denied(now: Long) = copy(deniedAt = maxOf(deniedAt, now))

    fun merge(o: SongRecord): SongRecord {
        val r = newest(review, reviewAt, o.review, o.reviewAt); val a = newest(auto, autoAt, o.auto, o.autoAt)
        return SongRecord(r.first, r.second, a.first, a.second, maxOf(deniedAt, o.deniedAt), union(notes, o.notes))
    }

    /** `R1|godkjentTid|kart|utkastTid|kart|avvistTid|id,plass,DEL,exact,tid,slutt;…` */
    fun encode(): String = listOf("R1", reviewAt, review?.encode().orEmpty(), autoAt, auto?.encode().orEmpty(), deniedAt,
        notes.joinToString(";") { "${it.id},${it.posMs},${it.part.name},${if (it.exact) 1 else 0},${it.at},${it.endMs}" }).joinToString("|")

    companion object {
        const val SAME_NOTE_MS = 4_000L
        const val MAX_NOTES = 200
        /** En klokke mer enn et døgn feil fram i tid skal ikke vinne over alt. */
        const val MAX_AHEAD_MS = 86_400_000L
        /** Er klokka før dette (okt. 2025), er det den som er feil, og ingen tider rettes etter den. */
        private const val SANE_NOW = 1_760_000_000_000L

        private val SongNote.start get() = if (exact) posMs else maxOf(0L, posMs - SongMap.TAP_REACTION_MS)
        private val NEWEST = compareByDescending<SongNote> { it.at }.thenByDescending { it.id }

        private fun newest(a: SongMap?, at: Long, b: SongMap?, bt: Long): Pair<SongMap?, Long> = when {
            b == null -> a to (if (a == null) 0L else at)
            a == null || bt > at || (bt == at && b.encode() > a.encode()) -> b to bt
            else -> a to at
        }

        private fun union(a: List<SongNote>, b: List<SongNote>): List<SongNote> =
            (a + b).groupBy { it.id }.map { (_, same) -> same.maxWith(compareBy<SongNote> { it.at }.thenBy { it.toString() }) }
                .sortedWith(NEWEST).take(MAX_NOTES).sortedWith(compareBy<SongNote> { it.posMs }.thenBy { it.id })

        /** Merkene fra én avspilling (`w<start>-<nr>`): de kan ligge tett uten å erstatte hverandre. */
        private fun batch(id: String) = id.substringBefore('-', "")

        /** Trykkene som gjelder: et nyere trykk erstatter et eldre innen ±4 s, og alt eldre inne i tidsrommet sitt. */
        private fun live(notes: List<SongNote>): List<SongNote> {
            val out = ArrayList<SongNote>()
            for (n in notes.sortedWith(NEWEST))
                if (out.none { k -> k.at != n.at && ((abs(k.posMs - n.posMs) < SAME_NOTE_MS && (batch(n.id).isEmpty() || batch(k.id) != batch(n.id))) || (k.endMs > 0L && n.posMs >= k.posMs && n.posMs < k.endMs)) }) out.add(n)
            return out
        }

        private fun notesMap(notes: List<SongNote>, durationMs: Long) =
            SongMap.fromTaps(notes.map { MapTap(it.posMs, it.part, it.exact, it.endMs) }, durationMs)

        /** null ved ødelagt tekst: den skal aldri styre noe. [now] > 0: tider langt fram i tid regnes som 0. */
        fun decode(text: String, now: Long = 0L): SongRecord? {
            val f = text.trim().split('|')
            if (f.size != 7 || f[0] != "R1") return null
            fun time(s: String): Long? = s.toLongOrNull()?.let { if (it < 0L || (now > SANE_NOW && it > now + MAX_AHEAD_MS)) 0L else it }
            fun map(s: String): SongMap? = if (s.isEmpty()) null else SongMap.decode(s)
            val review = map(f[2]); val auto = map(f[4])
            if ((review == null) != f[2].isEmpty() || (auto == null) != f[4].isEmpty()) return null
            val notes = if (f[6].isEmpty()) emptyList() else f[6].split(';').map { s ->
                val c = s.split(',')
                if (c.size != 6 || c[0].isEmpty()) return null
                val part = SongPart.entries.firstOrNull { it.name == c[2] } ?: return null
                SongNote(c[0], c[1].toLongOrNull()?.takeIf { it >= 0L } ?: return null, part, c[3] == "1", time(c[4]) ?: return null, c[5].toLongOrNull() ?: return null)
            }
            return SongRecord(review, time(f[1]) ?: return null, auto, time(f[3]) ?: return null, time(f[5]) ?: return null, union(notes, emptyList()))
        }

        /** Fra det gamle, blandede kartet (før lagene). Tidene er eldre enn alt som sies fra nå av. */
        fun fromMap(m: SongMap, at: Long = 1L): SongRecord {
            fun of(s: MapSource) = m.parts.filter { it.source == s }
            val review = of(MapSource.REVIEW).takeIf { it.isNotEmpty() }?.let { SongMap(m.durationMs, m.complete && !m.hasAuto, it) }
            val auto = of(MapSource.AUTO).takeIf { it.isNotEmpty() }?.let { SongMap(m.durationMs, m.complete && it.size == m.parts.size, it) }
            val notes = of(MapSource.TAP).map { SongNote("m${it.startMs}${it.part.name}", it.startMs, it.part, true, at + 1L, it.endMs) }
            return SongRecord(review, if (review != null) at else 0L, auto, if (auto != null) at else 0L, 0L, union(notes, emptyList()))
        }
    }
}

/** Svaret fra [SongRecords.sync]. [problem]: hvorfor ingenting ble sendt (vises som beskjed), ellers null. */
class SyncResult(val text: String, val send: Boolean, val problem: String?) {
    companion object {
        /** Skyen eller enheten har noe denne Rave ikke forstår: oppdater Rave (eller slett skyen fra Mac-en hvis den er ødelagt). */
        const val NEWER = "nyere"
    }
}

/** En hel notatbok som tekst: én sang per linje, `nøkkel<TAB>notat`. Ødelagte linjer hoppes over. */
object SongRecords {
    fun decode(text: String, now: Long = 0L): LinkedHashMap<String, SongRecord> {
        val out = LinkedHashMap<String, SongRecord>()
        for (l in text.split('\n')) {
            val i = l.indexOf('\t'); if (i <= 0) continue
            val r = SongRecord.decode(l.substring(i + 1), now) ?: continue
            val k = l.substring(0, i); out[k] = out[k]?.merge(r) ?: r
        }
        return out
    }
    fun encode(all: Map<String, SongRecord>): String = all.entries.joinToString("") { "${it.key}\t${it.value.encode()}\n" }
    fun merge(a: String, b: String, now: Long = 0L): String {
        val out = decode(a, now)
        for ((k, r) in decode(b, now)) out[k] = out[k]?.merge(r) ?: r
        return encode(out)
    }
    /** Samme innhold gir samme tekst, uansett rekkefølge: brukes til å se om noe er nytt. */
    fun canonical(all: Map<String, SongRecord>): String = all.entries.sortedBy { it.key }.joinToString("") { "${it.key}\t${it.value.encode()}\n" }

    /** Linjer som ikke er tomme og som ikke lar seg lese (nyere format eller ødelagt). */
    fun unreadable(text: String): Int = text.split('\n').count { l ->
        val i = l.indexOf('\t')
        l.isNotBlank() && (i <= 0 || SongRecord.decode(l.substring(i + 1)) == null)
    }

    /**
     * Én deling med skyen (2026-12-07): [fetched] er boka som ble hentet (null/tom = ingen der ennå), [local] er denne enhetens.
     * [SyncResult.text] lagres her; [SyncResult.send] sier om den skal sendes. [now] skal være SERVERENS tid (fra svaret), ikke enhetens:
     * da nuller alle enheter de samme tidene langt fram i tid, og to enheter kan aldri sende hverandre i ring.
     * Ingenting sendes eller overskrives når en av bøkene har noe vi ikke forstår (en nyere Rave skrev den).
     * At ingenting går tapt, følger av [SongRecord.merge] (union av notater, nyeste godkjenning; se SongRecordTest).
     */
    fun sync(local: String, fetched: String?, now: Long): SyncResult {
        val cloudText = fetched.orEmpty()
        if (unreadable(cloudText) > 0 || unreadable(local) > 0) return SyncResult(local, send = false, problem = SyncResult.NEWER)
        val cloud = decode(cloudText, now)
        val merged = LinkedHashMap(cloud)
        for ((k, r) in decode(local, now)) merged[k] = merged[k]?.merge(r) ?: r
        val text = canonical(merged)
        return SyncResult(text, send = text != canonical(cloud), problem = null)
    }

    /** Ulike sanger Espen har godkjent helt: det er disse automatikken kan trenes på. */
    fun approvedCount(all: Map<String, SongRecord>): Int =
        all.filter { it.value.review?.complete == true }.keys.map { it.substringBeforeLast('|') }.toSet().size
}
