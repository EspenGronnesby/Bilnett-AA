package com.kododake.aabrowser.rave

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlin.math.abs

/** A missing Spotify timestamp is not the time the phone booted. */
internal fun playbackPosition(position: Long, updatedAt: Long, now: Long, speed: Float): Long {
    if (position < 0L) return 0L
    if (updatedAt <= 0L || updatedAt >= now || !speed.isFinite()) return position
    return (position + ((now - updatedAt) * speed).toLong()).coerceAtLeast(0L)
}

internal const val NEXT_CARD_WINDOW_MS = 8_000L

/** Sleep until the countdown starts. Pauses, seeks and track changes come from MediaSession. */
internal fun nextCardDelayMs(remainingMs: Long, speed: Float): Long? {
    if (remainingMs <= 0L || !speed.isFinite() || speed <= 0f) return null
    val before = remainingMs - NEXT_CARD_WINDOW_MS
    val mediaMs = if (before > 0) before else remainingMs
    val wait = kotlin.math.ceil(mediaMs / speed.toDouble()).toLong().coerceAtLeast(1L)
    return if (before > 0) wait else minOf(100L, wait)
}

internal fun playbackClock(ms: Long): String {
    val seconds = ms.coerceAtLeast(0) / 1000
    return "${seconds / 60}:${(seconds % 60).toString().padStart(2, '0')}"
}

internal fun seekFraction(x: Float, width: Int, radius: Float): Float =
    if (width <= 2 * radius) 0f else ((x - radius) / (width - 2 * radius)).coerceIn(0f, 1f)

@Composable
internal fun PlaybackProgress(
    duration: Long, ticking: Boolean, pausedPosition: Long?, positionMs: () -> Long,
    enabled: Boolean, compact: Boolean, font: FontFamily, onInteraction: () -> Unit, onSeek: (Long) -> Unit
) {
    val pos by produceState(remember { positionMs() }, ticking, pausedPosition, duration) {
        value = pausedPosition ?: positionMs()
        while (ticking && duration > 0) {
            delay(250)
            value = positionMs()
        }
    }
    var drag by remember(enabled) { mutableStateOf<Float?>(null) }
    var target by remember { mutableStateOf<Long?>(null) }
    // A paused player has no ticker. Expire an unconfirmed seek independently of playback.
    val confirmed = target?.let { abs(pos - it) <= 1000 } == true
    LaunchedEffect(target, confirmed) {
        if (target == null) return@LaunchedEffect
        if (!confirmed) delay(3000)
        target = null
    }
    val fraction = drag ?: if (duration > 0) ((target ?: pos).toFloat() / duration).coerceIn(0f, 1f) else 0f
    val elapsed = playbackClock(if (drag != null) (fraction * duration).toLong() else (target ?: pos).coerceAtMost(duration))
    val total = remember(duration) { playbackClock(duration) }
    fun seek(f: Float) {
        onInteraction()
        val ms = (f.coerceIn(0f, 1f) * duration).toLong()
        target = ms
        onSeek(ms)
    }
    val line = (if (compact) 3 else 4).u
    val dot = (if (compact) 5 else 6).u
    val bigDot = (if (compact) 7 else 8).u
    val touch = if (enabled && duration > 0) Modifier
        .semantics {
            contentDescription = "Spole i sangen"
            stateDescription = "$elapsed av $total"
            progressBarRangeInfo = ProgressBarRangeInfo(fraction, 0f..1f)
            setProgress { seek(it); true }
        }
        .pointerInput(bigDot) {
            val radius = bigDot.toPx()
            detectTapGestures { seek(seekFraction(it.x, size.width, radius)) }
        }
        .pointerInput(bigDot) {
            val radius = bigDot.toPx()
            detectHorizontalDragGestures(
                onDragStart = { onInteraction(); drag = seekFraction(it.x, size.width, radius) },
                onDragEnd = { drag?.let(::seek); drag = null },
                onDragCancel = { drag = null }
            ) { change, _ -> onInteraction(); drag = seekFraction(change.position.x, size.width, radius) }
        } else Modifier

    val car = LocalCarScreen.current
    @Composable fun time(text: String) = Text(text, fontSize = (if (car) 16 else if (compact) 11 else 12).us,
        color = if (car) Color(0xE6F5F2EC) else Color(0xB3F5F2EC),
        fontFamily = if (car) FontFamily.Default else font, maxLines = 1)
    @Composable fun bar(modifier: Modifier) {
        Canvas(modifier.height(if (car) maxOf(48.dp, 44.u) else 32.u).then(touch)) {
            val r = bigDot.toPx().coerceAtMost(size.width / 2)
            val y = size.height / 2
            val x = r + (size.width - 2 * r) * fraction
            drawLine(Color(0x40F5F2EC), Offset(r, y), Offset(size.width - r, y), line.toPx(), cap = StrokeCap.Round)
            drawLine(Color(0xFFF5F2EC), Offset(r, y), Offset(x, y), line.toPx(), cap = StrokeCap.Round)
            drawCircle(Color(0xFFF5F2EC), (if (drag != null) bigDot else dot).toPx(), Offset(x, y))
        }
    }
    if (compact) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.u)) {
            time(elapsed)
            bar(Modifier.weight(1f))
            time(total)
        }
    } else {
        Column(Modifier.fillMaxWidth()) {
            bar(Modifier.fillMaxWidth())
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                time(elapsed)
                time(if (duration > 0) total else "")
            }
        }
    }
}
