package com.kododake.aabrowser

import android.content.Intent
import android.graphics.*
import android.media.MediaDescription
import android.media.session.MediaSession.QueueItem
import android.os.*
import android.view.MotionEvent
import android.view.PixelCopy
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.test.platform.app.InstrumentationRegistry
import com.kododake.aabrowser.rave.*
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.json.JSONObject
import java.io.File
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.TimeUnit

/** Opt in with -e screens true. The synthetic queue never sends commands or saves genre changes. */
class PlaylistScreenTest {
    private fun cover(a: Int, b: Int): Bitmap = Bitmap.createBitmap(360, 360, Bitmap.Config.ARGB_8888).also {
        val canvas = Canvas(it)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        paint.shader = LinearGradient(0f, 0f, 100f, 340f, a, b, Shader.TileMode.CLAMP)
        canvas.drawPaint(paint)
        paint.shader = null
        paint.color = 0xffffdaa8.toInt()
        canvas.drawCircle(215f, 154f, 83f, paint)
        paint.color = a
        for (n in 0..7) canvas.drawRect(0f, 175f + 20*n, 360f, 177f + 22*n, paint)
    }

    @Test fun playlist() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("screens") == "true")
        val test = InstrumentationRegistry.getInstrumentation()
        val ctx = test.targetContext
        val activity = test.startActivitySync(Intent(ctx, RaveActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) as RaveActivity
        val songs = listOf("Morgenlys" to "Nordhavn", "Under en åpen himmel" to "Aften",
            "Blue Hour (Extended Midnight Radio Mix)" to "Fjord Sessions", "Hjem igjen" to "Sjøbris", "Afterglow" to "Neon Tide")
        val queue = songs.mapIndexed { i, (name, artist) ->
            QueueItem(MediaDescription.Builder().setTitle(name).setSubtitle(artist)
                .setIconBitmap(if (i == 2) null else cover(Color.HSVToColor(floatArrayOf(i*67f+150,.64f,.32f)),
                    Color.HSVToColor(floatArrayOf(i*67f+194,.75f,.9f)))).build(), i.toLong())
        }
        val history = songs.mapIndexed { i, (name, artist) ->
            GenreBook.Entry(name, artist, "Dance", "Electronic", "EDM", "lyd", 1000, if (i == 1) Genre.POP else null)
        }
        val current = SongSummary("Northern Lights (Extended Mix)", "Fjord Sessions", cover(0xff163958.toInt(), 0xffec7057.toInt()))
        try {
            for ((width, height) in listOf(800 to 480, 720 to 480, 640 to 360, 960 to 360, 390 to 844)) {
                var skipped: Long? = null
                val drops = mutableListOf<List<Long>>()
                var picked: Genre? = null
                var changes = 0
                var closed = false
                val wide = width > height
                fun tap(x: Int, y: Int) {
                    test.runOnMainSync {
                        val t = SystemClock.uptimeMillis()
                        for (action in listOf(MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP)) {
                            val e = MotionEvent.obtain(t, t, action, x.toFloat(), y.toFloat(), 0)
                            activity.window.decorView.dispatchTouchEvent(e)
                            e.recycle()
                        }
                    }
                    SystemClock.sleep(300)
                }
                fun capture(name: String) {
                    test.waitForIdleSync()
                    SystemClock.sleep(650)
                    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                    val result = ArrayBlockingQueue<Int>(1)
                    test.runOnMainSync {
                        PixelCopy.request(activity.window, Rect(0, 0, width, height), bitmap,
                            { result.offer(it) }, Handler(Looper.getMainLooper()))
                    }
                    assertEquals(PixelCopy.SUCCESS, result.poll(3, TimeUnit.SECONDS))
                    File(ctx.cacheDir, "playlist-$width-$name.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
                }
                test.runOnMainSync {
                    activity.setContent {
                        CompositionLocalProvider(LocalDensity provides Density(1f, if (width == 800) 1.15f else 1f),
                            LocalRaveScale provides if (wide) minOf(width / 720f, height / 400f) else 1f, LocalCarScreen provides wide) {
                            key(width) {
                                Box { Box(Modifier.requiredSize(width.dp, height.dp)) {
                                    Playlist(PlaylistOrigin.PLAYER, current, queue, true, true, history, { it.description.iconBitmap },
                                        { skipped = it.queueId }, { _, value -> picked = value; changes++ }, {}, { closed = true },
                                        onReorder = { items -> drops.add(items.map { it.queueId }) }) {
                                        activity.TransportButtons {}
                                    }
                                } }
                            }
                        }
                    }
                }
                if (InstrumentationRegistry.getArguments().getString("music") == "true") {
                    val fake = MusicCatalog { path ->
                        val lists = path.startsWith("/me/playlists")
                        val fresh = "year" in path
                        val names = if (lists) listOf("Kveld på fjellet", "På vei hjem", "Hardstyle · 2026", "Nattkjøring")
                            else if (fresh) listOf("Nye dager", "Sommerregn", "Soloppgang") else songs.map { it.first }
                        val items = org.json.JSONArray()
                        names.forEachIndexed { i, name ->
                            items.put(JSONObject().put("type", if (lists) "playlist" else "track").put("name", name)
                                .put("id", (if (fresh) "new" else "id") + i)
                                .put("owner", JSONObject().put("display_name", "Testbruker"))
                                .put("artists", org.json.JSONArray().put(JSONObject().put("name", songs[i].second)))
                                .put("images", org.json.JSONArray().put(JSONObject().put("url", "https://test.invalid/$i"))))
                        }
                        JSONObject().put("items", items)
                    }
                    var started = ""
                    test.runOnMainSync {
                        activity.setContent {
                            CompositionLocalProvider(LocalDensity provides Density(1f, if (width == 800) 1.15f else 1f)) {
                                key(width) {
                                    Box { Box(Modifier.requiredSize(width.dp, height.dp)) {
                                        MusicBrowser(wide, true, false, "", fake, ctx.getSharedPreferences("qa", 0),
                                            { queue[it.last().digitToInt()].description.iconBitmap }, {}, {},
                                            { started = it.optString("context_uri") }, {}, { closed = true })
                                    } }
                                }
                            }
                        }
                    }
                    capture("home")
                    tap(if (wide) width / 2 else width * 3 / 4, if (wide) 130 else 160)
                    capture("lists")
                    tap(width - 42, if (height == 360) 94 else 110)
                    assertEquals("spotify:playlist:id0", started)
                    tap(42, 30)
                    tap(if (wide) width / 6 else width * 3 / 4, if (wide) height - 80 else 340)
                    capture("mix")
                    tap(width - 50, 30)
                    assertTrue(closed)
                    continue
                }
                capture("queue")
                val x = (width * .8f).toInt()
                val tabY = if (wide) 88 else 158
                tap(x, tabY + 72)
                assertEquals(0L, skipped)
                if (width == 800) {
                    fun drag(endAction: Int) {
                        val start = SystemClock.uptimeMillis()
                        fun send(action: Int, y: Float) = test.runOnMainSync {
                            val event = MotionEvent.obtain(start, SystemClock.uptimeMillis(), action, x.toFloat(), y, 0)
                            activity.window.decorView.dispatchTouchEvent(event)
                            event.recycle()
                        }
                        send(MotionEvent.ACTION_DOWN, 164f)
                        SystemClock.sleep(android.view.ViewConfiguration.getLongPressTimeout() + 150L)
                        for (y in listOf(180f, 197f, 212f, 235f, 250f)) {
                            send(MotionEvent.ACTION_MOVE, y)
                            SystemClock.sleep(40)
                        }
                        SystemClock.sleep(150)
                        send(endAction, 250f)
                        SystemClock.sleep(350)
                    }
                    drag(MotionEvent.ACTION_CANCEL)
                    assertTrue(drops.isEmpty())
                    drag(MotionEvent.ACTION_UP)
                    assertEquals(listOf(listOf(1L, 0L, 2L, 3L, 4L)), drops)
                    skipped = null
                    tap(x, tabY + 72)
                    assertNull("Don't jump in the old Spotify queue while the drop is pending", skipped)
                    drag(MotionEvent.ACTION_UP)
                    assertEquals(listOf(0L, 1L, 2L, 3L, 4L), drops.last())
                    tap(x, tabY + 72)
                    assertEquals("Undo restores jump immediately", 0L, skipped)
                }
                tap(x, tabY)
                capture("history")
                tap(x, tabY + 72)
                capture("genre")
                assertEquals(0, changes)
                if (wide) {
                    tap(width / 2, 160)
                    assertEquals(Genre.HARDSTYLE, picked)
                    assertEquals(1, changes)
                }
                tap(width - 66, 30)
                assertTrue(closed)
            }
        } finally {
            test.runOnMainSync { activity.finish() }
        }
    }
}
