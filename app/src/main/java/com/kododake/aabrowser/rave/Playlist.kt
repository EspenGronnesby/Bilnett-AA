package com.kododake.aabrowser.rave

import android.graphics.Bitmap
import android.media.session.MediaSession.QueueItem
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitLongPressOrCancellation
import androidx.compose.foundation.gestures.scrollBy
import kotlinx.coroutines.launch
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.zIndex
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.unit.em

/** Queue ids identify occurrences. The same track may be in the queue twice. */
internal fun <T> activeIndex(items: List<T>, activeId: Long?, mediaId: String?,
    id: (T) -> Long, media: (T) -> String?): Int {
    if (activeId != null && activeId != -1L) return items.indexOfFirst { id(it) == activeId }
    if (mediaId.isNullOrBlank()) return -1
    return items.indices.singleOrNull { media(items[it]) == mediaId } ?: -1
}

internal enum class PlaylistOrigin { PLAYER, SETTINGS, PARTY }

internal data class SongSummary(val title: String, val artist: String, val cover: Bitmap?)

internal data class GenreStatus(val summary: String, val sources: String)

private val rounding = RoundedCornerShape(16.dp)
private val pill = RoundedCornerShape(50)

@Composable
internal fun SongText(song: SongSummary, modifier: Modifier, center: Boolean = false) {
    val align = if (center) TextAlign.Center else TextAlign.Start
    Column(modifier, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(song.title.ifBlank { "Ukjent tittel" }, Modifier.fillMaxWidth(), color = ST_TEXT,
            fontSize = if (center) 21.sp else 18.sp, lineHeight = 1.18.em,
            autoSize = if (center) TextAutoSize.StepBased(17.sp, 21.sp) else TextAutoSize.StepBased(16.sp, 18.sp),
            fontWeight = FontWeight.SemiBold, textAlign = align, maxLines = if (center) 2 else 1, overflow = TextOverflow.Ellipsis)
        if (song.artist.isNotBlank()) Text(song.artist, Modifier.fillMaxWidth(), color = ST_MUTED, fontSize = 16.sp,
            lineHeight = 20.sp, textAlign = align, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
internal fun Artwork(cover: Bitmap?, modifier: Modifier, number: Int? = null) {
    Box(modifier.clip(if (number == null) rounding else RoundedCornerShape(9.dp)).background(ST_CARD),
        contentAlignment = Alignment.Center) {
        if (cover != null) Image(cover.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else if (number != null) Text(number.toString(), color = ST_MUTED, fontSize = 17.sp, fontWeight = FontWeight.Medium)
        else Icon(Icons.Rounded.Album, null, tint = ST_MUTED, modifier = Modifier.fillMaxSize(.54f))
    }
}

@Composable
private fun Modifier.pressable(label: String, action: () -> Unit): Modifier {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(if (pressed) .97f else 1f, tween(120), label = "playlistPress")
    return graphicsLayer { scaleX = scale; scaleY = scale }
        .clickable(interactionSource = interaction, indication = null, role = Role.Button, onClickLabel = label, onClick = action)
}

@Composable
private fun ListChoice(label: String, selected: Boolean, modifier: Modifier, onClick: () -> Unit) {
    Row(modifier.heightIn(min = 48.dp).clip(pill).background(if (selected) ST_ACCENT else ST_CARD)
        .selectable(selected, role = Role.RadioButton, onClick = onClick).padding(horizontal = 6.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
        if (selected) Icon(Icons.Rounded.Check, null, tint = ST_ON, modifier = Modifier.size(20.dp))
        Text(label, Modifier.padding(horizontal = 4.dp), color = if (selected) ST_ON else ST_TEXT,
            fontWeight = FontWeight.SemiBold, fontSize = 16.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

// Android can deliver fresh QueueItem instances (including new artwork) for the same songs.
internal data class QueueKey(val id: Long, val media: String?, val title: String?, val artist: String?)
internal fun List<QueueItem>.queueKeys() = map {
    val d = it.description
    QueueKey(it.queueId, d.mediaId ?: d.mediaUri?.toString(), d.title?.toString(), d.subtitle?.toString())
}

/** Sticky player + one scroll surface. The narrow layout keeps the list and playback within reach. */
@Composable
internal fun Playlist(
    origin: PlaylistOrigin, current: SongSummary?, upcoming: List<QueueItem>?, canJump: Boolean, canNext: Boolean,
    history: List<GenreBook.Entry>?, coverFor: @Composable (QueueItem) -> Bitmap?, onJump: (QueueItem) -> Unit,
    onGenre: (GenreBook.Entry, Genre?) -> Unit, onBack: () -> Unit, onClose: () -> Unit,
    liveGenre: GenreStatus? = null,
    orderVersion: Int = 0,
    /** Rave's own order (drag and drop): Spotify gets the new order once the finger lets go. Null = no reordering. */
    onReorder: ((List<QueueItem>) -> Unit)? = null,
    transport: @Composable () -> Unit
) {
    var past by remember { mutableStateOf(origin == PlaylistOrigin.PARTY) }
    var editing by remember { mutableStateOf<GenreBook.Entry?>(null) }
    val entry = editing
    val queueScroll = rememberLazyListState()
    LaunchedEffect(upcoming?.firstOrNull()?.queueId) { queueScroll.scrollToItem(0) }
    val historyScroll = rememberLazyListState()
    // Rave's queue: Spotify's upcoming songs in the order Espen dragged them to. Follows Spotify again as soon as
    // Spotify sends a queue in another order (also after our own reorder reached Spotify).
    val order = remember { mutableStateListOf<QueueItem>() }
    // After a drop, Spotify keeps sending the old order for a moment: keep showing the new one until Spotify's queue
    // really changes (then it is ours), at most 10 s.
    var dragKey by remember { mutableStateOf<Long?>(null) }
    val latestUpcoming by rememberUpdatedState(upcoming)
    var sentFrom by remember(orderVersion) { mutableStateOf<List<QueueKey>?>(null) }
    var sentAt by remember { mutableLongStateOf(0L) }
    LaunchedEffect(sentAt, sentFrom, dragKey) {
        if (sentFrom == null || dragKey != null) return@LaunchedEffect
        kotlinx.coroutines.delay(sentAt + 10_000L - android.os.SystemClock.uptimeMillis())
        sentFrom = null
        order.clear()
        order.addAll(latestUpcoming.orEmpty())
    }
    LaunchedEffect(upcoming, orderVersion) {
        if (sentFrom != null && upcoming?.queueKeys() == sentFrom) return@LaunchedEffect
        sentFrom = null
        // Never under a held song: the new list arrives when it is let go.
        if (dragKey != null) return@LaunchedEffect
        order.clear(); upcoming?.let { order.addAll(it) }
    }
    // Two songs with the same (or an unknown) queue id would break the list's keys: no moving then.
    val uniqueIds = order.none { it.queueId == QueueItem.UNKNOWN_ID.toLong() } && order.map { it.queueId }.toSet().size == order.size
    // Drag and drop like Spotify: hold anywhere on a song, move it anywhere (the list scrolls at the edges), let go.
    // The gesture lives on the list, not on the row, so it is never lost when the row moves or leaves the screen.
    var fingerY by remember { mutableFloatStateOf(0f) }
    var grab by remember { mutableFloatStateOf(0f) }
    val dragScope = rememberCoroutineScope()
    // The activity hands a new lambda on every recomposition: the gesture must not restart (and drop the song) because of it.
    val reorder by rememberUpdatedState(onReorder)
    val haptic = androidx.compose.ui.platform.LocalHapticFeedback.current
    fun moveUnderFinger() {
        val key = dragKey ?: return
        val info = queueScroll.layoutInfo.visibleItemsInfo
        val me = info.firstOrNull { it.key == key } ?: return
        val centre = fingerY - grab + me.size / 2f
        val target = info.firstOrNull { it.key != key && centre >= it.offset && centre < it.offset + it.size } ?: return
        val from = order.indexOfFirst { it.queueId == key }
        val to = order.indexOfFirst { it.queueId == target.key }
        if (from < 0 || to < 0) return
        // The list keeps its first row in place: moving to or from the top would push the dragged song out of sight.
        val first = queueScroll.firstVisibleItemIndex; val firstOffset = queueScroll.firstVisibleItemScrollOffset
        order.add(to, order.removeAt(from))
        if (from == first || to == first) queueScroll.requestScrollToItem(first, firstOffset)
    }
    fun back() { if (editing != null) editing = null else onBack() }
    BackHandler { back() }
    BoxWithConstraints(Modifier.fillMaxSize().background(ST_BG).pointerInput(Unit) { detectTapGestures { } }) {
        val wide = maxWidth >= 580.dp && maxWidth > maxHeight
        val header = if (maxHeight < 400.dp) 58.dp else 68.dp
        val available = maxHeight - header - 56.dp - 12.dp
        // Fit complete rows on short displays. Keep the same spacing when switching tabs.
        val rowHeight = if (wide) (available / maxOf(1, (available.value / 72).toInt())).coerceIn(72.dp, 92.dp) else 76.dp
        val gutter = if (maxWidth >= 720.dp) 24.dp else 14.dp
        Column(Modifier.fillMaxSize().padding(horizontal = gutter)) {
            Row(Modifier.fillMaxWidth().height(header),
                verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(48.dp).clip(pill).pressable("Tilbake", ::back), contentAlignment = Alignment.Center) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, "Tilbake", tint = ST_TEXT)
                }
                val heading = when {
                    entry == null -> "Kø og historikk"
                    wide -> "Sjanger neste gang"
                    else -> "Sjanger"
                }
                Text(heading, Modifier.weight(1f), color = ST_TEXT,
                    fontSize = 22.sp, autoSize = TextAutoSize.StepBased(16.sp, 22.sp), fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Box(Modifier.height(48.dp).clip(pill).background(ST_CARD).pressable("Lukk kø og historikk", onClose)
                    .padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                    Text("Ferdig", color = ST_TEXT, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                }
            }
            if (entry != null) {
                GenreOptions(entry, wide) { choice -> onGenre(entry, choice); editing = null }
                return@Column
            }
            @Composable fun list(modifier: Modifier) {
                Column(modifier) {
                    Row(Modifier.fillMaxWidth().selectableGroup(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        ListChoice("Kø", !past, Modifier.weight(1f)) { past = false }
                        ListChoice("Historikk", past, Modifier.weight(1.25f)) { past = true }
                    }
                    Spacer(Modifier.height(8.dp))
                    if (past) {
                        LazyColumn(Modifier.fillMaxSize(), state = historyScroll) {
                            if (liveGenre != null) item {
                                Column(Modifier.fillMaxWidth().heightIn(min = rowHeight - 1.dp).padding(4.dp),
                                    verticalArrangement = Arrangement.Center) {
                                    Text(liveGenre.summary, color = ST_TEXT, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                                    if (liveGenre.sources.isNotEmpty()) Text(liveGenre.sources, color = ST_MUTED, fontSize = 16.sp)
                                }
                                Separator()
                            }
                            if (history.isNullOrEmpty()) item {
                                EmptySongs(if (history == null) "Henter sanger …" else
                                    "Her vises sanger som Party har analysert i minst 15 sekunder.")
                            }
                            items(history.orEmpty(), key = { it.key }) { item ->
                                val label = item.override?.label ?: item.genre
                                Row(Modifier.fillMaxWidth().heightIn(min = rowHeight - 1.dp).clip(rounding)
                                    .clickable(role = Role.Button, onClickLabel = "Velg sjanger") { editing = item }
                                    .padding(vertical = 9.dp, horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                    SongText(SongSummary(item.title, item.artist, null), Modifier.weight(1f).padding(end = 8.dp))
                                    if (item.override != null) Icon(Icons.Rounded.Check, "Valgt av deg", tint = ST_TEXT, modifier = Modifier.padding(end = 5.dp).size(18.dp))
                                    Text(genreLabel(label), color = ST_MUTED, fontSize = 15.sp)
                                    Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = ST_MUTED)
                                }
                                Separator()
                            }
                        }
                    } else if (upcoming.isNullOrEmpty()) {
                        EmptySongs(when {
                            current == null -> "Start en sang i Spotify for å se køen."
                            upcoming == null -> "Spotify deler ikke køen akkurat nå."
                            else -> "Ingen flere sanger i køen."
                        })
                    } else {
                        LazyColumn(Modifier.fillMaxSize().then(if (onReorder == null || !uniqueIds) Modifier else Modifier.pointerInput(orderVersion) {
                            awaitEachGesture {
                                val down = awaitFirstDown(requireUnconsumed = false)
                                val long = awaitLongPressOrCancellation(down.id) ?: return@awaitEachGesture
                                val hit = queueScroll.layoutInfo.visibleItemsInfo.firstOrNull { long.position.y >= it.offset && long.position.y < it.offset + it.size }
                                    ?: return@awaitEachGesture
                                if (order.size < 2) return@awaitEachGesture
                                dragKey = hit.key as? Long; fingerY = long.position.y; grab = long.position.y - hit.offset
                                val original = order.toList()
                                val startedWith = latestUpcoming?.queueKeys()
                                val startIndex = queueScroll.firstVisibleItemIndex
                                val startOffset = queueScroll.firstVisibleItemScrollOffset
                                var dropped = false
                                var moved = false
                                haptic.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                                // At the top or bottom edge the list scrolls by itself while the song is held there.
                                val edge = 72.dp.toPx()
                                val scroller = dragScope.launch {
                                    while (true) {
                                        val h = queueScroll.layoutInfo.viewportSize.height
                                        val step = when { fingerY < edge -> -(edge - fingerY) / 4f; fingerY > h - edge -> (fingerY - (h - edge)) / 4f; else -> 0f }
                                        if (moved && step != 0f && queueScroll.scrollBy(step) != 0f) moveUnderFinger()
                                        kotlinx.coroutines.delay(16)
                                    }
                                }
                                try {
                                    while (true) {
                                        // Initial pass: the song's own tap and the list's scrolling never see these events.
                                        val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                                        val c = e.changes.firstOrNull { it.id == down.id } ?: break
                                        if (!c.pressed) dropped = !c.isConsumed
                                        e.changes.forEach { it.consume() }
                                        if (!c.pressed && !dropped) break
                                        fingerY = c.position.y
                                        if (kotlin.math.abs(fingerY - long.position.y) > viewConfiguration.touchSlop) moved = true
                                        if (moved) moveUnderFinger()
                                        if (!c.pressed) break
                                    }
                                } finally {
                                    scroller.cancel()
                                    dragKey = null
                                    val latest = latestUpcoming
                                    val sameQueue = latest?.queueKeys() == startedWith
                                    if (!dropped || !sameQueue) {
                                        order.clear()
                                        order.addAll(if (sameQueue) original else latest.orEmpty())
                                        if (sameQueue) queueScroll.requestScrollToItem(startIndex, startOffset)
                                    } else if (order.toList() != original) {
                                        sentFrom = startedWith?.takeUnless { order.queueKeys() == it }
                                        sentAt = android.os.SystemClock.uptimeMillis()
                                        reorder?.invoke(order.toList())
                                    }
                                }
                            }
                        }), state = queueScroll, userScrollEnabled = dragKey == null) {
                            itemsIndexed(order, key = { i, it -> if (uniqueIds) it.queueId else "i$i" }) { index, item ->
                                val d = item.description
                                val song = SongSummary(d.title?.toString().orEmpty(), cleanArtist(d.subtitle?.toString()).orEmpty(), coverFor(item))
                                val playable = sentFrom == null && (canJump || (index == 0 && canNext))
                                val dragged = dragKey == item.queueId
                                Column((if (dragged) Modifier.zIndex(1f).graphicsLayer {
                                            val at = queueScroll.layoutInfo.visibleItemsInfo.firstOrNull { it.key == item.queueId }?.offset ?: 0
                                            translationY = fingerY - grab - at; scaleX = 1.03f; scaleY = 1.03f; shadowElevation = 12f
                                        } else Modifier.animateItem())
                                    .clip(rounding).background(if (dragged) ST_CARD else androidx.compose.ui.graphics.Color.Transparent)) {
                                Row(Modifier.fillMaxWidth().heightIn(min = rowHeight - 1.dp).clip(rounding)
                                    .then(if (playable) Modifier.clickable(role = Role.Button, onClickLabel = "Hopp til sang") { onJump(item) } else Modifier)
                                    .padding(vertical = 8.dp, horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Artwork(song.cover, Modifier.size(52.dp), index + 1)
                                    SongText(song, Modifier.weight(1f).padding(horizontal = 12.dp))
                                    if (playable) Icon(Icons.Rounded.PlayArrow, null, tint = ST_TEXT, modifier = Modifier.size(30.dp))
                                    // Like Spotify: hold the song anywhere to move it; the lines only show that it can be moved.
                                    if (onReorder != null && uniqueIds && order.size > 1)
                                        Icon(Icons.Rounded.DragHandle, null, tint = ST_MUTED, modifier = Modifier.padding(start = 6.dp).size(26.dp))
                                }
                                Separator()
                                }
                            }
                        }
                    }
                }
            }
            if (wide && current != null) {
                Row(Modifier.fillMaxSize().padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(gutter)) {
                    Column(Modifier.fillMaxHeight().weight(.41f), horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                            Artwork(current.cover, Modifier.aspectRatio(1f, matchHeightConstraintsFirst = true))
                        }
                        SongText(current, Modifier.fillMaxWidth(), center = true)
                        transport()
                    }
                    list(Modifier.weight(.59f))
                }
            } else {
                if (current != null) Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Artwork(current.cover, Modifier.size(56.dp))
                    SongText(current, Modifier.weight(1f).padding(start = 12.dp))
                }
                list(Modifier.weight(1f))
                if (current != null) Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) { transport() }
            }
        }
    }
}

@Composable
private fun Separator() = Spacer(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))

@Composable
internal fun EmptySongs(text: String) {
    Box(Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.Center) {
        Text(text, color = ST_MUTED, textAlign = TextAlign.Center, fontSize = 18.sp, lineHeight = 24.sp)
    }
}

private fun genreLabel(label: String) = if (label == "EDM") label else label.lowercase().replaceFirstChar { it.uppercase() }

@Composable
private fun GenreOptions(song: GenreBook.Entry, wide: Boolean, choose: (Genre?) -> Unit) {
    val choices = listOf(null) + Genre.entries
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val columns = if (maxWidth >= 536.dp) 3 else if (maxWidth >= 320.dp) 2 else 1
        LazyColumn(Modifier.fillMaxSize().selectableGroup(), contentPadding = PaddingValues(bottom = 16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)) {
            item {
                SongText(SongSummary(song.title, song.artist, null), Modifier.fillMaxWidth().padding(bottom = 6.dp))
                if (!wide) Text("Brukes neste gang sangen spilles", color = ST_MUTED, fontSize = 16.sp)
            }
            items(choices.chunked(columns)) { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    row.forEach { choice ->
                        ListChoice(choice?.let { genreLabel(it.label) } ?: "Auto",
                            choice == song.override, Modifier.weight(1f)) { choose(choice) }
                    }
                    repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
            item {
                val sources = listOfNotNull(song.apple.takeIf { it.isNotBlank() }?.let { "Apple Music · $it" },
                    song.deezer.takeIf { it.isNotBlank() }?.let { "Deezer · $it" })
                Text("Sist brukt · " + genreLabel(song.genre) + if (song.reason.isBlank()) "" else " · " + song.reason,
                    color = ST_MUTED, fontSize = 16.sp)
                sources.forEach { Text(it, color = ST_MUTED, fontSize = 16.sp) }
            }
        }
    }
}
