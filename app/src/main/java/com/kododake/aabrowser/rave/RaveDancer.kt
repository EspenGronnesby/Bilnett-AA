package com.kododake.aabrowser.rave

import android.graphics.BitmapFactory
import android.os.SystemClock
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext
import java.util.concurrent.ConcurrentHashMap
import kotlin.math.*
import kotlin.random.Random

/**
 * Koko the ghost (Snow-White, 1933, «St. James Infirmary») pops up in a bottom corner now and then
 * and does his real gliding dance: the rotoscoped Cab Calloway glide cut out of the film itself
 * (assets/koko, 194 frames at 12.5 fps, feet aligned). Each visit continues where the last one
 * stopped, so you see a new part of the dance every time.
 *
 * Memory: all frames decoded would be ~60 MB, so only a small window ahead of the playhead is
 * kept decoded (in the background); the compressed webp files are read from assets as needed.
 *
 * What he does is decided by [KokoShow] in rave-core (same as the website). In hardstyle: the glide in the
 * build-up, hakken in the drop (a real hakken dancer's footwork retold with Koko: assets/koko_hakken, 144
 * frames, 6 per beat, one beat of the clip per kick), the glide again, and the bow that ends the film clip.
 * [inputOf] gives what is heard this moment (time in uptimeMillis).
 */
@Composable
internal fun RaveDancer(modifier: Modifier, inputOf: (now: Long) -> KokoInput, volume: Float) {
    val context = LocalContext.current
    val names = remember {
        runCatching { context.assets.list(KOKO_DIR)?.filter { it.endsWith(".webp") }?.sorted() }
            .getOrNull().orEmpty()
    }
    if (names.isEmpty()) return
    val hakkenNames = remember {
        runCatching { context.assets.list(HAKKEN_DIR)?.filter { it.endsWith(".webp") }?.sorted() }
            .getOrNull().orEmpty()
    }
    val show = remember { KokoShow() }
    val currentInput by rememberUpdatedState(inputOf)
    var visible by remember { mutableFloatStateOf(0f) }
    var tick by remember { mutableLongStateOf(0L) }
    val glideStrip = remember(names) { FrameStrip(KOKO_DIR, names) }
    val hakkenStrip = remember(hakkenNames) { FrameStrip(HAKKEN_DIR, hakkenNames) }

    // Background decoder: keeps the next few frames of both clips ready and forgets the ones behind.
    // The hakken window follows its frame even while gliding, so a drop starts without a gap, and the
    // glide window already holds the dance after the drop while he stomps.
    LaunchedEffect(glideStrip, hakkenStrip) {
        withContext(Dispatchers.Default) {
            while (isActive) {
                glideStrip.keep(context, show.upcomingGlide(DECODE_AHEAD))
                hakkenStrip.keep(context, IntArray(DECODE_AHEAD) { show.hakkenFrame + it })
                delay(if (show.visible) 25L else 300L)
            }
        }
    }
    // Own clock: the director advances (and the figure redraws) even when the music
    // pauses or the audio frame stops changing. Checks only 5x/s while hidden.
    LaunchedEffect(Unit) {
        while (true) {
            withFrameNanos { }
            val now = SystemClock.uptimeMillis()
            visible = show.update(currentInput(now))
            if (show.visible) tick = now else delay(200)
        }
    }
    Canvas(modifier) {
        @Suppress("UNUSED_VARIABLE") val redraw = tick
        if (visible <= 0f) return@Canvas
        val stomping = show.stomping && hakkenStrip.size > 0
        // If a frame isn't decoded yet, keep showing the previous one rather than blinking.
        val image = (if (stomping) hakkenStrip.image(show.hakkenFrame) else null)
            ?: glideStrip.image(show.glideFrame) ?: return@Canvas

        val figureHeight = min(size.height * .34f, size.width * .38f)
        val figureWidth = figureHeight * image.width / image.height
        // From the glide's frame size, so the feet stay put when the narrower hakken frames take over.
        val margin = 16.dp.toPx() + figureHeight * GLIDE_ASPECT * .35f
        // Gentle drift and lean on top of the glide; the hakken clip has its own movement.
        val glide = if (stomping) 0f else sin(show.sway * 2.4f) * figureWidth * .05f
        val feetX = (if (show.side > 0) size.width - margin else margin) + glide
        val feetY = size.height - 8.dp.toPx() + (1f - visible) * figureHeight * 1.15f
        val feet = Offset(feetX, feetY)
        val tilt = if (stomping) 0f else sin(show.sway * 2.4f + .6f) * 1.5f
        // Brighter at high volume, a bit dimmer when quiet.
        val alpha = (.75f + .25f * volumeGain(volume)).coerceIn(0f, 1f)
        // Mirror on the left side so the dance mostly moves toward the middle.
        val flip = if (show.side > 0) 1f else -1f

        rotate(tilt, pivot = feet) {
            scale(scaleX = flip, scaleY = 1f, pivot = feet) {
                val dst = IntOffset((feet.x - figureWidth / 2f).toInt(), (feet.y - figureHeight).toInt())
                val dstSize = IntSize(figureWidth.toInt(), figureHeight.toInt())
                drawImage(image, IntOffset.Zero, IntSize(image.width, image.height), dst, dstSize, alpha = alpha)
            }
        }
    }
}

/**
 * One clip's frames in assets/[dir]. Only a small window from the playhead is decoded (all of them would
 * be tens of MB); the compressed webp files are read from assets as needed.
 */
private class FrameStrip(private val dir: String, private val names: List<String>) {
    private val decoded = ConcurrentHashMap<Int, ImageBitmap>()
    /** Last frame actually drawn (kept decoded as a fallback). */
    @Volatile private var shown = -1
    private var lastWanted = IntArray(0)
    val size get() = names.size

    /** Decoder thread: decode the [upcoming] frames and forget the rest. */
    fun keep(context: android.content.Context, upcoming: IntArray) {
        if (names.isEmpty() || upcoming.contentEquals(lastWanted)) return
        lastWanted = upcoming
        val wanted = upcoming.map { it.mod(names.size) }.toSet()
        decoded.keys.filter { it !in wanted && it != shown }.forEach { decoded.remove(it) }
        for (i in wanted) {
            if (decoded.containsKey(i)) continue
            runCatching {
                context.assets.open("$dir/${names[i]}").use { BitmapFactory.decodeStream(it) }
            }.getOrNull()?.let { decoded[i] = it.asImageBitmap() }
        }
    }

    /** Frame [index], or the last one drawn while it is still decoding. */
    fun image(index: Int): ImageBitmap? {
        if (names.isEmpty()) return null
        val i = index.coerceIn(0, names.size - 1)
        return decoded[i]?.also { shown = i } ?: decoded[shown]
    }
}

private const val KOKO_DIR = "koko"
private const val HAKKEN_DIR = "koko_hakken"
/** Width / height of the glide frames (311 × 256). */
private const val GLIDE_ASPECT = 311f / 256f
/** ~1.3 s of frames decoded ahead (~5 MB). */
private const val DECODE_AHEAD = 16
