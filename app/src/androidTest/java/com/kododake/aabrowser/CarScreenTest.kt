package com.kododake.aabrowser

import android.content.res.Configuration
import android.graphics.Rect
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import android.content.Intent
import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.MotionEvent
import android.view.PixelCopy
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.geometry.Rect as ComposeRect
import androidx.test.platform.app.InstrumentationRegistry
import com.kododake.aabrowser.rave.*
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import java.io.File
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.TimeUnit

/** Opt-in visual check at car display sizes. No changes to device resolution or rotation. */
class CarScreenTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val context = instrumentation.targetContext

    private lateinit var composeRoot: ViewRootForTest

    private fun boundsOf(label: String) = checkNotNull(findBounds(label)) { "Missing $label in car layout" }

    private fun findBounds(label: String): ComposeRect? {
        fun find(node: SemanticsNode): ComposeRect? {
            val config = node.config
            if (config.getOrNull(SemanticsProperties.Text)?.any { it.text == label } == true ||
                config.getOrNull(SemanticsProperties.ContentDescription)?.contains(label) == true
            ) return node.boundsInRoot
            return node.children.firstNotNullOfOrNull(::find)
        }
        var bounds: ComposeRect? = null
        instrumentation.runOnMainSync {
            bounds = find(composeRoot.semanticsOwner.unmergedRootSemanticsNode)
        }
        return bounds
    }

    /** Only the sung line must be complete. Its preview and the clock can be abbreviated. */
    private fun lyricIssue(case: String, expected: List<String>): String? {
        val missing = expected.toMutableList()
        val cut = mutableListOf<String>()
        fun visit(node: SemanticsNode) {
            val text = node.config.getOrNull(SemanticsProperties.Text)?.joinToString { it.text }
            if (text in expected) {
                missing.remove(text)
                val seen = node.boundsInRoot
                val layouts = mutableListOf<androidx.compose.ui.text.TextLayoutResult>()
                node.config.getOrNull(androidx.compose.ui.semantics.SemanticsActions.GetTextLayoutResult)?.action?.invoke(layouts)
                // A fractional pixel can be lost rounding the paragraph to the layout node.
                val clipped = seen.isEmpty || seen.width + 1 < node.size.width || seen.height + 1 < node.size.height
                if (clipped) cut += "$text ($seen av ${node.size})"
                if (layouts.isEmpty()) cut += "$text (ingen tekstmåling)"
                for (layout in layouts) {
                    val paragraph = layout.multiParagraph
                    // Compose rebuilds plain text semantics with the full available width.
                    // Measure the glyph lines, not that paragraph box, against the word's node.
                    val truncated = (0 until layout.lineCount).any { line ->
                        layout.isLineEllipsized(line) ||
                            layout.getLineRight(line) - layout.getLineLeft(line) > layout.size.width + 1
                    }
                    if (truncated || paragraph.didExceedMaxLines || paragraph.height > layout.size.height + 1)
                        cut += "$text (${layout.size}, linjer=${layout.lineCount})"
                }
            }
            node.children.forEach(::visit)
        }
        instrumentation.runOnMainSync { visit(composeRoot.semanticsOwner.unmergedRootSemanticsNode) }
        return if (missing.isEmpty() && cut.isEmpty()) null else "$case: mangler $missing, avkuttet $cut"
    }

    @Test fun landscape() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("screens") == "true")
        val shortcuts = InstrumentationRegistry.getArguments().getString("shortcuts") == "true"
        // Only seed a throwaway install. No personal tokens or library requests in this test.
        val fixture = File(context.noBackupFilesDir, "spotify-session.json")
        if (shortcuts) {
            assumeTrue(context.packageName.endsWith(".screenqa"))
            check(fixture.createNewFile())
            fixture.writeText("""{"access":"test","refresh":"test","expires":4102444800000}""")
        }
        val intent = Intent(context, RaveActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        val activity = instrumentation.startActivitySync(intent) as RaveActivity
        val handler = Handler(Looper.getMainLooper())
        try {
            val issues = mutableListOf<String>()
            val sizes = listOf(720 to 480, 800 to 480, 960 to 360, 640 to 360)
            for ((width, height) in if (shortcuts) sizes + listOf(390 to 844, 320 to 640) else sizes) {
                val car = width > height
                // Supply temporary metadata in memory only, without controlling Spotify or saving a preset.
                fun show(name: String, value: Any?) {
                    RaveActivity::class.java.declaredMethods.single { it.name == "set$name" && it.parameterCount == 1 }
                        .apply { isAccessible = true }.invoke(activity, value)
                }
                fun shot(label: String) {
                    SystemClock.sleep(1450)
                    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                    val result = ArrayBlockingQueue<Int>(1)
                    instrumentation.runOnMainSync {
                        val view = activity.window.decorView
                        assertTrue(width <= view.width && height <= view.height)
                        PixelCopy.request(activity.window, Rect(0, 0, width, height), bitmap, { result.offer(it) }, handler)
                    }
                    assertEquals(PixelCopy.SUCCESS, result.poll(3, TimeUnit.SECONDS))
                    File(context.cacheDir, "car-$width-$label.png").outputStream().use {
                        bitmap.compress(Bitmap.CompressFormat.PNG, 100, it)
                    }
                }
                instrumentation.runOnMainSync {
                    val cfg = Configuration(activity.resources.configuration).apply {
                        fontScale = when (width) { 800 -> 1.15f; 320 -> 1.35f; else -> 1f }
                        screenWidthDp = width
                        screenHeightDp = height
                        orientation = if (car) Configuration.ORIENTATION_LANDSCAPE else Configuration.ORIENTATION_PORTRAIT
                        uiMode = (uiMode and Configuration.UI_MODE_TYPE_MASK.inv()) or
                            (if (car) Configuration.UI_MODE_TYPE_CAR else Configuration.UI_MODE_TYPE_NORMAL)
                    }
                    activity.setContent {
                        composeRoot = LocalView.current as ViewRootForTest
                        CompositionLocalProvider(LocalDensity provides Density(1f, cfg.fontScale), LocalConfiguration provides cfg) {
                            androidx.compose.runtime.key(width) {
                                Box { Box(Modifier.requiredSize(width.dp, height.dp)) { activity.RaveContent(car = car) } }
                            }
                        }
                    }
                    // Simulate an authorised session without granting the test app notification access.
                    show("HasAccess", true)
                    if (shortcuts) {
                        show("SettingsPage", SettingsPage.MAIN)
                        return@runOnMainSync
                    }
                    show("SettingsPage", null)
                    show("ShowLyrics", false)
                    show("Lyrics", emptyList<LyricLine>())
                    show("NoLyricsHiddenFor", "previous-song")
                    show("LyricsState", "")
                    show("PlainLyrics", null)
                    show("LayoutPreset", null)
                    show("Title", "Northern Lights (Extended Mix)")
                    show("Artist", "Fjord Sessions")
                    val art = Bitmap.createBitmap(400, 400, Bitmap.Config.ARGB_8888)
                    val canvas = android.graphics.Canvas(art)
                    val paint = android.graphics.Paint().apply {
                        shader = android.graphics.LinearGradient(0f, 0f, 400f, 360f, 0xff133d60.toInt(),
                            0xffb14a62.toInt(), android.graphics.Shader.TileMode.CLAMP)
                    }
                    canvas.drawPaint(paint)
                    paint.shader = null
                    paint.color = 0xffffb388.toInt()
                    canvas.drawCircle(200f, 200f, 110f, paint)
                    RaveActivity::class.java.getDeclaredMethod("updateCover", Bitmap::class.java)
                        .apply { isAccessible = true }.invoke(activity, art)
                    show("VideoOn", false)
                    show("Playing", false)
                    show("NextCardSizeCar", 1f)
                    show("SongDurationMs", 247000L)
                    show("ProgressOn", true)
                    show("CoverPct", 160)
                    show("LyricsScale", 100)
                    show("LyricsGlass", false)
                    show("LyricsStyle", LyricsStyle.SCROLL)
                    show("ClockPlace", ClockPlace.TOP_RIGHT)
                    show("ClockSize", ClockSize.MEDIUM)
                    show("LyricsOffsetMs", 0)
                    show("RaveMode", RaveMode.STANDARD)
                    show("HardstyleOn", false)
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                if (shortcuts) {
                    shot("settings")
                    fun tap(x: Float, field: String, expected: Any) {
                        instrumentation.runOnMainSync {
                            val t = SystemClock.uptimeMillis()
                            val y = height * .03f + (if (car) 126f else 138f) *
                                (if (car) minOf(width / 720f, height / 400f) else width / 400f)
                            for (action in listOf(MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP)) {
                                val event = MotionEvent.obtain(t, t, action, width * x, y, 0)
                                activity.window.decorView.dispatchTouchEvent(event)
                                event.recycle()
                            }
                        }
                        SystemClock.sleep(450)
                        instrumentation.runOnMainSync {
                            val getter = RaveActivity::class.java.getDeclaredMethod("get$field").apply { isAccessible = true }
                            assertEquals("$field at $width", expected, getter.invoke(activity))
                            activity.onBackPressedDispatcher.onBackPressed()
                        }
                        SystemClock.sleep(450)
                    }
                    tap(if (car) .15f else .27f, "MusicOpen", true)
                    assertEquals(true, SpotifySession.shared(context).connection.value)
                    tap(if (car) .33f else .73f, "PlaylistOrigin", PlaylistOrigin.SETTINGS)
                    continue
                }
                fun coverBounds(): ComposeRect {
                    lateinit var bounds: ComposeRect
                    instrumentation.runOnMainSync {
                        bounds = RaveActivity::class.java.getDeclaredField("coverRectInRoot")
                            .apply { isAccessible = true }.get(activity) as ComposeRect
                    }
                    return bounds
                }
                shot("standard")
                val controlsCover = coverBounds()
                val previousButton = boundsOf("Forrige")
                val artistHeight = boundsOf("Fjord Sessions").height
                instrumentation.runOnMainSync {
                    show("Title", "Hear The Rhythm")
                    show("Artist", "Cryex, Mutilator")
                    show("Controls", RaveControls(transport = false, media = false))
                }
                shot("centered")
                val restingCover = coverBounds()
                fun assertCentered() = assertEquals("Cover at $width × $height", height / 2f, coverBounds().center.y, 1f)
                assertCentered()
                instrumentation.runOnMainSync {
                    show("CoverPct", 100)
                    show("HardstyleOn", true)
                }
                shot("aura")
                assertCentered()
                instrumentation.runOnMainSync {
                    show("CoverPct", 160)
                    show("HardstyleOn", false)
                    show("Artist", "Fjord Sessions")
                }
                if (InstrumentationRegistry.getArguments().getString("centerOnly") == "true") continue
                instrumentation.runOnMainSync {
                    show("Title", "Northern Lights Over the Fjord (Extended Midnight Radio Mix)")
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                shot("long")
                assertEquals("Artist clipped at $width", artistHeight, boundsOf("Fjord Sessions").height, 1f)
                assertEquals("Long title moved controls at $width", previousButton, boundsOf("Forrige"))
                instrumentation.runOnMainSync { show("Title", "Northern Lights (Extended Mix)") }
                instrumentation.runOnMainSync {
                    show("ShowLyrics", true)
                    show("LyricsState", "ok")
                    show("PlainLyrics", "Det er lys langs hele kysten\nOg en stille by i blått\nVi kan se det første toget\nGjennom disen der vi står")
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                shot("lyrics")
                assertEquals("Plain text at $width", controlsCover, coverBounds())
                assertEquals("Plain text moved controls at $width", previousButton, boundsOf("Forrige"))
                fun syncedFixture() = instrumentation.runOnMainSync {
                    show("LyricsStyle", LyricsStyle.SCROLL)
                    show("LyricsScale", 100)
                    show("LyricsGlass", false)
                    val lines = listOf("Ute ved havet", "Under en åpen himmel", "Og en stille by i blått",
                        "Vi kan se det første toget", "Gjennom disen der vi står")
                    val extended = lines + List(24) { "På vei mot lyset" } +
                        "Når natten faller over fjorden, ser vi alle lysene fra byen" + "Gjennom disen der vi står"
                    show("PlainLyrics", null)
                    show("Lyrics", extended.mapIndexed { n, text ->
                        val start = n * 5000L
                        LyricLine(start, start + 4500, text, listOf(LyricWord(text, start, start + 4500, 4)))
                    })
                    show("LastState", android.media.session.PlaybackState.Builder()
                        .setState(android.media.session.PlaybackState.STATE_PAUSED, 11000L, 0f).build())
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                syncedFixture()
                shot("synced")
                assertEquals("Synced text and controls at $width", controlsCover, coverBounds())
                assertEquals("Synced text moved controls at $width", previousButton, boundsOf("Forrige"))
                if (InstrumentationRegistry.getArguments().getString("styles") == "true") {
                    // A long line must fit the column, with and without the buttons under it.
                    val phrase = "Når natten faller over fjorden, ser vi alle lysene fra byen"
                    val cases = listOf(true to false, false to false, true to true)
                    for (style in LyricsStyle.entries - LyricsStyle.SCROLL) for ((buttons, glass) in cases) {
                        // More than three rows even at the minimum font size on the narrowest display.
                        val text = if (width == 640 && !buttons)
                            "$phrase og speilbildet av fjellene langs vannkanten under den mørkeblå desemberhimmelen"
                        else phrase
                        val tokens = text.split(" ")
                        val step = 3300L / tokens.size
                        val words = tokens.mapIndexed { n, w -> LyricWord(w, 10000L + n * step, 10000L + (n + 1) * step, 1) }
                        instrumentation.runOnMainSync {
                            show("LyricsStyle", style)
                            show("LyricsScale", if (glass) LYRICS_SCALE_MAX else 100)
                            show("LyricsGlass", glass)
                            show("Lyrics", listOf(LyricLine(10000L, 14500L, text, words),
                                LyricLine(15000L, 18000L, "Gjennom disen der vi står", emptyList())))
                            show("LastState", android.media.session.PlaybackState.Builder()
                                .setState(android.media.session.PlaybackState.STATE_PAUSED, 13500L, 0f).build())
                            show("Controls", RaveControls(transport = buttons, media = false, touchedAt = SystemClock.elapsedRealtime()))
                        }
                        val mode = if (glass) "glass-large" else if (buttons) "buttons" else "rest"
                        val name = "style-${style.name.lowercase()}-$mode"
                        shot(name)
                        val expected = when (style) {
                            LyricsStyle.WORDS -> words.map { it.text }
                            LyricsStyle.BASS -> listOf(text.uppercase())
                            else -> listOf(text)
                        }
                        lyricIssue("$width $name", expected)?.let(issues::add)
                        assertEquals(name, if (buttons) controlsCover else restingCover, coverBounds())
                        if (buttons) assertEquals(name, previousButton, boundsOf("Forrige"))
                    }
                    syncedFixture()
                }
                // Seek far outside the lazy list while paused. The new wrapped line must be centred
                // without waiting for playback to resume or for a guessed row height.
                instrumentation.runOnMainSync {
                    show("LastState", android.media.session.PlaybackState.Builder()
                        .setState(android.media.session.PlaybackState.STATE_PAUSED, 146000L, 0f).build())
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                shot("seek-lyrics")
                // Reproduce the Kenwood photos with the toolbar hidden and a three-line lyric.
                instrumentation.runOnMainSync {
                    show("Controls", RaveControls(transport = false, media = false))
                    show("LastState", android.media.session.PlaybackState.Builder()
                        .setState(android.media.session.PlaybackState.STATE_PAUSED, 11000L, 0f).build())
                    show("Title", "Mine")
                    show("Artist", "1nonly")
                    val text = "Når natten faller over fjorden, ser vi alle lysene fra byen"
                    show("Lyrics", listOf(
                        LyricLine(10000L, 14500L, text, listOf(LyricWord(text, 10000L, 14500L, 12))),
                        LyricLine(15000L, 18000L, "Gjennom disen der vi står", emptyList())
                    ))
                }
                shot("lyrics-rest")
                assertEquals("Synced text at rest at $width", restingCover, coverBounds())
                instrumentation.runOnMainSync {
                    show("LastState", android.media.session.PlaybackState.Builder()
                        .setState(android.media.session.PlaybackState.STATE_PAUSED, 1000L, 0f).build())
                }
                shot("intro")
                assertTrue("Missing intro title at $width", boundsOf("Mine").height > 0)
                assertEquals("Intro at $width", restingCover, coverBounds())
                if (width == 800) {
                    instrumentation.runOnMainSync {
                        show("HardstyleOn", true)
                        show("LastState", android.media.session.PlaybackState.Builder()
                            .setState(android.media.session.PlaybackState.STATE_PAUSED, 11000L, 0f).build())
                    }
                    shot("lyrics-aura")
                    assertCentered()
                    instrumentation.runOnMainSync { show("HardstyleOn", false) }
                }
                instrumentation.runOnMainSync {
                    show("Title", "Northern Lights (Extended Mix)")
                    show("Artist", "Fjord Sessions")
                    show("PlainLyrics", null)
                    show("Lyrics", emptyList<LyricLine>())
                    show("LastState", null)
                    show("LyricsState", "none")
                    show("Controls", RaveControls(transport = false, media = false))
                }
                shot("missing")
                assertEquals("No lyrics at $width", restingCover, coverBounds())
                instrumentation.runOnMainSync {
                    show("NextPreview", android.media.MediaDescription.Builder()
                        .setTitle("Morgenlys").setSubtitle("Nordhavn")
                        .setIconBitmap(Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888).apply {
                            eraseColor(0xff337088.toInt())
                        }).build())
                    show("LastState", android.media.session.PlaybackState.Builder()
                        .setState(android.media.session.PlaybackState.STATE_PAUSED, 242000L, 0f).build())
                    show("Playing", true)
                }
                shot("next")
                assertEquals("Next track at $width", restingCover, coverBounds())
                assertTrue(boundsOf("Morgenlys").height > 0)
                if (width == 800) {
                    // Seek away, then start just before the window. No second callback at the boundary.
                    fun seekTo(ms: Long) = instrumentation.runOnMainSync {
                        show("LastState", android.media.session.PlaybackState.Builder()
                            .setState(android.media.session.PlaybackState.STATE_PLAYING, ms, 1f).build())
                    }
                    seekTo(30000L)
                    shot("next-away")
                    assertNull("Countdown after backward seek", findBounds("Morgenlys"))
                    seekTo(238200L)
                    shot("next-enter")
                    assertTrue(boundsOf("Morgenlys").height > 0)
                    instrumentation.runOnMainSync {
                        show("LastState", android.media.session.PlaybackState.Builder()
                            .setState(android.media.session.PlaybackState.STATE_PAUSED, 242000L, 0f).build())
                    }
                }
                val lastLine = "Når natten faller over fjorden, ser vi alle lysene fra byen"
                instrumentation.runOnMainSync {
                    show("HardstyleOn", true)
                    show("LyricsGlass", true)
                    show("LyricsState", "ok")
                    show("Lyrics", listOf(LyricLine(240000L, 246000L, lastLine,
                        listOf(LyricWord(lastLine, 240000L, 246000L, 12)))))
                }
                shot("lyrics-next")
                assertCentered()
                assertTrue("Final line over next card at $width", boundsOf(lastLine).bottom < boundsOf("Morgenlys").top)
                instrumentation.runOnMainSync {
                    show("Lyrics", emptyList<LyricLine>())
                    show("LyricsState", "none")
                    show("LyricsGlass", false)
                    show("HardstyleOn", false)
                }
                if (width == 640 || width == 800) {
                    instrumentation.runOnMainSync {
                        show("Title", "Northern Lights Over the Fjord (Extended Midnight Radio Mix)")
                        show("NextCardSizeCar", 3f)
                    }
                    shot("next-large")
                    instrumentation.runOnMainSync {
                        show("Title", "Northern Lights (Extended Mix)")
                        show("NextCardSizeCar", 1f)
                    }
                }
                instrumentation.runOnMainSync {
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                shot("seek")
                instrumentation.runOnMainSync {
                    show("Playing", false)
                    show("LastState", null)
                    show("NextPreview", null)
                }
                instrumentation.runOnMainSync {
                    show("ShowLyrics", false)
                    show("RaveMode", RaveMode.PARTY)
                    show("HardstyleOn", true)
                    show("Controls", RaveControls(media = false, touchedAt = SystemClock.elapsedRealtime()))
                }
                shot("party")
                if (width == 720) {
                    instrumentation.runOnMainSync { show("Controls", RaveControls(transport = false, media = false)) }
                    shot("rest")
                    instrumentation.runOnMainSync { show("Controls", RaveControls(touchedAt = SystemClock.elapsedRealtime())) }
                    shot("controls")
                }
                instrumentation.runOnMainSync { show("SettingsPage", SettingsPage.VIEW) }
                shot("view")
            }
            assertTrue(issues.joinToString("\n"), issues.isEmpty())
        } finally {
            instrumentation.runOnMainSync { activity.finish() }
            if (shortcuts) fixture.delete()
        }
    }
}
