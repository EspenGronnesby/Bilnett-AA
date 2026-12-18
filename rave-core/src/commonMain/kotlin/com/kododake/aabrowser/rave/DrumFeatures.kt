package com.kododake.aabrowser.rave

import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min

/**
 * The numbers [DrumEars] decides from, per FFT frame (Visualizer byte layout, any source): in 12 log-spaced bands
 * 35 Hz–16 kHz, the flux (how much louder each frequency got, log scale) and the level, each relative to the
 * band's own slow average so a quiet source and a loud one look the same; then the same for the frame before.
 * Shared by the app, the website and the training on the Mac, so they can never drift apart.
 */
class DrumFeatures {
    private val prevLog = HashMap<Int, FloatArray>()
    private val avgFlux = FloatArray(BANDS) { .05f }
    private val avgLevel = FloatArray(BANDS) { 1f }
    private val last = FloatArray(BANDS * 2)
    private var size = 0; private var rate = 0
    private val lo = IntArray(BANDS); private val hi = IntArray(BANDS)

    fun reset() { prevLog.clear(); avgFlux.fill(.05f); avgLevel.fill(1f); last.fill(0f); size = 0 }

    /** [NAMES].size values. */
    fun accept(fft: ByteArray, sampleRate: Int): FloatArray {
        if (fft.size != size || sampleRate != rate) {
            size = fft.size; rate = sampleRate; prevLog.clear()
            for (b in 0 until BANDS) {
                lo[b] = max(1, (EDGES[b] * size / rate).toInt())
                hi[b] = min(size / 2 - 1, max(lo[b], (EDGES[b + 1] * size / rate).toInt() - 1))
            }
        }
        val now = FloatArray(BANDS * 2)
        for (b in 0 until BANDS) {
            val prev = prevLog.getOrPut(b) { FloatArray(hi[b] - lo[b] + 1) }
            var flux = 0f; var level = 0f
            for (k in lo[b]..hi[b]) {
                val m = hypot(fft[2 * k].toFloat(), fft[2 * k + 1].toFloat())
                val lg = ln(1f + m)
                flux += max(0f, lg - prev[k - lo[b]]); prev[k - lo[b]] = lg
                level += lg
            }
            val n = (hi[b] - lo[b] + 1).toFloat()
            flux /= n; level /= n
            now[b] = flux / (avgFlux[b] + .02f)
            now[BANDS + b] = level / (avgLevel[b] + .1f)
            avgFlux[b] += (flux - avgFlux[b]) * AVG_RATE
            avgLevel[b] += (level - avgLevel[b]) * AVG_RATE
        }
        val out = FloatArray(BANDS * 4)
        now.copyInto(out, 0); last.copyInto(out, BANDS * 2)
        now.copyInto(last)
        return out
    }

    companion object {
        const val BANDS = 12
        /** Band edges in Hz: kick body, 808, snare body, snare crack/clap, hi-hat. */
        val EDGES = floatArrayOf(35f, 60f, 100f, 150f, 250f, 400f, 700f, 1200f, 2000f, 3500f, 6000f, 10000f, 16000f)
        /** ≈ 2 s average at 43 frames/s (≈ 1 s at 20/s). */
        const val AVG_RATE = .012f
        val NAMES: List<String> = (0 until BANDS).map { "f$it" } + (0 until BANDS).map { "l$it" } +
            (0 until BANDS).map { "pf$it" } + (0 until BANDS).map { "pl$it" }
    }
}
