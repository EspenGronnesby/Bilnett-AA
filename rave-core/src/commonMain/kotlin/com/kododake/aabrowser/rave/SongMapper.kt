package com.kododake.aabrowser.rave

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

// ---- Lager sangkartet i etterkant (2026-12-03) ----
// Live må gjette uten å se fremover. Når sangen er ferdig ser vi alt: et «drop» som aldri ble fullt var falskt, og
// det som steg rett før et ekte drop var build-up. Alt måles mot sangen selv (p10–p90), ingen faste dB-grenser.
// Tallene er midtverdier i en grov prøve på 6 merkede sanger, IKKE finjustert: kartene går i skyggen
// ([SongMapFollower.AUTO_MAY_CONTROL]) til de er målt på flere.

/** Det vi husker per slag. Bare nivåer, ikke lyd. */
class MapSlot(val posMs: Long, val lengthMs: Float, val sub: Float, val air: Float, val presence: Float,
              val kicks: Float, val snares: Float, val bands: FloatArray,
              /** Hva live-analysen (uten kart) mente. */
              val livePart: SongPart) {
    fun copyAt(pos: Long) = MapSlot(pos, lengthMs, sub, air, presence, kicks, snares, bands, livePart)
}

/** Samler slagene mens sangen spiller. Spoling er greit: hvert sted i sangen telles én gang (sist hørt vinner). */
class SongMapRecorder {
    private val slots = ArrayList<MapSlot>()
    private var seen = 0
    private val sum = FloatArray(BANDS); private var n = 0
    private var last: HardstyleFrame? = null

    fun newTrack() { slots.clear(); seen = 0; sum.fill(0f); n = 0; last = null }

    /** Etter [SongListener.update] på samme bilde. [livePart]: analysen UTEN kart, ellers lærer kartet av seg selv. */
    fun feed(f: HardstyleFrame, listener: SongListener, livePart: SongPart, positionMs: Long) {
        if (f !== last) {
            last = f
            val per = f.spectrum.size / BANDS
            if (per > 0) { for (b in 0 until BANDS) { var s = 0f; for (k in 0 until per) s += f.spectrum[b * per + k]; sum[b] += s / per }; n++ }
        }
        if (listener.slots < seen) seen = listener.slots      // lytteren startet på nytt
        if (listener.slots == seen) return
        seen = listener.slots
        val l = listener.levels
        if (positionMs >= 0L && slots.size < MAX_SLOTS)
            slots.add(MapSlot(positionMs, listener.slotLengthMs, l[0], l[1], l[2], l[3], l[4], FloatArray(BANDS) { sum[it] / max(n, 1) }, livePart))
        sum.fill(0f); n = 0
    }

    /** Slagene i sangens rekkefølge, uten dobbelt hørte steder. */
    fun ordered(offsetMs: Long = 0L): List<MapSlot> {
        val out = ArrayList<Int>()
        for (i in slots.indices.sortedBy { slots[it].posMs }) {
            val p = out.lastOrNull()
            if (p == null || slots[i].posMs - slots[p].posMs >= slots[i].lengthMs * .6f) out.add(i)
            else if (i > p) out[out.size - 1] = i
        }
        return out.map { i -> slots[i].let { if (offsetMs == 0L) it else it.copyAt((it.posMs - offsetMs).coerceAtLeast(0L)) } }
    }

    /** Hvor mye av sangen som er hørt (0..1). */
    fun coverage(durationMs: Long): Float {
        if (durationMs <= 0L) return 0f
        return (ordered().sumOf { it.lengthMs.toDouble() } / durationMs).toFloat().coerceIn(0f, 1f)
    }

    companion object { const val BANDS = 12; const val MAX_SLOTS = 4_000 }
}

object SongMapper {
    /** Mindre enn dette hørt: for lite til å si noe om hele sangen. */
    const val MIN_COVERAGE = .8f
    private const val MIN_SLOTS = 64
    /** Det koster å bytte del (i «slag med fylde»), så sangen ikke hakkes opp. */
    private const val SWITCH = 4f
    /** Bonus når live-analysen hørte smellet akkurat her, og for et tydelig hopp i fylde. */
    private const val LIVE_HIT = 6f
    private const val JUMP = 4f
    /** Kortere enn to takter er sjelden et drop. */
    private const val SHORT_SLOTS = 8
    private const val SHORT_COST = 6f
    private const val BUILD_SLOTS = 16
    /** Kortere enn fire takter full, og så ny spenning før et nytt drop innen åtte takter = fake drop. */
    private const val FAKE_MAX_SLOTS = 16
    private const val FAKE_NEXT_SLOTS = 32
    const val START_CONF = .65f
    /** Så mye av sangen må være hørt i ett stykke for et utkast, og så sikkert er det da. */
    const val MIN_RUN = .4f
    const val PART_CONF = .5f
    const val HOLE_MS = 4_000L
    const val END_MARGIN_MS = 12_000L

    /** [offsetMs]: målt forsinkelse mellom plassen i sangen og lyden, trukket fra her (én gang). */
    fun build(recorder: SongMapRecorder, durationMs: Long, offsetMs: Long = 0L): SongMap? {
        if (durationMs <= 0L) return null
        val s = recorder.ordered(offsetMs)
        if (s.isEmpty()) return null
        // Deler aldri over et hull: det lengste sammenhengende stykket brukes, og må være stort nok til å si noe.
        val runs = ArrayList<List<MapSlot>>(); var from = 0
        for (i in 1..s.size) if (i == s.size || s[i].posMs - s[i - 1].posMs >= HOLE_MS) { runs.add(s.subList(from, i)); from = i }
        fun length(r: List<MapSlot>) = r.last().posMs - r.first().posMs
        val r = runs.maxBy(::length)
        if (length(r) < durationMs * MIN_RUN) return null
        // «Hel» bare når begynnelsen, slutten og alt imellom er hørt: ellers kan et drop gjemme seg i hullet.
        val whole = runs.size == 1 && r.first().posMs <= HOLE_MS * 2 && durationMs - r.last().posMs <= END_MARGIN_MS
        val m = build(r, durationMs, whole) ?: return null
        return if (whole || length(r) >= durationMs * MIN_COVERAGE) m else SongMap(durationMs, false, m.parts.map { it.copy(conf = PART_CONF) })
    }

    /** [complete] = false: et utsnitt (gamle opptak). null: ingen struktur å høre. */
    fun build(slots: List<MapSlot>, durationMs: Long, complete: Boolean): SongMap? {
        val n = slots.size
        if (n < MIN_SLOTS) return null
        val sub = rel(smooth(FloatArray(n) { slots[it].sub }, 3)); val air = rel(smooth(FloatArray(n) { slots[it].air }, 3))
        val pres = rel(smooth(FloatArray(n) { slots[it].presence }, 3))
        val raw = FloatArray(n) { min(sub[it], (air[it] + pres[it]) / 2f) }
        val full = smooth(raw, 5)
        val spread = percentile(full, .9f) - percentile(full, .1f)
        if (spread < .15f) return null
        val bright = FloatArray(n) { (air[it] + pres[it]) / 2f }
        val features = ArrayList<FloatArray>()
        for (b in 0 until SongMapRecorder.BANDS) features.add(rel(smooth(FloatArray(n) { slots[it].bands[b] }, 3)))
        features.add(sub); features.add(bright); features.add(raw)
        features.add(smooth(FloatArray(n) { slots[it].kicks }, 4)); features.add(smooth(FloatArray(n) { slots[it].snares }, 4))
        features.forEach(::standardize)

        val hits = (1 until n).filter { slots[it].livePart == SongPart.DROP && slots[it - 1].livePart != SongPart.DROP }
        val leaves = (1 until n).filter { slots[it].livePart != SongPart.DROP && slots[it - 1].livePart == SongPart.DROP }
        val n8 = novelty(features, 8); val n16 = novelty(features, 16)
        val cuts = (listOf(0, n) + hits + leaves + peaks(FloatArray(n) { n8[it] + .5f * n16[it] }, 8, .5f)).distinct().sorted()
        val drops = segments(cuts, full, raw, spread, hits.toSet())
        return toMap(slots, drops, durationMs, complete)
    }

    /** Beste rekkefølge av «full» og «ikke full» gjennom hele sangen (dynamisk programmering). Returnerer de fulle. */
    private fun segments(cuts: List<Int>, full: FloatArray, raw: FloatArray, spread: Float, hits: Set<Int>): List<IntRange> {
        val n = full.size; val thr = otsu(full)
        val acc = FloatArray(n + 1); for (i in 0 until n) acc[i + 1] = acc[i] + (full[i] - thr) / max(spread, .1f)
        val m = cuts.size
        // [cut][0 = ikke full, 1 = full]: beste sum for alt frem til dette kuttet, og hvor delen startet.
        val best = Array(m) { floatArrayOf(Float.NEGATIVE_INFINITY, Float.NEGATIVE_INFINITY) }
        val from = Array(m) { intArrayOf(-1, -1) }
        for (j in 1 until m) for (s in 0..1) for (i in 0 until j) {
            val before = if (i == 0) 0f else best[i][1 - s]
            if (before == Float.NEGATIVE_INFINITY) continue
            val gain = acc[cuts[j]] - acc[cuts[i]]
            var v = before + if (s == 1) gain else -gain
            if (i > 0) v -= SWITCH
            if (s == 1 && i > 0) {
                v += JUMP * jump(raw, cuts[i]) / max(spread, .1f)
                if (hits.any { abs(it - cuts[i]) <= 1 }) v += LIVE_HIT
                if (cuts[j] - cuts[i] < SHORT_SLOTS) v -= SHORT_COST
            }
            if (v > best[j][s]) { best[j][s] = v; from[j][s] = i }
        }
        val out = ArrayList<IntRange>()
        var j = m - 1; var s = if (best[j][1] > best[j][0]) 1 else 0
        while (j > 0) { val i = from[j][s]; if (s == 1) out.add(cuts[i] until cuts[j]); j = i; s = 1 - s }
        return out.reversed()
    }

    private fun toMap(slots: List<MapSlot>, drops: List<IntRange>, durationMs: Long, complete: Boolean): SongMap? {
        val n = slots.size
        val fake = drops.mapIndexed { i, d ->
            val next = drops.getOrNull(i + 1)
            next != null && d.last - d.first + 1 < FAKE_MAX_SLOTS && next.first - d.last - 1 <= FAKE_NEXT_SLOTS
        }
        val firstReal = drops.indices.firstOrNull { !fake[it] }?.let { drops[it].first } ?: n
        val lastReal = drops.indices.lastOrNull { !fake[it] }?.let { drops[it].last } ?: -1
        val leftIntro = slots.indexOfFirst { it.livePart != SongPart.INTRO }.let { if (it < 0) n else it }
        val part = Array(n) { if (it < firstReal && it < leftIntro) SongPart.INTRO else SongPart.BREAKDOWN }
        val isFake = BooleanArray(n)
        for ((i, d) in drops.withIndex()) {
            for (t in d) { part[t] = SongPart.DROP; isFake[t] = fake[i] }
            // Det som steg rett før et drop var build-up (også før et fake drop: spenningen var ekte).
            if (d.first > 0) for (t in max(0, d.first - BUILD_SLOTS) until d.first) if (part[t] != SongPart.DROP) part[t] = SongPart.BUILDUP
        }
        val tail = min(64, n / 5)
        if (complete && lastReal in 0 until n - 1) for (t in max(lastReal + 1, n - tail) until n) if (part[t] == SongPart.BREAKDOWN) part[t] = SongPart.OUTRO
        val parts = ArrayList<MapPart>()
        var a = 0
        while (a < n) {
            var b = a
            while (b < n && part[b] == part[a] && isFake[b] == isFake[a] && (b == a || slots[b].posMs - slots[b - 1].posMs < HOLE_MS)) b++
            val end = if (b < n && slots[b].posMs - slots[b - 1].posMs < HOLE_MS) slots[b].posMs
                else if (b >= n && complete) max(durationMs, slots[n - 1].posMs) else slots[b - 1].posMs + slots[b - 1].lengthMs.toLong()
            parts.add(MapPart(start(slots, a), if (b < n && end == slots[b].posMs) start(slots, b) else end, part[a], isFake[a], START_CONF, MapSource.AUTO))
            a = b
        }
        return SongMap(durationMs, complete, parts).takeIf { it.parts.isNotEmpty() }
    }

    /** Slaget meldes når det er FERDIG: delen begynte ett slag tidligere. */
    private fun start(slots: List<MapSlot>, i: Int) = if (i == 0) 0L.coerceAtLeast(slots[0].posMs - slots[0].lengthMs.toLong())
        else max(0L, slots[i].posMs - slots[i].lengthMs.toLong())

    /** Ny avspilling av samme sang: drops begge er enige om blir sikrere, resten usikre. Espens deler røres aldri. */
    fun merge(old: SongMap?, fresh: SongMap): SongMap {
        if (old == null) return fresh
        val mine = old.withoutAuto()
        // Hullene mellom det Espen har sagt fylles av det nye; et kart han har godkjent helt står som det er.
        if (mine != null) return if (old.complete && !old.hasAuto) old else SongMap(fresh.durationMs, fresh.complete, fresh.overlay(mine).parts)
        // Hørte de ikke det samme stykket, beholdes bare det lengste: å flette to halve ble målt dårligere enn én hel
        // (58 % mot 62 %, PartyReplayTest.replayWithMaps 2026-12-03).
        // Bare avspillinger av det samme stykket kan bekrefte eller avkrefte hverandre.
        val shared = old.parts.sumOf { o -> fresh.parts.sumOf { f -> (min(o.endMs, f.endMs) - max(o.startMs, f.startMs)).coerceAtLeast(0L) } }.toFloat() / fresh.durationMs.coerceAtLeast(1L)
        if (shared < max(old.coverage, fresh.coverage) - PART_GAP) return if (old.coverage > fresh.coverage) old else fresh
        val a = old.dropStarts; val b = fresh.dropStarts
        val agree = b.count { x -> a.any { abs(it - x) <= SAME_DROP_MS } }
        val all = max(a.size, b.size)
        val conf = if (all == 0 || agree == all) (old.parts.maxOf { it.conf } + .15f).coerceAtMost(.95f) else .5f
        val longest = if ((old.complete && !fresh.complete) || old.coverage > fresh.coverage) old else fresh
        return SongMap(longest.durationMs, longest.complete, longest.parts.map { it.copy(conf = conf) })
    }
    const val SAME_DROP_MS = 1_500L
    private const val PART_GAP = .1f

    // ---- regnehjelp (som tools/party-analyse/teacher.py) ----
    internal fun percentile(x: FloatArray, p: Float): Float {
        val s = x.copyOf().also { it.sort() }; val at = p * (s.size - 1); val lo = at.toInt(); val hi = min(lo + 1, s.size - 1)
        return s[lo] + (s[hi] - s[lo]) * (at - lo)
    }
    private fun rel(x: FloatArray): FloatArray {
        val a = percentile(x, .1f); val b = percentile(x, .9f)
        return FloatArray(x.size) { ((x[it] - a) / max(b - a, 1e-3f)).coerceIn(-.5f, 1.5f) }
    }
    private fun smooth(x: FloatArray, k: Int): FloatArray = FloatArray(x.size) { t ->
        var s = 0f; for (j in t - k / 2 until t - k / 2 + k) s += x[j.coerceIn(0, x.size - 1)]; s / k
    }
    private fun standardize(x: FloatArray) {
        val m = x.average().toFloat(); var v = 0f; for (e in x) v += (e - m) * (e - m)
        val sd = sqrt(v / x.size) + 1e-6f; for (i in x.indices) x[i] = (x[i] - m) / sd
    }
    private fun jump(x: FloatArray, t: Int, h: Int = 4): Float {
        val a = max(0, t - h); val b = min(x.size, t + h)
        if (t <= a || b <= t) return 0f
        var before = 0f; for (i in a until t) before += x[i]
        var after = 0f; for (i in t until b) after += x[i]
        return after / (b - t) - before / (t - a)
    }
    /** Foote: hvor ulikt «etter» er «før», mot hvor ulikt det er innad. */
    private fun novelty(f: List<FloatArray>, h: Int): FloatArray {
        val n = f[0].size; val d = f.size; val out = FloatArray(n)
        val ma = FloatArray(d); val mb = FloatArray(d)
        for (t in h until n - h) {
            for (k in 0 until d) { var a = 0f; var b = 0f; for (i in 0 until h) { a += f[k][t - h + i]; b += f[k][t + i] }; ma[k] = a / h; mb[k] = b / h }
            var within = 0f
            for (i in 0 until h) {
                var a = 0f; var b = 0f
                for (k in 0 until d) { val x = f[k][t - h + i] - ma[k]; val y = f[k][t + i] - mb[k]; a += x * x; b += y * y }
                within += sqrt(a) + sqrt(b)
            }
            var between = 0f; for (k in 0 until d) { val x = ma[k] - mb[k]; between += x * x }
            out[t] = sqrt(between) / (within / (2 * h) + 1e-3f)
        }
        return out
    }
    private fun peaks(x: FloatArray, minDist: Int, z: Float): List<Int> {
        val m = x.average().toFloat(); var v = 0f; for (e in x) v += (e - m) * (e - m)
        val thr = m + z * sqrt(v / x.size)
        val keep = ArrayList<Int>()
        for (t in (1 until x.size - 1).filter { x[it] >= thr && x[it] >= x[it - 1] && x[it] >= x[it + 1] }.sortedByDescending { x[it] })
            if (keep.all { abs(it - t) >= minDist }) keep.add(t)
        return keep
    }
    /** Skillet mellom «full» og «ikke full» ut fra sangens egne verdier. */
    internal fun otsu(x: FloatArray): Float {
        val v = x.copyOf().also { it.sort() }; val total = v.sum(); var left = 0f; var best = -1f; var thr = v[v.size / 2]
        for (i in 1 until v.size) {
            left += v[i - 1]
            val m0 = left / i; val m1 = (total - left) / (v.size - i)
            val between = i.toFloat() * (v.size - i) * (m0 - m1) * (m0 - m1)
            if (between > best) { best = between; thr = (v[i - 1] + v[i]) / 2f }
        }
        return thr
    }
}
