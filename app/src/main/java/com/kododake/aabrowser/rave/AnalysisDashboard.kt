package com.kododake.aabrowser.rave

import android.graphics.Bitmap
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.kododake.aabrowser.rave.party.SongMapEdit
import com.kododake.aabrowser.rave.party.TrainerTimeline
import kotlinx.coroutines.delay

/**
 * Analyse (Espen 2026-12-17): a full-screen workshop, separate from the normal music screen. Everything the AI does with a
 * song is seen live and corrected here; nothing of it shows on the Party screen. Tannhjul → Analyse.
 *
 * [AnalysisDesk] is what it needs from RaveActivity. Values the frame loop writes are not Compose state: read [AnalysisDesk.tick]
 * first in the composable (or draw block) that shows them.
 */
internal interface AnalysisDesk {
    /** Changes a few times a second while the dashboard is open. */
    val tick: Long
    val partyOn: Boolean
    val title: String
    val artist: String
    val cover: Bitmap?
    val playing: Boolean
    val durationMs: Long
    val genre: Genre
    /** Why that genre, and whether it is locked. */
    val genreWhy: String
    /** Every genre, most likely first. */
    val genreOrder: List<Genre>
    val part: SongPart
    val partsByAi: Boolean
    /** «Startet for N ms siden», for the next part tap. */
    val backMs: Long
    val frame: HardstyleFrame
    val listener: SongListener
    /** What the older brain says. */
    val oldPart: SongPart
    val points: List<TrainerTimeline.Pt>
    /** The whole song: what Espen has said, with the AI's guesses in the gaps. */
    val map: SongMap?
    /** The answer to the last tap. */
    val message: String?
    val songs: List<GenreBook.Entry>
    val level: PartyLevel?
    val syncMs: Int
    /** False right after opening: the tap that opened the page must not also hit a button. */
    val ready: Boolean

    fun positionMs(): Long
    /** The position in the map's own time (corrected for the measured delay). */
    fun mapPositionMs(): Long
    fun tune(part: SongPart): Float

    fun back()
    fun close()
    fun startParty()
    fun playPause()
    fun previous()
    fun next()
    fun seek(ms: Long)
    fun say(text: String?)
    fun refreshMap()
    fun mark(part: SongPart)
    fun mark(kind: String)
    fun fakeDrop()
    fun letAiChoose(on: Boolean)
    fun startedBack(ms: Long)
    fun pickGenre(g: Genre)
    fun songGenre(e: GenreBook.Entry, g: Genre?)
    fun stepTune(part: SongPart, more: Boolean): Float
    fun choose(level: PartyLevel)
    fun stepSync(dir: Int)
    /** Where Party hears the music from right now. */
    val sound: String
    val systemAudio: Boolean
    val recording: Boolean
    fun toggleSystemAudio()
    /** 60 s raw sound for the drum answer key. */
    fun record()
    /** Saves a corrected map for this song; it steers the show at once. */
    fun save(map: SongMap): Boolean
}

private enum class DeskTab(val label: String) { PARTS("Deler"), GENRE("Sjanger"), EFFECTS("Effekter"), SONGS("Sanger") }

private val CARD = RoundedCornerShape(16.dp)
private val ROUND = RoundedCornerShape(50)

internal fun partColor(p: SongPart) = when (p) {
    SongPart.INTRO -> Color(0xFF6AA5FF)
    SongPart.BUILDUP -> Color(0xFFFFB347)
    SongPart.DROP, SongPart.ANTI_CLIMAX -> Color(0xFFFF4D6D)
    SongPart.OUTRO -> Color(0xFF7A7690)
    else -> Color(0xFF8E7CFF)
}

/** Same names as on the buttons. */
internal fun partName(p: SongPart, fake: Boolean = false) = when {
    fake -> "Fake drop"
    p == SongPart.INTRO -> "Intro"
    p == SongPart.BUILDUP -> "Build-up"
    p == SongPart.DROP -> "Drop"
    p == SongPart.BREAKDOWN -> "Breakdown"
    p == SongPart.OUTRO -> "Outro"
    else -> p.label.replaceFirstChar { it.uppercase() }
}

/** 83 450 → «1:23,4». */
internal fun songTime(ms: Long): String {
    val t = ms.coerceAtLeast(0L) / 100L
    return "${t / 600}:${(t / 10 % 60).toString().padStart(2, '0')},${t % 10}"
}

@Composable
internal fun AnalysisDashboard(desk: AnalysisDesk, progress: @Composable () -> Unit) {
    BackHandler { desk.back() }
    var tab by remember { mutableStateOf(DeskTab.PARTS) }
    // A time inside the chosen part (the list is rebuilt while the AI listens, so an index would point at the wrong one).
    // null = follow the music.
    var chosen by remember(desk.title, desk.artist) { mutableStateOf<Long?>(null) }
    LaunchedEffect(desk.title, desk.artist, desk.durationMs) {
        desk.refreshMap()
        while (true) {
            delay(4_000L)
            // While one of the AI's guesses is chosen it must not be redrawn under the finger. What Espen has said stays put anyway.
            val held = chosen?.let { at -> desk.map?.let { m -> m.parts.getOrNull(m.indexAt(at)) } }
            if (desk.playing && held?.source != MapSource.AUTO) desk.refreshMap()
        }
    }
    BoxWithConstraints(
        Modifier.fillMaxSize().background(ST_BG).pointerInput(Unit) { detectTapGestures { } }
            .windowInsetsPadding(WindowInsets.displayCutout).padding(horizontal = 16.u)
    ) {
        val wide = maxWidth >= 600.dp && maxWidth > maxHeight
        Column(Modifier.fillMaxSize()) {
            Header(desk)
            if (wide) Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(16.u)) {
                Column(Modifier.weight(1f).fillMaxHeight().verticalScroll(rememberScrollState()).padding(bottom = 12.u)) {
                    LivePart(desk, chosen, progress) { chosen = it; tab = DeskTab.PARTS }
                }
                Column(Modifier.weight(1f).fillMaxHeight()) { Tabs(desk, tab, { tab = it }, chosen) { chosen = it } }
            } else {
                LivePart(desk, chosen, progress) { chosen = it; tab = DeskTab.PARTS }
                Spacer(Modifier.height(14.u))
                Tabs(desk, tab, { tab = it }, chosen) { chosen = it }
            }
        }
    }
}

@Composable
private fun Header(desk: AnalysisDesk) {
    Row(Modifier.fillMaxWidth().height(58.u), verticalAlignment = Alignment.CenterVertically) {
        IconKey(Icons.AutoMirrored.Rounded.ArrowBack, "Tilbake", desk) { desk.back() }
        // The answer to a tap shows here, so nothing below moves.
        Text(desk.message ?: "Analyse", color = ST_TEXT, fontSize = 20.us, fontWeight = FontWeight.SemiBold, maxLines = 1,
            overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f).padding(horizontal = 4.u))
        Chip("Ferdig", desk = desk) { desk.close() }
    }
}

/** Always on screen: the song, the whole song as a map, what the AI hears, and the four big buttons. */
@Composable
private fun LivePart(desk: AnalysisDesk, chosen: Long?, progress: @Composable () -> Unit, choose: (Long) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(10.u)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(52.u).clip(RoundedCornerShape(10.dp)).background(ST_CARD)) {
                desk.cover?.let { androidx.compose.foundation.Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
            }
            Column(Modifier.weight(1f).padding(horizontal = 12.u)) {
                Text(desk.title.ifBlank { "Ingen sang spilles" }, color = ST_TEXT, fontSize = 17.us, fontWeight = FontWeight.SemiBold,
                    maxLines = 1, overflow = TextOverflow.Ellipsis)
                GenreLine(desk)
            }
            IconKey(Icons.Rounded.SkipPrevious, "Forrige", desk) { desk.previous() }
            IconKey(if (desk.playing) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, if (desk.playing) "Pause" else "Spill", desk, filled = true) { desk.playPause() }
            IconKey(Icons.Rounded.SkipNext, "Neste", desk) { desk.next() }
        }
        SongMapBar(desk, chosen, choose)
        progress()
        if (!desk.partyOn) Row(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(14.u), verticalAlignment = Alignment.CenterVertically) {
            Text("AI-en hører bare når Party er på", color = ST_TEXT, fontSize = 15.us, modifier = Modifier.weight(1f))
            Chip("Slå på", on = true, desk = desk) { desk.startParty() }
        } else {
            Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(12.u)) {
                Brains(desk)
                LiveCurve(desk)
                Meters(desk)
            }
            PartKeys(desk)
        }
    }
}

@Composable
private fun GenreLine(desk: AnalysisDesk) {
    @Suppress("UNUSED_EXPRESSION") desk.tick
    val bpm = desk.frame.bpm
    Text(listOfNotNull(desk.genre.label, desk.genreWhy.ifBlank { null }, if (bpm > 0f) "${bpm.toInt()} BPM" else null).joinToString(" · "),
        color = ST_MUTED, fontSize = 14.us, maxLines = 1, overflow = TextOverflow.Ellipsis)
}

/** The whole song. Strong colour = said by Espen, faint = the AI's guess. Tap a part to correct it. */
@Composable
private fun SongMapBar(desk: AnalysisDesk, chosen: Long?, choose: (Long) -> Unit) {
    val map = desk.map
    val duration = desk.durationMs
    if (map == null || duration <= 0L) {
        Box(Modifier.fillMaxWidth().height(46.u).clip(RoundedCornerShape(8.dp)).background(ST_CARD), contentAlignment = Alignment.Center) {
            Text(if (desk.genre.hasDrops) "Lytter … delene kommer etter hvert" else "Ingen deler merket ennå", color = ST_MUTED, fontSize = 14.us)
        }
        return
    }
    val measurer = rememberTextMeasurer()
    val style = TextStyle(color = Color(0xFF0A0A0A), fontSize = 12.us, fontWeight = FontWeight.Bold)
    val current by rememberUpdatedState(map)
    Canvas(Modifier.fillMaxWidth().height(46.u).clip(RoundedCornerShape(8.dp)).background(ST_CARD).pointerInput(duration) {
        detectTapGestures { at ->
            val ms = (at.x / size.width * duration).toLong()
            current.parts.getOrNull(current.indexAt(ms))?.let { choose((it.startMs + it.endMs) / 2) }
        }
    }) {
        fun x(ms: Long) = size.width * ms / duration
        for (p in map.parts) {
            val left = x(p.startMs); val w = (x(p.endMs) - left - 1.dp.toPx()).coerceAtLeast(1f)
            val alpha = if (p.source == MapSource.AUTO) .4f else 1f
            drawRect(partColor(if (p.fake) SongPart.BUILDUP else p.part).copy(alpha = alpha), Offset(left, 0f), Size(w, size.height))
            if (p.fake) drawRect(partColor(SongPart.DROP).copy(alpha = alpha), Offset(left, 0f), Size(w, size.height * .35f))
            val text = measurer.measure(partName(p.part, p.fake), style, maxLines = 1, softWrap = false)
            if (text.size.width + 6.dp.toPx() < w) drawText(text, topLeft = Offset(left + 4.dp.toPx(), (size.height - text.size.height) / 2f))
        }
        chosen?.let { map.parts.getOrNull(map.indexAt(it)) }?.let { p ->
            drawRoundRect(ST_TEXT, Offset(x(p.startMs) + 1.dp.toPx(), 1.dp.toPx()),
                Size((x(p.endMs) - x(p.startMs) - 3.dp.toPx()).coerceAtLeast(2f), size.height - 2.dp.toPx()), CornerRadius(4.dp.toPx()), Stroke(2.5.dp.toPx()))
        }
        @Suppress("UNUSED_EXPRESSION") desk.tick
        drawRect(ST_TEXT, Offset(x(desk.mapPositionMs().coerceIn(0L, duration)) - 1.dp.toPx(), 0f), Size(2.dp.toPx(), size.height))
    }
}

@Composable
private fun Brains(desk: AnalysisDesk) {
    @Suppress("UNUSED_EXPRESSION") desk.tick
    Text("Viser ${partName(desk.part)} · lytter hører ${partName(desk.listener.part)} · gammel ${partName(desk.oldPart)}",
        color = ST_TEXT, fontSize = 13.us, maxLines = 1, overflow = TextOverflow.Ellipsis)
}

/** The last 90 seconds: deep bass (blue), the build-up model (white), and under it what the old (top) and new brain said. */
@Composable
private fun LiveCurve(desk: AnalysisDesk) {
    Canvas(Modifier.fillMaxWidth().height(72.u).padding(vertical = 6.u)) {
        @Suppress("UNUSED_EXPRESSION") desk.tick
        val now = desk.positionMs()
        val pts = desk.points
        if (now < 0L || pts.isEmpty()) return@Canvas
        val lane = 7.dp.toPx(); val curve = size.height - 2 * lane - 4.dp.toPx()
        fun x(pos: Long) = size.width * (1f - (now - pos) / 90_000f)
        fun y(v: Float) = curve - (v.coerceIn(-.2f, 1.2f) + .2f) / 1.4f * curve
        for (i in 1 until pts.size) {
            val a = pts[i - 1]; val b = pts[i]
            if (b.pos - a.pos >= 3000L || x(b.pos) < 0f) continue
            drawLine(Color(0xFF4AA3FF), Offset(x(a.pos), y(a.sub)), Offset(x(b.pos), y(b.sub)), strokeWidth = 1.5.dp.toPx())
            drawLine(Color.White, Offset(x(a.pos), y(a.pModel)), Offset(x(b.pos), y(b.pModel)), strokeWidth = 1.5.dp.toPx())
            val left = x(a.pos).coerceAtLeast(0f); val w = (x(b.pos) - left).coerceAtLeast(1f)
            drawRect(partColor(b.old), Offset(left, curve + 2.dp.toPx()), Size(w, lane))
            drawRect(partColor(b.listener), Offset(left, curve + lane + 4.dp.toPx()), Size(w, lane))
        }
    }
}

@Composable
private fun Meters(desk: AnalysisDesk) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.u)) {
        @Composable
        fun meter(label: String, color: Color, value: () -> Float) = Column(Modifier.weight(1f)) {
            Text(label, color = ST_MUTED, fontSize = 12.us, maxLines = 1, softWrap = false)
            Box(Modifier.fillMaxWidth().padding(top = 3.u).height(6.u).clip(ROUND).background(ST_LINE).drawBehind {
                @Suppress("UNUSED_EXPRESSION") desk.tick
                drawRect(color, size = Size(size.width * value().coerceIn(0f, 1f), size.height))
            })
        }
        meter("Bass", Color(0xFF4AA3FF)) { desk.frame.bass }
        meter("Kick", ST_TEXT) { desk.frame.kick }
        meter("Energi", ST_TEXT) { desk.frame.energy }
        meter("Grit", ST_TEXT) { desk.frame.grit }
        meter("Build-up", partColor(SongPart.BUILDUP)) { desk.listener.pBuildModel }
        meter("Drop", partColor(SongPart.DROP)) { desk.listener.pDrop }
    }
}

/** «Nå er det …»: switches the song part now and remembers it for the song. */
@Composable
private fun PartKeys(desk: AnalysisDesk) {
    @Suppress("UNUSED_EXPRESSION") desk.tick
    // In the last part of the song the Intro button is Outro (Espen 2026-11-06).
    val late = desk.durationMs > 0L && desk.positionMs() >= desk.durationMs * OUTRO_FROM_SHARE
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.u)) {
        listOf(if (late) SongPart.OUTRO else SongPart.INTRO, SongPart.BUILDUP, SongPart.DROP, SongPart.BREAKDOWN).forEach { p ->
            val on = desk.part == p || (p == SongPart.BREAKDOWN && desk.part == SongPart.VOCAL)
            Box(Modifier.weight(1f).height(52.u).clip(RoundedCornerShape(12.dp)).background(if (on) partColor(p) else ST_CARD)
                .clickable(role = Role.Button) { if (desk.ready) { desk.mark(p); desk.say("Lagret: nå er det ${partName(p).lowercase()}") } },
                contentAlignment = Alignment.Center) {
                Text(partName(p), color = if (on) ST_ON else ST_TEXT, fontSize = 14.us, fontWeight = FontWeight.SemiBold, maxLines = 1, softWrap = false)
            }
        }
    }
}

@Composable
private fun ColumnScope.Tabs(desk: AnalysisDesk, tab: DeskTab, select: (DeskTab) -> Unit, chosen: Long?, choose: (Long?) -> Unit) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.u)) {
        DeskTab.entries.forEach { t ->
            Box(Modifier.weight(1f).height(46.u).clip(ROUND).background(if (t == tab) ST_TEXT else ST_CARD)
                .clickable(role = Role.Tab) { if (desk.ready) select(t) }, contentAlignment = Alignment.Center) {
                Text(t.label, color = if (t == tab) ST_ON else ST_TEXT, fontSize = 15.us, fontWeight = FontWeight.SemiBold, maxLines = 1, softWrap = false)
            }
        }
    }
    Spacer(Modifier.height(10.u))
    if (tab == DeskTab.SONGS) SongsTab(desk, Modifier.fillMaxWidth().weight(1f))
    else key(tab) {
        Column(Modifier.fillMaxWidth().weight(1f).verticalScroll(rememberScrollState()).padding(bottom = 16.u), verticalArrangement = Arrangement.spacedBy(12.u)) {
            when (tab) {
                DeskTab.PARTS -> PartsTab(desk, chosen, choose)
                DeskTab.GENRE -> GenreTab(desk)
                DeskTab.EFFECTS -> EffectsTab(desk)
                DeskTab.SONGS -> Unit
            }
        }
    }
}

@Composable
private fun PartsTab(desk: AnalysisDesk, chosen: Long?, choose: (Long?) -> Unit) {
    val map = desk.map
    // Nothing chosen: the part that plays now.
    val playingNow by remember(desk) { derivedStateOf { desk.tick; desk.map?.indexAt(desk.mapPositionMs()) ?: -1 } }
    val index = if (map == null) -1 else chosen?.let { map.indexAt(it) }?.takeIf { it >= 0 } ?: playingNow
    val part = map?.parts?.getOrNull(index)
    if (map != null && part != null) PartEditor(desk, map, index, part, follow = chosen == null, choose)
    Card("Neste trykk gjelder fra") {
        listOf(0L to "Nå", 2000L to "2 s siden", 4000L to "4 s siden", 8000L to "8 s siden").forEach { (ms, label) ->
            Chip(label, desk.backMs == ms, desk = desk) { desk.startedBack(ms) }
        }
    }
    Card("Si fra") {
        Chip("Stemmer ikke", desk = desk) { desk.mark("feil_na"); desk.say("Lagret: stemmer ikke nå") }
        Chip("Fake drop nå", desk = desk) { desk.fakeDrop(); desk.say("Lagret: fake drop") }
        Chip("Ingen drop i sangen", desk = desk) { desk.mark("ingen_drop"); desk.say("Lagret: ingen drop") }
    }
    Card("Hvem velger delene mens Analyse er åpen?") {
        Chip("AI-en", desk.partsByAi, desk = desk) { desk.letAiChoose(true) }
        Chip("Bare jeg", !desk.partsByAi, desk = desk) { desk.letAiChoose(false) }
    }
    if (map != null) {
        Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD)) {
            map.parts.forEachIndexed { i, p ->
                Row(Modifier.fillMaxWidth().heightIn(min = 48.u).background(if (i == index) ST_LINE else Color.Transparent)
                    .clickable(role = Role.Button) { if (desk.ready) choose((p.startMs + p.endMs) / 2) }.padding(horizontal = 14.u),
                    verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(12.u).clip(ROUND).background(partColor(p.part)))
                    Text(partName(p.part, p.fake), color = ST_TEXT, fontSize = 15.us, fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f).padding(start = 10.u))
                    Text("${songTime(p.startMs)} – ${songTime(p.endMs)}", color = ST_MUTED, fontSize = 14.us)
                    Text(if (p.source == MapSource.AUTO) "AI" else "du", color = if (p.source == MapSource.AUTO) ST_MUTED else ST_TEXT, fontSize = 14.us,
                        textAlign = TextAlign.End, modifier = Modifier.width(34.u))
                }
            }
        }
        // «Complete» tells the app that a drop not in the map is not a drop, so it takes the whole song.
        if (!(map.complete && !map.hasAuto)) WideKey(map.parts.count { it.source == MapSource.AUTO }.let { if (it == 0) "Hele sangen stemmer" else "Hele sangen stemmer ($it fra AI-en)" }, desk) {
            if (map.coverage < .9f) desk.say("Spill hele sangen først (${(map.coverage * 100).toInt()} % hørt)")
            else if (desk.save(SongMap(map.durationMs, true, map.parts))) desk.say("Godkjent: hele sangen")
        } else Text("Hele sangen er godkjent av deg", color = ST_MUTED, fontSize = 14.us, modifier = Modifier.padding(start = 4.u))
    }
}

/** One part: what it is, where it starts and ends. Every tap is saved at once. */
@Composable
private fun PartEditor(desk: AnalysisDesk, map: SongMap, index: Int, part: MapPart, follow: Boolean, choose: (Long?) -> Unit) {
    fun apply(edit: SongMapEdit.Edit?, text: String) {
        if (edit == null) { desk.say("Går ikke lenger"); return }
        if (desk.save(edit.map)) { choose(edit.at); desk.say(text) }
    }
    Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(14.u), verticalArrangement = Arrangement.spacedBy(10.u)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(if (follow) "Delen som spiller" else "Valgt del", color = ST_MUTED, fontSize = 14.us, modifier = Modifier.weight(1f))
            if (!follow) Text("Følg musikken", color = ST_TEXT, fontSize = 14.us, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clip(ROUND).clickable(role = Role.Button) { if (desk.ready) choose(null) }.padding(horizontal = 10.u, vertical = 8.u))
        }
        Chips {
            (listOf(SongPart.INTRO, SongPart.BUILDUP, SongPart.DROP, SongPart.BREAKDOWN, SongPart.OUTRO).map { it to false } + (SongPart.DROP to true)).forEach { (p, fake) ->
                Chip(partName(p, fake), part.part == p && part.fake == fake, desk = desk) { apply(SongMapEdit.setPart(map, index, p, fake), "Lagret: ${partName(p, fake)}") }
            }
        }
        @Composable
        fun edge(label: String, at: Long, move: (Long) -> SongMapEdit.Edit?) = Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.u)) {
            Text(label, color = ST_TEXT, fontSize = 15.us, modifier = Modifier.width(44.u))
            Chip("−", desk = desk) { apply(move(at - STEP_MS), "$label flyttet") }
            Text(songTime(at), color = ST_TEXT, fontSize = 16.us, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
            Chip("+", desk = desk) { apply(move(at + STEP_MS), "$label flyttet") }
            Chip("Her", desk = desk) { apply(move(desk.mapPositionMs()), "$label satt der sangen er nå") }
        }
        edge("Start", part.startMs) { SongMapEdit.moveStart(map, index, it) }
        edge("Slutt", part.endMs) { SongMapEdit.moveEnd(map, index, it) }
        Chips {
            Chip("Hør starten", desk = desk) { choose((part.startMs + part.endMs) / 2); desk.seek((part.startMs - LEAD_IN_MS).coerceAtLeast(0L)) }
            Chip("Hør slutten", desk = desk) { choose((part.startMs + part.endMs) / 2); desk.seek((part.endMs - LEAD_IN_MS).coerceAtLeast(0L)) }
            if (part.source != MapSource.AUTO) {
                // Two taps: it can't be undone.
                var sure by remember(part.startMs, part.endMs) { mutableStateOf(false) }
                Chip(if (sure) "Trykk igjen for å slette" else "Slett", desk = desk) {
                    val rest = SongMapEdit.delete(map, index)
                    if (rest == null) desk.say("Siste del kan ikke slettes, bytt type")
                    else if (!sure) sure = true
                    else if (desk.save(rest)) { choose(null); desk.say("Slettet: AI-en velger her") }
                }
            }
        }
    }
}

@Composable
private fun GenreTab(desk: AnalysisDesk) {
    // The order stays put while the song plays, so no button moves under the finger.
    val order = remember(desk.title, desk.artist) { desk.genreOrder }
    Card("Riktig sjanger for sangen som spilles") {
        order.forEach { g -> Chip(g.label, desk.genre == g, desk = desk) { desk.pickGenre(g); desk.say("Sjanger: ${g.label}") } }
    }
}

@Composable
private fun EffectsTab(desk: AnalysisDesk) {
    Card("Akkurat nå er effektene …") {
        for ((label, kind) in listOf("For mye" to "for_mye", "For lite" to "for_lite")) Chip(label, desk = desk) {
            desk.mark(kind)
            val part = desk.part
            desk.say("${partName(part)}: ${(desk.stepTune(part, more = kind == "for_lite") * 100).toInt()} %")
        }
        Chip("Bra!", desk = desk) { desk.mark("bra"); desk.say("Lagret: bra") }
    }
    Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(14.u)) {
        Text("Styrke per del i ${desk.genre.label}", color = ST_MUTED, fontSize = 14.us)
        (listOf(SongPart.INTRO, SongPart.BUILDUP, SongPart.DROP, SongPart.BREAKDOWN, SongPart.OUTRO)).forEach { p ->
            Stepper(partName(p), "${(desk.tune(p) * 100).toInt()} %", desk, partColor(p)) { desk.stepTune(p, it > 0) }
        }
    }
    Card("Lyd: ${desk.sound}") {
        Chip("Systemlyd", desk.systemAudio, desk = desk) { desk.toggleSystemAudio() }
        Chip(if (desk.recording) "Tar opp …" else "Ta opp 60 s", desk.recording, desk = desk) { desk.record() }
    }
    Card("Nivå i Party") {
        PartyLevel.entries.forEach { l -> Chip(l.label, desk.level == l, desk = desk) { desk.choose(l) } }
    }
    Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(horizontal = 14.u, vertical = 6.u)) {
        Stepper("Lyset", "${if (desk.syncMs > 0) "+" else ""}${desk.syncMs} ms", desk) { desk.stepSync(it) }
    }
}

/** The last songs, each with its genre and why (Apple, Deezer, the sound, or «du»). Tap one to choose its genre. */
@Composable
private fun SongsTab(desk: AnalysisDesk, modifier: Modifier) {
    val songs = desk.songs
    var open by remember { mutableStateOf<String?>(null) }
    LazyColumn(modifier, contentPadding = PaddingValues(bottom = 16.u)) {
        if (songs.isEmpty()) item {
            Text("Ingen sanger ennå. Spill med Party på i minst 15 sekunder.", color = ST_MUTED, fontSize = 16.us)
        }
        items(songs, key = { it.key }) { e ->
            Column(Modifier.fillMaxWidth().clip(CARD).background(if (open == e.key) ST_CARD else Color.Transparent)) {
                Column(Modifier.fillMaxWidth().heightIn(min = 60.u)
                    .clickable(role = Role.Button) { if (desk.ready) open = if (open == e.key) null else e.key }
                    .padding(horizontal = 14.u, vertical = 8.u), verticalArrangement = Arrangement.Center) {
                    Text("${e.title} – ${e.artist}", color = ST_TEXT, fontSize = 16.us, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(genreStory(e), color = ST_MUTED, fontSize = 14.us, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                if (open == e.key) Box(Modifier.padding(start = 14.u, end = 14.u, bottom = 14.u)) {
                    Chips { (listOf<Genre?>(null) + Genre.entries).forEach { g -> Chip(g?.label ?: "Auto", e.override == g, desk = desk) { desk.songGenre(e, g) } } }
                }
            }
            Spacer(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))
        }
    }
}

/** «RAP · Apple: Hip-Hop/Rap · Deezer: Rap». The reason often is Apple's or Deezer's own genre: shown once. */
internal fun genreStory(e: GenreBook.Entry): String {
    val apple = e.apple.ifBlank { null }?.let { "Apple: $it" }
    val deezer = e.deezer.ifBlank { null }?.let { "Deezer: $it" }
    return (listOfNotNull(e.override?.let { "${it.label} (du)" } ?: e.genre, e.reason.takeIf { e.override == null && it.isNotBlank() }) +
        listOfNotNull(apple, deezer).filterNot { e.override == null && it == e.reason }).joinToString(" · ")
}

// ---- Small parts ----

@Composable
private fun Card(title: String, chips: @Composable () -> Unit) {
    Column(Modifier.fillMaxWidth().clip(CARD).background(ST_CARD).padding(14.u), verticalArrangement = Arrangement.spacedBy(10.u)) {
        Text(title, color = ST_MUTED, fontSize = 14.us)
        Chips(chips)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Chips(content: @Composable () -> Unit) =
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.u), verticalArrangement = Arrangement.spacedBy(8.u)) { content() }

@Composable
private fun Chip(label: String, on: Boolean = false, desk: AnalysisDesk, onClick: () -> Unit) = Box(
    Modifier.height(46.u).widthIn(min = 46.u).clip(ROUND).background(if (on) ST_TEXT else Color(0x1AFFFFFF))
        .clickable(role = Role.Button) { if (desk.ready) onClick() }.padding(horizontal = 16.u),
    contentAlignment = Alignment.Center
) { Text(label, color = if (on) ST_ON else ST_TEXT, fontSize = 15.us, fontWeight = FontWeight.SemiBold, maxLines = 1, softWrap = false) }

@Composable
private fun WideKey(label: String, desk: AnalysisDesk, onClick: () -> Unit) = Box(
    Modifier.fillMaxWidth().height(52.u).clip(CARD).background(ST_TEXT).clickable(role = Role.Button) { if (desk.ready) onClick() },
    contentAlignment = Alignment.Center
) { Text(label, color = ST_ON, fontSize = 16.us, fontWeight = FontWeight.SemiBold) }

@Composable
private fun Stepper(label: String, value: String, desk: AnalysisDesk, dot: Color? = null, onStep: (Int) -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 5.u), verticalAlignment = Alignment.CenterVertically) {
        if (dot != null) Box(Modifier.padding(end = 10.u).size(12.u).clip(ROUND).background(dot))
        Text(label, color = ST_TEXT, fontSize = 16.us, modifier = Modifier.weight(1f))
        Chip("−", desk = desk) { onStep(-1) }
        Text(value, color = ST_TEXT, fontSize = 15.us, textAlign = TextAlign.Center, maxLines = 1, softWrap = false, modifier = Modifier.width(78.u))
        Chip("+", desk = desk) { onStep(1) }
    }
}

@Composable
private fun IconKey(icon: ImageVector, label: String, desk: AnalysisDesk, filled: Boolean = false, onClick: () -> Unit) = Box(
    Modifier.size(46.u).clip(ROUND).background(if (filled) ST_TEXT else Color.Transparent)
        .clickable(role = Role.Button) { if (desk.ready) onClick() }, contentAlignment = Alignment.Center
) { Icon(icon, label, tint = if (filled) ST_ON else ST_TEXT, modifier = Modifier.size(26.u)) }

/** − / + on a part's start and end. */
private const val STEP_MS = 500L
/** «Hør»: begin a little before, so the change itself is heard. */
private const val LEAD_IN_MS = 4_000L
