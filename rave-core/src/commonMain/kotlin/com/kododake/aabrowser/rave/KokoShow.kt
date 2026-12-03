package com.kododake.aabrowser.rave

import kotlin.concurrent.Volatile
import kotlin.math.max
import kotlin.math.pow
import kotlin.random.Random

// Koko's show in hardstyle (Espen 2026-12-03): he glides in and does his ordinary dance in the build-up, hakken
// from the first kick of the drop, the ordinary dance again when the drop is over, then the bow from the end of the
// film clip, and off. Every second drop of a song. Other genres keep the short visits (DancerDirector).
// The app (RaveDancer.kt) and the website (Koko.tsx) only draw what [KokoShow] says.

/** Frames of the film's glide in `koko/` (000.webp …) at [KOKO_FPS]. */
const val KOKO_FRAME_COUNT = 194
const val KOKO_FPS = 12.5f
/** The signature ending: he reaches forward and bows (frames 176..193, the end of the clip). */
const val KOKO_BOW_FROM = 176
/** How long he holds the bow before he slides off. */
const val KOKO_BOW_HOLD_MS = 800L
/**
 * The ordinary dance after the drop: frames 52..101 (4 s). 101 is the frame most like 176 (mask overlap .71, the
 * same as two neighbouring frames of the film), so the bow follows without a jump.
 */
const val KOKO_OUTRO_FROM = 52
const val KOKO_OUTRO_TO = 101
/** A kick really heard (the analysis fills in missed beats with a kick of .85). It starts hakken. */
const val KOKO_KICK_HEARD = .95f
/** No kick at all (not even a filled-in one) this long: the drop has a pause, back to the ordinary dance. */
const val KOKO_KICK_GONE_MS = 1_600L
/** A build-up must last this long (analysis / listener's model) before he comes in. */
const val KOKO_BUILD_MS = 800L
const val KOKO_MODEL_BUILD_MS = 1_000L
/**
 * More likely a build-up than not. The analysis itself finds few build-ups, and a wrong guess here only means
 * that he dances calmly for a while. At .8 he danced ≥ 3 s before hakken in 1 of 10 visits, at .5 in 6 of 12
 * (9 recordings the model was also trained on, so really a bit worse).
 */
const val KOKO_MODEL_BUILD = .5f
/** No build-up entry this soon after a drop (drops are often cut up by a bar of «build-up»). */
const val KOKO_AFTER_DROP_MS = 3_000L
/** A drop counts (for every second drop, and for the bow) once it has lasted this long. */
const val KOKO_REAL_DROP_MS = 4_000L
/** Back within this time = still the same drop. */
const val KOKO_SAME_DROP_MS = 8_000L
/** He came for a build-up, but no drop: he leaves (without a bow) after this long. */
const val KOKO_WAIT_FOR_DROP_MS = 25_000L
/** … but not in the middle of a build-up, unless it goes on and on. */
const val KOKO_WAIT_MAX_MS = 45_000L
/** Off the screen at least this long before he comes in for a build-up again (a real drop of his doesn't wait). */
const val KOKO_REST_MS = 20_000L

/** What Koko hears this moment. Times in ms on one clock; only positive. */
class KokoInput(
    val now: Long, val playing: Boolean, val hardstyle: Boolean, val part: SongPart,
    /** [HardstyleStructure.effectsAllowed]: the drop has proven real. */
    val dropConfirmed: Boolean,
    /** [SongListener.pBuildModel]. */
    val buildModel: Float,
    /** The kick as heard (the raw frame), and as shown (the beat clock's, for the footwork). */
    val rawKick: Float, val kick: Float,
    val heavy: Float, val bpm: Float
)

class KokoShow(firstWaitMs: Long = Random.nextLong(30_000L, 45_000L), private val random: Random = Random) {
    /** The hardstyle show. OUTRO = the ordinary dance after the drop. (Ordinary visits: [act] stays HIDDEN.) */
    enum class Act { HIDDEN, GLIDE, HAKKEN, OUTRO, BOW, EXIT }

    private val director = DancerDirector(firstWaitMs)
    private val hakken = KokoHakken()

    @Volatile var act = Act.HIDDEN
        private set
    private val ordinary get() = director.phase != DancerDirector.Phase.HIDDEN
    /** On screen (also while sliding in or out). */
    val visible get() = act != Act.HIDDEN || ordinary
    /** In the hardstyle show now, so hakken may come soon (the website loads its frames). */
    val inShow get() = act != Act.HIDDEN
    /** -1 = bottom-left corner, 1 = bottom-right corner. */
    var side = 1
        private set
    /** Draw [hakkenFrame] instead of [glideFrame]. */
    val stomping get() = hakken.active
    val hakkenFrame get() = hakken.frame
    val glideFrame get() = position.toInt().coerceIn(0, if (act == Act.OUTRO) KOKO_OUTRO_TO else KOKO_FRAME_COUNT - 1)
    /** Seconds of ordinary dancing: drives the small drift and lean. */
    var sway = 0f
        private set

    /** Fractional frame of the glide; kept between visits so each shows the next part. */
    @Volatile private var position = 0f
    /** Where the build-up dance stopped when hakken took over: the next visit goes on from there. */
    private var resumeAt = 0f
    private var lastNow = 0L
    private var actAt = 0L
    private var enteredAt = 0L
    private var exitFrom = 0f
    private var hiddenSince = 0L
    /** Last moment there was a reason to stay (came in, or danced hakken). */
    private var busyAt = 0L
    private var hakkenMs = 0L
    private var bowed = false
    // What the song does
    private var buildSince = 0L
    private var modelSince = 0L
    private var dropPartAt = 0L
    private var kickAt = 0L
    /** Real drops so far in this song, also while he is away. */
    private var drops = 0
    /** Played time (pauses don't count), so a paused drop is still the same drop. */
    private var playedMs = 1L
    private var dropAt = 0L
    private var dropMs = 0L
    private var dropCounted = false
    /** He has already bowed for this drop. */
    private var dropDone = false
    private var heavyAt = 0L

    /** Returns visibility 0..1 (0 = fully below the screen edge). */
    fun update(i: KokoInput): Float {
        val dt = if (lastNow == 0L) 0L else (i.now - lastNow).coerceIn(0L, 500L)
        lastNow = i.now
        listen(i, dt)
        val visibility = if (act != Act.HIDDEN || (i.hardstyle && !ordinary)) show(i, dt) else visit(i)
        if (visible && i.playing && !hakken.active && act != Act.BOW && !(act == Act.EXIT && bowed)) {
            sway += dt / 1000f
            position += dt / 1000f * KOKO_FPS
            // In the show the bow is saved for the end; OUTRO goes on into it by itself.
            val end = if (act == Act.HIDDEN) KOKO_FRAME_COUNT else KOKO_BOW_FROM
            if (position >= end) position = (position - end).coerceIn(0f, 10f)
        }
        return visibility
    }

    private fun isDrop(part: SongPart) = part == SongPart.DROP || part == SongPart.ANTI_CLIMAX

    /** Follows the song: build-up cues, kicks and real drops. */
    private fun listen(i: KokoInput, dt: Long) {
        if (!i.playing) { buildSince = 0L; modelSince = 0L; return }
        val drop = isDrop(i.part)
        buildSince = if (i.part != SongPart.BUILDUP) 0L else if (buildSince == 0L) i.now else buildSince
        modelSince = if (drop || i.buildModel < KOKO_MODEL_BUILD) 0L else if (modelSince == 0L) i.now else modelSince
        if (drop) dropPartAt = i.now
        if (i.rawKick >= HAKKEN_KICK_ON) kickAt = i.now
        playedMs += dt
        if (i.dropConfirmed) {
            if (dropAt == 0L || playedMs - dropAt > KOKO_SAME_DROP_MS) { dropMs = 0L; dropCounted = false; dropDone = false }
            dropAt = playedMs
            dropMs += dt
            if (!dropCounted && dropMs >= KOKO_REAL_DROP_MS) { dropCounted = true; drops++ }
        }
    }

    /** The drop being played (or the next one) is his: the first, third, fifth … */
    private fun hisTurn(i: KokoInput) = (if (i.dropConfirmed && dropCounted) drops - 1 else drops) % 2 == 0

    private fun show(i: KokoInput, dt: Long): Float {
        val now = i.now
        val drop = isDrop(i.part)
        if (!i.playing && act != Act.HIDDEN && act != Act.EXIT) exit(now)
        val kickStarts = drop && i.rawKick >= KOKO_KICK_HEARD
        when (act) {
            Act.HIDDEN -> {
                val build = (buildSince > 0L && now - buildSince >= KOKO_BUILD_MS) ||
                    (modelSince > 0L && now - modelSince >= KOKO_MODEL_BUILD_MS)
                val afterDrop = dropPartAt > 0L && now - dropPartAt < KOKO_AFTER_DROP_MS
                val rested = hiddenSince == 0L || now - hiddenSince >= KOKO_REST_MS
                if (i.playing && hisTurn(i) && ((build && rested && !afterDrop) || (i.dropConfirmed && !dropDone && now - kickAt < KOKO_KICK_GONE_MS))) {
                    side = if (random.nextBoolean()) 1 else -1
                    hakkenMs = 0L
                    position = if (bowed) resumeAt else position % KOKO_BOW_FROM
                    bowed = false
                    enteredAt = now; busyAt = now
                    go(Act.GLIDE, now)
                }
            }
            Act.GLIDE -> when {
                kickStarts -> { busyAt = now; resumeAt = position; go(Act.HAKKEN, now) }
                !drop && hakkenMs >= KOKO_REAL_DROP_MS -> outro(now)
                now - busyAt >= (if (buildSince > 0L || modelSince > 0L) KOKO_WAIT_MAX_MS else KOKO_WAIT_FOR_DROP_MS) -> exit(now)
            }
            Act.HAKKEN -> {
                hakkenMs += dt; busyAt = now
                // Never hakken outside the drop (Espen 2026-12-02).
                if (!drop) outro(now)
                else if (now - max(kickAt, actAt) >= KOKO_KICK_GONE_MS) go(Act.GLIDE, now)
            }
            Act.OUTRO -> when {
                kickStarts -> go(Act.HAKKEN, now)
                position >= KOKO_OUTRO_TO + 1 ->
                    if (hakkenMs >= KOKO_REAL_DROP_MS && !drop) { bowed = true; dropDone = true; position = KOKO_BOW_FROM.toFloat(); go(Act.BOW, now) }
                    else go(Act.GLIDE, now)
            }
            Act.BOW -> {
                val frames = KOKO_FRAME_COUNT - KOKO_BOW_FROM
                position = (KOKO_BOW_FROM + (now - actAt) / 1000f * KOKO_FPS).coerceAtMost(KOKO_FRAME_COUNT - 1f)
                if (now - actAt >= (frames * 1000f / KOKO_FPS).toLong() + KOKO_BOW_HOLD_MS) exit(now)
            }
            Act.EXIT -> if (now - actAt >= SLIDE_MS) { hiddenSince = now; go(Act.HIDDEN, now) }
        }
        hakken.update(now, act == Act.HAKKEN, i.kick, i.bpm)
        val shown = slide(now - enteredAt)
        return when (act) {
            Act.HIDDEN -> 0f
            Act.EXIT -> exitFrom * (1f - slide(now - actAt))
            else -> shown
        }
    }

    private fun outro(now: Long) { position = KOKO_OUTRO_FROM.toFloat(); go(Act.OUTRO, now) }
    private fun exit(now: Long) { exitFrom = slide(now - enteredAt); go(Act.EXIT, now) }
    private fun go(next: Act, now: Long) { act = next; actAt = now }
    private fun slide(ms: Long) = 1f - (1f - (ms.toFloat() / SLIDE_MS).coerceIn(0f, 1f)).pow(3)

    /** Other genres: short visits, with hakken only where the bass is heavy and distorted. */
    private fun visit(i: KokoInput): Float {
        val visibility = director.update(i.now, i.playing, i.heavy)
        side = director.side
        if (i.playing && isDrop(i.part) && i.heavy >= HAKKEN_HEAVY_FROM) heavyAt = i.now
        hakken.update(i.now, ordinary && i.playing && isDrop(i.part) && heavyAt > 0L && i.now - heavyAt <= HAKKEN_HOLD_MS, i.kick, i.bpm)
        return visibility
    }

    /** The next [count] glide frames that may be drawn (the app decodes them ahead), jumps included. */
    fun upcomingGlide(count: Int): IntArray {
        val from = if (act == Act.HAKKEN) KOKO_OUTRO_FROM else glideFrame
        return IntArray(count) { n ->
            val f = from + n
            when {
                (act == Act.OUTRO || act == Act.HAKKEN) && f > KOKO_OUTRO_TO -> KOKO_BOW_FROM + (f - KOKO_OUTRO_TO - 1)
                act == Act.BOW || act == Act.EXIT && bowed -> f.coerceAtMost(KOKO_FRAME_COUNT - 1)
                act != Act.HIDDEN -> f % KOKO_BOW_FROM
                else -> f % KOKO_FRAME_COUNT
            }
        }
    }

    private companion object { const val SLIDE_MS = 1_200L }
}
