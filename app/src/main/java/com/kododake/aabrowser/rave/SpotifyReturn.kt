package com.kododake.aabrowser.rave

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import androidx.core.net.toUri
import java.io.OutputStream
import java.io.IOException
import java.net.ServerSocket
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext

private const val LOGIN_TAB = 7312
private const val RETURN_SECONDS = 3
internal const val MUSIC_LINK = "bilnett://rave/min-musikk"

// Request a Custom Tab in this task. Keep its request code so we can close only
// the browser activity we opened, without starting an app from the background.
@Suppress("DEPRECATION")
internal fun Activity.openSpotifyTab(url: String) {
    val intent = Intent(Intent.ACTION_VIEW, url.toUri()).addCategory(Intent.CATEGORY_BROWSABLE)
    intent.putExtras(Bundle().apply { putBinder("android.support.customtabs.extra.SESSION", null) })
    startActivityForResult(intent, LOGIN_TAB)
}

// Keep the loopback listener alive for the three seconds shown on the success page.
// A local button avoids an external app chooser. It cannot authorize anything.
internal suspend fun Activity.finishSpotifyTab(server: ServerSocket): Boolean {
    val tapped = withContext(Dispatchers.IO) {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(RETURN_SECONDS.toLong())
        while (true) {
            ensureActive()
            val left = deadline - System.nanoTime()
            if (left <= 0 || server.isClosed) break
            try {
                server.soTimeout = (TimeUnit.NANOSECONDS.toMillis(left) + 1).toInt()
                server.accept().use { socket ->
                    socket.soTimeout = 250
                    val input = socket.getInputStream().buffered()
                    val prefix = "GET /return HTTP/".toByteArray()
                    val back = input.readNBytes(prefix.size).contentEquals(prefix)
                    val reply = "HTTP/1.1 204 No Content\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
                    runCatching { socket.getOutputStream().write(reply.toByteArray()) }
                    if (back) return@withContext true
                }
            } catch (_: IOException) { /* Ignore speculative browser connections. */ }
        }
        false
    }
    withContext(Dispatchers.Main) {
        if (!isDestroyed && !isFinishing) finishActivity(LOGIN_TAB)
    }
    return tapped
}

internal enum class SpotifyResult(val title: String, val hint: String) {
    CONNECTED("Spotify er tilkoblet", "Du kommer tilbake til Rave om $RETURN_SECONDS sekunder."),
    CANCELLED("Innlogging avbrutt", "Du kan koble til senere i Min musikk."),
    FAILED("Innlogging mislyktes", "Gå tilbake til Min musikk og prøv igjen.")
}

// The button is navigation only. Neither the page nor its link contains OAuth data.
internal fun OutputStream.writeSpotifyPage(result: SpotifyResult, packageName: String) {
    val link = if (result == SpotifyResult.CONNECTED) "/return" else
        "intent://${MUSIC_LINK.substringAfter("://")}#Intent;scheme=${MUSIC_LINK.substringBefore(':')};package=$packageName;end"
    val page = """
        <!doctype html><html lang="nb"><head><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Rave · ${result.title}</title>
        <style>
        *{box-sizing:border-box}body{margin:0;background:#101012;color:#f5f2ec;
        font:17px/1.45 system-ui,sans-serif;min-height:100svh;display:grid;place-items:center}
        main{padding:24px;width:min(100%,420px);text-align:center}
        strong{letter-spacing:.18em;font-size:14px}h1{font-size:clamp(23px,6vw,30px);margin:20px 0 8px}
        p{color:#cbc9c5;margin:0 0 28px}a{display:block;border-radius:32px;padding:17px;
        background:#f5f2ec;color:#101012;text-decoration:none;font-weight:650}
        </style></head><body><main><strong>RAVE</strong>
        <h1>${result.title}</h1><p>${result.hint}</p>
        <a href="$link">Tilbake til Rave</a></main></body></html>
    """.trimIndent().toByteArray()
    write(("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\n" +
        "Content-Length: ${page.size}\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\n" +
        "Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'\r\n" +
        "Connection: close\r\n\r\n").toByteArray())
    write(page)
    flush()
}
