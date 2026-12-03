package com.kododake.aabrowser.rave

import kotlin.math.abs

// ---- Sangkart (2026-12-03): hukommelse om akkurat DENNE sangen ----
// Første gang en sang spilles gjettes delene live. Etterpå vet vi hele sangen, og lagrer bare tidene (aldri lyd).
// Neste gang vet appen hva som kommer. Kartet er ikke en mal: det sier HVOR noe skjer i denne sangen, mens lyden
// fortsatt bestemmer øyeblikket (et drop starter på det ekte smellet når det høres).

/** Hvem som sa det. TAP: trykket mens sangen gikk (litt sent). REVIEW: sett og godkjent av Espen. AUTO: regnet ut. */
enum class MapSource { TAP, REVIEW, AUTO }

data class MapPart(
    val startMs: Long, val endMs: Long, val part: SongPart,
    /** Høres ut som et drop, men er det ikke: spenningen holdes, ingen drop-effekter. */
    val fake: Boolean = false,
    val conf: Float = 1f, val source: MapSource = MapSource.REVIEW
)

/** Hva kartet vet akkurat nå. Tider er i sangens egen tid, rettet for målt forsinkelse. */
data class SongAhead(
    val part: SongPart, val fake: Boolean,
    /** 0..1 gjennom denne delen (stiger alltid). */
    val progress: Float,
    val msToEnd: Long,
    /** Neste del når den følger rett etter (ellers null). */
    val nextPart: SongPart?, val nextFake: Boolean,
    /** Tid til neste ekte drop som ikke har begynt, -1 = ingen kjent. */
    val msToDrop: Long,
    /** Nummer på dropet vi er i eller sist var i (1 = første), 0 = før første. */
    val dropNumber: Int, val dropCount: Int,
    val conf: Float, val source: MapSource
)

/** Et trykk. [exact]: tidspunktet er allerede rettet («startet for 4 s siden»), så reaksjonstiden trekkes ikke fra. */
data class MapTap(val posMs: Long, val part: SongPart, val exact: Boolean = false,
    /** Slutten når den er kjent (0 = ukjent: da gjelder trykket bare en stund). */
    val endMs: Long = 0L)

class SongMap(
    val durationMs: Long,
    /** Hele sangen er kartlagt. Bare da betyr «ikke drop i kartet» at det ikke er et drop. */
    val complete: Boolean,
    parts: List<MapPart>
) {
    /** Sortert, uten overlapp (en ny del kutter den forrige), uten tomme deler. */
    val parts: List<MapPart> = parts.filter { it.endMs > it.startMs && it.startMs >= 0L }.sortedBy { it.startMs }.let { s ->
        s.mapIndexed { i, p -> val next = s.getOrNull(i + 1); if (next != null && next.startMs < p.endMs) p.copy(endMs = next.startMs) else p }
            .filter { it.endMs > it.startMs }
    }
    private val dropAt = this.parts.indices.filter { isDropStart(it, this.parts[it]) }
    private val drops = dropAt.map { this.parts[it] }

    private fun isDropStart(i: Int, p: MapPart): Boolean {
        if (p.part != SongPart.DROP || p.fake) return false
        val before = parts.getOrNull(i - 1)
        return before == null || before.part != SongPart.DROP || before.fake || before.endMs < p.startMs
    }

    fun indexAt(posMs: Long): Int {
        var lo = 0; var hi = parts.size - 1
        while (lo <= hi) {
            val mid = (lo + hi) / 2; val p = parts[mid]
            if (posMs < p.startMs) hi = mid - 1 else if (posMs >= p.endMs) lo = mid + 1 else return mid
        }
        return -1
    }

    /** Rent oppslag på plass i sangen: virker likt ved spoling og når man kommer inn midt i. */
    fun at(posMs: Long): SongAhead? {
        val i = indexAt(posMs)
        if (i < 0) return null
        val p = parts[i]
        val next = parts.getOrNull(i + 1)?.takeIf { it.startMs - p.endMs <= JOIN_GAP_MS }
        val number = drops.count { it.startMs <= posMs }
        val upcoming = drops.firstOrNull { it.startMs > posMs }
        return SongAhead(p.part, p.fake, ((posMs - p.startMs).toFloat() / (p.endMs - p.startMs)).coerceIn(0f, 1f), p.endMs - posMs,
            next?.part, next?.fake == true, upcoming?.let { it.startMs - posMs } ?: -1L,
            number, drops.size, p.conf, p.source)
    }

    val dropStarts: List<Long> = drops.map { it.startMs }
    /** Plassen i [parts] til dropet som begynner nærmest [posMs] (innen [withinMs]), ellers -1. */
    fun nearestDrop(posMs: Long, withinMs: Long): Int {
        var best = -1; var bestD = withinMs
        for (i in dropAt) { val d = abs(parts[i].startMs - posMs); if (d < bestD) { bestD = d; best = i } }
        return best
    }
    fun startsDrop(index: Int) = index in dropAt

    /** Dette kartet, men der [top] sier noe gjelder det. */
    fun overlay(top: SongMap?): SongMap {
        if (top == null) return this
        val out = ArrayList(top.parts)
        for (p in parts) {
            var from = p.startMs
            for (t in top.parts) {
                if (t.endMs <= from || t.startMs >= p.endMs) continue
                if (t.startMs > from) out.add(p.copy(startMs = from, endMs = t.startMs))
                from = maxOf(from, t.endMs)
            }
            if (from < p.endMs) out.add(p.copy(startMs = from))
        }
        return SongMap(durationMs, complete, out)
    }

    /** Hvor stor del av sangen kartet dekker (0..1). */
    val coverage: Float get() = if (durationMs <= 0L) 0f else (parts.sumOf { it.endMs - it.startMs }.toFloat() / durationMs).coerceIn(0f, 1f)
    val hasAuto: Boolean get() = parts.any { it.source == MapSource.AUTO }
    /** Bare det Espen har sagt. null når ingenting er igjen. Hull = ikke lenger hel. */
    fun withoutAuto(): SongMap? =
        if (!hasAuto) this else parts.filter { it.source != MapSource.AUTO }.takeIf { it.isNotEmpty() }?.let { SongMap(durationMs, false, it) }

    /** Én linje tekst (ingen JSON-bibliotek i kjernen): `1;lengde;hel;start,slutt,DEL,fake,conf%,KILDE;…` */
    fun encode(): String = buildString {
        append("1;").append(durationMs).append(';').append(if (complete) 1 else 0)
        for (p in parts) append(';').append(p.startMs).append(',').append(p.endMs).append(',').append(p.part.name).append(',')
            .append(if (p.fake) 1 else 0).append(',').append((p.conf.coerceIn(0f, 1f) * 100f + .5f).toInt()).append(',').append(p.source.name)
    }

    companion object {
        const val JOIN_GAP_MS = 500L
        /** Trykk kommer etter at man har hørt byttet. Trekkes fra én gang, når trykkene blir til kart. */
        const val TAP_REACTION_MS = 600L
        /** Så lenge et enkelt trykk gjelder når det ikke er kjent når delen slutter (som dagens «husk per sang»). */
        const val TAP_HOLD_MS = 13_000L
        const val TAP_HOLD_BUILDUP_MS = 26_000L

        /** null ved ødelagt tekst: en ødelagt fil skal aldri styre noe. */
        fun decode(text: String): SongMap? {
            val f = text.trim().split(';')
            if (f.size < 4 || f[0] != "1") return null
            val dur = f[1].toLongOrNull() ?: return null
            val parts = f.drop(3).map { s ->
                val c = s.split(',')
                if (c.size != 6) return null
                val from = c[0].toLongOrNull() ?: return null
                val to = c[1].toLongOrNull() ?: return null
                val part = SongPart.entries.firstOrNull { it.name == c[2] } ?: return null
                val conf = c[4].toIntOrNull() ?: return null
                val src = MapSource.entries.firstOrNull { it.name == c[5] } ?: return null
                MapPart(from, to, part, c[3] == "1", (conf / 100f).coerceIn(0f, 1f), src)
            }
            return SongMap(dur, f[2] == "1", parts).takeIf { it.parts.isNotEmpty() }
        }

        /**
         * Espens trykk (tid, del) → kart. DROP fulgt av BUILD-UP innen [FAKE_DROP_WINDOW_MS] er et fake drop.
         * Aldri «hel»: vi vet ikke om han merket alt, så et drop han ikke merket skal fortsatt kunne høres live.
         */
        fun fromTaps(taps: List<MapTap>, durationMs: Long): SongMap? {
            val s = taps.map { Triple(if (it.exact) it.posMs else maxOf(0L, it.posMs - TAP_REACTION_MS), it.part, it.endMs) }.sortedBy { it.first }
            val parts = s.mapIndexed { i, (t, p, end) ->
                val next = s.getOrNull(i + 1)
                val hold = if (p == SongPart.BUILDUP) TAP_HOLD_BUILDUP_MS else TAP_HOLD_MS
                val fake = p == SongPart.DROP && next != null && next.second == SongPart.BUILDUP && next.first - t < FAKE_DROP_WINDOW_MS
                MapPart(t, minOf(next?.first ?: Long.MAX_VALUE, if (end > t) end else t + hold), p, fake, 1f, MapSource.TAP)
            }
            return SongMap(durationMs, false, parts).takeIf { it.parts.isNotEmpty() }
        }
    }
}

/**
 * Følger kartet mens sangen spiller: retter for forsinkelsen mellom plassen Spotify oppgir og lyden vi hører
 * (bil, Bluetooth, nettside), lar et drop starte på det ekte smellet, og slår av et automatisk kart som ikke stemmer.
 */
class SongMapFollower {
    var map: SongMap? = null
        private set
    /** Det av [map] som får styre: uten automatiske deler så lenge de er i skyggen (heller ikke tellingen av drops). */
    var active: SongMap? = null
        private set
    /** Det kartet vet nå (null: ukjent sang, hull i kartet eller kartet er slått av). */
    var ahead: SongAhead? = null
        private set
    /** Kartet ble slått av fordi lyden ikke stemte. */
    var rejected = false
        private set
    /** Målt forsinkelse (ms, + = lyden kommer senere enn kartets tid). Gjelder økten, ikke sangen. */
    var offsetMs = 0L
        private set

    private val offsets = ArrayList<Long>()
    private var pos = -1L
    private var inDrop = -1           // indeks på dropet vi har startet
    private var checked = -1          // siste drop vi har vurdert treff for
    private var hitFor = -1
    private var misses = 0

    /** Automatiske kart er i skyggen til de er målt bedre enn live-analysen (gate i planen). */
    var autoMayControl = AUTO_MAY_CONTROL
        set(v) { field = v; active = if (v) map else map?.withoutAuto() }

    fun setMap(m: SongMap?) { map = m; active = if (autoMayControl) m else m?.withoutAuto(); ahead = null; rejected = false; pos = -1L; inDrop = -1; checked = -1; hitFor = -1; misses = 0 }

    /** Ny lydkilde (Visualizer, mikrofon, nettside …): forsinkelsen må måles på nytt. */
    fun resetOffset() { offsets.clear(); offsetMs = 0L }

    /**
     * [hit]: lyden smeller akkurat nå (sub tilbake med kick). Returnerer delen som skal vises,
     * eller null når live-analysen skal bestemme.
     */
    fun update(positionMs: Long, hit: Boolean, barMs: Float): SongPart? {
        val m = active
        if (m == null || rejected || positionMs < 0L) { ahead = null; return null }
        val raw = positionMs - offsetMs
        // Posisjonen rykker litt bakover av og til: bare et ekte hopp flytter oss tilbake.
        val jumpedBack = pos >= 0L && raw < pos - SEEK_BACK_MS
        val jumpedOn = pos >= 0L && raw > pos + SEEK_ON_MS
        val jumped = pos < 0L || jumpedBack || jumpedOn
        if (jumped) { inDrop = -1; hitFor = -1; checked = -1 }
        pos = if (pos < 0L || jumpedBack) raw else maxOf(pos, raw)

        val i = m.indexAt(pos)
        val here = m.at(pos)
        val mine = i.takeIf { it >= 0 }?.let { m.parts[it] }
        val controls = mine != null && (mine.source != MapSource.AUTO || (autoMayControl && mine.conf >= MIN_CONF))
        ahead = if (controls) here else null

        // Nær et kjent drop: treffet i lyden gir øyeblikket og måler forsinkelsen.
        val d = m.nearestDrop(raw, NEAR_DROP_MS)
        if (d >= 0 && (m.parts[d].source != MapSource.AUTO || autoMayControl)) {
            val p = m.parts[d]
            val window = (if (p.source == MapSource.TAP) barMs else barMs * .5f).toLong()
            val off = raw - p.startMs
            // Til forsinkelsen er kjent, kan smellet komme senere enn vinduet: da måles den, men dropet er alt i gang.
            if (hit && hitFor != d && off > window && offsets.size < 2 && p.source != MapSource.TAP && p.conf >= MIN_CONF && positionMs - p.startMs <= MAX_OFFSET_MS) {
                hitFor = d; misses = 0; learn(positionMs - p.startMs)
            } else if (hit && hitFor != d && abs(off) <= window && p.conf >= MIN_CONF) {
                hitFor = d; misses = 0
                // Trykk er selv usikre i tid, så de får ikke lære oss forsinkelsen.
                if (p.source != MapSource.TAP) learn(positionMs - p.startMs)
                if (off < 0 && d != i) { inDrop = d; return SongPart.DROP }
            }
            // Spolt rett inn i dropet: smellet kan ikke være hørt, så det teller ikke som bom.
            if (jumped && off > 0) checked = d
            // Vinduet er passert uten treff: ett tegn på at kartet ikke passer (bare automatiske kart).
            if (off > MAX_OFFSET_MS && checked != d) {
                checked = d
                if (hitFor != d && p.source == MapSource.AUTO && ++misses >= MAX_MISSES) { rejected = true; ahead = null; return null }
            }
        }
        // Dropet startet på smellet litt før kartets tid: bli der til kartet er enig.
        if (inDrop >= 0 && inDrop < m.parts.size && raw < m.parts[inDrop].startMs && m.parts[inDrop].startMs - raw <= barMs) return SongPart.DROP
        if (!controls || here == null || mine == null) return null
        // Et ekte drop uten treff ennå: vent litt på lyden, men ikke lenge (mange drops synes ikke i bassen).
        if (here.part == SongPart.DROP && !here.fake) {
            val since = pos - mine.startMs
            if (m.startsDrop(i) && !jumped && inDrop != i && hitFor != i && since < WAIT_FOR_HIT_MS) {
                val before = m.parts.getOrNull(i - 1)
                return if (before != null && mine.startMs - before.endMs <= SongMap.JOIN_GAP_MS) shown(before) else null
            }
            inDrop = i
        } else if (inDrop >= 0 && i != inDrop) inDrop = -1
        return shown(mine)
    }

    /** Et fake drop vises som build-up: spenningen holdes, ingen drop-effekter. */
    private fun shown(p: MapPart) = if (p.fake) SongPart.BUILDUP else p.part

    private fun learn(sample: Long) {
        if (abs(sample) > MAX_OFFSET_MS) return
        offsets.add(sample); if (offsets.size > 7) offsets.removeAt(0)
        if (offsets.size >= 2) offsetMs = offsets.sorted()[offsets.size / 2]
    }

    companion object {
        /** Settes til true først når SongMapper er målt bedre enn live (se planen, gate i steg 3). */
        const val AUTO_MAY_CONTROL = false
        const val MIN_CONF = .6f
        const val MAX_MISSES = 2
        const val WAIT_FOR_HIT_MS = 250L
        const val NEAR_DROP_MS = 4_000L
        const val SEEK_BACK_MS = 1_000L
        const val SEEK_ON_MS = 3_000L
        const val MAX_OFFSET_MS = 1_500L
    }
}
