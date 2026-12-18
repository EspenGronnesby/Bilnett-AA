package com.kododake.aabrowser.rave

import org.json.JSONObject
import org.junit.Assume.assumeTrue
import org.junit.Test
import java.io.DataInputStream
import java.io.EOFException
import java.io.File
import java.util.Locale
import java.util.zip.GZIPInputStream
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * How well does Party hear kick, snare, hi-hat and bass? Replays the 30 s previews against the drum answer key
 * (`tools/party-analyse/drum_truth.py`, Demucs) through three sources:
 *  - systemlyd: the raw sound through [PcmFft] (what SystemAudioService delivers),
 *  - telefon:   Android's Visualizer (20 frames/s, every frame scaled on its own, 8 bit),
 *  - bil:       a car microphone (bass and treble cut, noise) through [PcmFft].
 * Old = [HardstyleAudio]'s kick pulse; new = [DrumEars]. Writes `party-analyse/drum-report.txt`.
 * Data lives only on Espen's Mac; skipped elsewhere.
 */
class DrumEarsReplayTest {
    private val data = File(System.getProperty("user.home"), "Vibe-kode/Projects/Bilnett-AA-assets/party-analyse")
    private val truthDir = File(data, "drum-truth")
    private val rate = 44_100

    /** The sound is read when used (one song at a time: all of them do not fit in the test's memory). */
    private class Song(val name: String, val genre: String, val truth: Map<String, DoubleArray>, private val file: File) {
        val pcm: FloatArray get() {
            val bytes = GZIPInputStream(file.inputStream().buffered()).readBytes()
            return FloatArray(bytes.size / 2) { i -> ((bytes[2 * i].toInt() and 0xFF) or (bytes[2 * i + 1].toInt() shl 8)).toShort() / 32768f }
        }
    }

    private fun songs(): List<Song> = truthDir.listFiles { f -> f.name.endsWith(".json") }.orEmpty().sortedBy { it.name }.mapNotNull { js ->
        val pcmFile = File(truthDir, "pcm/" + js.name.removeSuffix(".json") + ".pcm.gz")
        if (!pcmFile.exists()) return@mapNotNull null
        val o = JSONObject(js.readText())
        // Answer keys before v2 put every hit ~20 ms early (the STFT frame centre, not where the hit entered it).
        val shift = if (o.optInt("v", 1) >= 2) 0.0 else (1024 - 128) / 44_100.0
        val truth = listOf("kick", "snare", "hat", "bass").associateWith { k ->
            val a = o.getJSONArray(k); DoubleArray(a.length()) { a.getDouble(it) + shift }
        }
        Song(js.name.removeSuffix(".json"), o.getString("genre"), truth, pcmFile)
    }

    /** (time s, frame) for one source. */
    private fun frames(pcm: FloatArray, source: String): List<Pair<Double, ByteArray>> {
        val out = ArrayList<Pair<Double, ByteArray>>()
        when (source) {
            "telefon" -> {
                val n = 2048; val hop = (rate * .05).roundToInt()
                val win = FloatArray(n) { (0.5 - 0.5 * cos(2 * PI * it / (n - 1))).toFloat() }
                var end = n
                while (end <= pcm.size) {
                    var peak = 1e-6f
                    for (i in end - n until end) peak = max(peak, abs(pcm[i]))
                    val re = FloatArray(n) { pcm[end - n + it] / peak * win[it] }; val im = FloatArray(n)
                    fft(re, im)
                    val b = ByteArray(n)
                    fun c(v: Float) = (v / n * 4 * 127).roundToInt().coerceIn(-128, 127).toByte()
                    b[0] = c(re[0]); b[1] = c(re[n / 2])
                    for (k in 1 until n / 2) { b[2 * k] = c(re[k]); b[2 * k + 1] = c(im[k]) }
                    out += end.toDouble() / rate to b
                    end += hop
                }
            }
            else -> {
                val x = if (source == "bil") carMic(pcm) else pcm
                val fft = PcmFft(2048); val hop = fft.hop
                var s = 0
                while (s + hop <= x.size) {
                    out += (s + hop).toDouble() / rate to fft.push(x.copyOfRange(s, s + hop), rate)
                    s += hop
                }
            }
        }
        return out
    }

    /** Car microphone: bass below ~120 Hz and treble above ~7 kHz cut (two one-pole filters each), road noise. */
    private fun carMic(pcm: FloatArray): FloatArray {
        val hp = (1.0 / (1 + 2 * PI * 120 / rate)).toFloat()
        val lpA = (1 - kotlin.math.exp(-2 * PI * 7000 / rate)).toFloat()
        val r = java.util.Random(7)
        var rms = 0.0; for (v in pcm) rms += v * v; rms = kotlin.math.sqrt(rms / pcm.size)
        val y = pcm.copyOf()
        repeat(2) {
            var px = 0f; var py = 0f
            for (i in y.indices) { val v = hp * (py + y[i] - px); px = y[i]; py = v; y[i] = v }
            var l = 0f
            for (i in y.indices) { l += lpA * (y[i] - l); y[i] = l }
        }
        for (i in y.indices) y[i] += (r.nextGaussian() * rms * .03).toFloat()
        return y
    }

    private class Tally { var hit = 0; var truth = 0; var false_ = 0; var found = 0
        fun add(o: Tally) { hit += o.hit; truth += o.truth; false_ += o.false_; found += o.found }
        fun recall() = if (truth == 0) Double.NaN else 100.0 * hit / truth
        fun falseShare() = if (found == 0) Double.NaN else 100.0 * false_ / found
    }

    /** Matches within ±tol after removing the detector's own delay (median of the near pairs). */
    private fun score(truth: DoubleArray, found: List<Double>, tol: Double = .05): Pair<Tally, Double> {
        val near = found.mapNotNull { f -> truth.minByOrNull { abs(it - f) }?.let { f - it }?.takeIf { abs(it) < .12 } }.sorted()
        val lag = if (near.isEmpty()) 0.0 else near[near.size / 2]
        val t = Tally(); t.truth = truth.size; t.found = found.size
        t.hit = truth.count { tr -> found.any { abs(it - lag - tr) <= tol } }
        t.false_ = found.count { f -> truth.none { abs(f - lag - it) <= tol } }
        return t to lag
    }

    @Test fun drumEarsAgainstAnswerKey() {
        val all = songs()
        assumeTrue("ingen trommefasit (kjør drum_truth.py)", all.isNotEmpty())
        val sources = listOf("systemlyd", "telefon", "bil")
        val kinds = listOf("kick", "snare", "hat", "bass")
        // [source][detector:kind][genre]
        val res = HashMap<String, Tally>()
        val lags = HashMap<String, MutableList<Double>>()
        fun put(key: String, t: Tally, lag: Double) { res.getOrPut(key) { Tally() }.add(t); lags.getOrPut(key.substringBeforeLast('|')) { ArrayList() } += lag }
        for (song in all) { val pcm = song.pcm; for (src in sources) {
            val fr = frames(pcm, src)
            val old = HardstyleAudio(); val ears = DrumEars()
            val found = HashMap<String, MutableList<Double>>()
            var lastKick = 0f; var lastBeat = 0L
            for ((t, b) in fr) {
                val ms = (t * 1000).toLong() + 10_000L
                val h = old.accept(b, rate, ms)
                // The beat clock's own beats (what the shake follows): a kick each time it registers a new beat.
                if (h.beatAt != lastBeat && h.beatAt > 0L && h.beatConfidence >= BEAT_CLOCK_MIN_CONFIDENCE)
                    found.getOrPut("takt:kick") { ArrayList() } += (h.beatAt - 10_000L) / 1000.0
                lastBeat = h.beatAt
                if (h.kick >= .69f && h.kick > lastKick) found.getOrPut("gammel:kick") { ArrayList() } += t
                lastKick = h.kick
                if (h.snare >= 1f) found.getOrPut("gammel:snare") { ArrayList() } += t
                if (h.crash >= 1f) found.getOrPut("gammel:hat") { ArrayList() } += t
                val e = ears.accept(b, rate, ms)
                if (e.kick) found.getOrPut("ny:kick") { ArrayList() } += t
                if (e.snare) found.getOrPut("ny:snare") { ArrayList() } += t
                if (e.hat) found.getOrPut("ny:hat") { ArrayList() } += t
                if (e.bassHit) found.getOrPut("ny:bass") { ArrayList() } += t
            }
            for (det in listOf("gammel", "ny", "takt")) for (k in kinds) {
                if (det != "ny" && k == "bass") continue
                if (det == "takt" && k != "kick") continue
                val (t, lag) = score(song.truth.getValue(k), found["$det:$k"].orEmpty())
                put("$src|$det:$k|${song.genre}", t, lag)
                put("$src|$det:$k|ALLE", Tally().also { it.add(t) }, lag)
            }
        } }
        val genres = listOf("ALLE") + all.groupingBy { it.genre }.eachCount().entries.sortedByDescending { it.value }.map { it.key }
        val count = all.groupingBy { it.genre }.eachCount()
        val sb = StringBuilder("Trommer: funnet % / falske % (±50 ms etter fast forsinkelse). ${all.size} smakebiter.\n")
        sb.append("Fasit: Demucs-trommer/bass (kick god, snare/bass usikker).\n\n")
        for (src in sources) {
            sb.append("== $src ==\n")
            sb.append("%-12s".format("sjanger"))
            for (k in kinds) sb.append("%-22s".format("$k gammel → ny"))
            sb.append("\n")
            for (g in genres) {
                sb.append("%-12s".format(if (g == "ALLE") "ALLE (${all.size})" else "$g (${count[g]})"))
                for (k in kinds) {
                    fun f(det: String) = res["$src|$det:$k|$g"]?.let { "%3.0f/%3.0f".format(Locale.US, it.recall(), it.falseShare()) } ?: "   –   "
                    sb.append("%-22s".format("${f("gammel")} → ${f("ny")}"))
                }
                sb.append("\n")
            }
            for (g in genres) res["$src|takt:kick|$g"]?.let { sb.append("taktklokke-kick $g: %3.0f/%3.0f\n".format(Locale.US, it.recall(), it.falseShare())) }
            val lagNew = lags["$src|ny:kick"].orEmpty().sorted(); val lagOld = lags["$src|gammel:kick"].orEmpty().sorted()
            sb.append("forsinkelse kick (median): gammel %.0f ms, ny %.0f ms\n\n".format(Locale.US,
                1000 * (lagOld.getOrNull(lagOld.size / 2) ?: 0.0), 1000 * (lagNew.getOrNull(lagNew.size / 2) ?: 0.0)))
        }
        File(data, "drum-report.txt").writeText(sb.toString())
        println(sb)
    }

    /**
     * Features per frame for training the ears (tools/party-analyse/train_drums.py): flux and level in 12 log bands,
     * this frame and the one before, plus the answer key (is a kick/snare/hat/bass note starting in this frame?).
     */
    @Test fun exportDrumFeatures() {
        val all = songs()
        assumeTrue("ingen trommefasit", all.isNotEmpty())
        val edges = DrumFeatures.EDGES
        File(data, "drum-features.csv").printWriter().use { w ->
            w.println((listOf("song", "genre", "source", "t") + DrumFeatures.NAMES + listOf("kick", "snare", "hat", "bass")).joinToString(","))
            for (song in all) { val pcm = song.pcm; for (src in listOf("systemlyd", "telefon", "bil")) {
                val fx = DrumFeatures()
                val fr = frames(pcm, src)
                val step = if (fr.size > 1) fr[1].first - fr[0].first else .023
                for ((t, b) in fr) {
                    val v = fx.accept(b, rate)
                    // A hit belongs to the first frame whose window ends after it (+ a few ms for the attack to show).
                    fun lab(k: String) = if (song.truth.getValue(k).any { it > t - step - .005 && it <= t - .005 }) 1 else 0
                    w.println((listOf(song.name, song.genre, src, "%.4f".format(Locale.US, t)) + v.map { "%.4f".format(Locale.US, it) } +
                        listOf(lab("kick"), lab("snare"), lab("hat"), lab("bass")).map { it.toString() }).joinToString(","))
                }
            } }
        }
        check(edges.size > 2)
    }

    private fun fft(re: FloatArray, im: FloatArray) {
        val n = re.size
        var j = 0
        for (i in 1 until n) {
            var bit = n shr 1
            while (j and bit != 0) { j = j xor bit; bit = bit shr 1 }
            j = j xor bit
            if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t }
        }
        var len = 2
        while (len <= n) {
            val ang = -2.0 * PI / len
            val wr = cos(ang).toFloat(); val wi = sin(ang).toFloat()
            var i = 0
            while (i < n) {
                var cr = 1f; var ci = 0f
                for (k in 0 until len / 2) {
                    val ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci
                    val ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr
                    re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai
                    re[i + k] += ar; im[i + k] += ai
                    val ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr
                }
                i += len
            }
            len *= 2
        }
    }
}
