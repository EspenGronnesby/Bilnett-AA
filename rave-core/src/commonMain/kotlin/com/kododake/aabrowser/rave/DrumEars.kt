package com.kododake.aabrowser.rave

import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min

/**
 * What hit just now: kick, snare/clap, hi-hat, and a new bass note. One FFT frame at a time, in the
 * Visualizer byte layout every source delivers (system sound, microphone, Visualizer, the website).
 *
 * Why not [HardstyleAudio]'s kick: there «kick» is any 12 % rise in 30–250 Hz, so every new 808/bass note
 * is a kick, and a hi-hat does not exist at all. Here each sound has its own band and its own rule:
 *  - every band is measured as spectral flux (how much louder each frequency got since the last frame,
 *    on a log scale), so a sustained bass note or pad adds nothing once it is playing;
 *  - the threshold follows the song (a slow average of the band's own flux + a share of its recent strong hits);
 *  - kick = sudden low thump (35–150 Hz) WITH a click above 1 kHz at the same moment; a new bass note
 *    without the click is [bassHit], not a kick (808s, zaag tails);
 *  - snare/clap = noise burst 1–4 kHz that is not just the top of a hi-hat;
 *  - hi-hat = short burst 6–16 kHz (needs a source with treble: not every car microphone has it, see [hatHeard]).
 * Runs in shadow next to the old detector first; the effects keep the old signals until this measures better.
 */
class DrumEars {
    /** One frame's answer. Hits are true on the frame the sound starts; levels are 0..1 for drawing. */
    data class Hits(
        val kick: Boolean = false, val snare: Boolean = false, val hat: Boolean = false, val bassHit: Boolean = false,
        val kickLevel: Float = 0f, val snareLevel: Float = 0f, val hatLevel: Float = 0f,
        /** 0..1: how much bass is playing right now (sustained notes count, unlike the hits). */
        val bass: Float = 0f,
    )

    private class Band(val lo: Float, val hi: Float) {
        var prev = FloatArray(0)
        var flux = 0f; var lastFlux = 0f
        var avg = 0f; var dev = 0f; var strong = 0f
        var level = 0f; var lastHit = -10_000L
        var a = 0; var b = 0
        fun range(rate: Int, size: Int) {
            a = max(1, (lo * size / rate).toInt()); b = min(size / 2 - 1, (hi * size / rate).toInt())
            if (prev.size != b - a + 1) prev = FloatArray(b - a + 1)
        }
    }

    private val low = Band(35f, 150f)
    private val click = Band(1000f, 16000f)
    private val mid = Band(1000f, 4000f)
    private val high = Band(6000f, 16000f)
    private val bassBand = Band(35f, 250f)
    private val bands = arrayOf(low, click, mid, high, bassBand)
    private var lastAt = 0L
    private var bassRef = 1f
    private var hatFrames = 0; private var frames = 0

    /** The source has treble enough to hear a hi-hat (false for many car microphones and for silence). */
    val hatHeard: Boolean get() = frames > 200 && hatFrames > frames / 50

    fun reset() {
        for (b in bands) { b.prev = FloatArray(0); b.flux = 0f; b.lastFlux = 0f; b.avg = 0f; b.dev = 0f; b.strong = 0f; b.level = 0f; b.lastHit = -10_000L }
        lastAt = 0L; bassRef = 1f; hatFrames = 0; frames = 0
    }

    fun accept(fft: ByteArray, sampleRate: Int, now: Long): Hits {
        val size = fft.size
        if (sampleRate <= 0 || size < 64) return Hits()
        val rate = sampleRate
        val dt = if (lastAt == 0L) .023f else ((now - lastAt) / 1000f).coerceIn(.005f, .2f)
        lastAt = now
        frames++
        var bassNow = 0f
        for (band in bands) {
            band.range(rate, size)
            var flux = 0f
            var energy = 0f
            for (k in band.a..band.b) {
                val m = hypot(fft[2 * k].toFloat(), fft[2 * k + 1].toFloat())
                val lg = ln(1f + m)
                val i = k - band.a
                flux += max(0f, lg - band.prev[i])
                band.prev[i] = lg
                energy += m
            }
            val n = (band.b - band.a + 1).toFloat()
            band.lastFlux = band.flux
            band.flux = flux / n
            band.level = energy / n
            if (band === bassBand) bassNow = band.level
        }
        if (high.level > 1.5f) hatFrames++
        // Threshold per band: its own slow average + spread (≈ 1.5 s), and at least a share of its recent strong hits (≈ 4 s).
        val slow = 1f - exp(-dt / 1.5f)
        val fall = exp(-dt / 4f)
        fun hit(b: Band, k: Float, share: Float, gapMs: Long): Boolean {
            val thr = max(b.avg + k * b.dev, share * b.strong) + .02f
            val on = b.flux > thr && b.flux >= b.lastFlux && now - b.lastHit >= gapMs
            if (on) { b.lastHit = now; b.strong = max(b.strong, b.flux) }
            b.strong *= fall
            b.dev += (kotlin.math.abs(b.flux - b.avg) - b.dev) * slow
            b.avg += (b.flux - b.avg) * slow
            return on
        }
        val lowOn = hit(low, 2.5f, .35f, KICK_GAP_MS)
        val clickOn = hit(click, 2f, .25f, 40L)
        val midOn = hit(mid, 2.5f, .35f, 90L)
        val hatOn = hit(high, 2f, .25f, 40L)
        val bassOn = hit(bassBand, 2.5f, .35f, 90L)
        // Kick = low thump with a click in the same frame or the one before (the click can land a frame early).
        val clickNear = clickOn || now - click.lastHit <= CLICK_WINDOW_MS
        val kick = lowOn && clickNear
        // Snare/clap: the 1–4 kHz crack, louder than what the hi-hat alone puts there.
        val snare = midOn && mid.flux > high.flux * SNARE_OVER_HAT && !kick
        val hat = hatOn && !snare
        val bassHit = bassOn && !kick && now - low.lastHit > CLICK_WINDOW_MS
        bassRef = if (bassNow > bassRef) bassNow else max(1f, bassRef * exp(-dt / 20f))
        return Hits(
            kick = kick, snare = snare, hat = hat, bassHit = bassHit,
            kickLevel = level(low), snareLevel = level(mid), hatLevel = level(high),
            bass = (bassNow / bassRef).coerceIn(0f, 1f),
        )
    }

    private fun level(b: Band) = if (b.strong > 0f) (b.flux / max(b.strong, .05f)).coerceIn(0f, 1f) else 0f

    companion object {
        /** Kicks closer than this are one kick (trap rolls at 1/32 are ~105 ms at 140 BPM). */
        const val KICK_GAP_MS = 95L
        /** The kick's click may come one frame before or after its thump. */
        const val CLICK_WINDOW_MS = 50L
        /** A snare's crack in 1–4 kHz is at least this share of the flux in 6–16 kHz. */
        const val SNARE_OVER_HAT = .6f
    }
}
