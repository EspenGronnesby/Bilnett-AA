package com.kododake.aabrowser

import android.content.Intent
import android.os.SystemClock
import android.graphics.Rect
import android.view.InputDevice
import android.view.MotionEvent
import android.view.accessibility.AccessibilityNodeInfo
import androidx.test.platform.app.InstrumentationRegistry
import com.kododake.aabrowser.rave.*
import java.io.File
import java.net.InetAddress
import java.net.ServerSocket
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test

/** Real browser and activity navigation in an isolated QA install. No requests to Spotify. */
class SpotifyReturnTest {
    @Test fun returnToMusic() {
        val test = InstrumentationRegistry.getInstrumentation()
        val ctx = test.targetContext
        assumeTrue(ctx.packageName.endsWith(".screenqa"))
        assumeTrue(InstrumentationRegistry.getArguments().getString("spotifyReturn") == "true")
        val fixture = File(ctx.noBackupFilesDir, "spotify-session.json")
        check(fixture.createNewFile())
        fixture.writeText("""{"access":"test","refresh":"test","expires":4102444800000}""")
        val activity = test.startActivitySync(Intent(ctx, RaveActivity::class.java)
            .setAction(Intent.ACTION_VIEW).setData(android.net.Uri.parse(MUSIC_LINK))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) as RaveActivity
        fun waitFor(label: String, seconds: Int = 5, condition: () -> Boolean) {
            val end = SystemClock.elapsedRealtime() + seconds * 1000L
            while (!condition()) {
                if (SystemClock.elapsedRealtime() > end) fail(label)
                SystemClock.sleep(100)
            }
        }
        fun showTab(server: ServerSocket) {
            server.soTimeout = 10000
            test.runOnMainSync { activity.openSpotifyTab("http://127.0.0.1:${server.localPort}/callback") }
            server.accept().use { socket ->
                socket.soTimeout = 4000
                val input = socket.getInputStream().bufferedReader()
                assertTrue(input.readLine().startsWith("GET /callback "))
                while (!input.readLine().isNullOrEmpty()) { /* consume headers */ }
                socket.getOutputStream().writeSpotifyPage(SpotifyResult.CONNECTED, ctx.packageName)
            }
        }
        try {
            waitFor("Rave did not open") { activity.hasWindowFocus() }
            ServerSocket(0, 4, InetAddress.getByName("127.0.0.1")).use { server ->
                showTab(server)
                val start = SystemClock.elapsedRealtime()
                waitFor("Browser did not open") { !activity.hasWindowFocus() }
                assertFalse(runBlocking { activity.finishSpotifyTab(server) })
                assertTrue(SystemClock.elapsedRealtime() - start >= 3000)
            }
            waitFor("Automatic return failed") { activity.hasWindowFocus() }
            ServerSocket(0, 4, InetAddress.getByName("127.0.0.1")).use { server ->
                showTab(server)
                // Chromium exposes links as virtual nodes, sometimes with the label on a child.
                val observed = mutableSetOf<String>()
                fun findButton(node: AccessibilityNodeInfo): Rect? {
                    val label = listOf(node.text, node.contentDescription).joinToString(" ")
                    observed.add(node.className.toString())
                    if ("Spotify er tilkoblet" in label) observed.add("success")
                    if ("Tilbake til Rave" in label && node.isVisibleToUser) {
                        val bounds = Rect().also { node.getBoundsInScreen(it) }
                        if (!bounds.isEmpty) return bounds
                    }
                    for (i in 0 until node.childCount) node.getChild(i)?.let { findButton(it) }?.let { return it }
                    return null
                }
                var button: Rect? = null
                try {
                    // Chrome can expose the link before the Custom Tab has finished sliding into place.
                    // Wait for stable coordinates rather than injecting a tap into a moving window.
                    var stableSince = 0L
                    waitFor("Missing return button") {
                        val next = test.uiAutomation.rootInActiveWindow?.let { findButton(it) }
                        val now = SystemClock.uptimeMillis()
                        if (button != next) stableSince = now
                        button = next
                        next != null && now - stableSince >= 300
                    }
                } catch (e: AssertionError) { fail("Missing button in $observed") }
                val target = requireNotNull(button)
                val now = SystemClock.uptimeMillis()
                for (action in listOf(MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP)) {
                    val tap = MotionEvent.obtain(now, SystemClock.uptimeMillis(), action,
                        target.exactCenterX(), target.exactCenterY(), 0)
                    tap.source = InputDevice.SOURCE_TOUCHSCREEN
                    assertTrue("Tap rejected by Android", test.uiAutomation.injectInputEvent(tap, true))
                    tap.recycle()
                }
                assertTrue("Return button did not reach Rave", runBlocking { activity.finishSpotifyTab(server) })
            }
            waitFor("Button did not return to Rave") { activity.hasWindowFocus() }
            waitFor("Button did not open Min musikk") {
                RaveActivity::class.java.getDeclaredMethod("getMusicOpen")
                    .apply { isAccessible = true }.invoke(activity) == true
            }
        } finally {
            test.runOnMainSync { activity.finish() }
            fixture.delete()
        }
    }
}
