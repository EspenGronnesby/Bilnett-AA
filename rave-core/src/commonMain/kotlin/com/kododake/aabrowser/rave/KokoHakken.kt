package com.kododake.aabrowser.rave

import kotlin.math.exp

// Koko's hakken (the gabber stomp) in hard drops, asked for by Espen 2026-11-29.
// Built from his own film frames (same scene, so he looks the same in every pose): each kick he
// lands, lifts the knee and kicks the foot forward, with the other foot on the next kick (mirrored).
// The app (RaveDancer.kt) and the website (Koko.tsx) read the same numbers from here.

/** Film frames for one step, in order: land on both feet, knee up, kick the foot forward. */
val HAKKEN_FRAMES = intArrayOf(88, 91, 90)
/** Where in the beat (0..1) each of [HAKKEN_FRAMES] starts. */
val HAKKEN_FRAME_AT = floatArrayOf(0f, .3f, .55f)
/** Hakken only in a drop with at least this much heavy, distorted bass (hardstyle, rawstyle, hardcore). */
const val HAKKEN_HEAVY_FROM = .5f
/** Keeps stomping this long after the drop lets go, so a short dip doesn't flip him back and forth. */
const val HAKKEN_HOLD_MS = 1_500L
/** A kick counts when it rises over ON after having been under OFF. */
const val HAKKEN_KICK_ON = .55f
const val HAKKEN_KICK_OFF = .3f
/** Beat length limits: 100–250 BPM. */
const val HAKKEN_BEAT_MIN_MS = 240f
const val HAKKEN_BEAT_MAX_MS = 600f
/** Without a reliable tempo yet (≈ 150 BPM, hardstyle). */
const val HAKKEN_BEAT_DEFAULT_MS = 400f
/** The stomp: how much he squashes (share of the height) and sinks (share of the figure height) when he lands. */
const val HAKKEN_SQUASH = .07f
const val HAKKEN_SINK = .03f
/** How fast the stomp settles after landing. */
const val HAKKEN_STOMP_DECAY_MS = 110f

/**
 * Decides, frame by frame, whether Koko stomps and which film frame he shows. Times in ms on one
 * clock (the app: uptimeMillis, the website: performance.now()).
 */
class KokoHakken {
    /** Stomping now (otherwise the ordinary glide plays). */
    var active = false
        private set
    /** Film frame to show (index into the 194 Koko frames). */
    var frame = HAKKEN_FRAMES[0]
        private set
    /** Which foot: mirrored every other step. */
    var mirrored = false
        private set
    /** 0..1: the landing, strongest just as the foot hits the ground. */
    var stomp = 0f
        private set

    private var lastWantAt = Long.MIN_VALUE
    private var lastStepAt = Long.MIN_VALUE
    private var beatMs = HAKKEN_BEAT_DEFAULT_MS
    private var armed = true

    fun update(nowMs: Long, dropOn: Boolean, heavy: Float, kick: Float, bpm: Float) {
        if (dropOn && heavy >= HAKKEN_HEAVY_FROM) lastWantAt = nowMs
        val was = active
        active = lastWantAt != Long.MIN_VALUE && nowMs - lastWantAt <= HAKKEN_HOLD_MS
        if (!active) { stomp = 0f; frame = HAKKEN_FRAMES[0]; return }

        // Tempo: the detector's BPM (half time doubled like the genre check, double time halved), else the kick spacing.
        val beatBpm = when { bpm <= 0f -> 0f; bpm < 110f -> bpm * 2f; bpm > 250f -> bpm / 2f; else -> bpm }
        val fromBpm = if (beatBpm > 0f) 60_000f / beatBpm else 0f
        if (fromBpm > 0f) beatMs = fromBpm.coerceIn(HAKKEN_BEAT_MIN_MS, HAKKEN_BEAT_MAX_MS)

        val sinceStep = if (lastStepAt == Long.MIN_VALUE) Float.MAX_VALUE else (nowMs - lastStepAt).toFloat()
        val onset = armed && kick >= HAKKEN_KICK_ON
        if (kick < HAKKEN_KICK_OFF) armed = true
        when {
            // A new kick lands a step (not twice on one kick, nor faster than the fastest tempo).
            onset && sinceStep >= HAKKEN_BEAT_MIN_MS * .8f -> {
                armed = false
                if (fromBpm <= 0f && sinceStep < HAKKEN_BEAT_MAX_MS * 1.5f) {
                    beatMs = sinceStep.coerceIn(HAKKEN_BEAT_MIN_MS, HAKKEN_BEAT_MAX_MS)
                }
                step(nowMs, first = !was)
            }
            // Missed kicks: keep stomping in tempo rather than freezing.
            !was || sinceStep >= beatMs * 1.25f -> step(nowMs, first = !was)
        }

        val since = (nowMs - lastStepAt).toFloat()
        val phase = (since / beatMs).coerceIn(0f, 1f)
        var i = 0
        while (i + 1 < HAKKEN_FRAMES.size && phase >= HAKKEN_FRAME_AT[i + 1]) i++
        frame = HAKKEN_FRAMES[i]
        stomp = exp(-since / HAKKEN_STOMP_DECAY_MS)
    }

    private fun step(nowMs: Long, first: Boolean) {
        if (!first) mirrored = !mirrored
        lastStepAt = nowMs
    }
}
