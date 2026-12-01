package com.kododake.aabrowser.rave

import kotlin.concurrent.Volatile
import kotlin.math.pow
import kotlin.random.Random

/**
 * Decides when the dancer is on screen. Only counts time while music plays:
 * first visit after 30–45 s, then every 60–120 s, sooner on a heavy drop.
 * Each visit: slide in (1.2 s), dance 8 s, slide out (1.2 s).
 */
class DancerDirector(firstWaitMs: Long = Random.nextLong(30_000L, 45_000L)) {
    enum class Phase { HIDDEN, ENTER, DANCE, EXIT }

    private var selected = false
    val selectedVisit get() = selected && phase != Phase.HIDDEN
    @Volatile var phase = Phase.HIDDEN
        private set
    private var phaseStart = 0L
    private var lastUpdate = 0L
    private var hiddenPlayedMs = 0L
    private var waitMs = firstWaitMs
    private val danceMs = 8_000L
    /** -1 = bottom-left corner, 1 = bottom-right corner. */
    var side = 1
        private set

    /** Returns visibility 0..1 (0 = fully below the screen edge). */
    fun update(now: Long, playing: Boolean, heavy: Float, hardstyle: Boolean, part: SongPart): Float {
        val dt = if (lastUpdate == 0L) 0L else (now - lastUpdate).coerceIn(0L, 500L)
        lastUpdate = now
        val musicalSection = part == SongPart.BUILDUP || part == SongPart.DROP
        if (selected && phase != Phase.EXIT && (!playing || !musicalSection)) start(Phase.EXIT, now)
        when (phase) {
            Phase.HIDDEN -> {
                if (playing) hiddenPlayedMs += dt
                val dropShortcut = heavy > .6f && hiddenPlayedMs > 20_000L
                val ready = if (hardstyle) hiddenPlayedMs >= waitMs && musicalSection else hiddenPlayedMs >= waitMs || dropShortcut
                if (playing && ready) {
                    selected = hardstyle
                    side = if (Random.nextBoolean()) 1 else -1
                    start(Phase.ENTER, now)
                }
            }
            Phase.ENTER -> if (now - phaseStart >= SLIDE_MS) start(Phase.DANCE, now)
            Phase.DANCE -> if (!playing || (!selected && now - phaseStart >= danceMs)) start(Phase.EXIT, now)
            Phase.EXIT -> if (now - phaseStart >= SLIDE_MS) {
                selected = false
                hiddenPlayedMs = 0L
                waitMs = 60_000L + Random.nextLong(60_000L)
                start(Phase.HIDDEN, now)
            }
        }
        val p = ((now - phaseStart).toFloat() / SLIDE_MS).coerceIn(0f, 1f)
        return when (phase) {
            Phase.HIDDEN -> 0f
            Phase.ENTER -> easeOut(p)
            Phase.DANCE -> 1f
            Phase.EXIT -> 1f - easeOut(p)
        }
    }

    private fun start(next: Phase, now: Long) { phase = next; phaseStart = now }

    private companion object {
        const val SLIDE_MS = 1200L
        fun easeOut(t: Float) = 1f - (1f - t).pow(3)
    }
}
