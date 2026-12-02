package com.kododake.aabrowser.rave

import kotlin.math.abs

/** A cautious one-time correction when the first sung line is clearly earlier than the voice.
 *
 * The FFT's vocal signal can also be a synth lead, so one onset never changes the lyrics.
 * We require either a second phrase onset or sustained vocal energy, and give up after 4 s.
 */
class VocalStartAligner {
    var delayMs: Int = 0
        private set

    private var checked = false
    private var candidateAt = -1L
    private var strongSince = -1L
    private var lastPosition = -1L
    private var hitActive = false

    fun reset() {
        delayMs = 0
        checked = false
        candidateAt = -1L
        strongSince = -1L
        lastPosition = -1L
        hitActive = false
    }

    fun observe(positionMs: Long, firstLineMs: Long, vocal: Float, vocalHit: Float, screech: Float): Int {
        if (checked || firstLineMs < 0) return delayMs
        if (lastPosition >= 0 && abs(positionMs - lastPosition) > 1_500L) {
            checked = true // A seek is not evidence about where the voice begins.
            return delayMs
        }
        lastPosition = positionMs
        val hit = vocalHit >= .8f
        val credible = vocal >= .35f && screech < .25f
        val onset = hit && !hitActive && credible
        hitActive = hit
        if (positionMs < firstLineMs - 600L) return delayMs
        if (positionMs > firstLineMs + 4_500L) { checked = true; return delayMs }
        if (positionMs <= firstLineMs + 350L && credible && (onset || vocal >= .6f)) {
            checked = true // Singing started near the timestamp: leave it alone.
            return delayMs
        }
        if (positionMs < firstLineMs + 350L) return delayMs
        if (candidateAt < 0) {
            if (onset) candidateAt = positionMs
            return delayMs
        }
        if (vocal >= .65f && screech < .25f) {
            if (strongSince < 0) strongSince = positionMs
        } else strongSince = -1L
        val secondOnset = onset && positionMs - candidateAt in 120L..1_200L
        val sustainedVoice = strongSince >= 0 && positionMs - strongSince >= 250L
        if (secondOnset || sustainedVoice) {
            delayMs = (candidateAt - firstLineMs).coerceIn(0L, 4_000L).toInt()
            checked = true
        } else if (positionMs - candidateAt > 1_200L) {
            candidateAt = -1L // A single isolated lead note was not enough.
            strongSince = -1L
        }
        return delayMs
    }
}
