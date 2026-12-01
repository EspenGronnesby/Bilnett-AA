package com.kododake.aabrowser.rave

// Koko's hakken (the gabber stomp) in hard drops, asked for by Espen 2026-11-29/12-01.
// A real hakken dancer's footwork (220 BPM) retold by Kling motion control with Koko from the film
// (template in Bilnett-AA-assets/koko/mal), cut out into its own frames (assets/web `koko_hakken/`).
// The clip is laid out on the dancer's beat grid, so it is played beat by beat: each kick in the music
// starts the next beat of the clip. The app (RaveDancer.kt) and the website (Koko.tsx) read the same numbers.

/** Frames in `koko_hakken/` (000.webp …). */
const val HAKKEN_FRAME_COUNT = 144
/** Frames per beat of the dancer's music; frame 0 of each beat is on her kick. */
const val HAKKEN_FRAMES_PER_BEAT = 6
/** Beats in the clip (it loops without a jump). */
const val HAKKEN_CLIP_BEATS = HAKKEN_FRAME_COUNT / HAKKEN_FRAMES_PER_BEAT
/** Hakken only in a drop with at least this much heavy, distorted bass (hardstyle, rawstyle, hardcore). */
const val HAKKEN_HEAVY_FROM = .5f
/** Keeps dancing this long after the drop lets go, so a short dip doesn't flip him back and forth. */
const val HAKKEN_HOLD_MS = 1_500L
/** A kick counts when it rises over ON after having been under OFF. */
const val HAKKEN_KICK_ON = .55f
const val HAKKEN_KICK_OFF = .3f
/** Beat length limits: 100–250 BPM. */
const val HAKKEN_BEAT_MIN_MS = 240f
const val HAKKEN_BEAT_MAX_MS = 600f
/** Without a reliable tempo yet (≈ 150 BPM, hardstyle). */
const val HAKKEN_BEAT_DEFAULT_MS = 400f

/**
 * Decides, frame by frame, whether Koko dances hakken and which clip frame he shows. Times in ms on one
 * clock (the app: uptimeMillis, the website: performance.now()). Only call it while Koko is on screen,
 * so the clip doesn't move on unseen.
 */
class KokoHakken {
    /** Dancing hakken now (otherwise the ordinary glide plays). */
    var active = false
        private set
    /** Frame to show (index into the [HAKKEN_FRAME_COUNT] hakken frames). */
    var frame = 0
        private set

    private var lastWantAt = Long.MIN_VALUE
    private var lastStepAt = Long.MIN_VALUE
    private var beatMs = HAKKEN_BEAT_DEFAULT_MS
    private var armed = true
    /** The last step was taken without a kick (tempo only). */
    private var stepWasAuto = false
    /** Beat of the clip being danced; kept between drops so each drop goes on where the last one stopped. */
    private var beat = -1

    fun update(nowMs: Long, dropOn: Boolean, heavy: Float, kick: Float, bpm: Float, selectedVisit: Boolean = false, sectionDrop: Boolean = false) {
        if ((selectedVisit && sectionDrop) || (!selectedVisit && dropOn && heavy >= HAKKEN_HEAVY_FROM)) lastWantAt = nowMs
        val was = active
        active = if (selectedVisit) sectionDrop else lastWantAt != Long.MIN_VALUE && nowMs - lastWantAt <= HAKKEN_HOLD_MS
        if (!active) return

        // Tempo: the detector's BPM (half time doubled like the genre check, double time halved), else the kick spacing.
        val beatBpm = when { bpm <= 0f -> 0f; bpm < 110f -> bpm * 2f; bpm > 250f -> bpm / 2f; else -> bpm }
        val fromBpm = if (beatBpm > 0f) 60_000f / beatBpm else 0f
        if (fromBpm > 0f) beatMs = fromBpm.coerceIn(HAKKEN_BEAT_MIN_MS, HAKKEN_BEAT_MAX_MS)

        val sinceStep = if (lastStepAt == Long.MIN_VALUE) Float.MAX_VALUE else (nowMs - lastStepAt).toFloat()
        val onset = armed && kick >= HAKKEN_KICK_ON
        if (kick < HAKKEN_KICK_OFF) armed = true
        when {
            // A new kick starts the next beat (not twice on one kick, nor faster than the fastest tempo).
            onset && sinceStep >= HAKKEN_BEAT_MIN_MS * .8f -> {
                armed = false
                if (fromBpm <= 0f && !stepWasAuto && sinceStep < HAKKEN_BEAT_MAX_MS * 1.5f) {
                    beatMs = sinceStep.coerceIn(HAKKEN_BEAT_MIN_MS, HAKKEN_BEAT_MAX_MS)
                }
                step(nowMs, auto = false)
            }
            // The kick came just after a step taken on tempo alone: same beat, line it up with the kick.
            onset && stepWasAuto -> { armed = false; stepWasAuto = false; lastStepAt = nowMs }
            // Missed kicks: keep dancing in tempo rather than freezing.
            !was || sinceStep >= beatMs * 1.05f -> step(nowMs, auto = was)
        }

        val phase = ((nowMs - lastStepAt) / beatMs).coerceIn(0f, .999f)
        frame = beat * HAKKEN_FRAMES_PER_BEAT + (phase * HAKKEN_FRAMES_PER_BEAT).toInt()
    }

    private fun step(nowMs: Long, auto: Boolean) {
        beat = (beat + 1) % HAKKEN_CLIP_BEATS
        lastStepAt = nowMs
        stepWasAuto = auto
    }
}
