package com.kododake.aabrowser.rave

import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import android.Manifest
import android.content.Intent
import android.content.ComponentName
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.audiofx.Visualizer
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Bundle
import android.os.SystemClock
import android.view.WindowInsets
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.BlurOn
import androidx.compose.material.icons.rounded.LinearScale
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Dashboard
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material.icons.rounded.Movie
import androidx.compose.material.icons.rounded.Insights
import androidx.compose.material.icons.rounded.Face
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.Celebration
import androidx.compose.material.icons.rounded.Album
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Subtitles
import androidx.compose.material.icons.rounded.SystemUpdate
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.QueueMusic
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import kotlinx.coroutines.delay
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.animation.core.animateDp
import androidx.compose.runtime.produceState
import androidx.compose.animation.scaleOut
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import com.kododake.aabrowser.rave.party.TrainerTimeline
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import com.kododake.aabrowser.R
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin

/**
 * Rave: viser sangen som spilles i fullskjerm, med farger fra coveret som pulserer i takt med musikken.
 */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
class RaveActivity : ComponentActivity() {

    private var title by mutableStateOf("")
    private var artist by mutableStateOf("")
    private var art by mutableStateOf<Bitmap?>(null)
    private var colors by mutableStateOf(DEFAULT_COLORS)
    private var playing by mutableStateOf(false)
    private var level by mutableFloatStateOf(0f)
    private var beat by mutableFloatStateOf(0f)
    private var hardstyleOn by mutableStateOf(false)
    // Party profile per genre (hardstyle, rap, rock, EDM, standard), detected automatically.
    private val genreDetector = GenreDetector()
    private val songPhase = HardstyleStructure()
    /** Shadow analysis: what the automatic song-part detection would say (logged in manual mode). */
    private val autoPhase = HardstyleStructure()
    /** «Lytt først»-analysen (steg 2) i skyggen: styrer ingenting, bare logges (new_part …) og måles mot fasit. */
    private val listener = SongListener()
    /** What the app would say right now (shown in the feedback panel). */
    private var autoShownPart by mutableStateOf(SongPart.INTRO)
    /** Party analysis log on the phone (step 0 of the genre plan): one CSV line per bar. */
    private val analysisLog by lazy { com.kododake.aabrowser.rave.party.AnalysisLog(java.io.File(filesDir, "rave-analyse")) }
    private val logFrame = com.kododake.aabrowser.rave.party.AnalysisLog.Frame()
    /** Raw FFT recording per song, replayed on the Mac to tune the analysis against Espen's feedback. */
    private val fftRecorder by lazy { com.kododake.aabrowser.rave.party.FftRecorder(java.io.File(filesDir, "rave-analyse/fft")) }
    private val hardSubDetector = HardSubDetector()
    private var hardSub by mutableStateOf(HardSub.RAW)
    /** Espen's corrections of the song part, remembered per song (replayed on the next play). */
    /** Style + BPM per song from the Mac's style teacher (files/style-book.json). */
    private val styleBook by lazy { com.kododake.aabrowser.rave.party.StyleBook(java.io.File(filesDir, "style-book.json")) }
    private val songMarks by lazy { com.kododake.aabrowser.rave.party.SongMarks(java.io.File(filesDir, "song-marks.json")) }
    private var songKey = ""
    /** What we remember about the parts of each song (SongMap): the map of the song that plays steers the parts. */
    private val songMaps by lazy { com.kododake.aabrowser.rave.party.SongMapBook(filesDir) }
    /** Shares the song maps with Espen's other devices (only once the Mac has connected this phone: kobling.mjs telefon). */
    private val cloudSync by lazy {
        com.kododake.aabrowser.rave.party.CloudSync(noBackupFilesDir, songMaps, { r -> runOnUiThread(r) }, presets = presetLibraryForSync)
    }
    /** Mine oppsett for delingen: lest og byttet ut på delingens tråd; skjermen oppdateres på hovedtråden. */
    /** Én skriver om gangen: delingens tråd og editoren (hovedtråden) skriver aldri over hverandre. */
    private val presetLock = Any()
    private val presetLibraryForSync = object : com.kododake.aabrowser.rave.party.CloudSync.PresetLibrary {
        override fun read(): String? = try { getSharedPreferences("rave", MODE_PRIVATE).getString(LayoutPresets.PREF_KEY, null) } catch (_: Exception) { null }
        override fun replace(expected: String?, json: String): Boolean = synchronized(presetLock) {
            if (read() != expected) return false
            val ok = try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString(LayoutPresets.PREF_KEY, json).commit() } catch (_: Exception) { false }
            if (ok) runOnUiThread { presetsChangedElsewhere(json) }
            ok
        }
    }
    /**
     * Oppsett kom fra en annen enhet (eller ble slettet der): vis det som nå er lagret (aldri [json] skrevet på nytt: Espen kan ha
     * lagret noe imens), og la en åpen editor lese lista på nytt uten å kaste det han holder på med (editor.js presetsChanged).
     */
    private fun presetsChangedElsewhere(@Suppress("UNUSED_PARAMETER") json: String) {
        val stored = try { getSharedPreferences("rave", MODE_PRIVATE).getString(LayoutPresets.PREF_KEY, null) } catch (_: Exception) { null }
        presetLibraryChanged(stored ?: return)
        presetWebView?.evaluateJavascript("window.presetsChanged&&window.presetsChanged()", null)
    }
    private val mapRecorder = SongMapRecorder()
    /**
     * Espen's «for mye» / «for lite» per genre + song part (e.g. hardstyle intro): multiplies the
     * effects at once and is saved, so it holds for every song of that genre (prefs «rave», tune_*).
     */
    private val partTune = HashMap<String, Float>()
    private fun tuneKey(g: Genre, p: SongPart) = "tune_${g.name}_${(if (p == SongPart.VOCAL) SongPart.BREAKDOWN else p).name}"
    private fun tuneOf(g: Genre, p: SongPart): Float = partTune.getOrPut(tuneKey(g, p)) {
        try { getSharedPreferences("rave", MODE_PRIVATE).getFloat(tuneKey(g, p), 1f) } catch (_: Exception) { 1f }
    }
    /** One step more (or less) for the current genre in [part]; returns the new level. */
    private fun stepTune(part: SongPart, more: Boolean): Float {
        val k = tuneKey(genre, part)
        val v = (tuneOf(genre, part) * if (more) TUNE_STEP_UP else TUNE_STEP_DOWN).coerceIn(TUNE_MIN, TUNE_MAX)
        partTune[k] = v; tuneVersion++
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putFloat(k, v).apply() } catch (_: Exception) { }
        return v
    }
    private var tuneVersion by mutableIntStateOf(0)
    /** The genre Espen picked for this song on the Analyse page (saved for the song when it ends). */
    private var handGenre: Genre? = null

    /** Every genre, most likely first: the style teacher (strongest family), Apple, Deezer, then the rest. */
    private fun genreOrder(): List<Genre> {
        val teacher = styleBook.lookup(GenreBook.key(title, artist))?.styles.orEmpty()
            .groupBy({ com.kododake.aabrowser.rave.party.StyleBook.family(it.first) }, { it.second })
            .filterKeys { it != null }.mapValues { it.value.sum() }.entries.sortedByDescending { it.value }.map { it.key!! }
        return (teacher + listOfNotNull(genreFromApple(songGenre)) + songDeezerGenres.mapNotNull { genreFromApple(it) } +
            listOf(Genre.RAP, Genre.POP, Genre.EDM, Genre.HARDSTYLE, Genre.ROCK, Genre.REGGAETON, Genre.REGGAE, Genre.STANDARD)).distinct()
    }

    /** Espen picked the genre for this song: switch now, remember it for the song. */
    private fun pickGenre(g: Genre) {
        genreDetector.lockByHand(g, SystemClock.uptimeMillis())
        genre = g
        handGenre = g
        // Remember it for the song right away if it is already in the list (otherwise when it ends).
        try { GenreBook.setOverride(this, GenreBook.key(title, artist), g); songListVersion++ } catch (_: Exception) { }
    }

    /** Analyse page: on = the app picks the song parts and Espen corrects it, off = only Espen decides (while the page is open). */
    private var autoParts by mutableStateOf(true)

    /** AI-trener (Analyse): the brains' history for the small live timeline, and «started N s ago» for the next part tap. */
    private val trainer = TrainerTimeline()
    private var trainerTick by mutableLongStateOf(0L)
    private var retroBackMs by mutableLongStateOf(0L)

    /** The song's mood from the Mac's style teacher (null = unknown → neutral motion). */
    private var songMood: com.kododake.aabrowser.rave.party.SongMood? = null

    /** The song part right now (for highlighting the correction buttons). */
    private var shownPart by mutableStateOf(SongPart.INTRO)
    private var partLabelAt by mutableLongStateOf(0L)
    private var subChangedAt by mutableLongStateOf(0L)
    private var lastStrobeAt = 0L
    /** Innstillinger → Analyse is open. The only place the analysis shows (Espen 2026-12-17); the analysis itself always runs with Party. */
    private val analysisOpen: Boolean get() = settingsPageState == SettingsPage.ANALYSIS
    /** Koko the ghost dancing in a corner now and then (Party). Off until Espen wants him. */
    private var showKoko by mutableStateOf(false)
    private var lastHeavyFlashAt = 0L
    private var strobeColorIndex = 0
    // Party camera shake, computed once per frame; only the scene (background, particles, cover)
    // moves — buttons and text stay still so they can be tapped.
    private var shakeX by mutableFloatStateOf(0f)
    private var shakeY by mutableFloatStateOf(0f)
    private var shakeRotation by mutableFloatStateOf(0f)

    private fun Modifier.sceneShake(overscan: Boolean = false): Modifier = graphicsLayer {
        if (!hardstyleOn) return@graphicsLayer
        translationX = shakeX
        translationY = shakeY + bounceY
        rotationZ = shakeRotation
        if (overscan && (translationX != 0f || translationY != 0f)) {
            val minSide = min(size.width, size.height).coerceAtLeast(1f)
            val zoom = 1f + 2f * hypot(translationX, translationY) / minSide + .02f * abs(rotationZ)
            scaleX = zoom; scaleY = zoom
        }
    }
    private var songDurationMs by mutableLongStateOf(0L)
    private var screechShake by mutableFloatStateOf(0f)
    /** How lively the current song part is (hardstyle/EDM): low in intro/breakdown/outro. */
    private var phaseLevel by mutableFloatStateOf(1f)
    private var genre by mutableStateOf(Genre.HARDSTYLE)
    private var partyProfile by mutableStateOf(vibeProfile(1f, 0f))
    /** Seconds of loud music without a recognised drop (see the missed-drop safety net). */
    private var loudNoDropS = 0f
    // ---- Festival show (FestivalShow.kt) ----
    private val beatClock = BeatClock()
    /** Beat clock at half tempo (felt tempo: rap 808s, dubstep/future bass). */
    private val halfClock = BeatClock()
    /** The teacher's top styles for this song (EDM sub-style, labels). */
    private var teacherStyles: List<Pair<String, Float>> = emptyList()
    private var edmSub by mutableStateOf<com.kododake.aabrowser.rave.party.EdmSub?>(null)
    /** Genre motion of the whole scene in px (reggae sway, reggaeton bounce) and colour warmth 0..1. */
    private var bounceY by mutableFloatStateOf(0f)
    private var warmth by mutableFloatStateOf(0f)
    private val flashBudget = FlashBudget()
    /** 0..1: the "breath in" before a drop darkens the scene (festival trick: dark, then hit). */
    private var dip by mutableFloatStateOf(0f)
    /** 0..1: the single big hit on the drop's first beat, fading out (before Espen's «Hvite blink» is multiplied in). */
    private var dropHit by mutableFloatStateOf(0f)
    /** Party-innstillinger (lysbølger, risting, strobe, hvite blink): felles tall i rave-core, 1 = som før.
     *  Lagres i SharedPreferences «rave» som «party_<nøkkel>». Leses av frame-løkken og tegningen hvert bilde. */
    private val partyFx = PartySettings()
    /** Økes ved hver endring, så panelet tegnes på nytt (selve tallene ligger i [partyFx]). */
    private var partyFxVersion by mutableIntStateOf(0)
    /** Panelet «Party-innstillinger» er åpent. */
    /** The settings sheet (gear, top left, Timetracker style); null = closed. */
    private var settingsPageState by mutableStateOf<SettingsPage?>(null)
    /** When the sheet last opened or changed page: one tap must never also hit what appears under the finger. */
    private var settingsPageAt = 0L
    private var settingsPage: SettingsPage?
        get() = settingsPageState
        set(v) {
            if (v != settingsPageState) settingsPageAt = SystemClock.uptimeMillis()
            if (v != SettingsPage.EFFECTS && v != SettingsPage.PARTY && tapMode) stopTapTest()
            // The sheet hides the «NESTE» card: after a size change, show it for a moment when the sheet closes.
            if (v == null && nextCardSizeChanged) { nextCardSizeChanged = false; nextCardPreviewUntil = SystemClock.uptimeMillis() + 5_000L }
            settingsPageState = v
        }
    /** The «NESTE» card's own size, 1 = normal (Espen 2026-12-07: − / + in Visning); the car and the phone each have one. */
    private var nextCardSizeCar by mutableFloatStateOf(1f)
    private var nextCardSizePhone by mutableFloatStateOf(1f)
    private var nextCardSizeChanged = false
    /** Until when (uptime ms) the card shows as a preview, without its countdown. */
    private var nextCardPreviewUntil by mutableLongStateOf(0L)
    /** Android Auto shows the app on its own display (the phone's own screen is the default one); car mode as a second sign. */
    private fun onCarScreen(): Boolean =
        (display?.displayId ?: android.view.Display.DEFAULT_DISPLAY) != android.view.Display.DEFAULT_DISPLAY ||
            (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_TYPE_MASK) == android.content.res.Configuration.UI_MODE_TYPE_CAR
    /** dp per card unit on this screen, with the chosen size. */
    private fun nextCardUnitHere(size: Float): Float {
        val cfg = resources.configuration
        val w = cfg.screenWidthDp.toFloat(); val h = cfg.screenHeightDp.toFloat()
        return nextCardUnit(raveScaleFor(w, h), w, h, (if (onCarScreen()) NEXT_CARD_SIZE_CAR else NEXT_CARD_SIZE_PHONE) * size)
    }
    /** One step (10 %) smaller or bigger; a step up that no longer makes the card bigger (screen full) is ignored. */
    private fun stepNextCardSize(dir: Int) {
        val car = onCarScreen()
        var now = if (car) nextCardSizeCar else nextCardSizePhone
        // Above what fits the screen nothing shows: − starts from the biggest size that still makes a difference.
        if (dir < 0) while (now - NEXT_CARD_STEP >= NEXT_CARD_MIN - 1e-3f &&
            nextCardUnitHere(now - NEXT_CARD_STEP) >= nextCardUnitHere(now) - 1e-3f) now -= NEXT_CARD_STEP
        val next = (kotlin.math.round((now + dir * NEXT_CARD_STEP) * 10f) / 10f).coerceIn(NEXT_CARD_MIN, NEXT_CARD_MAX)
        if (next == now || (dir > 0 && nextCardUnitHere(next) <= nextCardUnitHere(now) + 1e-3f)) return
        if (car) nextCardSizeCar = next else nextCardSizePhone = next
        nextCardSizeChanged = true
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putFloat(if (car) "nextCardSizeCar" else "nextCardSizePhone", next).apply() } catch (_: Exception) { }
    }
    private fun settingsReady() = SystemClock.uptimeMillis() - settingsPageAt > 350L
    // Premium layer (Party): music "breath" for the cover, colour grade per song part,
    // Written by the frame loop, read only while drawing.
    private var breath by mutableFloatStateOf(0f)
    private var grade by mutableFloatStateOf(0f)
    // The Party aura (rave-core OrbGeometry, shared with the website). NOT thread-safe: only the main thread
    // (the frame loop and the draw lambdas) touches it; the sound arrives through hardstyleAudio.readDisplay.
    private val orb = OrbGeometry()
    /** Bakgrunnslyset (partyHit, subGlow), snare-gløden og dropet-flagget, jevnet i effektløkken og lest av tegningen. */
    private val partyLight = PartyLight()
    private val orbBands = FloatArray(DISPLAY_BANDS)
    private var orbTrack = ""
    private var orbCoverKick = 0f
    /** The cover's side and corner radius in px at rest (set by ReactiveCover), and its pulse scale (set by the frame loop). */
    private var orbSidePx = 0f
    private var orbRadiusPx = 0f
    private var orbCoverScale by mutableFloatStateOf(1f)
    /** Ticks once per frame after orb.update, so the aura redraws while open/glow still glide (e.g. after pause). */
    private var orbTick by androidx.compose.runtime.mutableIntStateOf(0)
    private var lastPart = SongPart.INTRO
    /** When the current dip started (0 = none) and whether this build-up already used its dip. */
    private var dipStartedAt = 0L
    private var dipSpent = false
    /** Look inside a drop (changes every 8 bars and per drop): 0 shake, 1 spikes/ripples, 2 colours. */
    private var dropLook by mutableIntStateOf(0)
    private var flashesNow by mutableIntStateOf(0)
    /** Car sync: + fires the visuals earlier, − later (ms). Saved between sessions. */
    private var syncMs by mutableIntStateOf(0)
    private val syncTapper = SyncTapper()
    private var tapMode by mutableStateOf(false)
    private var tapCount by mutableIntStateOf(0)
    private fun stopTapTest() { tapMode = false; syncTapper.reset(); tapCount = 0 }
    /** Endrer én Party-innstilling (virker fra neste bilde); [save] = lagre nå (når fingeren slipper). */
    /** «Skarphet» on its own, so only that slider recomposes the aura (its blur is made in composition). */
    private var auraSharpShown by mutableFloatStateOf(1f)
    private fun setPartyFx(fx: PartyFx, value: Float, save: Boolean) {
        partyFx[fx] = value; partyFxVersion++
        if (fx == PartyFx.AURA_SHARP) auraSharpShown = partyFx[fx]
        if (save) try { getSharedPreferences("rave", MODE_PRIVATE).edit().putFloat("party_${fx.key}", partyFx[fx]).apply() } catch (_: Exception) { }
    }
    /** Lav / Middels / Høy: alle åtte tallene på en gang (lagres som før, «party_<key>»). */
    private fun setPartyLevel(level: PartyLevel) { PartyFx.entries.forEach { setPartyFx(it, level.value(it), save = true) } }
    private fun saveSync() { try { getSharedPreferences("rave", MODE_PRIVATE).edit().putInt("syncMs", syncMs).apply() } catch (_: Exception) { } }
    private var genreAnnouncedAt by mutableLongStateOf(0L)
    // Vibe meter (vertical slider): 0 = calm … 1 = full hardstyle/rock. In auto mode the app moves
    // it to fit the music; dragging it takes over until "Auto" is tapped. Remembered between sessions.
    /** The slider value actually used right now (glides toward the auto target or the dragged value). */
    private var vibe by mutableFloatStateOf(1f)
    /** 0 = HARD reacts as hardstyle, 1 = as rock (see [GenreDetector.rockness]). */
    private var rockness by mutableFloatStateOf(.1f)
    /**
     * Styrken følger Party-nivået ([PartySettings.strength]: Lav / Middels / Høy, Espen 2026-12-09). Glidebryteren «Nivå» per sjanger
     * er fjernet; musikkvolumet styrer fortsatt hvor sterkt det blir ([volumeGain]).
     */
    private val strength: Float get() = partyFx.strength

    /** Genre + sub-genre for labels, e.g. «HARDSTYLE · RAW», «EDM · DUBSTEP», «RAP · TRAP». */
    private fun genreLabel(): String = when (genre) {
        Genre.HARDSTYLE -> if (rockness >= .5f) "ROCK" else "HARDSTYLE · ${hardSub.label}"
        Genre.EDM -> edmSub?.let { "EDM · ${it.label}" } ?: "EDM"
        else -> {
            val fam = teacherStyles.firstOrNull { com.kododake.aabrowser.rave.party.StyleBook.family(it.first) == genre }
            fam?.let { "${genre.label} · ${it.first.substringAfter("---").uppercase()}" } ?: genre.label
        }
    }
    /** Writes the song that is ending into the genre list (only when Party analysed it ≥ 15 s). */
    private fun recordGenre() {
        val t = title; val a = artist
        if (t.isBlank() || a.isBlank() || genreDetector.secondsAnalysed < 15f) return
        val g = genreDetector.mainGenre() ?: return
        // The reason belongs to the latest change; only use it when that is the genre the song mostly got.
        val why = if (genreDetector.genre == g) genreDetector.reason.ifBlank { "lyd" } else "lyd"
        try {
            GenreBook.record(this, GenreBook.Entry(t, a, songGenre, songDeezerGenres.firstOrNull().orEmpty(),
                g.label, why, System.currentTimeMillis(), override = handGenre, durMs = songDurationMs))
            songListVersion++
        } catch (_: Exception) { }
    }
    private fun autoVibeTarget(): Float =
        if (genreDetector.provenHardstyle) 1f else genreDetector.genre.vibeTarget()
    private var volume by mutableFloatStateOf(1f)
    private var volumeReadAt = 0L
    /** The show's drop is on (set in the Party loop); Koko stomps hakken in hard drops. */
    @Volatile private var partyDropOn = false
    private var hardstyleFrame by mutableStateOf(HardstyleFrame())
    private val hardstyleAudio = HardstyleAudio()
    private var hardstyleAudioAt = 0L
    private var trackIdentity by mutableStateOf("")
    /** When a new song started (for the title intro); 0 until the first song change. */
    private var trackChangedAt by mutableLongStateOf(0L)
    private var outgoingColor = Color.Transparent
    private var incomingColor: Color? = null
    private var nextPreview: android.media.MediaDescription? by mutableStateOf(null)
    // Song change made visible (Espen 2026-12-02, as on the website): the «NESTE» card's cover flies to the big cover.
    private class CoverFlight(val bitmap: androidx.compose.ui.graphics.ImageBitmap, val from: androidx.compose.ui.geometry.Rect,
        val to: androidx.compose.ui.geometry.Rect, val fromRadius: Float, val toRadius: Float,
        /** The big cover's picture when the flight started: only a new picture waits hidden for the landing. */
        val fromArt: Bitmap?, val startedAt: Long = SystemClock.uptimeMillis())
    private var coverFlight by mutableStateOf<CoverFlight?>(null)
    private var coverFlightLanded by mutableStateOf(false)
    /** Where the big cover and the «NESTE» card's picture are on screen (root px), and their corner radii. */
    private var coverRectInRoot: androidx.compose.ui.geometry.Rect? = null
    private var coverRadiusPx = 0f
    private var nextCardRect: androidx.compose.ui.geometry.Rect? = null
    private var nextCardRadiusPx = 0f
    private var nextCardBitmap: Bitmap? = null
    /** The song the «NESTE» card announced (kept while the card leaves; the queue moves on before the new song's metadata). */
    private var announced: android.media.MediaDescription? = null
    /** When the «NESTE» card was last on screen (uptime ms): the position resets a moment before the new song's metadata. */
    private var nextCardShownAt = 0L
    /** Spotify often sends a new song's title a moment before its picture: the song we keep the old picture for. */
    private var artWaitFor: String? = null
    private val artWaitHandler = android.os.Handler(android.os.Looper.getMainLooper())
    /** No picture came within [ART_WAIT_MS]: the song really has none, show the placeholder (softly). */
    private val artGiveUp = Runnable {
        if (isDestroyed || artWaitFor == null || artWaitFor != trackIdentity) return@Runnable
        artWaitFor = null
        if (art != null) updateCover(null)
    }
    private var queue by mutableStateOf<List<android.media.session.MediaSession.QueueItem>>(emptyList())
    private var queueIndex by mutableIntStateOf(-1)
    private var queueActions by mutableLongStateOf(0L)
    private var currentMediaId: String? = null

    private fun refreshNextPreview() {
        queueActions = lastState?.actions ?: 0L
        queueIndex = activeIndex(queue, lastState?.activeQueueItemId, currentMediaId, { it.queueId }, { it.description.mediaId })
        nextPreview = if (queueIndex >= 0) queue.getOrNull(queueIndex + 1)?.description else null
        nextPreview?.let(::fetchNextCover)   // ready long before the card shows (8 s before the end)
    }

    /** Pictures for the «NESTE» card, per song (the last few), fetched as soon as the next song is known. */
    private val nextCovers = androidx.compose.runtime.mutableStateMapOf<String, Bitmap>()
    private val nextCoverOrder = ArrayDeque<String>()
    /** When each song's picture was last tried (uptime ms): a song without one is not asked again every second. */
    private val nextCoverTried = HashMap<String, Long>()
    private fun coverKey(d: android.media.MediaDescription) = d.mediaId ?: "${d.title}|${d.subtitle}"

    private fun fetchNextCover(d: android.media.MediaDescription) {
        val key = coverKey(d)
        if (d.iconBitmap != null || nextCovers.containsKey(key)) return
        val now = SystemClock.uptimeMillis()
        if (nextCoverTried[key]?.let { now - it < 60_000L } == true) return
        nextCoverTried.entries.removeAll { now - it.value >= 60_000L }
        nextCoverTried[key] = now
        val uri = d.iconUri; val songTitle = d.title?.toString().orEmpty(); val songArtist = d.subtitle?.toString().orEmpty()
        lifecycleScope.launch {
            val (picture, from) = withContext(Dispatchers.IO) { loadNextCover(uri, songTitle, songArtist) }
            android.util.Log.d("Rave", "NESTE-cover «$songTitle»: $from")
            if (picture == null) return@launch
            nextCovers[key] = picture
            nextCoverOrder.remove(key)
            nextCoverOrder.addLast(key)
            while (nextCoverOrder.size > 3) nextCovers.remove(nextCoverOrder.removeFirst())
        }
    }

    /**
     * The next song's picture, off the main thread. Spotify's queue only gives its own content address
     * (content://com.spotify.mobile.android.mediaapi/spotify:image:<id>), which other apps may not read; the
     * same picture is public at i.scdn.co. Then the address itself, and last Apple Music (exact song only).
     */
    private fun loadNextCover(uri: android.net.Uri?, songTitle: String, songArtist: String): Pair<Bitmap?, String> {
        spotifyImageUrl(uri)?.let { url -> decodeCover(SpotifyVideoLookup.download(url))?.let { return it to "Spotify" } }
        when (uri?.scheme) {
            "https" -> decodeCover(SpotifyVideoLookup.download(uri.toString()))?.let { return it to "adressen" }
            "content", "android.resource" -> decodeCover(runCatching { contentResolver.openInputStream(uri)?.use { it.readBytes() } }.getOrNull())
                ?.let { return it to "appens bilde" }
        }
        if (songTitle.isNotBlank() && songArtist.isNotBlank())
            SpotifyVideoLookup.artworkFor(songTitle, songArtist)?.let { decodeCover(SpotifyVideoLookup.download(it)) }?.let { return it to "Apple Music" }
        return null to "ingen (noten)"
    }

    /** Spotify's picture id in its content address, as the public image address. */
    private fun spotifyImageUrl(uri: android.net.Uri?): String? {
        val id = android.net.Uri.decode(uri?.toString() ?: return null).substringAfter("spotify:image:", "")
            .substringBefore('?').substringBefore('/')
        return if (id.matches(Regex("[0-9a-f]{16,64}"))) "https://i.scdn.co/image/$id" else null
    }

    /** Decodes a picture, scaled down to at most ~700 px (it can fly up to the big cover). */
    private fun decodeCover(bytes: ByteArray?, target: Int = 700): Bitmap? {
        if (bytes == null || bytes.isEmpty()) return null
        val bounds = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= target && bounds.outHeight / (sample * 2) >= target) sample *= 2
        return android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample })
    }
    /** True when no title intro is running (first start, or the last one finished). */
    private fun introDone() = trackChangedAt == 0L || SystemClock.uptimeMillis() - trackChangedAt > 900L
    /** Heavily blurred copy of the cover for the background, made once per song. */
    private var blurredArt by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    private var outgoingBlurredArt by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    private var blurredArtChangedAt by mutableLongStateOf(0L)
    private var coverJob: Job? = null

    private fun swapBlurredArt(next: androidx.compose.ui.graphics.ImageBitmap?) {
        if (blurredArt === next) return
        outgoingBlurredArt = blurredArt
        blurredArt = next
        blurredArtChangedAt = SystemClock.uptimeMillis()
    }

    // A newer cover cancels delivery of the previous palette and background together.
    private fun updateCover(src: Bitmap?) {
        coverJob?.cancel()
        art = src
        if (src == null) {
            colors = DEFAULT_COLORS
            swapBlurredArt(null)
            return
        }
        coverJob = lifecycleScope.launch {
            val (palette, background) = withContext(Dispatchers.Default) { prepareCover(src) }
            colors = palette
            swapBlurredArt(background)
        }
    }

    private var controls by mutableStateOf(RaveControls())
    private fun buttonInteraction() { controls = controls.button(SystemClock.elapsedRealtime()) }
    private fun setHardstyle() {
        if (hardstyleOn) newMapPlay()   // Party off: keep what was heard
        hardstyleOn = !hardstyleOn
        stopTapTest()
        hardstyleAudio.reset()
        hardstyleFrame = HardstyleFrame()
        val wasMic = micMode
        stopAudioCapture()
        if (foreground && playing) {
            startVisualizer()
            if (wasMic) startMic()
        }
    }

    /**
     * «Modus» = the website's layout picker (web/src/settings.ts LANDSCAPE_LAYOUTS). Each one lays the
     * car screen out as on the website, and choosing it switches on/off what the website's
     * LAYOUT_PRESETS do; Tekst/Video can be changed afterwards as usual. Saved.
     */
    private var raveMode by mutableStateOf(RaveMode.STANDARD)

    /** «Mine oppsett»: the active layout of your own (null = the normal layout). See LayoutPresets.kt. */
    private var layoutPreset by mutableStateOf<LayoutPreset?>(null)
    private var modeBeforePreset: RaveMode? = null
    private fun portraitNow() = resources.configuration.screenWidthDp < resources.configuration.screenHeightDp
    private fun selectedPresetMode(preset: LayoutPreset) =
        LayoutPresets.modeFor(if (portraitNow()) preset.portrait.base else preset.landscape.base, portraitNow())
    /** The editor page while it is open (to hand it an imported file). */
    private var presetWebView: android.webkit.WebView? = null
    /** What the editor starts a new layout from; set on the main thread when the page opens. */
    @Volatile private var presetConfig = "{}"
    private val presetHost by lazy {
        PresetHost(
            configJson = { presetConfig },
            readLibrary = { try { getSharedPreferences("rave", MODE_PRIVATE).getString(LayoutPresets.PREF_KEY, null) } catch (_: Exception) { null } },
            onSave = ::savePresetLibrary,
            onPick = { try { pickPreset.launch(arrayOf("application/json", "text/plain", "application/octet-stream")) } catch (_: Exception) { } },
            onShare = ::sharePreset,
            post = { runOnUiThread(it) },
        )
    }
    /** Android's «may Rave hear the phone's sound?» answer → start the system sound source. */
    private val askSystemAudio = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { r ->
        val data = r.data
        if (r.resultCode == RESULT_OK && data != null) {
            try {
                SystemAudioService.start(this, r.resultCode, data)
            } catch (e: RuntimeException) {
                android.util.Log.w("RaveGenre", "systemlyd: kunne ikke starte", e)
                rememberSystemAudio(false)
            }
        } else rememberSystemAudio(false)
    }
    /** Party hears the phone's own sound (Spotify) when allowed; the Visualizer and the microphone are backups. */
    private var systemAudioOn = false
    /** The system sound is what Party hears right now (running and not silent). */
    private var sysMode by mutableStateOf(false)
    private fun requestSystemAudio() {
        askedSystemAudio = true
        try {
            val pm = getSystemService(android.media.projection.MediaProjectionManager::class.java)
            askSystemAudio.launch(pm.createScreenCaptureIntent(android.media.projection.MediaProjectionConfig.createConfigForDefaultDisplay()))
        } catch (e: Exception) {
            android.util.Log.w("RaveGenre", "systemlyd: kan ikke spørre", e)
            rememberSystemAudio(false)
        }
    }
    private fun setSystemAudio(on: Boolean) {
        rememberSystemAudio(on)
        if (on) { if (!SystemAudioService.running) requestSystemAudio() } else SystemAudioService.stop(this)
    }
    private fun rememberSystemAudio(on: Boolean) {
        systemAudioOn = on
        getSharedPreferences("rave", MODE_PRIVATE).edit().putBoolean("systemAudio", on).apply()
    }
    private val pickPreset = registerForActivityResult(androidx.activity.result.contract.ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@registerForActivityResult
        // Same limit as the website (64 KB); anything bigger is handed over empty, so the editor says it can't read it.
        val text = try {
            contentResolver.openInputStream(uri)?.use { s -> s.readNBytes(65_537).takeIf { it.size <= 65_536 }?.toString(Charsets.UTF_8) }
        } catch (_: Exception) { null } ?: ""
        presetWebView?.evaluateJavascript("window.importPreset(${org.json.JSONObject.quote(text)})", null)
    }
    /** The editor saved its library: keep it, and switch to the layout's «Modus» when a layout is (re)chosen. */
    private fun savePresetLibrary(json: String) {
        synchronized(presetLock) { try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString(LayoutPresets.PREF_KEY, json).apply() } catch (_: Exception) { } }
        presetLibraryChanged(json)
    }
    /** Biblioteket er endret (her eller fra delingen): aktivt oppsett, «Modus», og innstillingene ved et nytt aktivt oppsett. */
    private fun presetLibraryChanged(json: String) {
        val now = LayoutPresets.parseActive(json)
        // Oppsett v2: et oppsett som tas i bruk, kopierer innstillingene sine inn én gang (som nettsiden, App.tsx);
        // etter at oppsettets «Modus» er valgt, så oppsettet vinner over modusens tekst/video-valg.
        val lookToApply = try {
            val prefs = getSharedPreferences("rave", MODE_PRIVATE)
            val before = if (prefs.contains(LayoutPresets.APPLIED_KEY)) prefs.getString(LayoutPresets.APPLIED_KEY, "") else null
            val id = now?.id ?: ""
            if (before != id) prefs.edit().putString(LayoutPresets.APPLIED_KEY, id).apply()
            now?.look?.takeIf { before != id && before != null }
        } catch (_: Exception) { null }
        val wasPresetActive = layoutPreset != null
        if (layoutPreset == null && now != null) {
            modeBeforePreset = raveMode
            getSharedPreferences("rave", MODE_PRIVATE).edit().putString("modeBeforePreset", raveMode.name).apply()
        }
        layoutPreset = now
        val target = now?.let(::selectedPresetMode) ?: if (layoutPreset == null && wasPresetActive) modeBeforePreset ?: RaveMode.STANDARD else null
        if (target != null && target != raveMode) selectMode(target)
        if (now == null) modeBeforePreset = null
        lookToApply?.let(::applyLook)
    }
    /** Innstillingene et oppsett husker, tatt i bruk (og lagret, som om de var valgt her). */
    private fun applyLook(look: PresetLook) {
        look.lyricsStyle?.let { id -> LyricsStyle.entries.firstOrNull { it.name.lowercase() == id }?.let { lyricsStyle = it } }
        look.lyricsGlass?.let { lyricsGlass = it }
        look.showLyrics?.let { showLyrics = it }
        look.videoOn?.let { if (it != videoOn) { videoOn = it; videoPlaying = false } }
        look.dim?.let { dimPct = it.coerceIn(0, 100) }
        saveLyricsPrefs()
        look.koko?.let { showKoko = it; try { getSharedPreferences("rave", MODE_PRIVATE).edit().putBoolean("koko", it).apply() } catch (_: Exception) { } }
        // Har oppsettet Party-effekter, gjelder de alle (de som mangler, blir standard), som på nettsiden.
        look.partyFx?.let { fx -> PartyFx.entries.forEach { setPartyFx(it, it.clamp(fx[it.key] ?: it.default), save = true) } }
        upgradePartyLevel()
    }
    /** Et nivå lagret med de gamle, sterkere tallene (før 2026-12-09) får de nye tallene for samme nivå. */
    private fun upgradePartyLevel() { PartyLevel.upgrade { partyFx[it] }?.let { setPartyLevel(it) } }
    private fun currentLook() = PresetLook(lyricsStyle.name.lowercase(), lyricsGlass, showLyrics, videoOn, dimPct, showKoko,
        PartyFx.entries.associate { it.key to partyFx[it] })
    private fun readPresetLibrary(): org.json.JSONObject = try {
        org.json.JSONObject(getSharedPreferences("rave", MODE_PRIVATE).getString(LayoutPresets.PREF_KEY, null) ?: "{}")
    } catch (_: Exception) { org.json.JSONObject() }.also { if (it.optJSONArray("items") == null) it.put("items", org.json.JSONArray()) }
    /** «Lagre i oppsettet»: det aktive oppsettet får innstillingene slik de er nå. */
    private fun saveLookToActive(): Boolean {
        val lib = readPresetLibrary(); val items = lib.getJSONArray("items"); val active = lib.optString("active")
        for (i in 0 until items.length()) {
            val item = items.optJSONObject(i) ?: continue
            if (item.optString("id") != active) continue
            item.optJSONObject("preset")?.put("look", currentLook().toJson()) ?: return false
            savePresetLibrary(lib.toString()); return true
        }
        return false
    }
    /** «Lagre som nytt oppsett»: kopi av det aktive oppsettet (eller av vanlig visning), med innstillingene nå. Blir aktivt. */
    private fun saveAsNewPreset(): String {
        val lib = readPresetLibrary(); val items = lib.getJSONArray("items"); val active = lib.optString("active")
        val names = (0 until items.length()).mapNotNull { items.optJSONObject(it)?.optJSONObject("preset")?.optString("name") }.toSet()
        var n = 1; var name = "Mitt oppsett"
        while (name in names) name = "Mitt oppsett (${++n})"
        val current = (0 until items.length()).mapNotNull { items.optJSONObject(it) }.firstOrNull { it.optString("id") == active }?.optJSONObject("preset")
        fun variant(base: String) = org.json.JSONObject().put("base", base).put("cover", 100).put("title", 100).put("lyrics", lyricsScale)
            .put("clock", 100).put("split", 50).put("corner", if (clockPlace == ClockPlace.TOP_RIGHT) "tr" else "tl")
            .put("showClock", clockPlace != ClockPlace.OFF)
        val preset = (current?.let { org.json.JSONObject(it.toString()) } ?: org.json.JSONObject().put("version", 1)
            .put("portrait", variant(if (raveMode == RaveMode.CINEMA) "cinema" else "original")).put("landscape", variant(LayoutPresets.idOf(raveMode))))
            .put("name", name).put("look", currentLook().toJson())
        val id = java.util.UUID.randomUUID().toString()
        items.put(org.json.JSONObject().put("id", id).put("preset", preset))
        lib.put("active", id)
        // Innstillingene er allerede slik: ingenting å kopiere.
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString(LayoutPresets.APPLIED_KEY, id).apply() } catch (_: Exception) { }
        savePresetLibrary(lib.toString())
        return name
    }
    private var presetSaved by mutableStateOf<String?>(null)
    private fun sharePreset(json: String) {
        try {
            val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain")
                .putExtra(android.content.Intent.EXTRA_TEXT, json)
            startActivity(android.content.Intent.createChooser(send, "Del oppsett"))
        } catch (_: Exception) { }
    }
    private fun selectMode(mode: RaveMode) {
        val was = raveMode
        raveMode = mode
        applyPreset(mode)
        // Party-scene switches Party on, and leaving it switches Party off. Between the other layouts Party stays
        // as it is (it has its own switch in the settings sheet since 2026-11-26).
        if (mode == RaveMode.PARTY && !hardstyleOn) setHardstyle()
        else if (was == RaveMode.PARTY && mode != RaveMode.PARTY && hardstyleOn) setHardstyle()
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString("mode", mode.name).apply() } catch (_: Exception) { }
    }
    /** The website's LAYOUT_PRESETS: cinema = video + lyrics on, no glass; lyrics = lyrics on; party = video off. */
    private fun applyPreset(mode: RaveMode) {
        when (mode) {
            RaveMode.STANDARD -> Unit
            RaveMode.LYRICS -> showLyrics = true
            RaveMode.CINEMA -> {
                videoOn = true; showLyrics = true
                if (lyricsGlass) { lyricsGlass = false; saveLyricsPrefs() }
            }
            RaveMode.PARTY -> videoOn = false
        }
        videoPlaying = false
        if (showLyrics) pos = positionMs()
    }
    private var reactive by mutableStateOf(false)
    private var hasAccess by mutableStateOf(true)

    // Backup sound source: with Android Auto over USB the Visualizer only hears silence, so Party
    // falls back to the phone's microphone (the music is loud in the car).
    private var micSource: MicFftSource? = null
    private var micMode by mutableStateOf(false)
    @Volatile private var lastVisualizerSoundAt = 0L
    private var micRetryAt = 0L

    /** Same handling for sound from the Visualizer and from the microphone. */
    private fun handleFft(fft: ByteArray, sampleRateHz: Int) {
        if (!playing) return
        if (hardstyleOn) {
            hardstyleAudioAt = SystemClock.uptimeMillis()
            hardstyleFrame = hardstyleAudio.accept(fft, sampleRateHz, hardstyleAudioAt)
            if (playing) fftRecorder.record(fft, sampleRateHz, hardstyleAudioAt, positionMs())
        } else onFft(fft)
    }

    private fun startMic() {
        if (micSource?.isRunning == true) return
        val src = MicFftSource(this, if (hardstyleOn) 2048 else 512) { fft, rate -> if (micMode && !sysMode) handleFft(fft, rate) }
        if (src.start()) { micSource = src; micMode = true; reactive = true; hardstyleAudio.reset(); hardstyleAudio.setBassCutInput(src.bassCut); newMapSource() }
    }

    private fun stopMic() {
        val was = micMode
        micSource?.stop(); micSource = null; micMode = false; hardstyleAudio.setBassCutInput(false)
        if (was) newMapSource()
    }

    // Sangtekst
    private var showLyrics by mutableStateOf(true)  // Tekst er på som standard
    private var lyrics by mutableStateOf<List<LyricLine>>(emptyList())
    /** Where the word timing came from (shown in the analysis panel). */
    private var lyricsTiming by mutableStateOf<LyricsTiming?>(null)
    /** Song facts from Deezer (beat BPM, loudness, year) and the Apple genre — for the analysis panel. */
    private var songFacts by mutableStateOf<DeezerLookup.TrackFacts?>(null)
    private var songGenre by mutableStateOf("")
    /** Deezer's album genres for the song (e.g. "Rap/Hip Hop") — second opinion, for the genre list. */
    private var songDeezerGenres by mutableStateOf(emptyList<String>())
    private val spotifySession by lazy { SpotifySession.shared(applicationContext) }
    private var musicOpen by mutableStateOf(false)
    private var playlistOrigin by mutableStateOf<PlaylistOrigin?>(null)
    private var songListVersion by mutableIntStateOf(0)
    /** Song singing speed (syllables per second while singing), from the word timing. */
    private var vocalSylPerSec by mutableFloatStateOf(0f)
    /** Lyrics sync for the car: + shows the words later, − earlier (ms). Separate from the beat «Synk». */
    private var lyricsOffsetMs by mutableIntStateOf(0)
    private var autoLyricsOffsetMs by mutableIntStateOf(0)
    private val vocalStartAligner = VocalStartAligner()
    private fun stepLyricsOffset(dir: Int) {
        lyricsOffsetMs = (lyricsOffsetMs + dir * LYRICS_OFFSET_STEP_MS).coerceIn(-LYRICS_OFFSET_LIMIT_MS, LYRICS_OFFSET_LIMIT_MS)
        vocalStartAligner.reset(); autoLyricsOffsetMs = 0
        showLyricsToast("Tekst-synk ${if (lyricsOffsetMs > 0) "+" else ""}$lyricsOffsetMs ms")
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putInt("lyricsOffsetMs", lyricsOffsetMs).apply() } catch (_: Exception) { }
    }
    private var plainLyrics by mutableStateOf<String?>(null)
    private var lyricsState by mutableStateOf("")
    private var pos by mutableLongStateOf(0L)
    private fun heardLyricsMs() = pos - lyricsOffsetMs - autoLyricsOffsetMs
    private val textWindow by androidx.compose.runtime.derivedStateOf { standardLyricWindow(lyrics, lyricsTiming) }
    private val standardTextReady by androidx.compose.runtime.derivedStateOf {
        lyricsState == "ok" && if (lyrics.isEmpty()) !plainLyrics.isNullOrBlank()
        else heardLyricsMs() in textWindow
    }
    private val firstSungLine by androidx.compose.runtime.derivedStateOf {
        lyrics.firstOrNull { it.words.isNotEmpty() && !it.text.trimStart().startsWith("[") }
    }
    private var pausedPosition by mutableLongStateOf(0L)
    // Wake the countdown on session updates without making audio-thread reads observe Compose state.
    private var playbackRevision by mutableIntStateOf(0)
    @Volatile private var lastState: PlaybackState? = null
        set(value) {
            field = value
            playbackRevision++
            if (value?.state != PlaybackState.STATE_PLAYING) {
                pausedPosition = (value?.position ?: 0L).coerceAtLeast(0L)
                pos = pausedPosition
            }
        }
    private var lyricsKey = ""
    private var detailsJob: Job? = null
    /** Chosen lyrics style (swipe the lyrics to change) and glass box vs. open text (double-tap). */
    private var lyricsStyle by mutableStateOf(LyricsStyle.SCROLL)
    private var lyricsGlass by mutableStateOf(true)
    /** Tekststørrelse i % (80–150), som nettsidens «Tekststørrelse». Mine oppsett bestemmer den selv når et oppsett er aktivt. */
    private var lyricsScale by mutableIntStateOf(100)
    /** Mørkere bakgrunn i % (0–100, 50 = slik det alltid har vært), som nettsidens «Mørkere bakgrunn». */
    private var dimPct by mutableIntStateOf(50)
    /** Coverstørrelse i % (100–160), Espen 2026-12-14: «føles så lite ut i bilen». Mine oppsett bestemmer selv når et oppsett er aktivt. */
    private var coverPct by mutableIntStateOf(100)
    /** Tidslinjen (hvor langt sangen har kommet, trykk/dra for å hoppe) vises sammen med ⏮ ⏯ ⏭. Visning → «Tidslinje». */
    private var progressOn by mutableStateOf(true)
    private val dimF get() = dimPct / 50f
    private var lyricsToast by mutableStateOf<String?>(null)
    private var lyricsToastAt by mutableLongStateOf(0L)
    /** Bass/kick level for the «Bass-puls» style; set from the screen, which knows the Party frame. */
    private var lyricsPulse: () -> Float = { beat }

    private fun showLyricsToast(text: String) { lyricsToast = text; lyricsToastAt = SystemClock.uptimeMillis() }

    private fun stepLyricsStyle(dir: Int) {
        val all = LyricsStyle.entries
        lyricsStyle = all[(lyricsStyle.ordinal + dir + all.size) % all.size]
        showLyricsToast(lyricsStyle.label)
        saveLyricsPrefs()
    }

    /** Song whose «no lyrics found» message has been hidden (after 3 s or by a double-tap). */
    private var noLyricsHiddenFor by mutableStateOf("")

    private fun toggleLyricsGlass() {
        if (lyricsState == "none") noLyricsHiddenFor = lyricsKey
        lyricsGlass = !lyricsGlass
        showLyricsToast(if (lyricsGlass) "Frostet glass" else "Åpen, uten boks")
        saveLyricsPrefs()
    }

    private fun saveLyricsPrefs() {
        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString("lyricsStyle", lyricsStyle.name).putBoolean("lyricsGlass", lyricsGlass)
            .putInt("lyricsScale", lyricsScale).putInt("dim", dimPct).putInt("coverPct", coverPct).putBoolean("progressOn", progressOn).apply() } catch (_: Exception) { }
    }

    // Musikkvideo
    private var videoClips by mutableStateOf<List<SpotifyVideoLookup.VideoClip>>(emptyList())
    private var videoIndex by mutableIntStateOf(0)
    private val videoId: String? get() = videoClips.getOrNull(videoIndex)?.url
    private var videoOn by mutableStateOf(true)
    /** Where the clock stands (Espen 2026-12-07: all places to choose in Visning). «Mine oppsett» decides it when active. */
    private var clockPlace by mutableStateOf(ClockPlace.OFF)
    /** Landscape? The one answer for the layout, «Mine oppsett» and the clock (the screen, not a padded box). */
    private fun wideScreen(cfg: android.content.res.Configuration) = cfg.screenWidthDp > cfg.screenHeightDp
    /** Liten / Medium / Stor (Espen 2026-12-07: the small one was too small). */
    private var clockSize by mutableStateOf(ClockSize.MEDIUM)
    /** The clock's size: the chosen one, and a little bigger in the car (Android Auto: 24 dp for glanceable text). */
    @Composable
    private fun clockCarF() = clockSize.factor * if (LocalCarScreen.current) 1.2f else 1f
    private var videoPlaying by mutableStateOf(false)
    private var albumName by mutableStateOf("")
    @Volatile private var videoRequest = 0L
    @Volatile private var videoKey = ""
    private val videoFailed = HashSet<String>()
    // Finished lookups per song, so coming back to Rave does not search everything again.
    private val videoCache = object : LinkedHashMap<String, List<SpotifyVideoLookup.VideoClip>>() {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, List<SpotifyVideoLookup.VideoClip>>?) = size > 30
    }
    private var foreground by mutableStateOf(false)

    private var msm: MediaSessionManager? = null
    private var controller: MediaController? = null
    private var visualizer: Visualizer? = null

    private var maxEnergy = 1f
    private var avgEnergy = 0f
    private var lastBeatAt = 0L

    private val listenerComponent by lazy { ComponentName(this, NowPlayingListener::class.java) }

    private val sessionsListener = MediaSessionManager.OnActiveSessionsChangedListener { list ->
        if (foreground) pickController(list ?: emptyList())
    }

    private val mediaCallback = object : MediaController.Callback() {
        override fun onQueueChanged(items: MutableList<android.media.session.MediaSession.QueueItem>?) {
            queue = items.orEmpty()
            refreshNextPreview()
        }
        override fun onMetadataChanged(metadata: MediaMetadata?) {
            updateMeta(metadata)
            refreshNextPreview()
        }
        override fun onPlaybackStateChanged(state: PlaybackState?) {
            lastState = state
            refreshNextPreview()
            playing = state?.state == PlaybackState.STATE_PLAYING
        }
        override fun onSessionDestroyed() {
            // The manager can still list the dying session until its next change callback.
            val expired = controller?.sessionToken
            pickController(safeSessions().filterNot { it.sessionToken == expired })
        }
    }

    // A browser link can return to an existing session, never authorize one.
    private fun openMusicLink(intent: Intent) {
        if (intent.action != Intent.ACTION_VIEW || intent.dataString != MUSIC_LINK || onCarScreen()) return
        lifecycleScope.launch {
            spotifySession.restore()
            if (spotifySession.connection.value == true && !onCarScreen()) musicOpen = true
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        openMusicLink(intent)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        // The shared Party core (rave-core) logs through RaveLog; here it goes to logcat as before.
        RaveLog.sink = { tag, message -> android.util.Log.d(tag, message) }
        super.onCreate(savedInstanceState)
        if (savedInstanceState == null) openMusicLink(intent)
        YouTubeLookup.init(applicationContext)
        songMaps.preload()
        songMaps.onChange = { mine -> cloudSync.changed(mine) }
        // Open the video store off the main thread (disk + database work), so the first clip does not stutter.
        val app = applicationContext
        lifecycleScope.launch(Dispatchers.IO) { RaveVideoCache.warmUp(app) }
        // Skjermen skal aldri slukke mens Rave vises (gjelder bare mens vinduet er synlig).
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        // A new key: the old «autoParts» was off by default, and opening the page must not stop the AI.
        autoParts = try { getSharedPreferences("rave", MODE_PRIVATE).getBoolean("partsByAi", true) } catch (_: Exception) { true }
        systemAudioOn = try { getSharedPreferences("rave", MODE_PRIVATE).getBoolean("systemAudio", false) } catch (_: Exception) { false }
        showKoko = try { getSharedPreferences("rave", MODE_PRIVATE).getBoolean("koko", false) } catch (_: Exception) { false }
        syncMs = try { getSharedPreferences("rave", MODE_PRIVATE).getInt("syncMs", 0) } catch (_: Exception) { 0 }
            .coerceIn(-SYNC_LIMIT_MS, SYNC_LIMIT_MS)
        try {
            val prefs = getSharedPreferences("rave", MODE_PRIVATE)
            PartyFx.entries.forEach { partyFx[it] = prefs.getFloat("party_${it.key}", it.default) }
            upgradePartyLevel()
            auraSharpShown = partyFx.auraSharp
        } catch (_: Exception) { partyFx.reset() }
        try {
            val prefs = getSharedPreferences("rave", MODE_PRIVATE)
            lyricsStyle = LyricsStyle.entries.firstOrNull { it.name == prefs.getString("lyricsStyle", null) } ?: LyricsStyle.SCROLL
            lyricsGlass = prefs.getBoolean("lyricsGlass", true)
            lyricsScale = prefs.getInt("lyricsScale", 100).coerceIn(LYRICS_SCALE_MIN, LYRICS_SCALE_MAX)
            dimPct = prefs.getInt("dim", 50).coerceIn(0, 100)
            coverPct = prefs.getInt("coverPct", 100).coerceIn(COVER_PCT_MIN, COVER_PCT_MAX)
            progressOn = prefs.getBoolean("progressOn", true)
            lyricsOffsetMs = prefs.getInt("lyricsOffsetMs", 0).coerceIn(-LYRICS_OFFSET_LIMIT_MS, LYRICS_OFFSET_LIMIT_MS)
            nextCardSizeCar = prefs.getFloat("nextCardSizeCar", 1f).coerceIn(NEXT_CARD_MIN, NEXT_CARD_MAX)
            nextCardSizePhone = prefs.getFloat("nextCardSizePhone", 1f).coerceIn(NEXT_CARD_MIN, NEXT_CARD_MAX)
        } catch (_: Exception) { }
        // Last chosen «Modus» and Tekst/Video as they were left (as the website keeps its settings; none saved:
        // Standard with both on, as before). Party is set before onStart starts the analysis.
        try {
            val prefs = getSharedPreferences("rave", MODE_PRIVATE)
            RaveMode.entries.firstOrNull { it.name == prefs.getString("mode", null) }?.let { raveMode = it; hardstyleOn = it == RaveMode.PARTY }
            showLyrics = prefs.getBoolean("showLyrics", showLyrics)
            videoOn = prefs.getBoolean("videoOn", videoOn)
            clockPlace = ClockPlace.entries.firstOrNull { it.name == prefs.getString("clockPlace", null) }
                ?: if (prefs.getBoolean("clock", false)) ClockPlace.TOP_LEFT else ClockPlace.OFF
            clockSize = ClockSize.entries.firstOrNull { it.name == prefs.getString("clockSize", null) } ?: ClockSize.MEDIUM
            layoutPreset = LayoutPresets.parseActive(prefs.getString(LayoutPresets.PREF_KEY, null))
            // Første start med Oppsett v2: det aktive oppsettet regnes som tatt i bruk (innstillingene står som de er).
            if (!prefs.contains(LayoutPresets.APPLIED_KEY)) prefs.edit().putString(LayoutPresets.APPLIED_KEY, layoutPreset?.id ?: "").apply()
            modeBeforePreset = RaveMode.entries.firstOrNull { it.name == prefs.getString("modeBeforePreset", null) }
                ?: if (layoutPreset != null) RaveMode.STANDARD else null
            layoutPreset?.let { active ->
                raveMode = selectedPresetMode(active)
                hardstyleOn = raveMode == RaveMode.PARTY
            }
        } catch (_: Exception) { }
        try {
            val prefs = getSharedPreferences("rave", MODE_PRIVATE)
            // The bar used to pick a genre (vibe/vibeAuto/genre); now it is strength per genre (styrke_<GENRE>).
            if (prefs.contains("vibe") || prefs.contains("vibeAuto") || prefs.contains("genre"))
                prefs.edit().remove("vibe").remove("vibeAuto").remove("genre").apply()
            // Styrke per sjanger (styrke_<GENRE>) er borte (2026-12-09): rydd bort gamle verdier.
            prefs.all.keys.filter { it.startsWith("styrke_") }.takeIf { it.isNotEmpty() }
                ?.let { keys -> prefs.edit().apply { keys.forEach { remove(it) } }.apply() }
        } catch (_: Exception) { }
        vibe = 1f
        setContent {
            // Tekst and Video on/off are kept for the next start (the «Modus» preset only sets them when chosen).
            LaunchedEffect(showLyrics, videoOn) {
                try { getSharedPreferences("rave", MODE_PRIVATE).edit().putBoolean("showLyrics", showLyrics).putBoolean("videoOn", videoOn).apply() } catch (_: Exception) { }
            }
            RaveContent(onCarScreen())
        }
    }

    @Composable
    internal fun RaveContent(car: Boolean) {
        val cfg = androidx.compose.ui.platform.LocalConfiguration.current
        androidx.compose.runtime.CompositionLocalProvider(
            LocalCarScreen provides car,
            LocalRaveScale provides raveScaleFor(cfg.screenWidthDp.toFloat(), cfg.screenHeightDp.toFloat())
        ) { RaveScreen() }
    }

    /** Viser systemlinjene igjen og lukker Rave, så bilen går tilbake til app-oversikten. Musikken spiller videre. */
    private fun exitToApps() {
        try { window.insetsController?.show(WindowInsets.Type.systemBars()) } catch (_: Exception) { }
        finish()
    }

    override fun onResume() {
        super.onResume()
        try { window.insetsController?.hide(WindowInsets.Type.systemBars()) } catch (_: Exception) { }
    }

    override fun onStart() {
        super.onStart()
        val app = applicationContext
        lifecycleScope.launch(Dispatchers.IO) { VibeStash.downloadIfWifi(app) }
        hardstyleAudio.reset()
        hardstyleFrame = HardstyleFrame()
        startSessions()
        foreground = true
        cloudSync.start()
    }

    override fun onStop() {
        val app = applicationContext
        Thread { RaveVideoCache.flush(app) }.start() // pending watch time
        saveSongMap()
        cloudSync.stop()
        analysisLog.endSong()
        fftRecorder.endSong()
        super.onStop()
        foreground = false
        videoPlaying = false
        videoRequest++
        videoKey = ""
        clearVideos()
        try { msm?.removeOnActiveSessionsChangedListener(sessionsListener) } catch (_: Exception) { }
        controller?.unregisterCallback(mediaCallback)
        controller = null
        if (detailsJob?.isActive == true || lyricsState == "none") lyricsKey = ""
        detailsJob?.cancel()
        stopAudioCapture()
    }

    override fun onDestroy() {
        artWaitHandler.removeCallbacks(artGiveUp)
        songMaps.onChange = {}
        super.onDestroy()
    }

    private fun safeSessions(): List<MediaController> =
        try { msm?.getActiveSessions(listenerComponent) ?: emptyList() } catch (_: SecurityException) { emptyList() }

    private fun startSessions() {
        try {
            val m = getSystemService(MediaSessionManager::class.java)
            msm = m
            m.addOnActiveSessionsChangedListener(sessionsListener, listenerComponent)
            hasAccess = true
            pickController(m.getActiveSessions(listenerComponent))
        } catch (_: SecurityException) {
            hasAccess = false
            pickController(emptyList())
        }
    }

    private fun pickController(list: List<MediaController>) {
        // Spotify først, uansett om den spiller eller er på pause
        val next = list.firstOrNull { it.packageName == SPOTIFY }

        if (next != null && next.sessionToken == controller?.sessionToken) return
        controller?.unregisterCallback(mediaCallback)
        controller = next
        queue = next?.queue.orEmpty()
        currentMediaId = null
        queueIndex = -1
        queueActions = 0L
        nextPreview = null
        if (next == null) {
            title = ""; artist = ""; updateCover(null); playing = false
            lastState = null
            songDurationMs = 0L
            detailsJob?.cancel()
            trackIdentity = ""
            lyricsKey = ""; lyrics = emptyList(); plainLyrics = null; lyricsState = ""; lyricsTiming = null
            songFacts = null; songGenre = ""; vocalSylPerSec = 0f
            videoRequest++
            videoKey = ""; clearVideos(); videoPlaying = false
            return
        }
        next.registerCallback(mediaCallback)
        updateMeta(next.metadata)
        lastState = next.playbackState
        refreshNextPreview()
        playing = lastState?.state == PlaybackState.STATE_PLAYING
    }

    /** The song the «NESTE» card announced has started: its picture flies to the big cover (if both are on screen). */
    private fun startCoverFlight(m: MediaMetadata?) {
        val picture = nextCardBitmap; val from = nextCardRect; val to = coverRectInRoot
        // Skipped on while a picture was in the air: that flight is over, the new cover shows at once.
        coverFlight = null; coverFlightLanded = true
        if (picture == null || !isAnnounced(m)) return
        if (from == null || to == null || from.width <= 0f || to.width <= 0f) return
        if (!android.animation.ValueAnimator.areAnimatorsEnabled()) return
        coverFlightLanded = false
        coverFlight = CoverFlight(picture.asImageBitmap(), from, to, nextCardRadiusPx, coverRadiusPx, art)
    }

    /** Is this the song the «NESTE» card announced? (The queue and the metadata don't always use the same id.) */
    private fun isAnnounced(m: MediaMetadata?): Boolean {
        val card = announced ?: return false
        if (SystemClock.uptimeMillis() - nextCardShownAt > 2_000L) return false
        val id = m?.description?.mediaId
        val name = m?.getString(MediaMetadata.METADATA_KEY_TITLE)?.trim()
        if (id != null && id == card.mediaId) return true
        val by = cleanArtist(m?.getString(MediaMetadata.METADATA_KEY_ARTIST)).orEmpty()
        val cardBy = cleanArtist(card.subtitle?.toString()).orEmpty()
        return !name.isNullOrEmpty() && name.equals(card.title?.toString()?.trim(), ignoreCase = true) &&
            (by.isEmpty() || cardBy.isEmpty() || by.contains(cardBy, ignoreCase = true) || cardBy.contains(by, ignoreCase = true))
    }

    private fun updateMeta(m: MediaMetadata?) {
        currentMediaId = m?.description?.mediaId
        // Cleaned artist: a badge switching mid-song («• Lossless» on/off) is not a new song.
        val identity = "${m?.getString(MediaMetadata.METADATA_KEY_MEDIA_ID)}|${m?.getString(MediaMetadata.METADATA_KEY_TITLE)}|${cleanArtist(m?.getString(MediaMetadata.METADATA_KEY_ARTIST))}"
        val isNewSong = identity != trackIdentity
        if (isNewSong) {
            vocalStartAligner.reset(); autoLyricsOffsetMs = 0
            val newTitle = m?.getString(MediaMetadata.METADATA_KEY_TITLE).orEmpty()
            // The same title again at once is the same song whose artist or id came a moment later: one song change.
            val sameSong = newTitle == title && SystemClock.uptimeMillis() - trackChangedAt < 1_500L
            if (title.isNotBlank() && newTitle.isNotBlank() && !sameSong) {
                startCoverFlight(m)
                outgoingColor = colors.first()
                incomingColor = nextPreview?.takeIf { it.mediaId != null && it.mediaId == m?.description?.mediaId }
                    ?.iconBitmap?.let { extractColors(it).first() }
                trackChangedAt = SystemClock.uptimeMillis()
            }
            // The song that just ended goes into the genre list with what it actually got.
            recordGenre()
            saveSongMap()
            trackIdentity = identity
            hardstyleAudio.reset()
            hardstyleFrame = HardstyleFrame()
            genreDetector.newTrack(SystemClock.uptimeMillis())
            songPhase.newTrack(SystemClock.uptimeMillis())
            autoPhase.newTrack(SystemClock.uptimeMillis())
            listener.newTrack(SystemClock.uptimeMillis())
            mapRecorder.newTrack()
            trainer.reset()
            loudNoDropS = 0f
            beatClock.reset(); halfClock.reset(); dip = 0f; dropHit = 0f; lastPart = SongPart.INTRO; dropLook = 0
            dipStartedAt = 0L; dipSpent = false
            stopTapTest()   // a new song has a new beat grid
            hardSubDetector.newTrack()
            val t = m?.getString(MediaMetadata.METADATA_KEY_TITLE).orEmpty()
            val a = cleanArtist(m?.getString(MediaMetadata.METADATA_KEY_ARTIST)).orEmpty()
            analysisLog.startSong(t, a)
            handGenre = null
            // The Mac's style teacher: genre/BPM only logged (phase B decides); the mood shapes the motion.
            // Songs first listed with the player's badge («Artist • Lossless») are stored under that key.
            val rawArtist = m?.getString(MediaMetadata.METADATA_KEY_ARTIST).orEmpty()
            (styleBook.lookup(GenreBook.key(t, a)) ?: styleBook.lookup(GenreBook.key(t, rawArtist))).let { st ->
                songMood = st?.mood
                teacherStyles = st?.styles.orEmpty()
                edmSub = com.kododake.aabrowser.rave.party.EdmSub.from(teacherStyles)
                // Phase B: the teacher decides – genre locked for the song (Espen's own pick still wins via
                // GenreBook), and its tempo guides the beat tracker (only when the tempo is trusted).
                val now0 = SystemClock.uptimeMillis()
                // Only a sure teacher locks the genre: a 30 s preview can be a calm part of a hard song
                // (2026-11-10: DEEZL «Rebirth» preview → House .18 / Tropical House .14 for a hardstyle track).
                genreDetector.setTeacher(st?.genre?.takeIf { it.second >= TEACHER_LOCK_MIN }?.first, now0)
                hardstyleAudio.setTempoHint(st?.trustedBpm ?: 0f)
                st?.mood?.let { m ->
                    if (st.genre?.first == Genre.HARDSTYLE && (st.genre?.second ?: 0f) >= .4f) {
                        // Fast hard styles by the teacher's tempo (TempoCNN often reads 190 as 95: fold up),
                        // otherwise raw vs euphoric by the mood.
                        val bpm = st.trustedBpm?.let { if (it < 110f) it * 2f else it } ?: 0f
                        hardSubDetector.setMoodHint(when {
                            bpm >= 222f -> HardSub.FRENCHCORE
                            bpm >= 188f -> HardSub.UPTEMPO
                            bpm >= 165f -> HardSub.HARDCORE
                            m.raw >= com.kododake.aabrowser.rave.party.SongMood.RAW_SUB_FROM -> HardSub.RAW
                            else -> HardSub.EUPHORIC
                        }, SystemClock.uptimeMillis())
                    }
                    android.util.Log.d("RaveGenre", "stemning: rå %.2f · euforisk %.2f · rolig %.2f · fest %.2f · %s".format(java.util.Locale.US,
                        m.raw, m.euphoric, m.calm, m.partyLevel, m.themes.take(3).joinToString { it.first }))
                }
                android.util.Log.d("RaveGenre", if (st == null) "stil-lærer: ingen svar for «$a – $t» ennå" else
                    "stil-lærer: %s · %.0f BPM (sikkerhet %.1f) → %s".format(java.util.Locale.US,
                        st.styles.take(3).joinToString { "%s %.2f".format(java.util.Locale.US, it.first.substringAfter("---"), it.second) },
                        st.bpm, st.bpmConf, st.genre?.let { "${it.first.label} %.2f".format(java.util.Locale.US, it.second) } ?: "usikker"))
            }
            fftRecorder.startSong(t, a)
            songVibe = null // new song: its own vibe arrives below
            songGenre = ""
            songDeezerGenres = emptyList()

        }
        title = m?.getString(MediaMetadata.METADATA_KEY_TITLE).orEmpty()
        songDurationMs = m?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L
        artist = cleanArtist(m?.getString(MediaMetadata.METADATA_KEY_ARTIST))
            ?: m?.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST).orEmpty()
        resolveSongMap(isNewSong)
        val bmp = m?.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
            ?: m?.getBitmap(MediaMetadata.METADATA_KEY_ART)
            ?: m?.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
            // The queue's picture of this song, already loaded for «NESTE».
            ?: nextPreview?.takeIf { isNewSong && it.mediaId != null && it.mediaId == m?.description?.mediaId }
                ?.let { it.iconBitmap ?: nextCovers[coverKey(it)] }
            ?: nextCardBitmap?.takeIf { isNewSong && isAnnounced(m) }
        val old = art
        // New song without a picture yet: keep the old cover, background and colours for up to ART_WAIT_MS
        // instead of flashing the note, black and the default colours, then swapping again when the picture comes.
        val waitForArt = bmp == null && old != null && title.isNotBlank() && (isNewSong || artWaitFor == identity)
        if (waitForArt) {
            if (artWaitFor != identity) {
                artWaitFor = identity
                artWaitHandler.removeCallbacks(artGiveUp)
                artWaitHandler.postDelayed(artGiveUp, ART_WAIT_MS)
            }
        } else {
            artWaitFor = null
            artWaitHandler.removeCallbacks(artGiveUp)
            if (bmp !== old && (bmp == null || old == null || !bmp.sameAs(old))) updateCover(bmp)
        }
        fetchSongDetails()
        albumName = m?.getString(MediaMetadata.METADATA_KEY_ALBUM).orEmpty()
    }

    // Spotify remains the sole audio source; lookup returns a silent visual companion.
    private fun fetchSpotifyVideo(track: String, artistName: String, album: String) {
        val key = "$artistName|$track|$album"
        if (key == videoKey) return
        val request = ++videoRequest
        videoKey = key
        clearVideos()
        videoPlaying = false
        // New song: fresh tries, and clips that only lacked signal may be tried again.
        videoTries.remove(key); videoSkipped.clear(); stashGiven.remove(key); reserveRunning = false
        if (track.isBlank() || artistName.isBlank()) return
        lastTrack = track; lastArtist = artistName
        videoCache[key]?.let { cached ->
            val ordered = RaveVideoCache.favouriteFirst(key, cached)
            videoCache[key] = ordered
            videoClips = ordered.filter { usable(it.url) }; return
        }
        Thread {
            // Played before (last 30 days): use the stored list, no searching; the clips play from the phone.
            RaveVideoCache.loadList(this, key)?.let { stored ->
                android.util.Log.d("RaveVideo", "fra lagret liste: '$key' -> ${stored.size} klipp")
                runOnUiThread {
                    if (videoRequest != request) return@runOnUiThread
                    videoCache[key] = stored
                    if (foreground) videoClips = stored.filter { usable(it.url) }
                }
                return@Thread
            }
            val clips = SpotifyVideoLookup.findAll(track, artistName, album,
                isActive = { videoRequest == request },
                // Grow the list in place: the clip already playing keeps its index.
                onUpdate = { list -> val ordered = RaveVideoCache.favouriteFirst(key, list)
                    runOnUiThread { if (videoRequest == request && foreground) videoClips = ordered.filter { usable(it.url) } } })
            // Only a complete lookup is remembered (an interrupted one may be missing videos).
            if (videoRequest == request) {
                RaveVideoCache.saveList(this, key, clips)
            }
            val ordered = RaveVideoCache.favouriteFirst(key, clips)
            runOnUiThread {
                if (videoRequest != request) return@runOnUiThread
                videoCache[key] = ordered
                // The lookup found nothing that is left to play: go straight to reserve videos.
                if (videoClips.isEmpty()) fetchReserve(key)
            }
        }.start()
    }

    private fun clearVideos() { videoClips = emptyList(); videoIndex = 0 }

    private fun nextVideo() {
        if (videoClips.size < 2) return
        videoPlaying = false
        videoIndex = (videoIndex + 1) % videoClips.size
    }

    // A clip that will not play is dropped, and the next one takes its place.
    /** [permanent] false = it only failed for lack of network: skip it now, but keep it in the stored list. */
    /** The song's vibe from Apple (null offline/unknown) – picks the right videos from the vibe stash. */
    @Volatile private var songVibe: Genre? = null

    /** Stash videos for the song's vibe: Apple's genre, else what Party hears, else «Rolig». */
    private fun stashClips(): List<SpotifyVideoLookup.VideoClip> =
        VibeStash.forGenre(this, songVibe ?: genre.takeIf { hardstyleOn }).filter { usable(it.url) }

    /** Clips from the net tried per song that would not play; the stash never counts (see [fetchReserve]). */
    private val videoTries = HashMap<String, Int>()
    /** Clips that failed only for lack of signal: skipped for this song, tried again next time. */
    private val videoSkipped = HashSet<String>()
    private fun usable(url: String) = url !in videoFailed && url !in videoSkipped
    private var reserveRunning = false
    private val stashGiven = HashSet<String>()
    private var lastTrack = ""; private var lastArtist = ""

    private fun isOnline(): Boolean {
        val cm = getSystemService(android.net.ConnectivityManager::class.java) ?: return false
        val caps = cm.getNetworkCapabilities(cm.activeNetwork) ?: return false
        return caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)
    }

    /**
     * Every clip of the song failed: reserve videos with the same vibe (similar artists, then genre),
     * and the vibe stash always at the end – it is on the phone, so Rave always ends with a video.
     * Net clips are limited to [MAX_VIDEO_TRIES] tries per song; the stash is always offered once.
     * Without signal Rave goes straight to the stash instead of waiting for net clips to time out.
     */
    private fun fetchReserve(key: String) {
        if (reserveRunning || videoClips.isNotEmpty()) return
        val stash = stashClips()
        val netLeft = MAX_VIDEO_TRIES - (videoTries[key] ?: 0)
        if (!isOnline() || netLeft <= 0) {
            if (key in stashGiven || stash.isEmpty()) { android.util.Log.d("RaveVideo", "ingen flere videoer å prøve: '$key'"); return }
            stashGiven += key
            android.util.Log.d("RaveVideo", "reserve for '$key' -> rett til lager (${stash.size}), ${if (netLeft <= 0) "forsøk brukt opp" else "ingen nett"}")
            videoIndex = 0; videoClips = stash
            return
        }
        reserveRunning = true
        val request = videoRequest
        val track = lastTrack; val artistName = lastArtist
        val failed = HashSet(videoFailed).apply { addAll(videoSkipped) }; val vibe = songVibe
        Thread {
            val net = try { SpotifyVideoLookup.reserve(track, artistName, failed, netLeft, vibe) } catch (_: Exception) { emptyList() }
            runOnUiThread {
                if (videoRequest != request) return@runOnUiThread
                reserveRunning = false
                val given = key in stashGiven
                stashGiven += key
                // Net clips first, the stash last (only once per song) so it is always reached.
                val clips = (net + if (given) emptyList() else stash).distinctBy { it.url }.filter { usable(it.url) }
                android.util.Log.d("RaveVideo", "reserve for '$key' -> ${net.size} fra nett + ${if (given) 0 else stash.size} fra lager")
                if (clips.isEmpty()) return@runOnUiThread
                videoIndex = 0
                videoClips = clips
            }
        }.start()
    }

    /** [permanent] false = it only failed for lack of network: skip it now, but keep it in the stored list. */
    private fun dropVideo(url: String, permanent: Boolean = true) {
        val i = videoClips.indexOfFirst { it.url == url }
        if (i < 0) return
        if (permanent) videoFailed += url else videoSkipped += url
        // Stash clips do not use up the song's tries.
        if (!VibeStash.isStash(this, url)) videoTries[videoKey] = (videoTries[videoKey] ?: 0) + 1
        val key = videoKey
        videoCache[key]?.let { list -> videoCache[key] = list.filter { it.url != url } }
        if (permanent) Thread { RaveVideoCache.removeClip(this, key, url) }.start()
        videoPlaying = false
        videoClips = videoClips.filterIndexed { j, _ -> j != i }
        // Next in line: the clip after the failed one (same index), or from the top when it was the last.
        if (videoIndex > i) videoIndex -= 1
        if (videoIndex >= videoClips.size) videoIndex = 0
        // Nothing left that plays: keep trying with reserve videos (only once the lookup is finished).
        if (videoClips.isEmpty() && videoCache.containsKey(key)) fetchReserve(key)
    }

    // ---------- Sangtekst (LRCLIB) ----------

    private fun positionMs(): Long {
        val st = lastState ?: return 0L
        return playbackPosition(st.position, st.lastPositionUpdateTime, SystemClock.elapsedRealtime(),
            if (st.state == PlaybackState.STATE_PLAYING) st.playbackSpeed else 0f)
    }

    private fun fetchSongDetails() {
        val key = "$trackIdentity|$artist|$songDurationMs"
        if (key == lyricsKey) return
        detailsJob?.cancel()
        lyricsKey = key
        noLyricsHiddenFor = ""
        vocalStartAligner.reset(); autoLyricsOffsetMs = 0
        lyrics = emptyList()
        plainLyrics = null
        lyricsTiming = null
        songFacts = null
        vocalSylPerSec = 0f
        if (title.isBlank()) { lyricsState = ""; return }
        lyricsState = "loading"
        detailsJob = lifecycleScope.loadSongDetails(applicationContext, title, artist, songDurationMs,
            onFacts = { songFacts = it },
            onGenre = { apple, exact, genres, chosen ->
                songGenre = apple.orEmpty()
                songDeezerGenres = genres
                genreDetector.setMetadata(apple, exact, genres, chosen, SystemClock.uptimeMillis())
                genre = genreDetector.genre
                songListVersion++
                songVibe = genreDetector.songLock ?: genreFromApple(apple) ?: genres.firstNotNullOfOrNull { genreFromApple(it) }
            },
            onLyrics = { res, rate ->
                if (res == null || (res.lines.isEmpty() && res.plain.isNullOrBlank())) {
                    lyricsState = "none"
                } else {
                    lyrics = res.lines
                    plainLyrics = res.plain
                    lyricsTiming = res.timing
                    vocalSylPerSec = rate
                    // Playback can advance while the new track's lyrics are loading.
                    pos = positionMs()
                    lyricsState = "ok"
                }
            })
    }

    private val audioManager by lazy { getSystemService(AudioManager::class.java) }
    private var heatReadAt = 0L
    private var heatTemp = 0f
    private var heatStatus = 0
    private var heatHeadroom = 0f
    private fun readHeat() {
        try {
            val b = registerReceiver(null, android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED))
            heatTemp = (b?.getIntExtra(android.os.BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10f
            val pm = getSystemService(android.os.PowerManager::class.java)
            heatStatus = pm?.currentThermalStatus ?: 0
            heatHeadroom = pm?.getThermalHeadroom(10)?.takeIf { !it.isNaN() } ?: 0f
        } catch (_: Exception) { }
    }

    private fun readVolume(): Float = try {
        val am = audioManager
        val max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
        if (max > 0) am.getStreamVolume(AudioManager.STREAM_MUSIC).toFloat() / max else 1f
    } catch (_: Exception) { 1f }

    private fun stopAudioCapture() {
        val old = visualizer
        visualizer = null
        try { old?.release() } catch (_: Exception) { }
        if (micMode) stopMic()
        SystemAudioService.listener = null
        reactive = false
    }

    private fun startVisualizer() {
        if (visualizer != null) return
        SystemAudioService.fftSize = if (hardstyleOn) 2048 else 512
        SystemAudioService.listener = { fft, rate -> if (sysMode) handleFft(fft, rate) }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            reactive = false
            return
        }
        try {
            val v = Visualizer(0)
            visualizer = v // also release it if configuration fails
            val range = Visualizer.getCaptureSizeRange()
            android.util.Log.d("RaveGenre", "visualizer: maks fangst %.1f/s, størrelse %d–%d"
                .format(java.util.Locale.US, Visualizer.getMaxCaptureRate() / 1000f, range[0], range[1]))
            v.captureSize = (if (hardstyleOn) 2048 else 512).coerceIn(range[0], range[1])
            v.setDataCaptureListener(object : Visualizer.OnDataCaptureListener {
                override fun onWaveFormDataCapture(vis: Visualizer?, waveform: ByteArray?, samplingRate: Int) {}
                override fun onFftDataCapture(vis: Visualizer?, fft: ByteArray?, samplingRate: Int) {
                    if (fft != null && vis === visualizer && playing) {
                        // Is the Visualizer actually hearing anything? (Silent under Android Auto/USB.)
                        var loud = 0
                        for (i in 2 until minOf(fft.size, 130)) loud = maxOf(loud, kotlin.math.abs(fft[i].toInt()))
                        if (loud > 2) lastVisualizerSoundAt = SystemClock.uptimeMillis()
                        if (!micMode && !sysMode) handleFft(fft, samplingRate / 1000)
                    }
                }
            }, Visualizer.getMaxCaptureRate(), false, true)
            v.enabled = true
            micRetryAt = SystemClock.uptimeMillis() + 2_500L
            reactive = true
        } catch (_: Exception) {
            stopAudioCapture()
        }
    }

    private fun onFft(fft: ByteArray) {
        var e = 0f
        var k = 1
        while (k <= 4 && 2 * k + 1 < fft.size) {
            e += hypot(fft[2 * k].toFloat(), fft[2 * k + 1].toFloat())
            k++
        }
        maxEnergy = max(maxEnergy * 0.995f, max(e, 1f))
        val norm = (e / maxEnergy).coerceIn(0f, 1f)
        level = level * 0.55f + norm * 0.45f
        avgEnergy = avgEnergy * 0.94f + e * 0.06f
        val now = SystemClock.uptimeMillis()
        if (playing && e > 6f && e > avgEnergy * 1.35f && e > maxEnergy * 0.35f && now - lastBeatAt > 260) {
            lastBeatAt = now
            beat = 1f
        }
    }

    @Composable
    private fun RaveScreen() {
        LaunchedEffect(foreground, videoOn, title, artist, albumName) {
            if (foreground && videoOn) {
                fetchSpotifyVideo(title, artist, albumName)
            } else if (videoKey.isNotEmpty()) {
                videoRequest++
                videoKey = ""
                videoPlaying = false
                clearVideos()
            }
        }
        val transportVisible = controls.transport
        val mediaTogglesVisible = controls.media
        LaunchedEffect(controls.touchedAt) {
            delay(3_000)
            controls = controls.expire(SystemClock.elapsedRealtime())
        }
        LaunchedEffect(Unit) { controls = controls.touch(SystemClock.elapsedRealtime()) }
        var announcement by remember { mutableStateOf<String?>(null) }
        // On screen only «PARTY ON / PARTY OFF» is announced (Espen 2026-11-20): no genre or song-part text; the analysis view shows those.
        var partyAnnounceReady by remember { mutableStateOf(false) }
        LaunchedEffect(hardstyleOn) {
            // Not on first start, only when Party is switched.
            if (!partyAnnounceReady) { partyAnnounceReady = true; return@LaunchedEffect }
            announcement = if (hardstyleOn) "PARTY ON" else "PARTY OFF"
            delay(1200); announcement = null
        }
        var coverCenter by remember { mutableStateOf<Offset?>(null) }
        var sceneOrigin by remember { mutableStateOf(Offset.Zero) }
        var displayedFrame by remember { mutableStateOf(HardstyleFrame()) }
        // Spectrum eased every display frame (FFT only arrives ~20x/s): quick rise, slower fall.
        val smoothSpectrum = remember { FloatArray(SPECTRUM_BANDS) }
        val shakeDirection = remember { FloatArray(2) } // [angle, armed]
        val density = androidx.compose.ui.platform.LocalDensity.current
        LaunchedEffect(hardstyleOn, foreground, playing) {
            partyDropOn = false
            if (!hardstyleOn || !foreground) { shakeX = 0f; shakeY = 0f; shakeRotation = 0f; dip = 0f; dropHit = 0f; breath = 0f; grade = 0f; orbCoverScale = 1f; partyLight.reset(); orb.reset(); return@LaunchedEffect }
            // Let the spectrum decay naturally, then stop the analysis loop while paused.
            val settleUntil = SystemClock.uptimeMillis() + 1200L
            val silence = HardstyleFrame()
            var previous = 0L
            while (playing || SystemClock.uptimeMillis() < settleUntil) {
                withFrameNanos { now ->
                    val dt = if (previous == 0L) 0f else ((now-previous)/1e9f).coerceAtMost(.05f)
                    previous = now
                    val nowMs = SystemClock.uptimeMillis()
                    val fresh = reactive && nowMs - hardstyleAudioAt < 300
                    val rawTarget = if (playing && fresh) hardstyleFrame else silence
                    val framePosition = positionMs()
                    if (showLyrics && lyrics.isNotEmpty()) pos = framePosition
                    val duration = songDurationMs.takeIf { it > 0L } ?: -1L
                    val mix = 1f-kotlin.math.exp(-dt/(if (playing) .025f else .12f))
                    fun blend(a: Float,b: Float) = a+(b-a)*mix
                    // Vibe meter: what the visuals react to and how strongly, from the slider value.
                    if (playing && fresh) genre = genreDetector.update(rawTarget, nowMs)
                    genreAnnouncedAt = genreDetector.announcedAt
                    // Rounded so the UI isn't recomposed every frame for invisible changes.
                    rockness = kotlin.math.round(genreDetector.rockness * 100f) / 100f
                    // Auto glides visibly to where the music belongs; a dragged value follows the finger.
                    // The genre decides the internal position (shaping/structure); the bar is strength (below).
                    val vibeGoal = autoVibeTarget()
                    val glided = vibe + (vibeGoal - vibe) * (1f - kotlin.math.exp(-dt / .6f))
                    vibe = if (abs(vibeGoal - glided) < .002f) vibeGoal else glided
                    val v = vibe
                    val r = rockness
                    val hardW = hardWeight(v)
                    // Beat clock: pump on the PREDICTED beat (slightly early) instead of after the kick
                    // is heard. The analysis (genre, song parts) still uses the detected kick.
                    if (!playing || !fresh) { beatClock.reset(); halfClock.reset() }
                    val clockOn = v >= BEAT_CLOCK_FROM_VIBE
                    // The clock runs for every genre (reggaeton bounce, rap/dubstep felt tempo); only hardstyle/EDM/rock
                    // let it replace the kick directly.
                    val clockPulse = if (playing && fresh) beatClock.pulse(rawTarget, nowMs, BEAT_LEAD_MS + syncMs) else null
                    val clockKick = if (clockOn) clockPulse else null
                    val halfPulse = if (playing && fresh) halfClock.pulse(rawTarget, nowMs, BEAT_LEAD_MS + syncMs, halfTime = true,
                        decayMs = PULSE_808_DECAY_MS) else null
                    val look = com.kododake.aabrowser.rave.party.GenreRules.look(genre, edmSub, rawTarget, halfPulse, clockPulse, nowMs)
                    val strengthMul = partyFx.motion
                    val clocked = if (clockKick != null) rawTarget.copy(kick = clockKick) else rawTarget
                    // In a build-up the snare roll must not become kicks, bass and grit through the rock
                    // half of the slider's top (that made the build-up wilder than the drop, log 2026-11-06).
                    val visualInput = if (songPhase.part == SongPart.BUILDUP) clocked.copy(snare = clocked.snare * .3f) else clocked
                    // Effects: distortion measured for today's sources (the genre rules keep grit/heavy).
                    val shapedFull = vibeShape(visualInput.forEffects(), v, r)
                    // Song structure (hardstyle/EDM): calm intro, rising build-up, max chaos on the drop.
                    val phaseIntensity = if (playing && fresh)
                        songPhase.update(rawTarget, nowMs, framePosition, duration) else 1f
                    // «AI velger sangdelene» off, and only while the Analyse page is open: Espen decides the song part,
                    // and the automatic guess keeps running in the shadow instance for the log. Otherwise the app
                    // picks the parts itself (Espen's taps still correct it for a while).
                    val manualParts = analysisOpen && !autoParts
                    if (songPhase.manual != manualParts) {
                        songPhase.manual = manualParts
                        // Switching manual on mid-song: start from what the automatic analysis says now.
                        if (manualParts && autoPhase.part != songPhase.part) songPhase.force(autoPhase.part, nowMs, "start manuell")
                    }
                    if (playing && fresh) {
                        autoPhase.update(rawTarget, nowMs, framePosition, duration)
                        listener.update(rawTarget, nowMs, framePosition, duration)
                        trainer.feed(listener, autoPhase.part, framePosition)
                    }
                    if (autoShownPart != autoPhase.part) autoShownPart = autoPhase.part
                    // The remembered map is followed inside songPhase; here only what this play teaches us
                    // (from the analysis WITHOUT a map, or the map would learn from itself).
                    if (playing && fresh) mapRecorder.feed(rawTarget, listener, autoPhase.part, framePosition)
                    if (shownPart != songPhase.part) shownPart = songPhase.part
                    partLabelAt = songPhase.labelAt
                    if (playing && fresh && hardW > 0f) { hardSub = hardSubDetector.update(rawTarget, nowMs); subChangedAt = hardSubDetector.changedAt }
                    // How much the song structure holds the effects back: full from EDM up, but live
                    // drums (rock) don't build to drops, so rockness lets go of it at the top.
                    // At the very top the song structure only holds back half as much (rock mode had
                    // none, which is part of why it felt harder): still calmer in intro/breakdown,
                    // max on the drop. Real rock lets go of it completely.
                    // Only real rock lets go of it (log 2026-11-06: half strength at the top kept the
                    // effects on everywhere, so intros got «for mye» and drops looked no bigger).
                    val sw = structureWeight(v) * (1f - hardW * r)
                    // Safety net: loud music for a long time without a recognised drop means the drop
                    // was missed — then stop holding back (why some hardstyle felt better in rock mode).
                    // Build-ups and breakdowns are meant to hold back, so they never count.
                    val heldOnPurpose = songPhase.part == SongPart.DROP || songPhase.part == SongPart.BUILDUP ||
                        songPhase.part == SongPart.BREAKDOWN || songPhase.part == SongPart.ANTI_CLIMAX
                    if (!playing || heldOnPurpose || rawTarget.energy < .3f) loudNoDropS = 0f
                    else if (rawTarget.energy > .55f) loudNoDropS += dt
                    val missedDrop = ((loudNoDropS - 20f) / 10f).coerceIn(0f, 1f)
                    // The end of every song calms down like an outro (Espen 2026-11-06), whatever part it is
                    // in and also when he steers the parts by hand: the last OUTRO_FADE_MS fade to a calm level.
                    val remainingMs = if (duration > 0L) duration - framePosition else -1L
                    val outroFade = if (remainingMs in 0L until OUTRO_FADE_MS)
                        OUTRO_FLOOR + (1f - OUTRO_FLOOR) * (remainingMs.toFloat() / OUTRO_FADE_MS) else 1f
                    val pi = max(1f + (phaseIntensity - 1f) * sw, .9f * missedDrop) * outroFade
                    val inDrop = sw > 0f && songPhase.part == SongPart.DROP
                    // Strobe and ripples wait until a drop has proven real (2 s) — no chaos on fake drops.
                    val effectsOn = sw <= .5f || songPhase.effectsAllowed || missedDrop >= 1f
                    // Hardstyle-only extras (sub-genre feel, screech tremble) fade in toward the top
                    // and fade out as the song sounds more like rock.
                    val hsW = hardW * (1f - r)
                    val sub = hardSub
                    fun subMul(x: Float) = 1f + (x - 1f) * hsW
                    phaseLevel = pi.coerceAtMost(1f)
                    // Auto: let the slider ride the song. Structured songs follow the song part;
                    // the rest follow how full the music sounds right now.
                    val live = if (!playing) 0f else
                        (sw * pi.coerceAtMost(1f) + (1f - sw) * rawTarget.energy.coerceIn(0f, 1f)).coerceIn(0f, 1f)
                    screechShake = hsW * when {
                        songPhase.part == SongPart.DROP && effectsOn -> sub.screech * (if (songPhase.dropKind == DropKind.LAST) 1.3f else 1f)
                        songPhase.part == SongPart.DROP -> .5f * sub.screech
                        else -> 0f
                    }
                    val shaped = when {
                        sw <= 0f -> shapedFull
                        // In the drop the effects follow the music's own heaviness (no forced full
                        // input — Espen prefers a bit too little over too much chaos).
                        // In a confirmed drop the heaviness never falls under a floor, so the drop stays a drop.
                        inDrop -> shapedFull.copy(heavy = max(shapedFull.heavy * pi,
                                if (effectsOn) DROP_HEAVY_FLOOR * sw * pi.coerceAtMost(1f) else 0f).coerceAtMost(1f),
                            grit = if (effectsOn) shapedFull.grit else 0f)
                        // Outside the drop: keep pumping to every beat; only the chaos is held back.
                        else -> shapedFull.copy(
                            heavy = (shapedFull.heavy * pi).coerceAtMost(1f),
                            kick = shapedFull.kick * (.6f + .4f * pi.coerceAtMost(1f)),
                            grit = if (missedDrop >= 1f) shapedFull.grit else shapedFull.grit * (1f - sw)
                        )
                    }
                    // ---- Festival show rules (FestivalShow.kt) ----
                    val showW = structureWeight(v) * (1f - .7f * r * hardW)
                    val hud = songPhase.hud
                    val part = songPhase.part
                    // Build-up RISES (denser particles, pump on the snare roll) instead of only being held back.
                    val buildRise = if (part == SongPart.BUILDUP) hud.build.coerceIn(0f, 1f) * showW else 0f
                    // Breath in before the drop: last bar of the phrase in a ready build-up, or a
                    // build-up near its peak → the scene darkens; the drop then hits out of the dark.
                    // "Last bar of the phrase" is only trusted once a drop has locked the phrase grid.
                    val hadDip = dip > .3f || dipStartedAt > 0L || dipSpent   // read before the reset below
                    if (part != SongPart.BUILDUP) { dipStartedAt = 0L; dipSpent = false }
                    val dipWanted = if (part == SongPart.BUILDUP && hud.ready && !dipSpent) showW * maxOf(
                        if (songPhase.drops >= 1 && hud.barInPhrase == 8) 1f else 0f,
                        ((hud.build - PRE_DROP_BUILD_START) / (1f - PRE_DROP_BUILD_START)).coerceIn(0f, 1f)) else 0f
                    if (dipWanted > .3f && dipStartedAt == 0L) dipStartedAt = nowMs
                    // Never stay dark: one dip per build-up, at most PRE_DROP_DIP_MAX_MS.
                    if (dipStartedAt > 0L && nowMs - dipStartedAt > PRE_DROP_DIP_MAX_MS) dipSpent = true
                    val dipGoal = if (dipSpent) 0f else dipWanted
                    val dipNext = if (part == SongPart.DROP) 0f
                        else dip + (dipGoal - dip) * (1f - kotlin.math.exp(-dt / if (dipGoal > dip) .3f else .5f))
                    dip = kotlin.math.round(dipNext * 100f) / 100f
                    // The drop lands: ONE big hit on beat one (strobe only after the drop is confirmed).
                    // Full strength when it came out of a breath-in (a real build-up); softer otherwise,
                    // since an unprepared drop may still turn out to be a fake.
                    // «Hvite blink» av (0×): treffet tennes ikke og bruker ikke av blinkbudsjettet.
                    if (genre.hasDrops && part == SongPart.DROP && lastPart != SongPart.DROP && showW > .3f && partyFx.flashes > 0f && flashBudget.tryFlash(nowMs))
                        dropHit = if (hadDip) 1f else DROP_HIT_UNSURE
                    else if (dropHit > 0f) dropHit = (dropHit * kotlin.math.exp(-dt / DROP_HIT_DECAY_S)).let { if (it < .01f) 0f else it }
                    lastPart = part
                    // A new look every 8 bars (one phrase) and for each drop, so a long drop never goes flat.
                    val inShowDrop = part == SongPart.DROP && showW > 0f
                    dropLook = if (inShowDrop) (hud.phrase + songPhase.drops) % 3 else 0
                    val lookSpike = if (!inShowDrop) 1f else when (dropLook) { 1 -> 1.2f; else -> .95f }
                    val lookShake = if (!inShowDrop) 1f else when (dropLook) { 0 -> 1.15f; 1 -> .75f; else -> .9f }
                    val lookParticles = if (inShowDrop && dropLook == 1) 1.1f else 1f
                    flashesNow = flashBudget.perSecond(nowMs)
                    // Espen's saved «for mye / for lite» for this genre and song part.
                    val tune = tuneOf(genre, part)
                    // The song's mood (Mac style teacher): euphoric floats, raw hits harder – full for EDM, half for
                    // hardstyle (its RAW/EUPHORIC sub-genre already does part of it), only calm/party for the rest.
                    val moodMotion = songMood?.let { m ->
                        when (genre) {
                            Genre.EDM -> m.motion
                            Genre.HARDSTYLE -> with(m) { motion.scaled(.5f) }
                            else -> m.calmPartyMotion
                        }
                    }
                    val p = vibeProfile(v, r)
                    // Strobe only in the drop; shake/particles/spikes follow the song part.
                    partyProfile = PartyProfile(
                        p.spike * (.75f + .25f * pi) * subMul(sub.spike) * lookSpike * tune * (moodMotion?.spike ?: 1f) * look.spike * strengthMul,
                        p.particles * (.6f + .4f * pi) * subMul(sub.particles) * (1f + BUILD_PARTICLE_RISE * buildRise) * lookParticles * tune *
                            (moodMotion?.particles ?: 1f) * look.particles * strengthMul,
                        p.shake * pi * subMul(sub.shake) * lookShake * tune * (moodMotion?.shake ?: 1f) * look.shake * strengthMul,
                        p.strobe * (if (genre.hasDrops && effectsOn && pi >= .9f) 1f else 0f) * subMul(sub.strobe) * look.strobe *
                            (if (strength < com.kododake.aabrowser.rave.party.GenreRules.STROBE_FROM_STRENGTH) 0f else 1f),
                        p.density * (1f + BUILD_DENSITY_RISE * buildRise),
                        // Sharp-spark genres stay sharp (> 1.2 switches to the soft bokeh look meant for rap/pop).
                        (p.softness * (moodMotion?.softness ?: 1f)).let { if (p.softness <= 1.2f) it.coerceAtMost(1.15f) else it })
                    // Pop: calm in the verse, a little more push in the chorus (Espen 2026-11-06) — small steps.
                    // Also reggae/reggaeton (pop-like); the bar no longer changes the genre, so not only in Auto.
                    val popLift = if (genre == Genre.POP || genre == Genre.REGGAE || genre == Genre.REGGAETON) genreDetector.chorus else 0f
                    if (popLift > 0f) partyProfile = partyProfile.copy(
                        spike = partyProfile.spike * (1f + .35f * popLift),
                        particles = partyProfile.particles * (1f + .4f * popLift))
                    val shapedPop = if (popLift > 0f) shaped.copy(kick = (shaped.kick * (1f + .6f * popLift)).coerceAtMost(1f),
                        bass = (shaped.bass * (1f + .15f * popLift)).coerceAtMost(1f)) else shaped
                    val untuned = if (buildRise > 0f) shapedPop.copy(kick = max(shapedPop.kick, rawTarget.snare * .45f * buildRise)) else shapedPop
                    // The pump follows the «for mye / for lite» level a little (not heavy: strobe and shake
                    // multiply kick × heavy × shake, so tuning all of them would stack up and kill the drop).
                    val tuned = if (tune == 1f) untuned else
                        untuned.copy(kick = (untuned.kick * tune.coerceIn(.75f, 1.15f)).coerceAtMost(1f))
                    // Genre rules: rap's 808 pulse / dubstep's half-time pulse replace the pump.
                    val target = look.kick?.let { tuned.copy(kick = it.coerceIn(0f, 1f)) } ?: tuned
                    val liveSpectrum = playing && fresh
                    for (i in 0 until SPECTRUM_BANDS) {
                        val goal = if (liveSpectrum) target.spectrum[i] else 0f
                        val current = smoothSpectrum[i]
                        val tau = if (goal > current) .022f else .13f
                        var value = current + (goal - current) * (1f - kotlin.math.exp(-dt / tau))
                        if (value < .0001f) value = 0f
                        smoothSpectrum[i] = value
                    }
                    displayedFrame = HardstyleFrame(blend(displayedFrame.bass,target.bass),
                        // Hits (kick, burst) pass straight through: smoothing them only made them late and soft.
                        if (clockOn) target.kick else blend(displayedFrame.kick, target.kick),blend(displayedFrame.highs,target.highs),
                        blend(displayedFrame.energy,target.energy),if (clockOn) target.burst else blend(displayedFrame.burst, target.burst),blend(displayedFrame.build,target.build),
                        spectrum = smoothSpectrum.toList(),
                        highMotion = blend(displayedFrame.highMotion, if (playing && fresh) target.highMotion else 0f),
                        heavy = blend(displayedFrame.heavy, target.heavy),
                        grit = blend(displayedFrame.grit, target.grit),
                        bpm = target.bpm, snare = target.snare, crash = target.crash, sub = target.sub, level = target.level, screech = blend(displayedFrame.screech, target.screech),
                        bassLevel = target.bassLevel, air = target.air, subLevel = target.subLevel,
                        presence = target.presence, beat = target.beat,
                        vocal = blend(displayedFrame.vocal, target.vocal), vocalHit = target.vocalHit)
                    if (playing && fresh && lyrics.isNotEmpty()) {
                        val firstSung = firstSungLine
                        if (firstSung != null) {
                            val corrected = vocalStartAligner.observe(framePosition - lyricsOffsetMs, firstSung.startMs,
                                rawTarget.vocal, rawTarget.vocalHit, rawTarget.screech)
                            if (corrected != autoLyricsOffsetMs) {
                                autoLyricsOffsetMs = corrected
                                android.util.Log.d("RaveLyrics", "Vokalstart: tekst forsinket automatisk ${corrected}ms")
                            }
                        }
                    }
                    // Camera shake (same rules as the website's WebPartyEngine.tick): calmer since 2026-11-20 — only in
                    // the drop, only driven by heavy, no fast tremble. Each heavy kick gives one soft push in a new random
                    // direction that settles with the kick; a screech adds a little to that push (no tremble of its own).
                    val dropOn = genre.hasDrops && playing && effectsOn && pi >= SHOW_DROP_FROM
                    partyDropOn = dropOn
                    with(density) {
                        val f = displayedFrame
                        val ramp = loudRamp(volume)
                        // On the beat only (beat clock), never on a raw kick: no shake off the beat.
                        val hit = shakeHit(clockPulse)
                        val punch = if (dropOn) partyProfile.shake * hit * volumeGain(volume) *
                            f.heavy * (SHAKE_PUNCH_DP.dp.toPx() + loudness(volume) * SHAKE_PUNCH_LOUD_DP.dp.toPx()) * (1f + ramp * SHAKE_LOUD_EXTRA) else 0f
                        val screechPush = if (dropOn) screechShake * f.screech * SHAKE_SCREECH_DP.dp.toPx() * volumeGain(volume) * hit else 0f
                        logFrame.shakePx = (punch + screechPush) / density.density   // in dp, comparable between phones (before Espen's «Risting»)
                        val push = ((punch + screechPush) * partyFx.shake).coerceAtMost(SHAKE_MAX_DP.dp.toPx())
                        if (hit < .3f) shakeDirection[1] = 1f
                        if (hit > .55f && shakeDirection[1] == 1f) {
                            shakeDirection[1] = 0f
                            shakeDirection[0] = (Math.random() * 2 * PI).toFloat()
                        }
                        val big = push > .5f
                        shakeX = if (big) cos(shakeDirection[0]) * push else 0f
                        shakeY = if (big) sin(shakeDirection[0]) * push else 0f
                        shakeRotation = if (big) (f.heavy * hit * SHAKE_ROTATION_DEG * partyFx.shake * if (shakeDirection[0] > PI) -1f else 1f) else 0f
                        // Genre motion: reggaeton bounces (scaled by the bar), rounded to whole px. No side-to-side sway (Espen 2026-11-18).
                        bounceY = kotlin.math.round(-look.bounceY * GENRE_BOUNCE_DP.dp.toPx() * strengthMul)
                        if (warmth != look.warmth) warmth = look.warmth
                    }
                    // The cover "breathes" with the overall loudness (Trap Nation: logo size follows a
                    // soft-kneed loudness), separate from the sharp kick pulse.
                    var lowBands = 0f
                    for (i in 0 until SPECTRUM_BANDS / 2) lowBands += smoothSpectrum[i]
                    lowBands /= (SPECTRUM_BANDS / 2).toFloat()
                    val knee = (5f * (1.2f * lowBands - lowBands.pow(1.2f))).coerceIn(0f, 1f).pow(.8f)
                    breath += (knee - breath) * (1f - kotlin.math.exp(-dt / if (knee > breath) .08f else .35f))
                    // Colour grade by song part: muted in intro/breakdown, vivid on the drop. Slow (1.5 s)
                    // so it never reads as an extra flash.
                    val gradeTarget = if (sw > .5f) when (songPhase.part) {
                        SongPart.INTRO, SongPart.BREAKDOWN, SongPart.OUTRO, SongPart.ANTI_CLIMAX -> -.6f
                        SongPart.VOCAL, SongPart.GROOVE -> 0f
                        SongPart.BUILDUP -> .35f
                        SongPart.DROP -> 1f
                    } else (-.4f + displayedFrame.energy * 1.2f).coerceIn(-.6f, .8f)
                    grade += ((if (playing) gradeTarget else 0f) - grade) * (1f - kotlin.math.exp(-dt / 1.5f))
                    // The aura (rave-core OrbGeometry): same inputs as the website. The cover is drawn with the same
                    // pulse scale the aura is shaped around, so the aura always lies outside the cover.
                    if (orbTrack != trackIdentity) { orbTrack = trackIdentity; orb.newSong() }   // dims softly, never blinks off
                    orb.source = if (micMode || sysMode) OrbSource.PCM else OrbSource.VISUALIZER
                    // Espen's aura sliders (Party-innstillinger → Auraen), read every frame.
                    orb.auraSize = partyFx.auraSize; orb.auraFloor = partyFx.auraFloor; orb.auraReach = partyFx.auraReach; orb.auraSharpness = partyFx.auraSharp
                    orbCoverKick = easeCoverKick(orbCoverKick, displayedFrame.kick, dt)
                    orbCoverScale = coverPulseScale(breath, orbCoverKick, displayedFrame.heavy, volume, phaseLevel)
                    orb.update(dt, playing, orbBands, hardstyleAudio.readDisplay(orbBands), orbSidePx, orbRadiusPx, orbCoverScale,
                        phaseLevel, partyProfile.spike, volume, displayedFrame.heavy, displayedFrame.kick, clockKick)
                    orbTick++
                    // Bakgrunnslys, sub-glød og snare-glød: jevnet som på nettsiden (opp 70 ms, ned 300 ms).
                    partyLight.update(dt, displayedFrame, smoothSpectrum.max(), phaseLevel, volume, structureWeight(v), dropOn)
                    // Analysis log: what was measured and what the effects did (one CSV line per bar).
                    if (playing && fresh) with(logFrame) {
                        positionMs = framePosition
                        beat = rawTarget.beat
                        this.part = part.name
                        dropKind = songPhase.dropKind.name
                        autoPart = autoPhase.part.name
                        autoDrop = autoPhase.dropKind.name
                        newPart = listener.part.name; newLevel = listener.level; pBuild = listener.pBuild; pDrop = listener.pDrop; pModel = listener.pBuildModel
                        partBy = when {
                            songPhase.manual -> "espen"
                            songPhase.correctionHolding -> "espen_hold"
                            songPhase.byMap -> "map"
                            else -> "auto"
                        }
                        this.genre = this@RaveActivity.genre.name
                        this.sub = sub.name
                        vibe = v; this.sw = sw; this.effectsOn = effectsOn; this.pi = pi; this.buildRise = buildRise
                        this.volume = this@RaveActivity.volume
                        bass = rawTarget.bass; kick = rawTarget.kick; heavy = rawTarget.heavy; grit = rawTarget.grit
                        screech = rawTarget.screech; subBass = rawTarget.sub; energy = rawTarget.energy
                        highMotion = rawTarget.highMotion; snare = rawTarget.snare; bpm = rawTarget.bpm
                        outHeavy = target.heavy; outGrit = target.grit; outKick = target.kick
                        strobe = partyProfile.strobe; particles = partyProfile.particles
                        spike = partyProfile.spike; this.density = partyProfile.density
                        // Phone heat every 5 s (cheap sticky broadcast + thermal service): is Party too heavy in the car?
                        if (nowMs - heatReadAt > 5_000L) { heatReadAt = nowMs; readHeat() }
                        tempC = heatTemp; thermal = heatStatus; headroom = heatHeadroom
                        analysisLog.frame(this, nowMs)
                    }
                }
            }
        }

        val palette = colors.mapIndexed { index, color ->
            val animated by animateColorAsState(color, tween(SWAP_WIDE_MS), label = "albumColor$index")
            animated
        }
        val hardPalette = remember(palette, warmth) {
            (if (palette == DEFAULT_COLORS) listOf(Color.Cyan, Color(0xFFAA44FF), Color(0xFFFF44BB)) else palette).map { color ->
                val hsv = FloatArray(3)
                android.graphics.Color.RGBToHSV((color.red*255).toInt(), (color.green*255).toInt(), (color.blue*255).toInt(), hsv)
                hsv[1] = max(hsv[1], .7f); hsv[2] = max(hsv[2], .85f)
                // Reggae/reggaeton: pull the hues toward warm red/gold/green (shortest way round the colour wheel).
                if (warmth > 0f) {
                    val warmHue = listOf(0f, 45f, 120f).minBy { w -> abs(((hsv[0] - w + 540f) % 360f) - 180f) }
                    val d = ((warmHue - hsv[0] + 540f) % 360f) - 180f
                    hsv[0] = (hsv[0] + d * WARMTH_PULL * warmth + 360f) % 360f
                }
                Color(android.graphics.Color.HSVToColor(hsv))
            }.ifEmpty { listOf(Color.Cyan, Color(0xFFAA44FF)) }
        }
        // Drop look 2: the colours rotate (one step per phrase), like an LD switching palettes.
        val showPalette = if (dropLook == 2 && hardPalette.size > 1) hardPalette.drop(1) + hardPalette.take(1) else hardPalette
        val lightCycleMillis = if (hardstyleOn) (BACKLIGHT_CYCLE_S * 1000f).toInt() else 32_000
        // Drift time: one round of 2π per light cycle. It keeps running instead of restarting at 0 every round:
        // the lights move up and down with sin(1.3·t), and a restart made them jump back every 32 s
        // (Espen 2026-12-09: «hakker plutselig tilbake»). Wrapped only after 10 rounds, where 1.3·t is whole too (13 rounds).
        var t by remember { mutableFloatStateOf(0f) }
        LaunchedEffect(lightCycleMillis, foreground, playing) {
            if (!foreground || !playing) return@LaunchedEffect
            var last = 0L
            while (true) {
                withFrameNanos { now ->
                    if (last != 0L && android.animation.ValueAnimator.areAnimatorsEnabled()) {
                        val dt = ((now - last) / 1_000_000f).coerceAtMost(100f)   // a paused screen never jumps ahead
                        t = (t + dt / lightCycleMillis * (2 * PI).toFloat()) % (20 * PI).toFloat()
                    }
                    last = now
                }
            }
        }

        var synthetic by remember { mutableFloatStateOf(0f) }
        LaunchedEffect(foreground, playing) {
            if (!foreground || !playing) {
                stopAudioCapture()
                beat = 0f
                level = 0f
                synthetic = 0f
                return@LaunchedEffect
            }
            startVisualizer()
            val start = SystemClock.uptimeMillis()
            while (true) {
                withFrameNanos { }
                if (beat > 0f) beat = if (beat < .002f) 0f else beat * .9f
                val nowMs = SystemClock.uptimeMillis()
                if (nowMs - volumeReadAt > 250) {
                    volumeReadAt = nowMs
                    volume = readVolume()
                    // Visualizer silent for 2.5 s while music plays → listen through the microphone;
                    // switch back when the Visualizer hears sound again.
                    // USB route changes can invalidate an AudioRecord. Give it time to recover.
                    // The phone's own sound (Spotify) first; the Visualizer and the microphone only when it is silent.
                    val sys = SystemAudioService.hearing(nowMs)
                    if (sys != sysMode) {
                        sysMode = sys
                        hardstyleAudio.reset(); hardstyleAudio.setBassCutInput(!sys && micSource?.bassCut == true); newMapSource()
                        android.util.Log.d("RaveGenre", "Party lytter via: ${if (sys) "systemlyd" else "telefonens lyd / mikrofon"}")
                    }
                    if (sys && micMode) stopMic()
                    if (systemAudioOn && !askedSystemAudio && hardstyleOn && playing && !SystemAudioService.running && !onCarScreen()) requestSystemAudio()
                    if (micMode && micSource?.isRunning != true) {
                        stopMic()
                        micRetryAt = nowMs + 2_500L
                    }
                    if (playing && visualizer != null && !micMode && !sys && nowMs >= micRetryAt &&
                        nowMs - lastVisualizerSoundAt > 2_500L &&
                        checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        startMic()
                        if (!micMode) micRetryAt = nowMs + 2_500L
                    }
                    if (micMode && nowMs - lastVisualizerSoundAt < 500L) { stopMic(); hardstyleAudio.reset() }
                }
                if (showLyrics && lyrics.isNotEmpty() && !hardstyleOn) pos = positionMs()
                if (!reactive) {
                    val phase = ((SystemClock.uptimeMillis() - start) % 500L) / 500f
                    synthetic = (1f - phase).pow(3) * 0.7f
                }
            }
        }
        val raw = if (hardstyleOn) 0f else if (reactive) max(level, beat) else synthetic
        val energy by animateFloatAsState(raw, tween(80), label = "energy")
        lyricsPulse = { if (hardstyleOn) max(displayedFrame.kick, displayedFrame.bass * .6f) else beat }
        val backdropBlend = remember(blurredArtChangedAt) { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(blurredArtChangedAt) {
            if (outgoingBlurredArt == null || !android.animation.ValueAnimator.areAnimatorsEnabled()) {
                backdropBlend.snapTo(1f)
                outgoingBlurredArt = null
            }
            else {
                backdropBlend.animateTo(1f, tween(SWAP_WIDE_MS, easing = androidx.compose.animation.core.EaseInOutCubic))
                outgoingBlurredArt = null
            }
        }

        Box(
            Modifier.fillMaxSize().background(Color(0xFF050505)).pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    controls = controls.touch(SystemClock.elapsedRealtime())
                    var validTap = !down.isConsumed
                    do {
                        val event = awaitPointerEvent()
                        val pointer = event.changes.firstOrNull { it.id == down.id }
                        validTap = validTap && event.changes.size == 1 && pointer != null &&
                            !pointer.isConsumed && (pointer.position-down.position).getDistance() <= viewConfiguration.touchSlop
                        awaitPointerEvent(PointerEventPass.Final)
                        validTap = validTap && event.changes.none { it.isConsumed }
                        controls = controls.touch(SystemClock.elapsedRealtime())
                        if (event.changes.none { it.pressed }) {
                            if (validTap) controls = controls.tap(SystemClock.elapsedRealtime())
                            break
                        }
                    } while (true)

                }
            }
        ) {
            // Background shakes with the scene, slightly zoomed in so its edges never show.
            val brushes = remember { BackdropBrushes() }
            Canvas(Modifier.fillMaxSize().onGloballyPositioned {
                sceneOrigin = it.positionInRoot()
            }.sceneShake(overscan = true)) {
                val w = size.width
                val h = size.height
                val base = min(w, h)
                val lightTravel = if (hardstyleOn) .40f else .22f
                // Party lights swell softly with the bass (eased in the frame loop, like the website's partyHit / subGlow).
                val partyHit = if (hardstyleOn) partyLight.partyHit else 0f
                val heavyFlash = if (hardstyleOn) displayedFrame.heavy * displayedFrame.kick * (.6f + .4f * loudness(volume)) else 0f
                // Sub bass → glow; screech → colour shift toward the next palette colour.
                val showOn = if (hardstyleOn) structureWeight(vibe) else 0f
                val subGlow = if (hardstyleOn) partyLight.subGlow else 0f
                val screechTint = (displayedFrame.screech * .7f * showOn).coerceAtMost(.7f)
                // Blurred album cover fills the background and drifts slowly (Ken Burns), both modes.
                val g = if (hardstyleOn) grade else 0f
                val bg = blurredArt
                val oldBg = outgoingBlurredArt
                val blend = if (oldBg == null) 1f else backdropBlend.value
                fun drawBackdrop(image: androidx.compose.ui.graphics.ImageBitmap, alpha: Float) {
                    if (alpha <= 0f) return
                    val zoom = 1.2f + .04f * sin(t) + (if (hardstyleOn) breath * .03f else 0f)
                    val fit = max(w / image.width, h / image.height) * zoom
                    val dw = image.width * fit; val dh = image.height * fit
                    val ox = (w - dw) / 2f + w * .03f * cos(t); val oy = (h - dh) / 2f + h * .03f * sin(t)
                    drawImage(image, srcOffset = androidx.compose.ui.unit.IntOffset.Zero, srcSize = androidx.compose.ui.unit.IntSize(image.width, image.height),
                        dstOffset = androidx.compose.ui.unit.IntOffset(ox.toInt(), oy.toInt()), dstSize = androidx.compose.ui.unit.IntSize(dw.toInt(), dh.toInt()),
                        alpha = alpha, colorFilter = gradeFilter(g), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium)
                }
                if (oldBg != null) drawBackdrop(oldBg, .6f * (1f - blend))
                if (bg != null) drawBackdrop(bg, .6f * blend)
                if (bg != null || oldBg != null) {
                    // Dark toning so the cover, ring and text stay on top (a bit lighter on the drop).
                    drawRect(Color.Black.copy(alpha = ((.38f - g * .08f).coerceIn(.25f, .5f) * dimF).coerceAtMost(.9f)))
                }
                val blobAlpha = if (bg != null || oldBg != null) .55f else 1f
                // Each light is one cached unit-radius gradient, moved and scaled while drawing (none made per frame).
                val partyEnergy = if (hardstyleOn) 0f else energy
                palette.forEachIndexed { i, _ ->
                    val a = t + i * 2.1f
                    val drift = Offset(w * (0.5f + lightTravel * cos(a)), h * (0.5f + lightTravel * .9f * sin(a * 1.3f)))
                    val hitAngle = i * 2.399963f
                    val c = drift + Offset(cos(hitAngle), sin(hitAngle)) * (base * partyHit * BACKLIGHT_HIT_TRAVEL)
                    val r = base * (0.6f + 0.35f * partyEnergy) * (1f + partyHit * .1f)
                    val alpha = ((0.45f + 0.35f * partyEnergy + partyHit * .18f + subGlow) * blobAlpha).coerceIn(0f, .95f)
                    // A screech pulls the colour toward the next palette colour: shown as a cross-fade between two cached lights.
                    val toward = if (screechTint > .01f) screechTint else 0f
                    translate(c.x, c.y) {
                        scale(r, Offset.Zero) {
                            drawCircle(brushes.blob(palette, i), 1f, Offset.Zero, alpha = alpha * (1f - toward))
                            if (toward > 0f) drawCircle(brushes.blob(palette, i + 1), 1f, Offset.Zero, alpha = alpha * toward)
                        }
                    }
                }
                val beatNow = beat
                if (beatNow > 0.02f) {
                    drawRect(brushes.beat(center, max(w, h) * 0.75f, palette.first(), w, h), alpha = 0.22f * beatNow)
                }
                // Breath in before the drop: the lights go almost dark.
                if (dip > .01f) drawRect(Color.Black.copy(alpha = PRE_DROP_DIP_DEPTH * dip))
                // Strobe: max volume + heavy distorted kicks (zaag etc.) flash the whole scene,
                // alternating cover colours. Kick decays in ~85 ms, so each flash is short.
                // Rock flashes on cymbal crashes instead; rap and standard have no strobe.
                // HARD mixes the two: hardstyle flashes on heavy kicks, rock on cymbals.
                val strobeSource = max(displayedFrame.kick * displayedFrame.heavy, displayedFrame.crash * hardWeight(vibe))
                // Hardstyle strobes from 70 % volume (max chaos on the drop); others from 85 %.
                val strobeFrom = .85f - .15f * hardWeight(vibe)
                val strobeRaw = if (hardstyleOn) partyProfile.strobe * strobeSource *
                    ((volume - strobeFrom) / .15f).coerceIn(0f, 1f) else 0f
                // Safety: never more than 2.5 flashes per second (under the 3 Hz limit for people
                // sensitive to flashing light) — matters at uptempo, where kicks come 3+ times/s.
                val strobeNow = SystemClock.uptimeMillis()
                // All flash types share one budget: at most 3 full-screen flashes in any second.
                // Espens «Strobe» ganger bare styrken (når den tennes er som før); 0× = tennes ikke, bruker ikke budsjettet.
                if (partyFx.strobe > 0f && strobeRaw > .3f && strobeNow - lastStrobeAt >= 400L && flashBudget.tryFlash(strobeNow)) { lastStrobeAt = strobeNow; strobeColorIndex++ }
                val strobe = if (strobeNow - lastStrobeAt < 120L) strobeRaw * partyFx.strobe else 0f
                if (strobe > 0.03f) {
                    // Each flash takes the next cover colour.
                    // Mixed with white: no saturated (red) colour flashes.
                    val strobeColor = androidx.compose.ui.graphics.lerp(hardPalette[strobeColorIndex % hardPalette.size], Color.White, STROBE_WHITE_MIX)
                    drawRect(strobeColor.copy(alpha = (0.45f * strobe).coerceAtMost(.45f)))
                    drawRect(
                        Brush.radialGradient(
                            listOf(Color.White.copy(alpha = (0.35f * strobe).coerceAtMost(1f)), Color.Transparent),
                            center = center, radius = max(w, h) * 0.6f
                        )
                    )
                }
                // The white heavy-flash obeys the same 2.5-flashes-per-second cap as the strobe.
                val flashNow = SystemClock.uptimeMillis()
                val flashes = partyFx.flashes
                if (flashes > 0f && heavyFlash > .3f && flashNow - lastHeavyFlashAt >= 400L && flashNow - lastStrobeAt >= 120L &&
                    flashBudget.tryFlash(flashNow)) lastHeavyFlashAt = flashNow
                if (heavyFlash > 0.02f && flashNow - lastHeavyFlashAt < 120L) {
                    drawRect(
                        Brush.radialGradient(
                            listOf(Color.White.copy(alpha = (0.25f * heavyFlash * flashes).coerceAtMost(1f)), Color.Transparent),
                            center = center, radius = max(w, h) * 0.9f
                        )
                    )
                }
                // Drop: a faint cover-coloured glow lifts the whole scene (eased over 1.5 s, not a flash).
                if (g > .05f) drawRect(hardPalette[0].copy(alpha = .07f * g), blendMode = androidx.compose.ui.graphics.BlendMode.Screen)
                // The drop's single big hit (fades out over ~0.6 s).
                val hit = dropHit * flashes
                if (hit > .02f) drawRect(
                    Brush.radialGradient(
                        listOf(Color.White.copy(alpha = (.6f * hit).coerceAtMost(1f)), hardPalette.first().copy(alpha = (.3f * hit).coerceAtMost(1f)), Color.Transparent),
                        center = center, radius = max(w, h) * .9f
                    )
                )
                // Calm parts get a deeper vignette, the drop opens up.
                drawRect(brushes.vignette(center, max(w, h) * 0.8f, w, h), alpha = (0.65f - g * .12f).coerceIn(.5f, .8f))
            }

            val showVideo = foreground && videoOn && videoPlaying && videoId != null
            // Count how long each clip is actually watched; the one watched longest becomes the song's
            // first video next time and is the one stored on the phone.
            LaunchedEffect(videoId, showVideo, playing) {
                val url = videoId ?: return@LaunchedEffect
                if (!showVideo || !playing) return@LaunchedEffect
                val key = videoKey
                var acc = 0L
                fun flush() { val ms = acc; acc = 0L; if (ms > 0) Thread { RaveVideoCache.addWatch(this@RaveActivity, key, url, ms) }.start() }
                try {
                    while (true) { delay(1_000); acc += 1_000; if (acc >= 10_000) flush() }
                } finally { flush() }
            }
            if (foreground && videoOn && videoId != null) {
                androidx.compose.runtime.key(videoId) {
                    AndroidView(
                        factory = { ctx ->
                            val clip = videoClips[videoIndex]; val url = clip.url
                            if (clip.kind == SpotifyVideoLookup.Kind.YOUTUBE)
                                YouTubeClipView(ctx, url, onFrame = { videoPlaying = true }, onFailure = { permanent -> dropVideo(url, permanent) })
                            else SilentClipView(ctx, url, onFrame = { videoPlaying = true }, onFailure = { permanent -> dropVideo(url, permanent) },
                                // One video per song on the phone: the first choice (the song's own video when it has one).
                                // Stored: the song's favourite, or the first choice when none has been watched long enough.
                                store = url == (RaveVideoCache.favouriteOf(videoKey) ?: videoClips.firstOrNull()?.url))
                        },
                        update = { (it as ClipPlayer).setPlaying(playing) },
                        onRelease = { (it as ClipPlayer).release() },
                        // The music video shakes with the scene too (zoomed slightly so edges never show).
                        modifier = Modifier.fillMaxSize().sceneShake(overscan = true)
                    )
                }
            }

            if (hardstyleOn && foreground) {
                coverCenter?.let { center ->
                    HardstyleBackdrop(Modifier.fillMaxSize().graphicsLayer { alpha = 1f - PRE_DROP_DIP_DEPTH * dip }.sceneShake(),
                        { displayedFrame }, partyLight, showPalette, showVideo,
                        center, { orbSidePx }, { orbRadiusPx }, volume, profile = { partyProfile }, fx = partyFx)
                }
                SongAfterglow(coverCenter)
                // Koko the ghost: glide in the build-up, hakken in the drop, glide and a bow (KokoShow in rave-core).
                if (showKoko) androidx.compose.runtime.key(trackIdentity) {
                    RaveDancer(Modifier.fillMaxSize(), { now ->
                        val f = displayedFrame
                        KokoInput(now, playing, genre == Genre.HARDSTYLE, songPhase.part, songPhase.effectsAllowed, listener.pBuildModel,
                            rawKick = if (now - hardstyleAudioAt < 300) hardstyleFrame.kick else 0f, kick = f.kick, heavy = f.heavy, bpm = f.bpm)
                    }, volume)
                }
                // Film grain: a tiled noise texture over the scene (under cover, text and buttons),
                // moved ~15x a second by its own small clock, barely visible.
                val grain = remember { androidx.compose.ui.graphics.ShaderBrush(androidx.compose.ui.graphics.ImageShader(grainTexture,
                    androidx.compose.ui.graphics.TileMode.Repeated, androidx.compose.ui.graphics.TileMode.Repeated)) }
                var grainStep by remember { mutableLongStateOf(0L) }
                LaunchedEffect(playing) { while (playing) { delay(66L); grainStep++ } }
                Canvas(Modifier.fillMaxSize()) {
                    val step = grainStep
                    val dx = ((step * 73L) % 128L).toFloat(); val dy = ((step * 151L) % 128L).toFloat()
                    translate(-dx, -dy) {
                        drawRect(grain, size = androidx.compose.ui.geometry.Size(size.width + 128f, size.height + 128f), alpha = .06f,
                            blendMode = androidx.compose.ui.graphics.BlendMode.Overlay)
                    }
                }
            }
            ColorWave()
            // The clock never stands on anything (Espen 2026-12-07): only what stands right under it moves down
            // («nummer 3»), so e.g. the cover keeps its size when the clock is over the lyrics.
            val rootCfg = androidx.compose.ui.platform.LocalConfiguration.current
            val wide = wideScreen(rootCfg)
            val rootPreset = layoutPreset?.let { if (wide) it.landscape else it.portrait }
            val carPlayer = wide && LocalCarScreen.current && raveMode == RaveMode.STANDARD &&
                rootPreset == null && rootCfg.screenWidthDp >= 608f * LocalRaveScale.current
            val clockCorner = if (rootPreset != null) rootPreset.corner.takeIf { rootPreset.showClock } else clockPlace.corner
            val clockScale = (rootPreset?.clockF ?: 1f) * clockCarF()
            // How far from the screen edge the clock's figures reach: they sit centred in the gear's row (16 + 64).
            // Worked out, not measured, so nothing jumps a frame later.
            val clockFont = with(androidx.compose.ui.platform.LocalDensity.current) { (20.us * clockScale).toDp() }
            val clockReach = if (clockCorner == null) 0.dp else {
                val figures = clockFont * 1.2f
                16.u + (maxOf(64.u, figures) + figures) / 2
            }
            /** The clock's width (five tabular figures), with a little air. */
            val clockWidth = clockFont * 3.2f
            val clockTop = clockCorner?.startsWith("t") == true
            val clockBottom = clockCorner?.startsWith("b") == true
            // Same layout with or without video: cover, title and controls stay in place,
            // the music video just plays behind them with a dark veil for readability.
            BoxWithConstraints(
                Modifier.fillMaxSize()
                    .background(when {
                        // Filmvisning: a light veil, so the video is what you see (website: .landscape-cinema .veil).
                        showVideo -> Color.Black.copy(alpha = ((if (raveMode == RaveMode.CINEMA) 0.3f else 0.55f) * dimF).coerceAtMost(.9f))
                        else -> Color.Transparent
                    })
                    .padding(start = 24.u, end = 24.u, top = 24.u,
                        bottom = if (clockBottom) maxOf(24.u, clockReach + 8.u) else 24.u),
                contentAlignment = Alignment.Center
            ) {
                val presetV = rootPreset
                // Room under a top clock, for what stands right under it. This box lies 24 in from the screen's edges.
                val room = if (clockTop) maxOf(0.dp, clockReach + 8.u - 24.u) else 0.dp
                val boxWidth = maxWidth
                val (clockFrom, clockTo) = when (clockCorner) {
                    "tl" -> 68.u to 68.u + clockWidth                     // right after the gear's place (16 + 64 + 12 − 24)
                    "tc" -> boxWidth / 2 - clockWidth / 2 to boxWidth / 2 + clockWidth / 2
                    else -> boxWidth + 8.u - clockWidth to boxWidth + 8.u  // 16 from the screen's edge
                }
                /** Does the clock stand above this span (left to right, in this box)? */
                fun underClock(from: Dp, to: Dp) = room > 0.dp && clockFrom < to && clockTo > from
                LaunchedEffect(wide, layoutPreset?.id, presetV?.base) {
                    layoutPreset?.let { active ->
                        val selected = LayoutPresets.modeFor(presetV!!.base, !wide)
                        if (selected != raveMode) selectMode(selected)
                    }
                }
                androidx.compose.runtime.CompositionLocalProvider(LocalPresetVariant provides presetV) {
                // On wide screens (the car): cover with title and buttons underneath. Centered
                // without lyrics; slides smoothly to the left when lyrics come in on the right.
                if (wide) {
                    val layoutHeight = maxHeight.value
                    val layoutWidth = maxWidth.value
                    // Drop the empty panel, preserving the preference for the next song.
                    val lyricsPanel = showLyrics && (!LocalCarScreen.current ||
                        (lyricsState.isNotEmpty() && !(lyricsState == "none" && noLyricsHiddenFor == lyricsKey)))
                    val lyricsShift by animateFloatAsState(
                        if (!carPlayer && lyricsPanel) 1f else 0f,
                        tween(350, easing = androidx.compose.animation.core.CubicBezierEasing(.77f, 0f, .175f, 1f)),
                        label = "lyricsShift"
                    )
                    val scale = LocalRaveScale.current
                    // Tidslinjen under ⏮ ⏯ ⏭ får ekte plass mens knappene vises: coveret viker mykt litt (bare der det trengs)
                    // og kommer tilbake når de forsvinner (Espen 2026-12-14: «det går greit å flytte på coveret … men retter seg»).
                    val barRoom = if (LocalCarScreen.current) maxOf(48f / scale, 44f) + 2f else 34f
                    val progressRoom by animateFloatAsState(if (!carPlayer && transportVisible && progressOn) barRoom else 0f, tween(300), label = "progressRoom")
                    val pr = progressRoom * scale
                    val mode = raveMode
                    val buttonsInPanel = lyricsPanel && mediaTogglesVisible
                    if (mode == RaveMode.PARTY) {
                        // Party-scene (as on the website): title | the cover, big, in the middle | lyrics.
                        // ⏮ ⏯ ⏭ under the cover in a slot that is always kept free (as the website's dock),
                        // so nothing moves when they show; the title column always leaves room for the vibe slider.
                        // Coverstørrelse over 100 % (Espen 2026-12-14: «føles ikke som det skjer en forskjell»): plassen til ⏮ ⏯ ⏭
                        // holdes bare av mens de vises. Borte = coveret får hele høyden; vises de, krymper coveret mykt tilbake
                        // (lov: «retter seg da det er vekke igjen»). 100 % og Mine oppsett: plassen holdes alltid, som før.
                        val bigCover = presetV == null && coverPct > 100
                        val slotShown by animateFloatAsState(if (!bigCover || transportVisible) 1f else 0f, tween(300), label = "partySlot")
                        val fullSlot = 100f * scale + pr
                        val transportSlot = fullSlot * slotShown
                        // Mine oppsett: bigger/smaller cover, never past the free height or half the width.
                        val partyCover = (if (bigCover)
                            (minOf(layoutWidth * 0.34f, layoutHeight - fullSlot) * coverPct / 100f)
                                // «Enda større» (Espen 2026-12-14): opptil 62 % av bredden (50 % med tekst, så teksten får plass)
                                // og helt ut til kanten når knappene er borte («så nærme kanten som mulig»).
                                .coerceAtMost(minOf(layoutWidth * (if (lyricsPanel) 0.5f else 0.62f), layoutHeight - transportSlot - 6f * scale * (1f - slotShown)))
                        else (minOf(layoutWidth * 0.34f, layoutHeight - transportSlot) * (presetV?.coverF ?: 1f))
                            .coerceAtMost(minOf(layoutWidth * 0.5f, layoutHeight - transportSlot)))
                            .coerceAtLeast(120f).dp
                        // Large covers already have a 7% inset for the aura. Reclaim the extra
                        // gutter for long titles instead of squeezing them as controls disappear.
                        val gap = if (LocalCarScreen.current && bigCover) 24.u * slotShown else 24.u
                        val side = (boxWidth - partyCover) / 2 - gap
                        val midRoom = if (underClock(side + gap, boxWidth - side - gap)) room else 0.dp
                        val leftRoom = if (underClock(0.dp, side)) room else 0.dp
                        val rightRoom = if (underClock(boxWidth - side, boxWidth)) room else 0.dp
                        Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.weight(1f).fillMaxHeight().padding(top = leftRoom), contentAlignment = Alignment.Center) {
                                Info(Modifier.fillMaxWidth(), Alignment.CenterHorizontally, includeLyrics = false, transportVisible = false, mediaTogglesVisible = false, modeButtonsAllowed = false, compact = false, fitTitle = true)
                            }
                            Spacer(Modifier.width(gap))
                            Column(Modifier.clearOfTop(midRoom, 24.u), horizontalAlignment = Alignment.CenterHorizontally) {
                                // The reserved transport slot lifts the cover above the screen's center.
                                // Nudge the cover down while keeping the buttons in their existing slot.
                                val nudge = if (LocalCarScreen.current) 14.u else 32.u
                                Box(Modifier.offset { androidx.compose.ui.unit.IntOffset(0, (nudge * slotShown).roundToPx()) }) {
                                    ReactiveCover(partyCover, displayedFrame, showPalette, sceneOrigin) { center, _ ->
                                        coverCenter = center
                                    }
                                }
                                Box(Modifier.height(transportSlot.dp), contentAlignment = Alignment.BottomCenter) {
                                    if (transportVisible) TransportRow(::buttonInteraction)
                                }
                            }
                            Spacer(Modifier.width(gap))
                            // The buttons get the whole column while they show (3 s), then the lyrics come back.
                            // Anchored at the top with Tekst/Video last, so nothing moves when those come or go.
                            Box(Modifier.weight(1f).fillMaxHeight().padding(top = rightRoom), contentAlignment = Alignment.Center) {
                                if (mediaTogglesVisible) Box(Modifier.align(Alignment.TopStart).padding(top = 8.u).verticalScroll(rememberScrollState())) { ModeButtons(mediaTogglesVisible, mediaLast = true) }
                                else if (lyricsShift > 0.001f)
                                    LyricsPanel(Modifier.fillMaxWidth().heightIn(max = partyCover), lyricsShift, false, mediaTogglesVisible)
                            }
                        }
                    } else if (carPlayer) {
                        // Only the right column changes when the first lyric arrives.
                        val gap = 24.u
                        val width = minOf((boxWidth - gap) / 2, boxWidth - gap - 276.u)
                        val gearRoom = if (transportVisible) 64.u else 0.dp
                        val top = maxOf(gearRoom, if (underClock(0.dp, width)) room else 0.dp)
                        val textTop = if (underClock(width + gap, boxWidth)) room else 0.dp
                        CarPlayer(width, gap, top, textTop, maxHeight,
                            showLyrics && standardTextReady, transportVisible, mediaTogglesVisible, displayedFrame, showPalette, sceneOrigin) {
                            coverCenter = it
                        }
                    } else if (mode == RaveMode.CINEMA) {
                        // Filmvisning: just the video. The song's name on top, no cover; the lyrics (Tekst on/off)
                        // low on the right over the video; ⏮ ⏯ ⏭ bottom left only while the buttons show.
                        Box(Modifier.fillMaxSize()) {
                            Column(Modifier.align(Alignment.TopCenter).padding(top = if (underClock(boxWidth * 0.25f, boxWidth * 0.75f)) room else 0.dp)
                                .fillMaxWidth(0.5f), horizontalAlignment = Alignment.CenterHorizontally) {
                                Info(Modifier.fillMaxWidth(), Alignment.CenterHorizontally, includeLyrics = false, transportVisible = false, mediaTogglesVisible = false, modeButtonsAllowed = false, compact = true)
                            }
                            // Bottom row: ⏮ ⏯ ⏭ on the left; with Tekst off the view buttons on the right of it (never on top of each other).
                            Row(Modifier.align(Alignment.BottomStart).fillMaxWidth(if (lyricsPanel) 0.42f else 1f), verticalAlignment = Alignment.Bottom) {
                                if (transportVisible) TransportRow(::buttonInteraction)
                                Spacer(Modifier.width(16.u))
                                Box(Modifier.weight(1f), contentAlignment = Alignment.BottomEnd) {
                                    if (!lyricsPanel && mediaTogglesVisible) ModeButtons(mediaTogglesVisible)
                                }
                            }
                            if (lyricsShift > 0.001f)
                                LyricsPanel(
                                    Modifier.align(Alignment.BottomEnd).fillMaxWidth(0.56f)
                                        .height(minOf(minOf(layoutHeight * 0.4f, 420f * scale) + if (buttonsInPanel) 160f * scale else 0f,
                                        layoutHeight - 60f * scale - (if (underClock(boxWidth * 0.44f, boxWidth)) room.value else 0f)).dp),
                                    lyricsShift, buttonsInPanel, mediaTogglesVisible
                                )
                        }
                    } else Row(
                        Modifier.fillMaxSize(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Cover gets what is left after title, artist and buttons (~150 dp scaled),
                        // so everything always fits vertically — tuned for the Kenwood 800x480 screen.
                        // Tekstfokus: a narrow cover column (40/60) with a smaller cover.
                        val left = presetV?.splitF ?: if (mode == RaveMode.LYRICS) 0.40f else 0.44f
                        // Decided from where the lyrics are going (not mid-slide), and eased with the slide.
                        val coverRoom by androidx.compose.animation.core.animateDpAsState(
                            if (underClock(0.dp, if (lyricsPanel) boxWidth * left else boxWidth)) room else 0.dp,
                            tween(350, easing = androidx.compose.animation.core.CubicBezierEasing(.77f, 0f, .175f, 1f)), label = "coverRoom")
                        val panelRoom = if (underClock(boxWidth * left, boxWidth)) room else 0.dp
                        val baseCover = if (mode == RaveMode.LYRICS)
                            minOf(layoutHeight - 150f * scale - pr, layoutWidth * 0.18f, 200f * scale).coerceAtLeast(80f)
                        else minOf(layoutHeight - 150f * scale - pr, layoutWidth * 0.4f, 300f * scale).coerceAtLeast(120f)
                        // Mine oppsett: the cover grows or shrinks, but only into free height (a bigger title takes
                        // more of it), so title and buttons always fit; the split sets the cover column's share.
                        // …and never wider than its own column when the lyrics share the screen.
                        // Coverstørrelse (2026-12-14): over 100 % får coveret også høyden ⏮ ⏯ ⏭ brukte; de legger seg da
                        // oppå coverets nedre del når de vises, så ingenting flytter seg. 100 % uten oppsett = helt som før.
                        // Mine oppsett: som før (taket gir plass til ⏮ ⏯ ⏭ under coveret).
                        val withTransport = layoutHeight - 150f * scale - pr
                        val coverSize = (presetV?.let { v ->
                            (baseCover * v.coverF).coerceAtMost(minOf(layoutHeight - (95f + 55f * v.titleF) * scale - pr,
                                if (lyricsPanel) layoutWidth * left * 0.9f else layoutWidth * 0.6f)).coerceAtLeast(80f)
                        } ?: if (coverPct == 100) baseCover
                            else (baseCover * coverPct / 100f).coerceAtMost(minOf(layoutHeight - 95f * scale,
                                if (lyricsPanel) layoutWidth * left * 0.9f else layoutWidth * 0.6f)).coerceAtLeast(80f)).dp
                        val transportOnCover = presetV == null && coverPct > 100 && coverSize.value > withTransport + .5f
                        val car = LocalCarScreen.current
                        val column = Modifier.weight(left + (1f - left) * (1f - lyricsShift))
                        Column(
                            if (car) column.padding(top = maxOf(coverRoom, 64.u)) else column.clearOfTop(coverRoom, 24.u),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            // Measure title, artist and controls first. The artwork only occupies
                            // the remaining space, including when Android enlarges the type.
                            BoxWithConstraints(Modifier.weight(1f, fill = false)) {
                                val side = minOf(coverSize, maxWidth, maxHeight)
                                Box(Modifier.size(side), contentAlignment = Alignment.BottomCenter) {
                                    ReactiveCover(side, displayedFrame, showPalette, sceneOrigin) { center, _ ->
                                        coverCenter = center
                                    }
                                    if (transportOnCover && transportVisible)
                                        // Med Party er det synlige coveret 86 % av plassen: pillen løftes inn på bildet. Trykk på pillen
                                        // går aldri videre til coverets Party-trykk.
                                        Box(Modifier.wrapContentSize(unbounded = true).padding(bottom = 10.u + if (hardstyleOn) side * .07f else 0.dp).clip(if (progressOn) RoundedCornerShape(22.u) else RoundedCornerShape(50))
                                            .background(Color(0x99000000)).pointerInput(Unit) { detectTapGestures { buttonInteraction() } }.padding(6.u)) {
                                            TransportRow(::buttonInteraction)
                                        }
                                }
                            }
                            Spacer(Modifier.height(12.u))
                            Info(Modifier.fillMaxWidth(), Alignment.CenterHorizontally, includeLyrics = false, transportVisible = transportVisible && !transportOnCover, mediaTogglesVisible = false, onTransportInteraction = ::buttonInteraction, modeButtonsAllowed = false, compact = true, wrapTitle = car)
                        }
                        if (lyricsShift > 0.001f) {
                            Spacer(Modifier.width((24f * lyricsShift).u))
                            LyricsPanel(Modifier.weight((1f - left) * lyricsShift).fillMaxHeight().padding(top = panelRoom), lyricsShift, buttonsInPanel, mediaTogglesVisible)
                        }
                    }
                    // Without lyrics the mode buttons sit in the top-right corner: always free,
                    // so they never cover the play buttons, even on the small Kenwood screen.
                    // (Party-scene and Filmvisning place them in their own layout.)
                    if (!carPlayer && raveMode != RaveMode.PARTY && raveMode != RaveMode.CINEMA && !lyricsPanel && mediaTogglesVisible) {
                        Box(Modifier.align(Alignment.TopEnd).padding(top = if (underClock(boxWidth - 220.u, boxWidth)) room else 0.dp)) {
                            ModeButtons(mediaTogglesVisible)
                        }
                    }
                } else {
                    val f = if (showLyrics) 0.62f else 1f
                    val artSize: Dp = if (wide) (min(maxHeight.value * 0.72f, 340f * LocalRaveScale.current) * f).dp
                        else (min(maxWidth.value * 0.75f, 340f * LocalRaveScale.current) * f * (presetV?.coverF ?: 1f))
                            .coerceAtMost(min(maxWidth.value * 0.9f, maxHeight.value * 0.5f)).dp
                    if (wide) {
                    Row(Modifier.clearOfTop(room, 24.u), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
                        ReactiveCover(artSize, displayedFrame, showPalette, sceneOrigin) { center, _ ->
                            coverCenter = center
                        }
                        Spacer(Modifier.width(40.u))
                        Info(Modifier.widthIn(max = if (showLyrics) 680.u else 520.u), Alignment.Start, transportVisible = transportVisible, mediaTogglesVisible = mediaTogglesVisible, onTransportInteraction = ::buttonInteraction)
                    }
                } else if ((presetV?.let { LayoutPresets.PORTRAIT_IDS[it.base] } ?: raveMode) == RaveMode.CINEMA) {
                    Column(Modifier.clearOfTop(room, 24.u), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                        Info(Modifier, Alignment.CenterHorizontally, transportVisible = transportVisible, mediaTogglesVisible = mediaTogglesVisible, onTransportInteraction = ::buttonInteraction)
                    }
                } else {
                    // Telefonen på høykant (Espen 2026-12-14): som Spotifys «spilles nå». Stort cover øverst, tittel og artist
                    // til venstre, tidslinje du kan dra i, og ⏮ ⏯ ⏭ som alltid vises. Bilen er alltid bred og ser aldri dette.
                    // Alt står fast ovenfra (som Spotify): coveret i full bredde endrer seg aldri når knappene eller teksten
                    // kommer og går. Teksten fyller plassen under knappene, bare når sangen har tekst. Visning-knappene
                    // legger seg oppå nederst mens de vises.
                    val top = maxOf(room, 56.u)
                    val withLyrics = showLyrics && lyricsState == "ok"
                    // Tittel og artist, pluss tidslinje og ⏮ ⏯ ⏭ når de vises: skjult får coveret plassen (der skjermen har den).
                    val below by androidx.compose.animation.core.animateDpAsState(if (transportVisible) 250.u else 110.u, tween(300), label = "phoneBelow")
                    // Uten tekst (Espen 2026-12-14): ingen død plass der teksten ville stått. Coveret står midt i plassen over,
                    // tittel, tidslinje og ⏮ ⏯ ⏭ står nederst, som Spotify. Med tekst: som før (alt ovenfra, teksten under).
                    val side = (if (withLyrics) minOf(maxWidth, maxHeight - top - below) else minOf(maxWidth, maxHeight - top - 250.u - 96.u))
                        .coerceAtLeast(120.u) * (presetV?.coverF ?: 1f).coerceAtMost(1f)
                    Column(Modifier.fillMaxSize().padding(top = top), horizontalAlignment = Alignment.CenterHorizontally) {
                        if (withLyrics) ReactiveCover(side, displayedFrame, showPalette, sceneOrigin) { center, _ ->
                            coverCenter = center
                        } else BoxWithConstraints(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                            // «Bruk enda mer plass» (Espen 2026-12-14): all høyden som er igjen (målt, ikke anslått), og i
                            // bredden nesten ut til skjermkanten (4 luft i stedet for 24). Står fast når knappene kommer og går.
                            val big = minOf(maxWidth + 40.u, maxHeight + 24.u).coerceAtLeast(120.u) * (presetV?.coverF ?: 1f).coerceAtMost(1f)
                            Box(Modifier.wrapContentSize(unbounded = true)) {
                                ReactiveCover(big, displayedFrame, showPalette, sceneOrigin) { center, _ ->
                                    coverCenter = center
                                }
                            }
                        }
                        Spacer(Modifier.height(20.u))
                        Info(Modifier.fillMaxWidth(), Alignment.Start, includeLyrics = false, transportVisible = false, mediaTogglesVisible = false, modeButtonsAllowed = false, compact = true)
                        // Tidslinje og ⏮ ⏯ ⏭ følger samme regel som ellers: borte etter noen sekunder, et trykk henter dem.
                        // Plassen står, så ingenting flytter seg; skjult tar de ikke imot trykk.
                        val shown by animateFloatAsState(if (transportVisible) 1f else 0f, tween(250), label = "phoneControls")
                        Column(Modifier.graphicsLayer { alpha = shown }) {
                            if (progressOn) {
                                Spacer(Modifier.height(14.u))
                                SongProgress(::buttonInteraction, enabled = transportVisible)
                            }
                            Spacer(Modifier.height(if (progressOn) 6.u else 20.u))
                            PhoneTransport(::buttonInteraction, enabled = transportVisible)
                        }
                        if (withLyrics) {
                            Spacer(Modifier.height(16.u))
                            LyricsPanel(Modifier.fillMaxWidth().weight(1f), 1f, false, mediaTogglesVisible)
                        } else Spacer(Modifier.height(96.u))   // fri plass til Tekst/Video-knappene nederst
                    }
                    if (mediaTogglesVisible) Box(Modifier.align(Alignment.BottomStart)) { ModeButtons(mediaTogglesVisible) }
                }
                }
                }
            }

            // The clock: in the gear's row (16 from the edges, 64 high), top left right after the gear's place.
            if (clockCorner != null) {
                val start = clockCorner.endsWith("l"); val centre = clockCorner.endsWith("c")
                Box(Modifier.align(when (clockCorner) {
                        "tl" -> Alignment.TopStart; "tc" -> Alignment.TopCenter; "tr" -> Alignment.TopEnd
                        "bl" -> Alignment.BottomStart; else -> Alignment.BottomEnd })
                    .padding(16.u).heightIn(min = 64.u).padding(start = if (clockCorner == "tl") 76.u else 0.u),
                    contentAlignment = if (start) Alignment.CenterStart else if (centre) Alignment.Center else Alignment.CenterEnd) {
                    PresetClock(Modifier, clockScale)
                }
            }

            // Keep the upcoming track beside the lower player area, away from the song title and cover.
            // In every mode, not only Party (Espen 2026-12-02); Party's song list takes the place when open.
            if (!carPlayer && foreground && !musicOpen && playlistOrigin == null && !(LocalCarScreen.current && transportVisible)) {
                NextSongPreview(Modifier.align(Alignment.BottomEnd)
                    .padding(end = 16.u, bottom = if (clockCorner == "br") clockReach + 8.u else 16.u))
            }
            CoverFlightLayer()
            // Vibe slider: shown with the other buttons (one tap) while Party is on.
            // (The vibe slider lives in Party-innstillinger → Styrke since 2026-11-26.)
            if (announcement != null) Text(announcement!!, color=Color.White,
                modifier=Modifier.align(Alignment.TopCenter).padding(16.u).background(Color.Black.copy(alpha=.7f)).padding(12.u))
            if (!hasAccess) Notice("Gi Rave tilgang til det som spilles.\nPå telefonen åpner du Innstillinger → Varsler → Enhetstilgang til varsler og slår på Bilnett Rave.")
            // Tilbake til app-oversikten i bilen (Rave skjuler ellers systemlinjene).
            // Vises sammen med pause/skip etter ett trykk, øverst i venstre hjørne.
            // …and the gear beside it: everything you can choose, in one sheet (Espen 2026-11-26, as in Timetracker).
            if (transportVisible) Row(Modifier.align(Alignment.TopStart).padding(16.u), horizontalArrangement = Arrangement.spacedBy(12.u)) {
                // Keep the top left clock and custom layouts clear.
                Control(Icons.Rounded.Settings, "Innstillinger", 44.u, ::buttonInteraction) { settingsPage = SettingsPage.MAIN }
                if (carPlayer && clockCorner != "tl") Control(Icons.Rounded.LibraryMusic, "Min musikk", 44.u, ::buttonInteraction) { musicOpen = true }
            }
            // Innstillinger: over alt annet (dark scrim; a tap outside closes it).
            val origin = playlistOrigin
            if (musicOpen) MusicPanel(this@RaveActivity, spotifySession, { musicImage(it) },
                back = { musicOpen = false },
                close = { musicOpen = false; settingsPage = null; controls = controls.tap(SystemClock.elapsedRealtime()) })
            else if (origin != null) SongList(origin)
            else settingsPage?.let { page ->
                if (page == SettingsPage.ANALYSIS) {
                    // ~7 times a second, also with Party off or on pause (then the frame loop rests, but the position must still follow).
                    LaunchedEffect(Unit) { while (true) { trainerTick = SystemClock.uptimeMillis(); delay(150L) } }
                    AnalysisDashboard(analysisDesk) { SongProgress({}, compact = true) }
                }
                else SettingsSheet(page)
            }
        }
    }

    /** Mine oppsett: a small clock in the chosen corner (still; no movement). */
    @Composable
    private fun PresetClock(modifier: Modifier, size: Float, color: Color = Color(0xCCF5F2EC)) {
        val format = remember { android.text.format.DateFormat.getTimeFormat(this) }
        var text by remember { mutableStateOf(format.format(java.util.Date())) }
        LaunchedEffect(Unit) {
            while (true) {
                text = format.format(java.util.Date())
                kotlinx.coroutines.delay(60_000L - System.currentTimeMillis() % 60_000L + 50L)
            }
        }
        Text(text, modifier, color = color, fontSize = 20.us * size, fontWeight = FontWeight.SemiBold,
            fontFamily = FontFamily.Default, maxLines = 1, style = androidx.compose.ui.text.TextStyle(fontFeatureSettings = "tnum",
                // Readable on any cover or video behind it (as the website's .clock).
                shadow = androidx.compose.ui.graphics.Shadow(Color(0x80000000), Offset.Zero, 6f * LocalRaveScale.current)))
    }

    /** Mine oppsett: the website's editor (assets/oppsett, copied from web/public/oppsett), talking to [presetHost]. */
    @Composable
    private fun PresetEditorPage(modifier: Modifier) {
        androidx.compose.ui.viewinterop.AndroidView(modifier = modifier, factory = { ctx ->
            val wideNow = wideScreen(resources.configuration)
            presetConfig = org.json.JSONObject()
                .put("landscape", LayoutPresets.idOf(raveMode))
                .put("portrait", if (raveMode == RaveMode.CINEMA) "cinema" else "original")
                .put("side", if (wideNow) "landscape" else "portrait")
                .put("clock", "false").put("lyrics", "100").toString()
            val assets = androidx.webkit.WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", androidx.webkit.WebViewAssetLoader.AssetsPathHandler(ctx)).build()
            android.webkit.WebView(ctx).apply {
                setBackgroundColor(0xFF171719.toInt())
                settings.javaScriptEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                webViewClient = object : android.webkit.WebViewClient() {
                    override fun onRenderProcessGone(view: android.webkit.WebView, detail: android.webkit.RenderProcessGoneDetail): Boolean {
                        // Leaving the editor releases this WebView via AndroidView.onRelease.
                        if (presetWebView === view) {
                            presetWebView = null
                            settingsPage = SettingsPage.VIEW
                            android.widget.Toast.makeText(applicationContext,
                                "Redigeringen ble avbrutt. Åpne Mine oppsett på nytt.", android.widget.Toast.LENGTH_LONG).show()
                        }
                        return true
                    }

                    // Only the editor's own files; anything else gets an empty answer (never the network).
                    override fun shouldInterceptRequest(view: android.webkit.WebView, request: android.webkit.WebResourceRequest) =
                        assets.shouldInterceptRequest(request.url)
                            ?: android.webkit.WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), java.io.ByteArrayInputStream(ByteArray(0)))
                    // Only the editor itself: no links out of it.
                    override fun shouldOverrideUrlLoading(view: android.webkit.WebView, request: android.webkit.WebResourceRequest) = true
                }
                addJavascriptInterface(presetHost, "PresetHost")
                loadUrl("https://appassets.androidplatform.net/assets/oppsett/index.html")
                presetWebView = this
            }
        }, onRelease = { view ->
            if (presetWebView === view) presetWebView = null
            view.destroy()
        })
    }

    /** The «NESTE» card's picture on its way to the big cover (drawn above everything). */
    @Composable
    private fun CoverFlightLayer() {
        val flight = coverFlight ?: return
        val progress = remember(flight) { androidx.compose.animation.core.Animatable(0f) }
        val fade = remember(flight) { androidx.compose.animation.core.Animatable(1f) }
        LaunchedEffect(flight) {
            progress.animateTo(1f, tween(950, easing = androidx.compose.animation.core.CubicBezierEasing(.3f, 0f, .15f, 1f)))
            coverFlightLanded = true
            fade.animateTo(0f, tween(160))
            if (coverFlight === flight) coverFlight = null
        }
        var origin by remember { mutableStateOf(Offset.Zero) }
        val density = androidx.compose.ui.platform.LocalDensity.current
        Box(Modifier.fillMaxSize().onGloballyPositioned { origin = it.positionInRoot() }) {
            // The new song's own picture as soon as it is here (the queue's can be small).
            val real = art?.takeIf { it !== flight.fromArt && artWaitFor == null }
            Image(remember(real, flight) { real?.asImageBitmap() ?: flight.bitmap }, null, contentScale = ContentScale.Crop, modifier = Modifier
                .offset { androidx.compose.ui.unit.IntOffset((flight.to.left - origin.x).toInt(), (flight.to.top - origin.y).toInt()) }
                .size(with(density) { flight.to.width.toDp() }, with(density) { flight.to.height.toDp() })
                .graphicsLayer {
                    val p = progress.value
                    val start = flight.from.width / flight.to.width
                    // The cover itself can move meanwhile (upright, when the old song's lyrics go away): land where it is now.
                    val target = coverRectInRoot?.takeIf { it.width > 0f } ?: flight.to
                    val s = start + (target.width / flight.to.width - start) * p
                    transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0f)
                    translationX = (flight.from.left + (target.left - flight.from.left) * p) - flight.to.left
                    translationY = (flight.from.top + (target.top - flight.from.top) * p) - flight.to.top
                    scaleX = s; scaleY = s
                    val fromRadius = flight.fromRadius / start
                    shape = RoundedCornerShape(fromRadius + (flight.toRadius - fromRadius) * p)
                    clip = true
                    shadowElevation = 12.dp.toPx() * p
                    alpha = fade.value * (.85f + .15f * (p / .25f).coerceAtMost(1f))
                })
        }
    }

    /** A soft band in the new song's colours sweeping across the screen, right to left (the website's color-wave). */
    @Composable
    private fun ColorWave() {
        if (trackChangedAt == 0L || !android.animation.ValueAnimator.areAnimatorsEnabled()) return
        val sweep = remember(trackChangedAt) { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(trackChangedAt) { sweep.animateTo(1f, tween(1_500, easing = androidx.compose.animation.core.LinearEasing)) }
        val waveColors = colors
        // Outside Party only a hint of the new colours, so the screen stays clean (Espen 2026-12-02).
        val calm = !hardstyleOn
        Canvas(Modifier.fillMaxSize()) {
            val t = sweep.value
            if (t >= 1f) return@Canvas
            // The website's keyframes: the position eases over the whole sweep, the strength from keyframe to keyframe.
            fun ease(from: Float, to: Float, start: Float, end: Float) =
                from + (to - from) * SWAP_EASE.transform(((t - start) / (end - start)).coerceIn(0f, 1f))
            val inAt = if (calm) .30f else .25f; val outAt = if (calm) .70f else .75f
            val peak = if (calm) .11f else .34f; val late = if (calm) .08f else .26f
            val strength = if (t < inAt) ease(0f, peak, 0f, inAt) else if (t < outAt) ease(peak, late, inAt, outAt) else ease(late, 0f, outAt, 1f)
            val band = size.width * .7f; val tall = size.height * 1.4f
            val middle = Offset(band * (ease(1.6f, -.8f, 0f, 1f) + .5f), size.height / 2f)
            // 100deg as in CSS: slightly tilted, so it reads as light and not as a box.
            val dx = .9848f; val dy = .1736f
            val half = (band * dx + tall * dy) / 2f
            val a = waveColors[0]; val b = waveColors.getOrElse(1) { a }; val c = waveColors.getOrElse(2) { a }
            drawRect(Brush.linearGradient(0f to Color.Transparent, .3f to a, .5f to b, .7f to c, 1f to Color.Transparent,
                start = Offset(middle.x - dx * half, middle.y - dy * half), end = Offset(middle.x + dx * half, middle.y + dy * half)),
                alpha = strength, blendMode = androidx.compose.ui.graphics.BlendMode.Screen)
        }
    }

    @Composable
    private fun SongAfterglow(center: Offset?) {
        if (introDone()) return
        val fade = remember(trackChangedAt) { androidx.compose.animation.core.Animatable(1f) }
        LaunchedEffect(trackChangedAt) { fade.animateTo(0f, tween(SWAP_WIDE_MS)) }
        Canvas(Modifier.fillMaxSize()) {
            val strength = fade.value
            if (strength <= 0f) return@Canvas
            val tint = androidx.compose.ui.graphics.lerp(outgoingColor, incomingColor ?: colors.first(), 1f - strength)
            val origin = center ?: this.center
            val radius = size.minDimension * .48f
            drawCircle(androidx.compose.ui.graphics.Brush.radialGradient(listOf(tint, Color.Transparent), origin, radius),
                radius, origin, alpha = .24f * strength)
        }
    }

    @Composable
    private fun NextSongPreview(modifier: Modifier) {
        val upcoming = nextPreview
        val wanted = foreground && upcoming != null && playing && !upcoming.title.isNullOrBlank()
        // Metadata can precede the new track's position. Only wait once per track, never on seek.
        var settled by remember(trackIdentity) { mutableStateOf(false) }
        LaunchedEffect(trackIdentity) { delay(200); settled = true }

        val leftMs = remember(trackIdentity) { mutableLongStateOf(0L) }
        val nearEnd by remember(leftMs) {
            androidx.compose.runtime.derivedStateOf { leftMs.longValue in 1L..NEXT_CARD_WINDOW_MS }
        }
        if (wanted && settled) {
            LaunchedEffect(trackIdentity, playbackRevision, songDurationMs) {
                val state = lastState
                val speed = if (state != null && state.state == PlaybackState.STATE_PLAYING &&
                    state.lastPositionUpdateTime > 0L && state.position >= 0L) state.playbackSpeed else 0f
                while (true) {
                    val remaining = songDurationMs - positionMs()
                    leftMs.longValue = remaining
                    if (remaining in 1L..NEXT_CARD_WINDOW_MS) nextCardShownAt = SystemClock.uptimeMillis()
                    delay(nextCardDelayMs(remaining, speed) ?: break)
                }
            }
        }

        // Size previews can expire while the countdown is sleeping.
        val until = nextCardPreviewUntil
        var previewing by remember(until) { mutableStateOf(until > SystemClock.uptimeMillis()) }
        if (previewing) LaunchedEffect(until) {
            delay(until - SystemClock.uptimeMillis())
            previewing = false
        }
        // The queue may move on just before the position update reaches the countdown.
        val counting = wanted && nearEnd && songDurationMs - positionMs() in 1L..NEXT_CARD_WINDOW_MS
        val visible = counting || (wanted && previewing)
        // The card fades in, and fades out when the song changes (it keeps showing the song it announced).
        val shown = remember { arrayOfNulls<android.media.MediaDescription>(1) }
        if (visible) shown[0] = upcoming
        androidx.compose.runtime.DisposableEffect(Unit) { onDispose { nextCardShownAt = 0L } }   // e.g. the song list took its place
        androidx.compose.animation.AnimatedVisibility(visible, modifier,
            enter = fadeIn(tween(400, easing = SWAP_EASE)), exit = fadeOut(tween(300, easing = SWAP_EASE))) {
            shown[0]?.let { song ->
                BoxWithConstraints { NextSongCard(song, !counting, maxWidth, leftMs) }
            }
        }
    }

    /** Large upcoming-song card for the Android screen, with the picture on the left. */
    @Composable
    private fun NextSongCard(
        next: android.media.MediaDescription, leaving: Boolean, availableWidth: Dp, leftMs: androidx.compose.runtime.LongState
    ) {
        // Fetched as soon as the song was next in the queue (asked again here if that was missed).
        LaunchedEffect(coverKey(next)) { fetchNextCover(next) }
        val cover = next.iconBitmap ?: nextCovers[coverKey(next)]
        SideEffect { if (!leaving) { announced = next; nextCardBitmap = cover } }
        // Draw the progress line on each tick, but only recompose text when the second changes.
        val secondsLeft by remember(leftMs) {
            androidx.compose.runtime.derivedStateOf {
                (leftMs.longValue.coerceIn(0L, NEXT_CARD_WINDOW_MS) + 999L) / 1000L
            }
        }
        // One unit for the whole card (dp per card unit): on a narrow or short screen the whole card shrinks as one
        // picture, so its shape is the same at every scale (Espen 2026-12-07).
        val cfg = androidx.compose.ui.platform.LocalConfiguration.current
        val onCar = LocalCarScreen.current
        val k = nextCardUnit(LocalRaveScale.current, cfg.screenWidthDp.toFloat(), cfg.screenHeightDp.toFloat(),
            if (onCar) NEXT_CARD_SIZE_CAR * nextCardSizeCar else NEXT_CARD_SIZE_PHONE * nextCardSizePhone)
            .coerceAtMost(availableWidth.value / NEXT_CARD_W)
        fun c(n: Float): Dp = (n * k).dp
        val cardShape = RoundedCornerShape(c(9f))
        val pictureShape = RoundedCornerShape(c(5f))
        val density = androidx.compose.ui.platform.LocalDensity.current
        val pictureRadius = with(density) { c(5f).toPx() }
        // Sized in dp, not sp: the phone's text size setting must not change the card's proportions.
        @Composable
        fun Line(text: String, size: Dp, color: Color, weight: FontWeight, spacing: Float = 0f) =
            Text(text, color = color, fontSize = with(density) { size.toSp() }, lineHeight = with(density) { c(11.5f).toSp() },
                fontWeight = weight, fontFamily = FontFamily.Default, letterSpacing = with(density) { (size * spacing).toSp() },
                maxLines = 1, overflow = TextOverflow.Ellipsis, style = TextStyle(fontFeatureSettings = "tnum",
                    shadow = androidx.compose.ui.graphics.Shadow(Color(0x99000000), Offset(0f, with(density) { c(1f).toPx() }), with(density) { c(4f).toPx() })))
        val cream = Color(0xCCF5F2EC)
        Row(
            Modifier.width(c(NEXT_CARD_W))
                .heightIn(min = c(42f))
                // Its picture is flying to the big cover: the card steps aside at once (no second copy).
                .graphicsLayer { alpha = if (coverFlight != null) 0f else 1f }
                .dropShadow(cardShape, androidx.compose.ui.graphics.shadow.Shadow(c(14f), Color(0x33000000), offset = androidx.compose.ui.unit.DpOffset(0.dp, c(6f))))
                .dropShadow(cardShape, androidx.compose.ui.graphics.shadow.Shadow(c(16f), Color(0x88A8CCFF), spread = c(-12f), offset = androidx.compose.ui.unit.DpOffset(0.dp, c(11f))))
                .clip(cardShape)
                .clickable(enabled = !leaving, role = Role.Button, onClickLabel = "Åpne kø og historikk") {
                    playlistOrigin = PlaylistOrigin.PLAYER
                }
                // Android can't blur what is behind the card (as the website does): a denser glass instead, so it stays readable.
                .background(Brush.linearGradient(listOf(Color(0xD0474A5C), Color(0xDC1C1C2A))))
                .border(1.dp, Brush.verticalGradient(listOf(Color(0x55FFFFFF), Color(0x16FFFFFF))), cardShape)
                .drawWithContent {
                    drawContent()
                    if (leaving) return@drawWithContent
                    val done = (1f - leftMs.longValue / NEXT_CARD_WINDOW_MS.toFloat()).coerceIn(0f, 1f)
                    val h = c(2f).toPx()
                    drawRect(Color(0x26FFFFFF), Offset(0f, size.height - h), androidx.compose.ui.geometry.Size(size.width, h))
                    drawRect(cream, Offset(0f, size.height - h), androidx.compose.ui.geometry.Size(size.width * done, h))
                }
                .padding(horizontal = c(6f), vertical = c(5f)),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(c(6f))
        ) {
            Box(Modifier.size(c(28f))
                .onGloballyPositioned { nextCardRect = it.boundsInRoot(); nextCardRadiusPx = pictureRadius }
                .clip(pictureShape)
                .background(Color(0x66343439)), contentAlignment = Alignment.Center) {
                if (cover != null) Image(cover.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                else Icon(Icons.Rounded.MusicNote, null, tint = cream, modifier = Modifier.size(c(16f)))
            }
            Column(Modifier.weight(1f)) {
                val seconds = if (leaving) "" else " · $secondsLeft s"
                Line("NESTE$seconds", c(8f), cream, FontWeight.SemiBold, .08f)
                Line(next.title.toString(), c(10f), Color.White, FontWeight.Bold)
                next.subtitle?.takeIf { it.isNotBlank() }?.let { Line(it.toString(), c(9f), cream, FontWeight.Normal) }
            }
        }
    }

    /** Reserve exactly the normal cover slot so text and controls never move when toggling. */
    // 5 quick taps on the cover switch Party on/off (with a short «PARTY ON/OFF» label).
    private var coverTaps = 0
    private var coverFirstTap = 0L

    /** Counts taps anywhere on the cover square. Not consumed, so a tap still shows the buttons. */
    private fun Modifier.partyTaps(): Modifier = pointerInput(Unit) {
        awaitEachGesture {
            val down = awaitFirstDown(requireUnconsumed = false)
            var isTap = true
            while (true) {
                val event = awaitPointerEvent()
                val c = event.changes.firstOrNull { it.id == down.id }
                if (c == null) { isTap = false; break }
                if ((c.position - down.position).getDistance() > viewConfiguration.touchSlop) isTap = false
                if (!c.pressed) break
            }
            if (!isTap) return@awaitEachGesture
            val now = SystemClock.uptimeMillis()
            if (coverTaps == 0 || now - coverFirstTap > 1_500L) { coverTaps = 1; coverFirstTap = now } else coverTaps++
            if (coverTaps >= 5) {
                coverTaps = 0; setHardstyle()
                // Party off by 5 taps in Party-scene: back to Standard, so the next start doesn't switch Party on again.
                if (!hardstyleOn && raveMode == RaveMode.PARTY) {
                    raveMode = RaveMode.STANDARD
                    try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString("mode", raveMode.name).apply() } catch (_: Exception) { }
                }
            }
        }
    }

    @Composable
    private fun ReactiveCover(
        size: Dp,
        frame: HardstyleFrame,
        palette: List<Color>,
        sceneOrigin: Offset,
        onPosition: (Offset, Float) -> Unit
    ) {
        if (!hardstyleOn) {
            Box(Modifier.size(size).partyTaps()) { Cover(size) }
            return
        }
        // The cover's side at rest (the slot minus room for the aura) and its corner radius, for the aura's shape.
        val density = androidx.compose.ui.platform.LocalDensity.current
        val coverSide = size * .86f
        val cornerRadius = 20.u
        SideEffect {
            orbSidePx = with(density) { coverSide.toPx() }
            orbRadiusPx = with(density) { cornerRadius.toPx() }
        }
        Box(Modifier.size(size).partyTaps().onGloballyPositioned { coordinates ->
            val position = coordinates.positionInRoot() - sceneOrigin
            onPosition(
                Offset(position.x + coordinates.size.width/2f, position.y + coordinates.size.height/2f),
                min(coordinates.size.width, coordinates.size.height) * .5f
            )
        }.sceneShake(), contentAlignment = Alignment.Center) {
            androidx.compose.runtime.key(foreground) {   // not per song: the aura stays and dims softly (orb.newSong)
                PartyAura(orb, coverSide, cornerRadius, palette, { orbCoverScale }, { orbTick; frame }, // read in draw: redraw every frame
                    sharp = auraSharpShown)   // recomposes only when the Party level changes the sharpness
            }
            Cover(coverSide, scale = orbCoverScale)
            // Snare → a soft, warm-white glow just outside the cover's edge (the website's party-edge); never over the cover.
            PartyEdgeGlow(size, coverSide, cornerRadius, partyLight, { orbCoverScale })
        }
    }

    /** Standard landscape: reserve the controls first, including with large system fonts. */
    @Composable
    private fun CarPlayer(
        width: Dp, gap: Dp, coverTop: Dp, panelTop: Dp, height: Dp,
        withLyrics: Boolean, transport: Boolean, media: Boolean,
        frame: HardstyleFrame, palette: List<Color>, origin: Offset, onCenter: (Offset) -> Unit
    ) {
        // Keep both groups on the same axis below the toolbar. At rest only the
        // column under the clock needs to yield, and only if it would touch it.
        val toolbar = maxOf(coverTop, panelTop)
        fun Modifier.position(top: Dp) = if (transport) fillMaxHeight().padding(top = toolbar)
            else clearOfTop(top, 0.dp).heightIn(max = (height - top).coerceAtLeast(0.dp))
        Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
            BoxWithConstraints(Modifier.width(width).position(coverTop), contentAlignment = Alignment.Center) {
                val side = minOf(maxWidth, maxHeight, 260.u * (coverPct / 100f))
                ReactiveCover(side, frame, palette, origin) { center, _ -> onCenter(center) }
                if (media) {
                    Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth()
                        .clip(RoundedCornerShape(18.u)).background(Color(0xCC050505))
                        .heightIn(max = maxHeight).verticalScroll(rememberScrollState()).padding(8.u),
                        contentAlignment = Alignment.Center) { ModeButtons(media) }
                }
            }
            Spacer(Modifier.width(gap))
            Column(Modifier.weight(1f).position(panelTop),
                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                if (withLyrics) {
                    if (clockPlace == ClockPlace.ABOVE_TITLE) {
                        PresetClock(Modifier, clockCarF(), Color(0xB3F5F2EC))
                        Spacer(Modifier.height(6.u))
                    }
                    val panel = Modifier.weight(1f).fillMaxWidth()
                    if (lyricsGlass) LyricsPanel(panel, 1f, false, false)
                    else LyricsSwipeArea(panel.clipToBounds()) { LyricsView(Alignment.Start, fill = true) }
                } else {
                    // Anchor the transport and seek bar even when a short title becomes a long lyric.
                    Box(Modifier.weight(1f, fill = transport).fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Info(Modifier.fillMaxWidth(), Alignment.CenterHorizontally, includeLyrics = false,
                            transportVisible = false, mediaTogglesVisible = false, modeButtonsAllowed = false,
                            compact = false, fitTitle = true, carStandard = true)
                    }
                }
                if (transport) {
                    Spacer(Modifier.height(if (withLyrics) 8.u else 16.u))
                    TransportRow(::buttonInteraction)
                } else if (foreground && !musicOpen && playlistOrigin == null) {
                    // Share the controls' slot so even a large preview cannot cover a lyric or title.
                    NextSongPreview(Modifier.padding(top = if (withLyrics) 8.u else 16.u))
                }
            }
        }
    }

    /** The lyrics panel of the car layouts (frosted glass unless «Åpen, uten boks»), with the view buttons under it. */
    @Composable
    private fun LyricsPanel(modifier: Modifier, alpha: Float, withButtons: Boolean, mediaTogglesVisible: Boolean) {
        Column(
            modifier
                .graphicsLayer { this.alpha = alpha }
                .clip(RoundedCornerShape(20.u))
                .then(
                    if (lyricsGlass) Modifier
                        .background(Brush.verticalGradient(listOf(Color(0x33141018), Color(0x4D0A080C))))
                        .background(Brush.verticalGradient(listOf(Color(0x24FFFFFF), Color(0x0DFFFFFF))))
                        .border(1.dp, Color(0x29FFFFFF), RoundedCornerShape(20.u))
                    else Modifier
                )
                .padding(horizontal = 18.u, vertical = 12.u),
            horizontalAlignment = Alignment.Start
        ) {
            LyricsSwipeArea(Modifier.weight(1f, fill = false).fillMaxWidth()) {
                LyricsView(Alignment.Start, fill = true)
            }
            if (withButtons) {
                Spacer(Modifier.height(12.u))
                ModeButtons(mediaTogglesVisible)
            }
        }
    }

    @Composable
    private fun SongProgress(onInteraction: () -> Unit, enabled: Boolean = true, compact: Boolean = false) {
        androidx.compose.runtime.key(trackIdentity, songDurationMs) {
            PlaybackProgress(
                duration = songDurationMs, ticking = foreground && playing && enabled,
                pausedPosition = if (playing) null else pausedPosition,
                positionMs = ::positionMs, enabled = enabled, compact = compact, font = BodyFont,
                onInteraction = onInteraction, onSeek = { controller?.transportControls?.seekTo(it) }
            )
        }
    }

    /** ⏮ ⏯ ⏭ i telefonens Spotify-oppsett: stor hvit spill-knapp i midten. Skjult: ingen klikk-flate, så et trykk der henter knappene. */
    @Composable
    private fun PhoneTransport(onInteraction: () -> Unit, enabled: Boolean = true) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Rounded.SkipPrevious, "Forrige", tint = Color(0xFFF5F2EC), modifier = Modifier.size(56.u).clip(RoundedCornerShape(50))
                .then(if (enabled) Modifier.clickable(role = Role.Button) { onInteraction(); controller?.transportControls?.skipToPrevious() } else Modifier).padding(8.u))
            Box(Modifier.size(68.u).clip(RoundedCornerShape(50)).background(Color(0xFFF5F2EC)).then(if (enabled) Modifier.clickable(role = Role.Button) {
                onInteraction()
                val tc = controller?.transportControls
                if (playing) tc?.pause() else tc?.play()
            } else Modifier), contentAlignment = Alignment.Center) {
                Icon(if (playing) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, if (playing) "Pause" else "Spill",
                    tint = Color(0xFF0B0B0F), modifier = Modifier.size(38.u))
            }
            Icon(Icons.Rounded.SkipNext, "Neste", tint = Color(0xFFF5F2EC), modifier = Modifier.size(56.u).clip(RoundedCornerShape(50))
                .then(if (enabled) Modifier.clickable(role = Role.Button) { onInteraction(); controller?.transportControls?.skipToNext() } else Modifier).padding(8.u))
        }
    }

    /**
     * ⏮ ⏯ ⏭, med tidslinjen (Visning → «Tidslinje») rett under, like bred som knappene. Oppsettene gir plass til den
     * mens knappene vises (`progressRoom`), og tar plassen tilbake når de forsvinner.
     */
    @Composable
    private fun TransportRow(onInteraction: () -> Unit) {
        if (!progressOn) { TransportButtons(onInteraction); return }
        val gap = 2.u
        androidx.compose.ui.layout.Layout(content = {
            TransportButtons(onInteraction)
            SongProgress(onInteraction, compact = true)
        }) { parts, constraints ->
            val buttons = parts[0].measure(constraints.copy(minWidth = 0, minHeight = 0))
            val bar = parts[1].measure(androidx.compose.ui.unit.Constraints.fixedWidth(buttons.width))
            val g = gap.roundToPx()
            layout(buttons.width, buttons.height + g + bar.height) {
                buttons.place(0, 0)
                bar.place(0, buttons.height + g)
            }
        }
    }

    @Composable
    internal fun TransportButtons(onInteraction: () -> Unit) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Control(Icons.Rounded.SkipPrevious, "Forrige", 44.u, onInteraction) { controller?.transportControls?.skipToPrevious() }
            Spacer(Modifier.width(28.u))
            Control(if (playing) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, if (playing) "Pause" else "Spill", 60.u, onInteraction) {
                val tc = controller?.transportControls
                if (playing) tc?.pause() else tc?.play()
            }
            Spacer(Modifier.width(28.u))
            Control(Icons.Rounded.SkipNext, "Neste", 44.u, onInteraction) { controller?.transportControls?.skipToNext() }
        }
    }

    @Composable
    private fun Cover(size: Dp, scale: Float = 1f) {
        val radius = with(androidx.compose.ui.platform.LocalDensity.current) { 20.u.toPx() }
        // Filmvisning has no cover: nothing to fly to.
        androidx.compose.runtime.DisposableEffect(Unit) { onDispose { coverRectInRoot = null } }
        val mod = Modifier.size(size).graphicsLayer { scaleX=scale; scaleY=scale }
            .onGloballyPositioned { coverRectInRoot = it.boundsInRoot(); coverRadiusPx = radius * scale }
            .clip(RoundedCornerShape(20.u))
            .background(Color(0xFF171717))   // the website's --surface: shows for a moment while the «NESTE» picture flies in
        val motionEnabled = android.animation.ValueAnimator.areAnimatorsEnabled()
        // Each new cover goes under the old one (lower z), so the old one can sink back on top of it.
        val depth = remember { intArrayOf(0) }
        AnimatedContent(
            targetState = art,
            modifier = mod,
            transitionSpec = {
                // Song change in depth (as the website's cover-depth-*): the old cover sinks back – smaller, blurred,
                // fading – on top, while the new one underneath comes forward from blurred to sharp. No dark dip.
                if (motionEnabled) {
                    (fadeIn(tween(150)) +
                        scaleIn(initialScale = 1.07f, animationSpec = tween(850, easing = SOFT_OUT)))
                        .togetherWith(fadeOut(tween(750, easing = SWAP_EASE)) +
                            scaleOut(targetScale = .86f, animationSpec = tween(750, easing = SWAP_EASE)))
                        .apply { targetContentZIndex = -(++depth[0]).toFloat() }
                } else fadeIn(tween(0)).togetherWith(fadeOut(tween(0)))
            },
            label = "songArtwork"
        ) { bitmap ->
            // CSS blur 10/8 px ≈ 16/13 dp here (Compose's radius is about 1.7 × the website's number).
            val arrivingBlur = 16.u; val leavingBlur = 13.u
            val blur by transition.animateDp({
                if (targetState == androidx.compose.animation.EnterExitState.PostExit) tween(750, easing = SWAP_EASE) else tween(850, easing = SOFT_OUT)
            }, label = "coverBlur") {
                when (it) {
                    androidx.compose.animation.EnterExitState.PreEnter -> arrivingBlur
                    androidx.compose.animation.EnterExitState.Visible -> 0.dp
                    androidx.compose.animation.EnterExitState.PostExit -> leavingBlur
                }
            }
            // While the «NESTE» picture flies in, the new cover waits hidden; the flying one lands exactly on it.
            val waiting = Modifier.graphicsLayer {
                val flight = coverFlight
                alpha = if (flight != null && !coverFlightLanded && bitmap === art && art !== flight.fromArt &&
                    SystemClock.uptimeMillis() - flight.startedAt < 1_500L) 0f else 1f
            }
            if (bitmap != null) {
                Image(bitmap.asImageBitmap(), contentDescription = null, contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize().then(waiting)
                        .then(if (blur > 0.dp) Modifier.blur(blur, androidx.compose.ui.draw.BlurredEdgeTreatment.Unbounded)   // soft edges, never a hard square inside the cover
                        else Modifier))
            } else {
                Box(Modifier.fillMaxSize().background(Color(0xFF161616)), contentAlignment = Alignment.Center) {
                    Icon(Icons.Rounded.MusicNote, null, tint = Color(0x66FFFFFF), modifier = Modifier.size(size / 3))
                }
            }
        }
    }

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    private fun Info(
        modifier: Modifier,
        align: Alignment.Horizontal,
        includeLyrics: Boolean = true,
        transportVisible: Boolean = true,
        mediaTogglesVisible: Boolean = true,
        onTransportInteraction: () -> Unit = {},
        modeButtonsAllowed: Boolean = true,
        /** Smaller title/artist, as in the lyrics layout. The car layout always uses this. */
        compact: Boolean = showLyrics,
        /** Fit the title to the side column, wrapping long titles in the car. */
        fitTitle: Boolean = false,
        wrapTitle: Boolean = false,
        carStandard: Boolean = false
    ) {
        val ta = if (align == Alignment.CenterHorizontally) TextAlign.Center else TextAlign.Start
        val narrow = align == Alignment.CenterHorizontally
        // New song (as the website): the old title leaves to the left, then the new one comes in from the right, the artist a moment later.
        val now = title.ifBlank { "Start Spotify" } to artist.ifBlank { "Spill av noe, så starter Rave" }
        var shownInfo by remember { mutableStateOf(now) }
        val intro = remember { androidx.compose.animation.core.Animatable(1f) }
        val outro = remember { androidx.compose.animation.core.Animatable(0f) }
        var introFor by remember { mutableLongStateOf(trackChangedAt) }
        LaunchedEffect(trackChangedAt, now) {
            if (introFor != trackChangedAt) {
                outro.animateTo(1f, tween(220, easing = SWAP_EASE))
                intro.snapTo(0f)
                introFor = trackChangedAt
            }
            shownInfo = now
            outro.snapTo(0f)
            if (intro.value < 1f) intro.animateTo(1f, tween(SWAP_MS + 120, easing = androidx.compose.animation.core.LinearEasing))
        }
        val outShift = with(androidx.compose.ui.platform.LocalDensity.current) { 20.u.toPx() }
        val inShift = with(androidx.compose.ui.platform.LocalDensity.current) { 28.u.toPx() }
        fun Modifier.introIn(delayMs: Int) = graphicsLayer {
            val p = SOFT_OUT.transform(((intro.value * (SWAP_MS + 120) - delayMs) / SWAP_MS).coerceIn(0f, 1f))
            alpha = p * (1f - outro.value)
            translationX = (1f - p) * inShift - outro.value * outShift
        }
        Column(modifier, horizontalAlignment = align) {
            // Mine oppsett: title and artist bigger/smaller (only them, not the buttons).
            androidx.compose.runtime.CompositionLocalProvider(LocalRaveScale provides LocalRaveScale.current * (LocalPresetVariant.current?.titleF ?: 1f)) {
            // The clock above the title (Visning → Klokke), as quiet as the artist line; not with «Mine oppsett» (it has its own).
            if (clockPlace == ClockPlace.ABOVE_TITLE && LocalPresetVariant.current == null) {
                PresetClock(Modifier, (if (compact) .8f else 1f) * clockCarF(), Color(0xB3F5F2EC))
                Spacer(Modifier.height(if (compact) 4.u else 6.u))
            }
            val car = LocalCarScreen.current
            if (fitTitle) androidx.compose.foundation.text.BasicText(
                // Measure the artist and clock first. The title can shrink to the remaining height.
                shownInfo.first, modifier = (if (carStandard) Modifier.weight(1f, fill = false) else Modifier).introIn(0),
                style = androidx.compose.ui.text.TextStyle(color = Color(0xFFF5F2EC), fontFamily = FontFamily.Default,
                    fontWeight = FontWeight.SemiBold, textAlign = ta),
                maxLines = if (carStandard) 3 else if (car) 4 else 1, overflow = TextOverflow.Ellipsis,
                autoSize = androidx.compose.foundation.text.TextAutoSize.StepBased(minFontSize = 18.us, maxFontSize = if (carStandard) 36.us else if (car) 26.us else 36.us)
            ) else Text(
                shownInfo.first, modifier = Modifier.introIn(0), textAlign = ta, fontFamily = FontFamily.Default,
                color = Color(0xFFF5F2EC), fontSize = if (compact) 20.us else 36.us, fontWeight = FontWeight.SemiBold,
                maxLines = if (compact && !wrapTitle) 1 else 2, overflow = TextOverflow.Ellipsis, lineHeight = if (compact) 24.us else 40.us
            )
            Spacer(Modifier.height(8.u))
            Text(
                shownInfo.second, modifier = Modifier.introIn(120), textAlign = ta,
                fontFamily = if (car) FontFamily.Default else BodyFont,
                color = if (car) Color(0xDDF5F2EC) else Color(0xB3F5F2EC),
                fontSize = if (compact) (if (car) 17.us else 15.us) else 20.us, maxLines = if (car && fitTitle && !carStandard) 2 else 1, overflow = TextOverflow.Ellipsis
            )
            }
            if (showLyrics && includeLyrics) {
                Spacer(Modifier.height(18.u))
                LyricsView(align)
            }
            if (transportVisible || mediaTogglesVisible) {
                Spacer(Modifier.height(if (compact) 18.u else 28.u))
                FlowRow(verticalArrangement = Arrangement.spacedBy(12.u), horizontalArrangement = Arrangement.spacedBy(28.u)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                    if (transportVisible) TransportRow(onTransportInteraction)
                    }
                    if (modeButtonsAllowed && !narrow && mediaTogglesVisible) ModeButtons(mediaTogglesVisible)
                }
                if (modeButtonsAllowed && narrow && mediaTogglesVisible) {
                    Spacer(Modifier.height(12.u))
                    ModeButtons(mediaTogglesVisible)
                }

            }
        }
    }

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    private fun ModeButtons(mediaVisible: Boolean, mediaLast: Boolean = false) {
        @OptIn(ExperimentalLayoutApi::class)
        @Composable
        fun media() {
            LyricsButton()
            if (showLyrics && lyrics.isNotEmpty()) LyricsSyncButtons()
            if (title.isNotBlank()) VideoButton()
            if (videoOn && videoClips.size > 1) NextVideoButton()
        }
        Column {
        FlowRow(horizontalArrangement=Arrangement.spacedBy(10.u), verticalArrangement=Arrangement.spacedBy(8.u)) {
            // (Modus is chosen in Innstillinger → Visning since 2026-11-26: nothing extra on the screen.)
            if (mediaVisible && !mediaLast) media()
            // No Party button: 5 quick taps switch Party on/off.
        }
        // mediaLast: Tekst/Video come and go at the bottom, so the buttons above them never move.
        if (mediaVisible && mediaLast) {
            Spacer(Modifier.height(10.u))
            FlowRow(horizontalArrangement=Arrangement.spacedBy(10.u), verticalArrangement=Arrangement.spacedBy(8.u)) { media() }
        }
        }
    }

    /**
     * Innstillinger (Espen 2026-11-26: «som i Timetracker»): en kort oversikt med grupper av rader (ikon, tittel,
     * beskrivelse, nåverdi, ›). En rad bytter innholdet i SAMME ark til en underside med ‹ tilbake, aldri ark oppå
     * ark. Mørke Timetracker-farger ([ST_BG] osv.). Virker med en gang og lagres som før.
     */
    @Composable
    private fun SettingsSheet(page: SettingsPage) {
        androidx.activity.compose.BackHandler { settingsPage = page.parent }
        Box(
            Modifier.fillMaxSize().background(if (LocalCarScreen.current) Color.Black else Color.Black.copy(alpha = .6f))
                .pointerInput(Unit) { detectTapGestures { settingsPage = null } },
            contentAlignment = Alignment.Center
        ) {
            Column(
                Modifier.fillMaxWidth(.92f).widthIn(max = 640.u).fillMaxHeight(.94f)
                    .pointerInput(Unit) { detectTapGestures { } }   // taps inside don't close it
                    .clip(RoundedCornerShape(16.u)).background(ST_BG)
            ) {
                // Header: ‹ back (subpages) | title | Ferdig
                Row(Modifier.fillMaxWidth().height(60.u).padding(horizontal = 8.u), verticalAlignment = Alignment.CenterVertically) {
                    if (page != SettingsPage.MAIN) Box(
                        Modifier.size(52.u).clip(RoundedCornerShape(50)).clickable(role = Role.Button) { if (settingsReady()) settingsPage = page.parent },
                        contentAlignment = Alignment.Center
                    ) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, "Tilbake", tint = ST_TEXT, modifier = Modifier.size(24.u)) }
                    else Spacer(Modifier.width(12.u))
                    Text(page.title, fontSize = 20.us, fontWeight = FontWeight.SemiBold, color = ST_TEXT, maxLines = 1,
                        overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f).padding(start = 4.u))
                    Box(
                        Modifier.height(48.u).clip(RoundedCornerShape(50)).background(ST_CARD).clickable(role = Role.Button) { if (settingsReady()) settingsPage = null }.padding(horizontal = 16.u),
                        contentAlignment = Alignment.Center
                    ) { Text("Ferdig", fontSize = 16.us, fontWeight = FontWeight.SemiBold, color = ST_ACCENT) }
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))
                // Mine oppsett: the editor page scrolls on its own.
                if (page == SettingsPage.LAYOUTS) PresetEditorPage(Modifier.fillMaxWidth().weight(1f))
                // Each page starts at the top (its own scroll position).
                else Column(Modifier.fillMaxWidth().weight(1f).verticalScroll(androidx.compose.runtime.key(page) { rememberScrollState() })
                    .padding(horizontal = 16.u, vertical = 14.u)) {
                    when (page) {
                        SettingsPage.LAYOUTS, SettingsPage.ANALYSIS -> Unit   // Analyse: AnalysisDashboard, full screen
                        SettingsPage.MAIN -> SettingsMain()
                        SettingsPage.VIEW -> SettingsView()
                        SettingsPage.PARTY -> SettingsParty()
                        SettingsPage.EFFECTS -> SettingsEffects()
                    }
                }
            }
        }
    }

    /** The overview: big tiles of one size, nothing else (Espen 2026-11-26: always clean, easy in the car). Min musikk and
     *  Kø og historikk first, then Visning and Bilen (Espen 2026-12-18). Tekst is set on the screen itself and Party under
     *  Visning → Party-scene, so neither has a tile of its own. */
    @Composable
    private fun SettingsMain() {
        TileGrid(overview = true, tiles = listOf(
            Tile(Icons.Rounded.LibraryMusic, "Min musikk") { musicOpen = true },
            Tile(Icons.AutoMirrored.Rounded.QueueMusic, "Kø og historikk") { playlistOrigin = PlaylistOrigin.SETTINGS },
            Tile(Icons.Rounded.Dashboard, "Visning") { settingsPage = SettingsPage.VIEW },
            Tile(Icons.Rounded.DirectionsCar, "Bilen") { settingsPage = null; exitToApps() },
            Tile(Icons.Rounded.Insights, "Analyse") { settingsPage = SettingsPage.ANALYSIS },
        ))
        // «Oppdater appen»: henter nyeste versjon fra GitHub (AppUpdater). Sjekker når siden åpnes.
        val update by AppUpdater.state.collectAsState()
        LaunchedEffect(Unit) { AppUpdater.check(applicationContext) }
        Spacer(Modifier.height(4.u))
        SettingsSection(null) {
            NavRow(Icons.Rounded.SystemUpdate, "Oppdater appen", AppUpdater.label(update)) { AppUpdater.tap(this@RaveActivity) }
        }
    }

    /** Visning: the four layouts as tiles, and the video. */
    @Composable
    private fun SettingsView() {
        TileGrid(RaveMode.entries.map { mode ->
            Tile(mode.icon, mode.label, selected = mode == raveMode) {
                if (layoutPreset != null) {
                    val library = getSharedPreferences("rave", MODE_PRIVATE).getString(LayoutPresets.PREF_KEY, null)
                    library?.let { raw ->
                        val document = org.json.JSONObject(raw).put("active", org.json.JSONObject.NULL)
                        savePresetLibrary(document.toString())
                    }
                }
                selectMode(mode)
            }
        })
        Spacer(Modifier.height(16.u))
        // Everything below is folded away until opened (Espen 2026-12-18: «sammenleggbar som standard», clean to navigate).
        SettingsSection(null) {
            NavRow(Icons.Rounded.AutoAwesome, "Party-scene", if (hardstyleOn) "På" else "Av") { settingsPage = SettingsPage.PARTY }
        }
        val wide = wideScreen(androidx.compose.ui.platform.LocalConfiguration.current)
        FoldSection("Skjerm", listOfNotNull(if (videoOn) "Video" else null, if (progressOn) "Tidslinje" else null).joinToString(" · ").ifEmpty { "Enkel" }) {
            ToggleRow("Video", videoOn, Icons.Rounded.Videocam) { videoOn = !videoOn; videoPlaying = false }
            SettingsDivider()
            ToggleRow("Tidslinje", progressOn, Icons.Rounded.LinearScale) { progressOn = !progressOn; saveLyricsPrefs() }
            SettingsDivider()
            StepperRow("Mørkere bakgrunn", "$dimPct %",
                onMinus = { dimPct = (dimPct - DIM_STEP).coerceAtLeast(0); saveLyricsPrefs() },
                onPlus = { dimPct = (dimPct + DIM_STEP).coerceAtMost(100); saveLyricsPrefs() })
        }
        val car = LocalCarScreen.current
        FoldSection("Størrelse", if (wide && layoutPreset == null) "Cover $coverPct %" else "Tekst $lyricsScale %") {
            if (wide) {
                StepperRow("Coverstørrelse", if (layoutPreset != null) "Oppsett" else "$coverPct %",
                    onMinus = { if (layoutPreset == null) { coverPct = (coverPct - COVER_PCT_STEP).coerceAtLeast(COVER_PCT_MIN); saveLyricsPrefs() } },
                    onPlus = { if (layoutPreset == null) { coverPct = (coverPct + COVER_PCT_STEP).coerceAtMost(COVER_PCT_MAX); saveLyricsPrefs() } })
                SettingsDivider()
            }
            StepperRow("Tekststørrelse", if (layoutPreset != null) "Oppsett" else "$lyricsScale %",
                onMinus = { if (layoutPreset == null) { lyricsScale = (lyricsScale - LYRICS_SCALE_STEP).coerceAtLeast(LYRICS_SCALE_MIN); saveLyricsPrefs() } },
                onPlus = { if (layoutPreset == null) { lyricsScale = (lyricsScale + LYRICS_SCALE_STEP).coerceAtMost(LYRICS_SCALE_MAX); saveLyricsPrefs() } })
            SettingsDivider()
            StepperRow(if (car) "NESTE-kort i bilen" else "NESTE-kort på telefonen",
                "${kotlin.math.round((if (car) nextCardSizeCar else nextCardSizePhone) * 100f).toInt()} %",
                onMinus = { stepNextCardSize(-1) }, onPlus = { stepNextCardSize(1) })
        }
        // With «Mine oppsett» active the layout decides the clock (as on the website); this is the normal layout's.
        FoldSection("Klokke", if (clockPlace == ClockPlace.OFF) "Av" else "${clockPlace.label} · ${clockSize.label}") {
            ClockPlace.entries.forEachIndexed { i, place ->
                if (i > 0) SettingsDivider()
                ChoiceRow(place.label, place == clockPlace) {
                    clockPlace = place
                    try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString("clockPlace", place.name).apply() } catch (_: Exception) { }
                }
            }
            if (clockPlace != ClockPlace.OFF) {
                Box(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))
                ClockSize.entries.forEachIndexed { i, size ->
                    if (i > 0) SettingsDivider()
                    ChoiceRow("Størrelse: ${size.label}", size == clockSize) {
                        clockSize = size
                        try { getSharedPreferences("rave", MODE_PRIVATE).edit().putString("clockSize", size.name).apply() } catch (_: Exception) { }
                    }
                }
            }
        }
        FoldSection("Mine oppsett", layoutPreset?.name ?: "Av") {
            NavRow(Icons.Rounded.Dashboard, "Velg og rediger", layoutPreset?.name ?: "Av") { settingsPage = SettingsPage.LAYOUTS }
            layoutPreset?.let { p ->
                SettingsDivider()
                NavRow(Icons.Rounded.Check, "Lagre innstillingene i «${p.name}»", null) {
                    presetSaved = if (saveLookToActive()) "Lagret i «${p.name}»" else "Fant ikke oppsettet"
                }
            }
            SettingsDivider()
            NavRow(Icons.Rounded.Dashboard, "Lagre som nytt oppsett", null) { presetSaved = "Lagret som «${saveAsNewPreset()}»" }
            presetSaved?.let { msg ->
                LaunchedEffect(msg) { delay(2500); presetSaved = null }
                Text(msg, fontSize = 15.us, color = ST_ACCENT, modifier = Modifier.padding(horizontal = 16.u, vertical = 10.u))
            }
        }
    }

    /** Visning → Party-scene: on/off, then how intense, sync with the car and Koko, each folded away until opened. */
    @Composable
    private fun SettingsParty() {
        val fx = partyFxVersion.let { partyFx }
        SettingsSection(null) {
            ToggleRow("Party", hardstyleOn, Icons.Rounded.AutoAwesome) {
                setHardstyle()
                // Party off in Party-scene: back to Standard (as with 5 taps), so the next start doesn't switch it on.
                if (!hardstyleOn && raveMode == RaveMode.PARTY) selectMode(RaveMode.STANDARD)
            }
        }
        // Effekter (Espen 2026-12-09): Lav / Middels / Høy i stedet for åtte glidebrytere (rave-core PartyLevel).
        val now = PartyLevel.matching { fx[it] }
        FoldSection("Hvor intens", now?.label ?: "Egen") {
            PartyLevel.entries.forEachIndexed { i, level ->
                if (i > 0) SettingsDivider()
                ChoiceRow(level.label, level == now) { setPartyLevel(level) }
            }
        }
        FoldSection("Synk med bilen", "${if (syncMs > 0) "+" else ""}$syncMs ms") { SettingsEffectsRows() }
        SettingsSection(null) {
            ToggleRow("Koko", showKoko, Icons.Rounded.Face) {
                showKoko = !showKoko
                try { getSharedPreferences("rave", MODE_PRIVATE).edit().putBoolean("koko", showKoko).apply() } catch (_: Exception) { }
            }
        }
    }

    /**
     * A card that is closed until tapped (Espen 2026-12-18): the title and the current value on one row, ⌄ to open.
     * Opens again closed every time the page is shown, so the pages always look clean.
     */
    @Composable
    private fun FoldSection(title: String, summary: String, rows: @Composable () -> Unit) {
        var open by remember { mutableStateOf(false) }
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.u)).background(ST_CARD).border(1.dp, ST_LINE, RoundedCornerShape(12.u))) {
            Row(Modifier.fillMaxWidth().heightIn(min = 56.u).clickable(role = Role.Button) { if (settingsReady()) open = !open }
                .padding(horizontal = 16.u, vertical = 8.u), verticalAlignment = Alignment.CenterVertically) {
                Text(title, fontSize = 16.us, fontWeight = FontWeight.SemiBold, color = ST_TEXT, modifier = Modifier.weight(1f))
                Text(summary, fontSize = 14.us, color = ST_MUTED, maxLines = 1, overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(start = 8.u).widthIn(max = 200.u))
                Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, if (open) "Lukk" else "Åpne", tint = ST_MUTED,
                    modifier = Modifier.padding(start = 6.u).size(24.u).graphicsLayer { rotationZ = if (open) -90f else 90f })
            }
            if (open) {
                Box(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))
                rows()
            }
        }
        Spacer(Modifier.height(12.u))
    }

    /** One choice in a list: the name, ✓ on the chosen one. */
    @Composable
    private fun ChoiceRow(label: String, on: Boolean, onClick: () -> Unit) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.u).clickable { if (settingsReady()) onClick() }
            .padding(horizontal = 16.u), verticalAlignment = Alignment.CenterVertically) {
            Text(label, fontSize = 16.us, color = ST_TEXT, fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal,
                modifier = Modifier.weight(1f))
            if (on) Icon(Icons.Rounded.Check, null, tint = ST_ACCENT, modifier = Modifier.size(22.u))
        }
    }

    private class Tile(val icon: androidx.compose.ui.graphics.vector.ImageVector, val label: String,
                       val selected: Boolean = false, val onClick: () -> Unit)

    /** A single row on wide car displays leaves room for the most common settings below. */
    @Composable
    private fun TileGrid(tiles: List<Tile>, overview: Boolean = false) {
        val cfg = androidx.compose.ui.platform.LocalConfiguration.current
        val carRow = LocalCarScreen.current && wideScreen(cfg) &&
            cfg.screenWidthDp * .92f >= 550.u.value * androidx.compose.ui.platform.LocalDensity.current.fontScale
        Column(verticalArrangement = Arrangement.spacedBy(12.u)) {
            tiles.chunked(if (carRow) tiles.size else 2).forEach { row ->
                Row(Modifier.height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(12.u)) {
                    row.forEach { t ->
                        Column(
                            Modifier.weight(1f).fillMaxHeight().heightIn(min = if (carRow && !overview) 104.u else 128.u)
                                .clip(RoundedCornerShape(20.u))
                                .background(if (t.selected) ST_TEXT else ST_CARD)
                                .clickable(role = Role.Button) { if (settingsReady()) t.onClick() }
                                .padding(horizontal = 6.u, vertical = if (carRow) 6.u else 10.u),
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center
                        ) {
                            val ink = if (t.selected) ST_ON else ST_TEXT
                            Icon(t.icon, null, tint = ink, modifier = Modifier.size(if (carRow && !overview) 38.u else 44.u))
                            Spacer(Modifier.height(if (overview) 8.u else 12.u))
                            // Reserve two lines so the queue label doesn't push its icon above the others.
                            Box(Modifier.heightIn(min = if (overview) 44.u else 0.dp), contentAlignment = Alignment.Center) {
                                Text(t.label, fontSize = 18.us, fontWeight = FontWeight.SemiBold,
                                    color = ink, textAlign = TextAlign.Center)
                            }
                        }
                    }
                }
            }
        }
    }

    @Composable
    private fun SettingsEffects() { SettingsSection(null) { SettingsEffectsRows() } }

    @Composable
    private fun SettingsEffectsRows() {
        run {
            StepperRow("Lyset", "${if (syncMs > 0) "+" else ""}$syncMs ms",
                onMinus = { syncMs = (syncMs - SYNC_STEP_MS).coerceAtLeast(-SYNC_LIMIT_MS); saveSync() },
                onPlus = { syncMs = (syncMs + SYNC_STEP_MS).coerceAtMost(SYNC_LIMIT_MS); saveSync() })
            // Measured from the music Party hears, so only with Party on.
            if (hardstyleOn) { SettingsDivider(); TapSyncRow() }
        }
    }

    /** Tap along with the beat and the app finds the sync itself. On finger DOWN (a normal click fires on release, ~100 ms late). */
    @Composable
    private fun TapSyncRow() {
        Row(
            Modifier.fillMaxWidth().heightIn(min = 60.u).background(if (tapMode) ST_TEXT else Color.Transparent)
                .pointerInput(Unit) {
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        down.consume()
                        if (!settingsReady()) return@awaitEachGesture
                        when {
                            // The calibration only matters where the beat clock is used.
                            vibe < BEAT_CLOCK_FROM_VIBE -> stopTapTest()
                            !tapMode -> { tapMode = true; syncTapper.reset(); tapCount = 0 }
                            // No beat found yet: a tap cancels instead of hanging forever.
                            !beatClock.active -> stopTapTest()
                            else -> {
                                syncTapper.tap(down.uptimeMillis, hardstyleFrame)?.let { syncMs = it; saveSync(); tapMode = false }
                                tapCount = syncTapper.taps
                            }
                        }
                    }
                }
                .padding(horizontal = 16.u),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(when {
                vibe < BEAT_CLOCK_FROM_VIBE -> "Trykk i takt: skru opp vibe"
                !tapMode -> "Trykk i takt"
                !beatClock.active -> "Venter på takt (trykk = avbryt)"
                else -> "Trykk på slaget $tapCount/$SYNC_TAPS"
            }, fontSize = 16.us, fontWeight = FontWeight.Medium, color = if (tapMode) ST_ON else ST_TEXT, maxLines = 1)
        }
    }

    /** One row: name | − value + (big targets for the car). */
    @Composable
    private fun StepperRow(label: String, value: String, onMinus: () -> Unit, onPlus: () -> Unit) {
        Row(Modifier.fillMaxWidth().heightIn(min = 60.u).padding(horizontal = 16.u, vertical = 8.u), verticalAlignment = Alignment.CenterVertically) {
            Text(label, fontSize = 16.us, fontWeight = FontWeight.Medium, color = ST_TEXT, modifier = Modifier.weight(1f))
            Row(Modifier.height(40.u).clip(RoundedCornerShape(50)).border(1.dp, ST_LINE, RoundedCornerShape(50)), verticalAlignment = Alignment.CenterVertically) {
                @Composable
                fun step(text: String, onClick: () -> Unit) = Box(
                    Modifier.fillMaxHeight().clip(RoundedCornerShape(50)).clickable { if (settingsReady()) onClick() }.padding(horizontal = 18.u),
                    contentAlignment = Alignment.Center
                ) { Text(text, fontSize = 20.us, fontWeight = FontWeight.SemiBold, color = ST_ACCENT) }
                step("−", onMinus)
                Text(value, fontSize = 15.us, color = ST_TEXT, maxLines = 1, softWrap = false, modifier = Modifier.widthIn(min = 72.u), textAlign = TextAlign.Center)
                step("+", onPlus)
            }
        }
    }

    /** A section as in Timetracker: a title above a card of rows (no grey text under names: Espen 2026-11-26). */
    @Composable
    private fun SettingsSection(title: String?, rows: @Composable () -> Unit) {
        if (title != null) Text(title, fontSize = 17.us, fontWeight = FontWeight.SemiBold, color = ST_TEXT, modifier = Modifier.padding(start = 4.u))
        Spacer(Modifier.height(8.u))
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.u)).background(ST_CARD).border(1.dp, ST_LINE, RoundedCornerShape(12.u))) { rows() }
        Spacer(Modifier.height(22.u))
    }

    @Composable
    private fun SettingsDivider() = Box(Modifier.padding(start = 16.u).fillMaxWidth().height(1.dp).background(ST_LINE.copy(alpha = .72f)))

    /** A row that opens a subpage (or does something): icon in a box | title | value | ›. */
    @Composable
    private fun NavRow(icon: androidx.compose.ui.graphics.vector.ImageVector, title: String, value: String?,
                       destructive: Boolean = false, onClick: () -> Unit) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.u).clickable { if (settingsReady()) onClick() }.padding(horizontal = 12.u, vertical = 8.u),
            verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.u).clip(RoundedCornerShape(8.u)).background(ST_ICON_BG), contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = if (destructive) ST_DANGER else ST_TEXT, modifier = Modifier.size(22.u))
            }
            Column(Modifier.weight(1f).padding(start = 12.u)) {
                Text(title, fontSize = 16.us, fontWeight = FontWeight.Medium, color = if (destructive) ST_DANGER else ST_TEXT,
                    maxLines = 1, overflow = TextOverflow.Ellipsis)
                // (No grey text under the names: Espen 2026-11-26.)
            }
            if (value != null) Text(value, fontSize = 14.us, color = ST_MUTED, maxLines = 1, softWrap = false, modifier = Modifier.padding(start = 8.u))
            if (!destructive) Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = ST_MUTED, modifier = Modifier.padding(start = 4.u).size(22.u))
        }
    }

    /** Én rad: navn | «Av | På»-pille som i Timetracker. Hele raden er trykkflaten. */
    @Composable
    private fun ToggleRow(label: String, on: Boolean, icon: androidx.compose.ui.graphics.vector.ImageVector? = null, onClick: () -> Unit) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.u).clickable { if (settingsReady()) onClick() }
            .padding(start = if (icon != null) 12.u else 16.u, end = 16.u, top = 8.u, bottom = 8.u),
            verticalAlignment = Alignment.CenterVertically) {
            if (icon != null) Box(Modifier.padding(end = 12.u).size(40.u).clip(RoundedCornerShape(10.u)).background(ST_ICON_BG), contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = ST_TEXT, modifier = Modifier.size(22.u))
            }
            Column(Modifier.weight(1f)) {
                Text(label, fontSize = 16.us, fontWeight = FontWeight.Medium, color = ST_TEXT, maxLines = 1, softWrap = false)
            }
            Row(Modifier.padding(start = 12.u).height(34.u).clip(RoundedCornerShape(50)).border(1.dp, ST_LINE, RoundedCornerShape(50)).padding(3.u)) {
                for ((text, isOn) in listOf("Av" to false, "På" to true)) {
                    val picked = on == isOn
                    // «Av» always means off and «På» always on: tapping the side that is already chosen does nothing
                    // (it used to flip the switch whatever side was tapped). Tapping the name still flips it.
                    Box(Modifier.fillMaxHeight().clip(RoundedCornerShape(50)).background(if (picked) ST_PILL_ON else Color.Transparent)
                        .clickable { if (settingsReady() && !picked) onClick() }
                        .padding(horizontal = 14.u), contentAlignment = Alignment.Center) {
                        Text(text, fontSize = 14.us, fontWeight = FontWeight.SemiBold, color = if (picked) ST_ON else ST_MUTED)
                    }
                }
            }
        }
    }

    /** Dragging takes over from auto; saved when the finger lifts. */

    @Composable
    private fun LyricsButton() {
        val on = showLyrics
        Box(
            Modifier.height(64.u).clip(RoundedCornerShape(50))
                .background(if (on) Color(0xFFF5F2EC) else Color(0x22FFFFFF))
                .clickable { buttonInteraction(); showLyrics = !showLyrics; if (showLyrics) pos = positionMs() }
                .padding(horizontal = 24.u),
            contentAlignment = Alignment.Center
        ) {
            Text("Tekst", fontFamily = FontFamily.Default, maxLines = 1, softWrap = false, color = if (on) Color(0xFF0A0A0A) else Color(0xFFF5F2EC), fontSize = 18.us, fontWeight = FontWeight.SemiBold)
        }
    }

    /** Tekst-synk: − shows the words earlier, + later (the car's speakers lag behind the phone). */
    @Composable
    private fun LyricsSyncButtons() {
        Row(
            Modifier.height(64.u).clip(RoundedCornerShape(50)).background(Color(0x22FFFFFF)),
            verticalAlignment = Alignment.CenterVertically
        ) {
            @Composable
            fun step(label: String, dir: Int) = Box(
                Modifier.fillMaxHeight().clip(RoundedCornerShape(50)).clickable { buttonInteraction(); stepLyricsOffset(dir) }
                    .padding(horizontal = 20.u),
                contentAlignment = Alignment.Center
            ) { Text(label, color = Color(0xFFF5F2EC), fontSize = 24.us, fontWeight = FontWeight.SemiBold, maxLines = 1) }
            step("−", -1)
            Text("${if (lyricsOffsetMs > 0) "+" else ""}$lyricsOffsetMs ms", color = Color(0xFFF5F2EC), fontSize = 15.us,
                maxLines = 1, softWrap = false, fontFamily = FontFamily.Default)
            step("+", 1)
        }
    }

    @Composable
    private fun NextVideoButton() {
        val clip = videoClips.getOrNull(videoIndex) ?: return
        Box(
            Modifier.height(64.u).clip(RoundedCornerShape(50))
                .background(Color(0x22FFFFFF))
                .clickable { buttonInteraction(); nextVideo() }
                .padding(horizontal = 24.u),
            contentAlignment = Alignment.Center
        ) {
            Text("Neste · ${videoIndex + 1}/${videoClips.size} · ${clip.source.label}",
                fontFamily = FontFamily.Default, maxLines = 1, softWrap = false,
                color = Color(0xFFF5F2EC), fontSize = 18.us, fontWeight = FontWeight.SemiBold)
        }
    }


    @Composable
    private fun VideoButton() {
        val on = videoOn
        Box(
            Modifier.height(64.u).clip(RoundedCornerShape(50))
                .background(if (on) Color(0xFFF5F2EC) else Color(0x22FFFFFF))
                .clickable { buttonInteraction(); videoOn = !videoOn; videoPlaying = false }
                .padding(horizontal = 24.u),
            contentAlignment = Alignment.Center
        ) {
            Text("Video", fontFamily = FontFamily.Default, maxLines = 1, softWrap = false,
                color = if (on) Color(0xFF0A0A0A) else Color(0xFFF5F2EC), fontSize = 18.us, fontWeight = FontWeight.SemiBold)
        }
    }

    private var reorderJob: Job? = null
    private var queueReset by mutableIntStateOf(0)

    private fun reorderQueue(items: List<android.media.session.MediaSession.QueueItem>) {
        reorderJob?.cancel()
        val session = controller
        val song = trackIdentity
        fun snapshot() = if (queueIndex < 0) emptyList() else queue.drop(queueIndex + 1).queueKeys()
        val before = snapshot()
        val requested = items.queueKeys()
        if (requested == before) return
        if (requested.size != before.size || requested.toSet() != before.toSet()) {
            queueReset++
            return
        }
        fun unchanged() = session?.packageName == SPOTIFY && controller === session &&
            trackIdentity == song && snapshot() == before
        reorderJob = lifecycleScope.launch {
            delay(700L)
            val failure = try {
                if (!unchanged()) throw MusicError(0, "Køen ble endret. Prøv igjen.")
                val current = QueueTrack(spotifyTrack(currentMediaId), title, artist)
                val tracks = items.map { item ->
                    val d = item.description
                    QueueTrack(spotifyTrack(d.mediaId) ?: spotifyTrack(d.mediaUri?.toString()),
                        d.title?.toString().orEmpty(), cleanArtist(d.subtitle?.toString()).orEmpty())
                }
                val uris = resolveQueue(current, tracks) { spotifySession.request("/me/player/queue") }
                    ?: throw MusicError(0, "Fant ikke alle sangene. Køen er uendret.")
                spotifySession.replaceQueue(uris) {
                    if (!unchanged()) throw MusicError(0, "Køen ble endret. Prøv igjen.")
                    QueuePlayback(positionMs().coerceAtLeast(0L), paused = !playing)
                }
                null
            } catch (e: kotlinx.coroutines.CancellationException) { throw e }
            catch (e: MusicError) {
                if (e.status == 401) "Koble til Spotify i Min musikk" else e.message ?: "Kunne ikke flytte køen"
            } catch (_: Exception) { "Kunne ikke flytte køen" }
            if (failure != null) queueReset++
            android.widget.Toast.makeText(applicationContext, failure ?: "Køen er flyttet", android.widget.Toast.LENGTH_SHORT).show()
        }
    }

    // Only visible queue rows fetch artwork. No speculative catalogue searches or full-size cache.
    private val queueArt = android.util.LruCache<String, Bitmap>(16)

    @Composable
    private fun queueCover(item: android.media.session.MediaSession.QueueItem): Bitmap? {
        val d = item.description
        d.iconBitmap?.let { return it }
        nextCovers[coverKey(d)]?.let { return it }
        if (d === nextPreview || !foreground) return null // already fetched for the Next card
        val url = remember(d.iconUri) { spotifyImageUrl(d.iconUri) } ?: return null
        return musicImage(url)
    }

    @Composable
    private fun musicImage(url: String): Bitmap? {
        if (!foreground) return null
        return androidx.compose.runtime.key(url) {
            produceState(queueArt.get(url)) {
                if (value == null) {
                    delay(180) // skip items passing by during a fling
                    val cover = withContext(Dispatchers.IO) { decodeCover(SpotifyVideoLookup.download(url), 96) }
                    if (cover != null) { queueArt.put(url, cover); value = cover }
                }
            }.value
        }
    }

    @Composable
    private fun SongList(origin: PlaylistOrigin) {
        val history by produceState<List<GenreBook.Entry>?>(null, songListVersion) {
            value = withContext(Dispatchers.IO) { GenreBook.all(applicationContext).distinctBy { it.key } }
        }
        val upcoming = remember(queue, queueIndex) { if (queueIndex < 0) null else queue.drop(queueIndex + 1) }
        val jump = queueActions and PlaybackState.ACTION_SKIP_TO_QUEUE_ITEM != 0L
        val next = queueActions and PlaybackState.ACTION_SKIP_TO_NEXT != 0L
        Playlist(origin,
            current = if (title.isBlank()) null else SongSummary(title, artist, art),
            upcoming = upcoming, canJump = jump, canNext = next,
            history = history,
            liveGenre = if (hardstyleOn && title.isNotBlank()) {
                val lock = if (genreDetector.songLock != null) " (låst)" else ""
                val sources = listOfNotNull(
                    songGenre.takeIf { it.isNotBlank() }?.let { "Apple Music · $it" },
                    songDeezerGenres.firstOrNull()?.let { "Deezer · $it" }
                )
                GenreStatus("Nå · ${genre.label}$lock · ${genreDetector.reason.ifBlank { "venter" }}",
                    sources.joinToString("   "))
            } else null,
            coverFor = { queueCover(it) },
            onJump = { item ->
                // Bind to the actual queue occurrence. Never replay a tap on the new queue after a skip.
                val controls = controller?.transportControls
                val index = queue.indexOfFirst { it === item }
                if (foreground && controls != null && queueIndex >= 0 && index > queueIndex) {
                    if (queueActions and PlaybackState.ACTION_SKIP_TO_QUEUE_ITEM != 0L) controls.skipToQueueItem(item.queueId)
                    else if (queueActions and PlaybackState.ACTION_SKIP_TO_NEXT != 0L && index == queueIndex + 1) controls.skipToNext()
                }
            },
            onGenre = { item, choice ->
                if (item.override != choice) {
                    GenreBook.setOverride(applicationContext, item.key, choice)
                    // History edits apply on the next play. Do not re-save a superseded pick at track end.
                    if (item.key == GenreBook.key(title, artist)) handGenre = choice
                    songListVersion++
                }
            },
            onBack = { playlistOrigin = null },
            onClose = { playlistOrigin = null; settingsPage = null; controls = controls.tap(SystemClock.elapsedRealtime()) },
            orderVersion = queueReset,
            onReorder = if (controller?.packageName == SPOTIFY) ::reorderQueue else null,
            transport = { TransportButtons(::buttonInteraction) })
    }

    /** Analyse: the answer to the last tap («Lagret: …»), shown in the header for a moment. */
    private var feedbackShown by mutableStateOf<String?>(null)
    private var feedbackJob: Job? = null
    /** Analyse: the song's parts as they would be saved now (see [SongMapBook.preview]). */
    private var deskMap by mutableStateOf<SongMap?>(null)
    private fun refreshDeskMap() {
        val heard = if (hardstyleOn && genre.hasDrops) SongMapper.build(mapRecorder, songDurationMs, songPhase.mapOffsetMs) else null
        deskMap = if (title.isBlank() || songDurationMs <= 0L) null else songMaps.preview(title, artist, songDurationMs, heard)
    }

    /** Espen corrects the song part: switch now, remember it for this song, log it as the answer key. */
    private fun correctPart(next: SongPart, logFake: Boolean = true) {
        val fake = songPhase.force(next, SystemClock.uptimeMillis(), "Espen")
        shownPart = songPhase.part
        val pos = positionMs()
        // «Startet for N s siden» (AI-trener): the part began earlier than the tap. One-shot.
        val back = retroBackMs; retroBackMs = 0L
        val from = if (back > 0L && pos >= 0L) (pos - back).coerceAtLeast(0L) else pos
        analysisLog.mark("rett_${next.name.lowercase()}", atPosMs = from)
        if (back > 0L && pos >= 0L) analysisLog.relabel(next.name, from, pos)
        if (fake && logFake) analysisLog.mark("fake_drop")
        if (songKey.isNotBlank()) {
            // The correction applies at once and for good, not only while force() holds the part.
            songPhase.setMap(songMaps.correct(title, artist, songDurationMs, from, next, exact = back > 0L))
            if (analysisOpen) refreshDeskMap()
        }
    }

    /** The song that just ended: its whole timeline, for the next time it plays (only where the parts steer the show). */
    private fun saveSongMap() {
        if (title.isBlank() || songDurationMs <= 0L || (genre != Genre.HARDSTYLE && genre != Genre.EDM)) return
        val map = SongMapper.build(mapRecorder, songDurationMs, songPhase.mapOffsetMs) ?: return
        songMaps.saveDraft(title, artist, songDurationMs, map)
        android.util.Log.d("RaveGenre", "sangkart laget: «$artist – $title» ${map.dropStarts.size} drop${if (map.complete) "" else " (ikke hele sangen)"}")
    }

    /** Another sound source (microphone ↔ Visualizer): other levels and another delay, so it is a play of its own. */
    private fun newMapSource() { newMapPlay(); songPhase.resetMapOffset() }

    /** Keeps what was heard so far; what comes next is a play of its own. */
    private fun newMapPlay() { saveSongMap(); songMaps.newSession(); mapRecorder.newTrack() }

    /** Finds the map for the song. Again when its length arrives late (the length tells versions apart). */
    private fun resolveSongMap(isNewSong: Boolean) {
        val key = songMarks.key(artist, title, songDurationMs)
        if (!isNewSong && key == songKey) return
        songMarks.migrate(artist, title, songDurationMs)
        songKey = key
        val map = songMaps.start(title, artist, songDurationMs, songMarks.marks(songKey))
        songPhase.setMap(map)
        if (map != null) android.util.Log.d("RaveGenre", "sangkart: «$artist – $title» ${map.parts.size} deler, ${map.dropStarts.size} drop, ${map.parts.groupingBy { it.source }.eachCount()}")
    }

    /** The genre for a song in the list, from the first second next time (null = the app decides). The song playing now switches at once. */
    private fun setSongGenre(e: GenreBook.Entry, g: Genre?) {
        val playing = e.key == GenreBook.key(title, artist)
        if (playing && hardstyleOn && g != null) { pickGenre(g); return }
        GenreBook.setOverride(this, e.key, g)
        if (playing) {
            handGenre = g   // or the old pick is saved again when the song ends
            if (g == null) analysisDesk.say("Auto gjelder fra neste gang")   // the detector keeps its lock for the rest of the song
        }
        songListVersion++
    }

    /** What the full-screen Analyse page ([AnalysisDashboard]) sees and does. Every correction is logged with the song position (AnalysisLog.mark). */
    private val analysisDesk = object : AnalysisDesk {
        private val rave get() = this@RaveActivity
        override val tick get() = trainerTick
        override val partyOn get() = hardstyleOn
        override val title get() = rave.title
        override val artist get() = rave.artist
        override val cover get() = art
        override val playing get() = rave.playing
        override val durationMs get() = songDurationMs
        override val genre get() = rave.genre
        override val genreWhy get() = genreDetector.reason + if (genreDetector.songLock != null) " (låst)" else ""
        override val genreOrder get() = genreOrder()
        override val part get() = shownPart
        override val partsByAi get() = autoParts
        override val backMs get() = retroBackMs
        override val frame get() = hardstyleFrame
        override val listener get() = rave.listener
        override val oldPart get() = autoPhase.part
        override val points get() = trainer.points
        override val map get() = deskMap
        override val message get() = feedbackShown
        override val songs: List<GenreBook.Entry> get() {
            @Suppress("UNUSED_EXPRESSION") songListVersion
            return GenreBook.all(rave).distinctBy { it.key }
        }
        override val level get() = partyFxVersion.let { PartyLevel.matching { partyFx[it] } }
        override val syncMs get() = rave.syncMs
        override val ready get() = settingsReady()

        override fun positionMs() = rave.positionMs()
        override fun mapPositionMs() = rave.positionMs() - songPhase.mapOffsetMs
        override fun tune(part: SongPart) = tuneVersion.let { tuneOf(rave.genre, part) }

        override fun back() { settingsPage = SettingsPage.ANALYSIS.parent }
        override fun close() { settingsPage = null }
        override fun startParty() { if (!hardstyleOn) setHardstyle() }
        override fun playPause() { controller?.transportControls?.let { if (rave.playing) it.pause() else it.play() } }
        override fun previous() { controller?.transportControls?.skipToPrevious() }
        override fun next() { controller?.transportControls?.skipToNext() }
        override fun seek(ms: Long) { controller?.transportControls?.seekTo(ms) }
        override fun say(text: String?) {
            feedbackShown = text
            feedbackJob?.cancel()
            feedbackJob = lifecycleScope.launch { delay(1800L); feedbackShown = null }
        }
        override fun refreshMap() = refreshDeskMap()
        override fun mark(part: SongPart) = correctPart(part)
        override fun mark(kind: String) = analysisLog.mark(kind)
        override fun fakeDrop() { analysisLog.mark("fake_drop"); correctPart(SongPart.BUILDUP, logFake = false) }
        override fun letAiChoose(on: Boolean) {
            if (on == autoParts) return
            autoParts = on
            try { getSharedPreferences("rave", MODE_PRIVATE).edit().putBoolean("partsByAi", on).apply() } catch (_: Exception) { }
            analysisLog.mark(if (on) "auto_paa" else "auto_av")
        }
        override fun startedBack(ms: Long) { retroBackMs = ms }
        override fun pickGenre(g: Genre) {
            if (rave.genre != g) analysisLog.mark("feil_sjanger")
            analysisLog.mark("sjanger_${g.name.lowercase()}")
            rave.pickGenre(g)
        }
        override fun songGenre(e: GenreBook.Entry, g: Genre?) = setSongGenre(e, g)
        override fun stepTune(part: SongPart, more: Boolean) = rave.stepTune(part, more)
        override fun choose(level: PartyLevel) = setPartyLevel(level)
        override val sound get() = when {
            sysMode -> "Systemlyd (rå lyd fra telefonen)"
            micMode -> "Mikrofon: ${micSource?.deviceName ?: "telefonens mikrofon"}"
            reactive -> "Telefonens lyd (Visualizer, 20/s)"
            else -> "Ingen lyd"
        } + if (SystemAudioService.running && !sysMode) " · systemlyd er stille" else ""
        override val systemAudio get() = SystemAudioService.running
        override val recording get() = SystemAudioService.recording()
        override fun toggleSystemAudio() = setSystemAudio(!SystemAudioService.running)
        override fun record() {
            say(if (SystemAudioService.record(java.io.File(filesDir, "rave-analyse/pcm"), "${rave.artist}-${rave.title}")) "Tar opp 60 s"
                else "Slå på systemlyd først")
        }
        override fun stepSync(dir: Int) { rave.syncMs = (rave.syncMs + dir * SYNC_STEP_MS).coerceIn(-SYNC_LIMIT_MS, SYNC_LIMIT_MS); saveSync() }
        override fun save(map: SongMap): Boolean {
            val saved = songMaps.approve(rave.title, rave.artist, songDurationMs, map)
            if (saved == null) { say("Kunne ikke lagre: ukjent lengde på sangen"); return false }
            songPhase.setMap(saved)
            refreshDeskMap()
            return true
        }
    }

    /**
     * Drag the lyrics sideways to change style (left = next, right = previous, like flipping pages); double-tap to switch
     * between the glass box and open text. Taps are not consumed, so the screen's own tap handling
     * (showing the controls) still works.
     */
    @Composable
    private fun LyricsSwipeArea(modifier: Modifier, content: @Composable () -> Unit) {
        var dragX by remember { mutableFloatStateOf(0f) }
        var dragging by remember { mutableStateOf(false) }
        val shownX by animateFloatAsState(dragX, if (dragging) androidx.compose.animation.core.snap() else androidx.compose.animation.core.spring(dampingRatio = .75f), label = "swipe")
        var lastTapAt by remember { mutableLongStateOf(0L) }
        val threshold = with(androidx.compose.ui.platform.LocalDensity.current) { 64.u.toPx() }
        Box(
            modifier.pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    var dx = 0f
                    var moved = false      // finger left the tap area: not a tap any more
                    var swiping = false    // a sideways drag that moves the lyrics
                    while (true) {
                        val event = awaitPointerEvent()
                        val c = event.changes.firstOrNull { it.id == down.id } ?: break
                        dx = c.position.x - down.position.x
                        val dy = c.position.y - down.position.y
                        if (!moved && kotlin.math.hypot(dx, dy) > viewConfiguration.touchSlop) {
                            moved = true
                            swiping = abs(dx) > abs(dy)
                        }
                        if (swiping) { dragging = true; dragX = dx; c.consume() }
                        if (!c.pressed) {
                            // Short tap: second one within 320 ms toggles glass/open. Consumed, so the
                            // double-tap does not also count towards unlocking the hidden buttons.
                            val short = c.uptimeMillis - down.uptimeMillis < 300L
                            if (!moved && short) {
                                if (c.uptimeMillis - lastTapAt < 320L) { c.consume(); toggleLyricsGlass(); lastTapAt = 0L }
                                else lastTapAt = c.uptimeMillis
                            }
                            break
                        }
                    }
                    dragging = false
                    dragX = 0f
                    if (swiping) {
                        if (dx < -threshold) stepLyricsStyle(1) else if (dx > threshold) stepLyricsStyle(-1)
                    }
                }
            }
        ) {
            Box(
                Modifier.fillMaxSize().graphicsLayer {
                    translationX = shownX * .6f
                    alpha = 1f - (abs(shownX) / 500f).coerceAtMost(.6f)
                },
                contentAlignment = Alignment.CenterStart
            ) {
                content()
            }
            // Style name + dots for a moment after a change.
            val toast = lyricsToast
            LaunchedEffect(lyricsToastAt) { if (toast != null) { delay(1400); lyricsToast = null } }
            if (toast != null) {
                Column(Modifier.align(Alignment.TopCenter), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(toast, color = Color(0xFFF5F2EC), fontSize = 15.us, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Default,
                        modifier = Modifier.clip(RoundedCornerShape(50)).background(Color(0x99000000)).padding(horizontal = 14.u, vertical = 6.u))
                    Spacer(Modifier.height(8.u))
                    StyleDots(lyricsStyle)
                }
            }
        }
    }

    /** The song text; Mine oppsett can make it bigger/smaller. */
    @Composable
    private fun LyricsView(align: Alignment.Horizontal, fill: Boolean = false) {
        // Som nettsiden: et aktivt oppsett bestemmer tekststørrelsen, ellers Tekst → «Tekststørrelse».
        val f = LocalPresetVariant.current?.lyricsF ?: (lyricsScale / 100f)
        if (f == 1f) LyricsViewContent(align, fill)
        else androidx.compose.runtime.CompositionLocalProvider(LocalRaveScale provides LocalRaveScale.current * f) { LyricsViewContent(align, fill) }
    }

    @Composable
    private fun LyricsViewContent(align: Alignment.Horizontal, fill: Boolean) {
        val ta = if (align == Alignment.CenterHorizontally) TextAlign.Center else TextAlign.Start
        val car = LocalCarScreen.current
        val dim = if (car) Color(0xCCF5F2EC) else Color(0x66F5F2EC)
        val statusFont = if (car) FontFamily.Default else BodyFont
        Column(horizontalAlignment = align) {
            when {
                lyricsState == "loading" -> Text("Henter tekst …", color = dim, fontSize = 22.us, textAlign = ta, fontFamily = statusFont)
                lyrics.isNotEmpty() -> {
                    val accent = remember(colors) { colors.maxByOrNull { maxOf(it.red, it.green, it.blue) - minOf(it.red, it.green, it.blue) }?.let { brighten(it) } ?: Color(0xFFFF7A3D) }
                    StyledLyrics(lyricsStyle, lyrics, lyricsTiming, align, accent, lyricsPulse,
                        if (fill) Modifier.fillMaxSize() else Modifier.fillMaxWidth().height(260.u),
                        heardMs = ::heardLyricsMs)
                }
                plainLyrics != null -> androidx.compose.runtime.key(lyricsKey) {
                    Text(
                        plainLyrics.orEmpty(), color = Color(0xCCF5F2EC), fontSize = 20.us,
                        fontFamily = FontFamily.Default, lineHeight = 28.us, textAlign = ta,
                        modifier = (if (fill) Modifier.fillMaxSize() else Modifier.heightIn(max = 220.u))
                            .verticalScroll(rememberScrollState())
                    )
                }
                lyricsState == "none" -> {
                    // Shown briefly, then fades away so it does not hang on screen for the whole song.
                    val key = lyricsKey
                    LaunchedEffect(key) { delay(3_000); noLyricsHiddenFor = key }
                    val a by animateFloatAsState(if (noLyricsHiddenFor == key) 0f else 1f, tween(600), label = "noLyrics")
                    Text("Fant ingen tekst til denne sangen", color = dim, fontSize = 22.us, textAlign = ta, fontFamily = statusFont,
                        modifier = Modifier.graphicsLayer { alpha = a })
                }
                else -> Text("Spill av en sang for å se teksten", color = dim, fontSize = 22.us, textAlign = ta, fontFamily = statusFont)
            }
        }
    }

    @Composable
    private fun Control(icon: ImageVector, label: String, size: Dp, onInteraction: () -> Unit = {}, onClick: () -> Unit) {
        Box(
            Modifier.size((size + 20.u).coerceAtLeast(48.dp)).clip(RoundedCornerShape(50)).background(Color(0x22FFFFFF)).clickable(role = Role.Button) {
                onInteraction()
                onClick()
            },
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, label, tint = Color(0xFFF5F2EC), modifier = Modifier.size(size))
        }
    }

    @Composable
    private fun Notice(text: String, solid: Boolean = false) {
        Box(
            Modifier.fillMaxSize().background(if (solid) Color(0xFF050505) else Color(0xCC050505)),
            contentAlignment = Alignment.Center
        ) {
            Text(text, color = Color(0xFFF5F2EC), fontSize = 24.us, fontFamily = BodyFont, lineHeight = 32.us, textAlign = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(24.u))
        }
    }

    /** Saturation/brightness grade for the background, cached per step so nothing is allocated per frame. */
    private val gradeFilters = HashMap<Int, androidx.compose.ui.graphics.ColorFilter?>()
    private fun gradeFilter(g: Float): androidx.compose.ui.graphics.ColorFilter? {
        val key = kotlin.math.round(g * 20f).toInt()
        if (key == 0) return null
        return gradeFilters.getOrPut(key) {
            val level = key / 20f
            val m = androidx.compose.ui.graphics.ColorMatrix().apply { setToSaturation(1f + .35f * level) }
            val b = 1f + .12f * level
            m.timesAssign(androidx.compose.ui.graphics.ColorMatrix(floatArrayOf(b,0f,0f,0f,0f, 0f,b,0f,0f,0f, 0f,0f,b,0f,0f, 0f,0f,0f,1f,0f)))
            androidx.compose.ui.graphics.ColorFilter.colorMatrix(m)
        }
    }

    companion object {
        /** At most this many clips are tried per song before Rave gives up on video. */
        private const val MAX_VIDEO_TRIES = 8
        /** How long a new song may keep the old cover while its own picture is on the way (ms). */
        private const val ART_WAIT_MS = 1_500L
        /** Song change, as on the website (--swap-ms / --swap-wide-ms): cover and title, then the big surfaces. */
        private const val SWAP_MS = 700
        private const val SWAP_WIDE_MS = 900
        /** The website's --swap-ease and --ease-out (styles.css). */
        private val SWAP_EASE = androidx.compose.animation.core.CubicBezierEasing(.4f, 0f, .2f, 1f)
        private val SOFT_OUT = androidx.compose.animation.core.CubicBezierEasing(.22f, 1f, .36f, 1f)
        private const val SPOTIFY = "com.spotify.music"
        private val BodyFont = FontFamily(Font(R.font.grenze_gotisch))
        fun extractColors(src: Bitmap?) = coverPalette(src)
    }
}

/** One scale factor for the whole Rave screen: 1.0 on a phone in landscape, larger on big
 * car screens, smaller on small ones, so proportions and positions stay the same everywhere. */
internal val LocalRaveScale = androidx.compose.runtime.staticCompositionLocalOf { 1f }
internal val LocalCarScreen = androidx.compose.runtime.staticCompositionLocalOf { false }
/** The active «Mine oppsett» variant for this side of the screen (null = normal layout). */
internal val LocalPresetVariant = androidx.compose.runtime.staticCompositionLocalOf<PresetVariant?> { null }

/** Android asked once this app run (asking again on every Party start would nag; Analyse → Lyd asks on demand). */
private var askedSystemAudio = false

private fun raveScaleFor(widthDp: Float, heightDp: Float): Float {
    val wide = widthDp > heightDp
    // Reference = Android Auto on a 6.8" Kenwood (800x480): the app gets about 720x480 dp
    // → scale 1.0. Phone landscape lands at ~1.0 too; big car screens scale up.
    val scale = if (wide) min(heightDp / 400f, widthDp / 720f) else min(widthDp / 400f, heightDp / 720f)
    return scale.coerceIn(.7f, 2.2f)
}

/** The «NESTE» card is drawn in card units: 150 wide, about 45 high (as the website's card). */
internal const val NEXT_CARD_W = 150f
internal const val NEXT_CARD_H = 45f
/** The card's size (Espen 2026-12-07): 2.5× the website's in the car (seen from further away), 1.4× on the phone. */
internal const val NEXT_CARD_SIZE_CAR = 2.5f
internal const val NEXT_CARD_SIZE_PHONE = 1.4f
/** Never more than this share of the screen's height (room for − / + in Visning). */
internal const val NEXT_CARD_MAX_H = .45f
/** Espen's own size on top (Visning → NESTE-kort): 1 = normal, in steps of 10 %. */
internal const val NEXT_CARD_STEP = .1f
/** Tekststørrelse og mørkere bakgrunn: samme grenser som nettsiden (web/src/ui/Settings.tsx), større steg for bilen. */
internal const val LYRICS_SCALE_MIN = 80
internal const val LYRICS_SCALE_MAX = 150
internal const val LYRICS_SCALE_STEP = 10
internal const val DIM_STEP = 10
/** Coverstørrelse (Visning): 100 % = som før, opp til 160 % (begrenset av skjermens høyde). */
internal const val COVER_PCT_MIN = 100
internal const val COVER_PCT_MAX = 200
internal const val COVER_PCT_STEP = 10
internal const val NEXT_CARD_MIN = .5f
internal const val NEXT_CARD_MAX = 3f

/** dp per card unit: the wanted [size], shrunk as a whole when the card would not fit the width or be too tall. */
internal fun nextCardUnit(raveScale: Float, widthDp: Float, heightDp: Float, size: Float): Float =
    minOf(size * raveScale, (widthDp - 32f * raveScale) / NEXT_CARD_W, NEXT_CARD_MAX_H * heightDp / NEXT_CARD_H)
        .coerceAtLeast(.1f)

/**
 * Centred in its space as before, but moved down just enough that its top stays below [keepClear] (the clock),
 * at most until its bottom uses [spare] of the edge's padding. Its own size never changes (Espen 2026-12-07:
 * the cover stays the same size wherever the clock is).
 */
internal fun Modifier.clearOfTop(keepClear: Dp, spare: Dp): Modifier = this.then(Modifier.layout { measurable, constraints ->
    val placeable = measurable.measure(constraints.copy(minHeight = 0))
    val height = if (constraints.hasBoundedHeight) constraints.maxHeight else placeable.height
    val centred = (height - placeable.height) / 2
    val lowest = height - placeable.height + spare.roundToPx()
    // Nothing above it: exactly as before (centred).
    val top = if (keepClear <= 0.dp) centred else maxOf(centred, minOf(keepClear.roundToPx(), lowest))
    layout(placeable.width, height) { placeable.place(0, top) }
})

internal val Int.u: Dp @Composable get() = (this * LocalRaveScale.current).dp
internal val Float.u: Dp @Composable get() = (this * LocalRaveScale.current).dp
private val Double.u: Dp @Composable get() = (this.toFloat() * LocalRaveScale.current).dp
internal val Int.us: androidx.compose.ui.unit.TextUnit @Composable get() = (this * LocalRaveScale.current).sp

/** Where the clock stands (Visning → Klokke); [corner] as in «Mine oppsett», null = no corner. */
internal enum class ClockPlace(val label: String, val corner: String?) {
    OFF("Av", null), TOP_LEFT("Øverst til venstre", "tl"), TOP_CENTER("Øverst i midten", "tc"), TOP_RIGHT("Øverst til høyre", "tr"),
    ABOVE_TITLE("Over tittelen", null)
}

/** The clock's size (Visning → Klokke): Liten is the first size (20 dp in a corner). */
internal enum class ClockSize(val label: String, val factor: Float) {
    SMALL("Liten", 1f), MEDIUM("Medium", 1.4f), LARGE("Stor", 1.9f)
}

/** The «Modus» choices; same names as the website's layout picker (web/src/settings.ts). */
internal enum class RaveMode(val label: String) {
    STANDARD("Standard"), LYRICS("Tekstfokus"), CINEMA("Filmvisning"), PARTY("Party-scene")
}

/** The pages of the settings sheet (main overview and its subpages). */
internal enum class SettingsPage(val title: String, val parentName: String?) {
    MAIN("Innstillinger", null), VIEW("Visning", "MAIN"), PARTY("Party-scene", "VIEW"),
    LAYOUTS("Mine oppsett", "VIEW"), EFFECTS("Synk med bilen", "PARTY"),
    ANALYSIS("Analyse", "MAIN");
    /** One level up (‹ / Back); null = close the sheet. */
    val parent: SettingsPage? get() = parentName?.let { valueOf(it) }
}

/** Icon of each layout on the Visning tiles. */
internal val RaveMode.icon: androidx.compose.ui.graphics.vector.ImageVector get() = when (this) {
    RaveMode.STANDARD -> Icons.Rounded.Album
    RaveMode.LYRICS -> Icons.Rounded.Subtitles
    RaveMode.CINEMA -> Icons.Rounded.Movie
    RaveMode.PARTY -> Icons.Rounded.Celebration
}

// Rave's own look (Espen 2026-11-26: «vår egen app sin vibe»): warm cream on dark glass, chosen = cream with dark
// ink — the same as the buttons and pills elsewhere on the Rave screen.
internal val ST_BG = Color(0xFF101012)   // solid: nothing behind shows through
internal val ST_CARD = Color(0xFF1E1E21)
internal val ST_TEXT = Color(0xFFF5F2EC)
internal val ST_MUTED = Color(0xB3F5F2EC)
internal val ST_LINE = Color(0x1FFFFFFF)
private val ST_ICON_BG = Color(0x1AFFFFFF)
private val ST_PILL_ON = Color(0xFFF5F2EC)
internal val ST_ON = Color(0xFF0A0A0A)
internal val ST_ACCENT = Color(0xFFF5F2EC)
private val ST_DANGER = Color(0xFFE45858)
