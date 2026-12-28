package com.kododake.aabrowser.rave

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.snapshotFlow
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import kotlin.math.abs
import kotlin.random.Random

/** Ways to show synced lyrics. Order = the order you swipe through them. */
internal enum class LyricsStyle(val label: String) {
    SCROLL("Myk rulling"),
    WORDS("Ord for ord"),
    KARAOKE("Karaoke-fyll"),
    BIG("Én stor linje"),
    BASS("Bass-puls");
}

private val Bright = Color(0xFFF5F2EC)
private val Dim = Color(0x66F5F2EC)
private val Faint = Color(0x40F5F2EC)
private val TextShadow = Shadow(Color(0xA6000000), Offset(0f, 2f), 12f)

/** Espen 2026-12-14: ingen musikknote; en tom linje (pause) viser bare ingenting. */
private fun lineText(lines: List<LyricLine>, i: Int): String? =
    lines.getOrNull(i)?.text?.let { if (it.isBlank() || it == "♪") "" else it }

/** Only word-based styles need to recompose on every tick of the playback clock. */
@Composable
internal fun StyledLyrics(
    style: LyricsStyle,
    lines: List<LyricLine>,
    timing: LyricsTiming?,
    align: Alignment.Horizontal,
    accent: Color,
    pulse: () -> Float,
    modifier: Modifier,
    heardMs: () -> Long
) {
    val current by remember(lines, heardMs) { derivedStateOf { lyricIndexAt(lines, heardMs()) } }
    val pause by remember(lines, timing, heardMs) {
        derivedStateOf { lyricPauseAt(lines, current, heardMs(), timing) }
    }
    val idx = current.coerceAtLeast(0)
    val ta = if (align == Alignment.CenterHorizontally) TextAlign.Center else TextAlign.Start
    Box(modifier, contentAlignment = if (ta == TextAlign.Center) Alignment.Center else Alignment.CenterStart) {
        // The scrolling list keeps context during pauses, but waits for the first voice.
        val showPause = if (style == LyricsStyle.SCROLL) current < 0 else pause
        AnimatedContent(showPause, transitionSpec = { fadeIn(tween(400)) togetherWith fadeOut(tween(300)) }, label = "pause") { p ->
            if (p) Box(Modifier.fillMaxWidth())
            else when (style) {
                LyricsStyle.SCROLL -> ScrollLyrics(lines, idx, align, ta)
                LyricsStyle.WORDS -> WordLyrics(lines, idx, heardMs(), align, ta, accent, pulse)
                LyricsStyle.KARAOKE -> KaraokeLyrics(lines, idx, heardMs, align, ta, accent)
                LyricsStyle.BIG -> BigLineLyrics(lines, idx, align, ta)
                LyricsStyle.BASS -> BassLyrics(lines, idx, accent, pulse)
            }
        }
    }
}

/** Apple Music-like: the list glides up, lines far from the current one get faint and blurry. */
@Composable
private fun ScrollLyrics(lines: List<LyricLine>, idx: Int, align: Alignment.Horizontal, ta: TextAlign) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val half = maxHeight / 2
        val state = rememberLazyListState(initialFirstVisibleItemIndex = idx)
        val car = LocalCarScreen.current
        val lineHeightLimit = maxHeight * .84f
        val scale = LocalRaveScale.current
        val fontScale = LocalDensity.current.fontScale
        LaunchedEffect(idx, lines, maxWidth, maxHeight, scale, fontScale) {
            // A distant seek cannot be measured until the target is actually in the viewport.
            // Snap there first, then centre using the real wrapped height. Glide for nearby lines.
            fun itemHeight() = state.layoutInfo.visibleItemsInfo.firstOrNull { it.index == idx }?.size
            val jump = itemHeight() == null
            if (jump) state.scrollToItem(idx)
            val itemH = snapshotFlow { itemHeight() }.filterNotNull().first()
            if (jump) state.scrollToItem(idx, itemH / 2)
            else state.animateScrollToItem(idx, itemH / 2)
        }
        LazyColumn(
            state = state,
            userScrollEnabled = false,
            contentPadding = PaddingValues(vertical = half),
            horizontalAlignment = align,
            modifier = if (car) Modifier.fillMaxSize() else Modifier.fillMaxSize()
                .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
                .drawWithContent {
                    drawContent()
                    drawRect(
                        Brush.verticalGradient(0f to Color.Transparent, .2f to Color.Black, .8f to Color.Black, 1f to Color.Transparent),
                        blendMode = BlendMode.DstIn
                    )
                }
        ) {
            itemsIndexed(lines) { i, _ ->
                val d = abs(i - idx)
                val padding = 8.u
                val opacity = when {
                    d == 0 -> 1f
                    car && d == 1 -> .64f
                    else -> (.5f - d * .1f).coerceAtLeast(.12f)
                }
                val alpha by animateFloatAsState(opacity, tween(500), label = "a")
                val blur by animateFloatAsState(if (car || d == 0) 0f else (d * 1.4f).coerceAtMost(5f), tween(500), label = "b")
                val scale by animateFloatAsState(if (d == 0) 1f else .94f, spring(dampingRatio = .7f, stiffness = Spring.StiffnessLow), label = "s")
                Text(
                    lineText(lines, i).orEmpty(),
                    color = Bright, fontSize = 30.us, lineHeight = 1.2.em, fontWeight = FontWeight.Bold,
                    // Keep adjacent previews on one row, leaving the full height to the sung line.
                    maxLines = if (car && d > 0) 1 else Int.MAX_VALUE,
                    overflow = if (car) TextOverflow.Ellipsis else TextOverflow.Clip,
                    autoSize = lyricFit(30),
                    fontFamily = FontFamily.Default, textAlign = ta,
                    style = TextStyle(shadow = TextShadow),
                    modifier = Modifier.fillMaxWidth().padding(vertical = padding)
                        .then(if (car) Modifier.heightIn(max = lineHeightLimit) else Modifier)
                        .graphicsLayer {
                            // Fade the entire preview before its letters cross the viewport edge.
                            // Read scrolling offsets only at draw time. No offscreen mask in the car.
                            val visibility = if (!car || d == 0) 1f else {
                                val layout = state.layoutInfo
                                val row = layout.visibleItemsInfo.firstOrNull { it.index == i }
                                if (row == null) 0f else {
                                    val gap = minOf(row.offset - layout.viewportStartOffset,
                                        layout.viewportEndOffset - row.offset - row.size)
                                    (1f + gap / padding.toPx()).coerceIn(0f, 1f)
                                }
                            }
                            this.alpha = alpha * visibility
                            scaleX = scale; scaleY = scale
                            transformOrigin = androidx.compose.ui.graphics.TransformOrigin(
                                if (ta == TextAlign.Center) .5f else 0f, .5f)
                            val r = blur.dp.toPx()
                            renderEffect = if (r > .5f) BlurEffect(r, r, TileMode.Decal) else null
                        }
                )
            }
        }
    }
}

/** In the car the column can be low (buttons under it): the sung line shrinks instead of being cut off. */
@Composable
private fun lyricFit(size: Int): TextAutoSize? =
    if (LocalCarScreen.current) TextAutoSize.StepBased(minFontSize = minOf(16.us.value, 16f).sp, maxFontSize = size.us) else null

/** The sung line gets the height that is left. On a low car panel the next line gives way to it. */
@Composable
private fun FittedLyrics(align: Alignment.Horizontal, modifier: Modifier = Modifier,
    content: @Composable androidx.compose.foundation.layout.ColumnScope.(fit: Modifier, showNext: Boolean) -> Unit) {
    val car = LocalCarScreen.current
    BoxWithConstraints(modifier) {
        val showNext = !car || maxHeight >= 220.u
        Column(horizontalAlignment = align) {
            content(if (car) Modifier.weight(1f, fill = false) else Modifier, showNext)
        }
    }
}

/** Largest word size where every word fits the car panel. Separate words cannot use auto size. */
@Composable
private fun wordSize(words: List<String>, width: Dp, height: Dp, gap: Dp): Float? {
    val scale = LocalRaveScale.current
    if (!LocalCarScreen.current) return 42 * scale
    val measurer = androidx.compose.ui.text.rememberTextMeasurer()
    val density = LocalDensity.current
    return remember(words, width, height, density, scale, measurer) {
        // Match FlowRow's integer pixel padding, including the gap after the last word.
        val gapPx = with(density) { gap.roundToPx() }
        val w = with(density) { width.roundToPx() }
        val h = with(density) { height.roundToPx() }
        // Keep the minimum readable size independent of extra zoom.
        fittingWordSize(minOf(16f, 16 * scale).toInt(), (42 * scale).toInt()) { sp ->
            val style = TextStyle(fontSize = sp.sp, letterSpacing = 0.sp, lineHeight = 1.15.em,
                fontWeight = FontWeight.Black, fontFamily = FontFamily.Default)
            var x = 0
            var y = 0
            var row = 0
            for (word in words) {
                val m = measurer.measure(word, style, softWrap = false).size
                val item = m.width + gapPx
                if (item > w) return@fittingWordSize false
                if (x + item > w) {
                    y += row
                    x = 0
                    row = 0
                }
                row = maxOf(row, m.height)
                if (y + row > h) return@fittingWordSize false
                x += item
            }
            true
        }?.toFloat()
    }
}

/**
 * TikTok-like: words pop in one by one; the longest word gets the cover colour.
 * A word that lands on a hard hit in the music (louder than usual) grows a little.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun WordLyrics(lines: List<LyricLine>, idx: Int, nowMs: Long, align: Alignment.Horizontal, ta: TextAlign, accent: Color, pulse: () -> Float) {
    val timed = remember(idx, lines) { lines.getOrNull(idx)?.words.orEmpty() }
    val car = LocalCarScreen.current
    val words = remember(timed) { timed.map { it.text } }
    val longest = words.maxOfOrNull { it.length } ?: 0
    // Loudness when each word appeared (-1 = not yet), and a slow average so «hard» is relative to the song.
    val hit = remember(idx, lines) { FloatArray(words.size) { -1f } }
    val avg = remember { floatArrayOf(.4f) }
    BoxWithConstraints(contentAlignment = if (ta == TextAlign.Center) Alignment.Center else Alignment.CenterStart) {
        val gap = if (car) minOf(10.u, 10.dp) else 10.u
        val size = wordSize(words, maxWidth, maxHeight, gap)
        if (size == null || words.isEmpty()) {
            // A whole line can wrap long words and has no trailing padding per word.
            Text(lineText(lines, idx).orEmpty(), color = Bright, fontSize = 42.us,
                lineHeight = 1.15.em, autoSize = lyricFit(42), fontWeight = FontWeight.Black,
                fontFamily = FontFamily.Default, textAlign = ta, overflow = TextOverflow.Ellipsis,
                style = TextStyle(shadow = TextShadow))
            return@BoxWithConstraints
        }
        key(idx) {
            FlowRow(horizontalArrangement = if (ta == TextAlign.Center) Arrangement.Center else Arrangement.Start) {
                words.forEachIndexed { k, w ->
                    val w0 = timed.getOrNull(k)
                    // A word pops in just as it is sung (40 ms early so the spring animation lands on it).
                    val shown = w0 == null || nowMs >= w0.startMs - 40L
                    // A held word (> 0.7 s) glows in the cover colour while it is being sung.
                    val holding = w0 != null && w0.endMs - w0.startMs > 700L && nowMs in w0.startMs..w0.endMs
                    if (shown && hit[k] < 0f) {
                        val v = pulse().coerceIn(0f, 1f)
                        hit[k] = v
                        avg[0] = avg[0] * .85f + v * .15f
                    }
                    // Up to ~15 % bigger, only when clearly above the song's normal level.
                    val extra = if (hit[k] > .5f) ((hit[k] - avg[0] - .15f) / .4f).coerceIn(0f, 1f) * .15f else 0f
                    val s by animateFloatAsState(if (shown) 1f + extra else .3f, spring(dampingRatio = .42f, stiffness = 500f), label = "w")
                    val a by animateFloatAsState(if (shown) 1f else 0f, tween(120), label = "wa")
                    Text(
                        w, fontSize = size.sp, letterSpacing = 0.sp, lineHeight = 1.15.em, fontWeight = FontWeight.Black, fontFamily = FontFamily.Default,
                        color = if (holding || (w.length == longest && words.size > 1)) accent else Bright,
                        style = TextStyle(shadow = TextShadow),
                        modifier = Modifier.padding(end = gap).graphicsLayer {
                            // A spring overshoot at the left edge would crop the first letter.
                            val zoom = if (car) s.coerceIn(0f, 1f) else s
                            scaleX = zoom
                            scaleY = zoom
                            alpha = a
                            translationY = (1f - zoom) * 20f
                        }
                    )
                }
            }
        }
        // No preview of the next line here: only the words being sung, for the vibe.
    }
}

/**
 * Karaoke: the current line fills with colour word by word, each word over exactly the time it is
 * sung (a held word fills slowly). A small ball lands on each word as it starts and hops to the next
 * one just before that word begins, like karaoke videos.
 */
@Composable
private fun KaraokeLyrics(lines: List<LyricLine>, idx: Int, heardMs: () -> Long, align: Alignment.Horizontal, ta: TextAlign, accent: Color) {
    val cur = lines.getOrNull(idx)
    val line = lineText(lines, idx).orEmpty()
    val words = cur?.words.orEmpty()
    // Character offset where each word starts (the line text is the words joined by single spaces).
    val starts = remember(cur) {
        var c = 0
        words.map { w -> c.also { c += w.text.length + 1 } }
    }
    // Characters filled: whole finished words + the sung part of the current word.
    val done by remember(cur, heardMs) {
        derivedStateOf {
            val nowMs = heardMs()
            val k = words.indexOfLast { it.startMs <= nowMs }
            if (k < 0) 0 else {
                val w = words[k]
                val f = ((nowMs - w.startMs).toFloat() / (w.endMs - w.startMs).coerceAtLeast(1L)).coerceIn(0f, 1f)
                (starts[k] + (w.text.length * f).toInt()).coerceAtMost(line.length)
            }
        }
    }
    val filled = remember(line, done) {
        buildAnnotatedString {
            withStyle(SpanStyle(color = Bright)) { append(line.take(done)) }
            withStyle(SpanStyle(color = Color(0x52F5F2EC))) { append(line.drop(done)) }
        }
    }
    val car = LocalCarScreen.current
    var layout by remember(line) { mutableStateOf<TextLayoutResult?>(null) }
    val ballR = with(LocalDensity.current) { if (car) minOf(7.u, 7.dp).toPx() else 7.u.toPx() }
    val headroom = if (car) minOf(30.u, 30.dp) else 30.u
    val jump = with(LocalDensity.current) {
        if (car) (headroom.toPx() - 2.25f * ballR - 2f).coerceAtLeast(0f) else 22.u.toPx()
    }
    FittedLyrics(align) { fit, showNext ->
        Text(
            filled,
            fontSize = 36.us, lineHeight = 1.17.em, autoSize = lyricFit(36), fontWeight = FontWeight.ExtraBold, fontFamily = FontFamily.Default,
            textAlign = ta, maxLines = if (car) Int.MAX_VALUE else 3, overflow = TextOverflow.Ellipsis, style = TextStyle(shadow = TextShadow),
            onTextLayout = { layout = it },
            modifier = fit.padding(top = headroom).drawWithContent {
                drawContent()
                val l = layout ?: return@drawWithContent
                // On a wrapped line the ball would paint over the previous row. Keep the fill.
                if (words.isEmpty() || (car && l.lineCount > 1)) return@drawWithContent
                val nowMs = heardMs()
                val len = l.layoutInput.text.length
                if (len == 0) return@drawWithContent
                // Word centre (x) and top of its text line (y).
                fun spot(k: Int): Offset {
                    val a = starts[k].coerceAtMost(len - 1)
                    val b = (starts[k] + words[k].text.length - 1).coerceIn(a, len - 1)
                    val first = l.getBoundingBox(a)
                    val last = l.getBoundingBox(b)
                    return Offset((first.left + last.right) / 2f, l.getLineTop(l.getLineForOffset(a)))
                }
                val k = words.indexOfLast { it.startMs <= nowMs }.coerceAtLeast(0)
                val from = spot(k)
                val next = words.getOrNull(k + 1)
                // The ball sits on the word while it is sung and hops during the last ≤ 300 ms before the next word.
                val t = if (next == null || nowMs < words[0].startMs) 0f else {
                    val hop = minOf(300L, next.startMs - words[k].startMs).coerceAtLeast(1L)
                    ((nowMs - (next.startMs - hop)).toFloat() / hop).coerceIn(0f, 1f)
                }
                val to = if (next != null) spot(k + 1) else from
                // Arc: lands on each word (t = 0), highest halfway to the next one.
                val x = (from.x + (to.x - from.x) * t).let {
                    if (car && size.width >= 2 * ballR) it.coerceIn(ballR, size.width - ballR) else it
                }
                val base = from.y + (to.y - from.y) * t - ballR - 2f
                val y = base - jump * 4f * t * (1f - t)
                drawCircle(Color.Black.copy(alpha = .35f), ballR * 1.25f, Offset(x, y + 2f))
                drawCircle(accent, ballR, Offset(x, y))
            }
        )
        if (showNext) Spacer(Modifier.height(30.u))
        if (showNext) Text(lineText(lines, idx + 1).orEmpty(), color = if (car) Color(0x99F5F2EC) else Dim, fontSize = 22.us, fontWeight = FontWeight.SemiBold,
            textAlign = ta, maxLines = 2, overflow = TextOverflow.Ellipsis, fontFamily = FontFamily.Default)
    }
}

/** Only the line being sung, big; it glides in from below. Easiest to read from the driver's seat. */
@Composable
private fun BigLineLyrics(lines: List<LyricLine>, idx: Int, align: Alignment.Horizontal, ta: TextAlign) {
    val car = LocalCarScreen.current
    FittedLyrics(align) { fit, showNext ->
        AnimatedContent(
            idx, fit,
            transitionSpec = {
                (slideInVertically(tween(420)) { it / 3 } + fadeIn(tween(420))) togetherWith
                    (slideOutVertically(tween(260)) { -it / 4 } + fadeOut(tween(260)))
            },
            label = "big"
        ) { i ->
            Text(lineText(lines, i).orEmpty(), color = Bright, fontSize = 48.us, lineHeight = 1.08.em, autoSize = lyricFit(48), fontWeight = FontWeight.Black,
                fontFamily = FontFamily.Default, textAlign = ta, maxLines = if (car) Int.MAX_VALUE else 3, overflow = TextOverflow.Ellipsis,
                style = TextStyle(shadow = TextShadow), modifier = Modifier.fillMaxWidth())
        }
        if (showNext) Spacer(Modifier.height(30.u))
        if (showNext) Text(lineText(lines, idx + 1).orEmpty(), color = if (car) Color(0x99F5F2EC) else Faint, fontSize = 20.us, autoSize = lyricFit(20), fontWeight = FontWeight.SemiBold,
            textAlign = ta, maxLines = 1, overflow = TextOverflow.Ellipsis, fontFamily = FontFamily.Default)
    }
}

/** Trap Nation-like: big capitals in the middle that glow, grow and shake with the bass. */
@Composable
private fun BassLyrics(lines: List<LyricLine>, idx: Int, accent: Color, pulse: () -> Float) {
    // In the car the panel ends right at the text: leave room for the bass to push it.
    val car = LocalCarScreen.current
    val panel = if (car) Modifier.fillMaxWidth().padding(horizontal = 14.u, vertical = 5.u) else Modifier.fillMaxWidth()
    FittedLyrics(Alignment.CenterHorizontally, panel) { fit, showNext ->
        BassLine(lineText(lines, idx).orEmpty().uppercase(), accent, pulse, fit)
        if (showNext) Spacer(Modifier.height(30.u))
        if (showNext) Text(lineText(lines, idx + 1).orEmpty().uppercase(), color = Color(0x8CFFFFFF), fontSize = 15.us,
            fontWeight = FontWeight.Bold, letterSpacing = if (car) 1.sp else 4.sp,
            textAlign = TextAlign.Center, maxLines = 1, overflow = TextOverflow.Ellipsis, fontFamily = FontFamily.Default)
    }
}

/** Own composable so only this text redraws on every beat. */
@Composable
private fun BassLine(text: String, accent: Color, pulse: () -> Float, modifier: Modifier) {
    val glow = remember(accent) { lerpToWhite(accent, .25f) }
    val car = LocalCarScreen.current
    // The pulse is read only inside graphicsLayer, so a beat redraws without re-measuring the text.
    Box(modifier.fillMaxWidth().graphicsLayer {
        val k = pulse().coerceIn(0f, 1f)
        val s = 1f + k * (if (car) .045f else .07f)
        scaleX = s
        scaleY = s
        if (!car) {
            translationX = (Random.nextFloat() - .5f) * k * 14f
            translationY = (Random.nextFloat() - .5f) * k * 14f
        }
    }) {
        // Strong glow layer that fades in on the beat, on top of a steady soft glow.
        Text(
            text, color = Color.White, fontSize = 44.us, lineHeight = 1.05.em, autoSize = lyricFit(44), fontWeight = FontWeight.Black,
            fontFamily = FontFamily.Default, textAlign = TextAlign.Center, maxLines = if (car) Int.MAX_VALUE else 3, overflow = TextOverflow.Ellipsis,
            style = TextStyle(shadow = Shadow(glow, Offset.Zero, 50f)),
            modifier = Modifier.fillMaxWidth().graphicsLayer { alpha = pulse().coerceIn(0f, 1f) }
        )
        Text(
            text, color = Color.White, fontSize = 44.us, lineHeight = 1.05.em, autoSize = lyricFit(44), fontWeight = FontWeight.Black,
            fontFamily = FontFamily.Default, textAlign = TextAlign.Center, maxLines = if (car) Int.MAX_VALUE else 3, overflow = TextOverflow.Ellipsis,
            style = TextStyle(shadow = Shadow(glow, Offset.Zero, 12f)),
            modifier = Modifier.fillMaxWidth()
        )
    }
}

private fun lerpToWhite(c: Color, t: Float) = Color(c.red + (1 - c.red) * t, c.green + (1 - c.green) * t, c.blue + (1 - c.blue) * t, 1f)

/** Small dots that show which style is chosen. */
@Composable
internal fun StyleDots(current: LyricsStyle) {
    Row(horizontalArrangement = Arrangement.spacedBy(6.u), verticalAlignment = Alignment.CenterVertically) {
        LyricsStyle.entries.forEach { s ->
            val on = s == current
            Box(
                Modifier.height(8.u).width(if (on) 22.u else 8.u)
                    .clip(RoundedCornerShape(50))
                    .background(if (on) Color.White else Color(0x55FFFFFF))
            )
        }
    }
}

/** Cover colours are often dark; push to full brightness and mix in a little white so text reads. */
internal fun brighten(c: Color): Color {
    val m = maxOf(c.red, c.green, c.blue).coerceAtLeast(.01f)
    return lerpToWhite(Color(c.red / m, c.green / m, c.blue / m), .3f)
}
