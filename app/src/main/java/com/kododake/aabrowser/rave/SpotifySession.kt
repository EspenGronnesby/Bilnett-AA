package com.kododake.aabrowser.rave

import android.app.Activity
import android.content.Context
import android.os.Build
import android.provider.Settings
import android.util.AtomicFile
import com.kododake.aabrowser.BuildConfig
import java.io.File
import java.io.IOException
import java.net.InetAddress
import java.net.ServerSocket
import java.net.SocketTimeoutException
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import okhttp3.FormBody
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject

internal data class QueuePlayback(val positionMs: Long, val paused: Boolean)

internal class MusicError(val status: Int, message: String) : IOException(message)

/** What the user can do after a 403. A new login cannot open a single list that Spotify keeps closed. */
internal fun spotifyDenied(path: String, play: Boolean) = when {
    play -> "Avspilling ble avvist. Sjekk Spotify Premium og enheten."
    path.startsWith("/playlists/") -> "Spotify gir ikke tilgang til låtene i denne listen."
    path.startsWith("/search") -> "Spotify tillater ikke søk for denne kontoen."
    else -> "Oppdater tilgang under Min musikk → Spotify-konto på telefonen."
}

internal fun spotifyChallenge(verifier: String): String =
    Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray()))

internal fun callbackCode(path: String, state: String): String? {
    if (!path.startsWith("/callback?") || path.length > 8192) return null
    val url = "http://127.0.0.1$path".toHttpUrlOrNull() ?: return null
    if (url.queryParameter("state") != state) return null
    if (url.queryParameter("error") != null) throw MusicError(0, "Innlogging avbrutt.")
    return url.queryParameter("code")?.takeIf { it.isNotBlank() }
}

/** The system browser handles consent. The short-lived listener is bound only to this phone. */
internal class SpotifySession private constructor(context: Context) {
    // Phone and car share one token rotation lock and see login/logout immediately.
    companion object {
        private var instance: SpotifySession? = null
        @Synchronized fun shared(context: Context) =
            instance ?: SpotifySession(context.applicationContext).also { instance = it }
    }
    private val connected = MutableStateFlow<Boolean?>(null)
    val connection = connected.asStateFlow()

    private val file = AtomicFile(File(context.noBackupFilesDir, "spotify-session.json"))
    private val phoneName = Settings.Global.getString(context.contentResolver, Settings.Global.DEVICE_NAME) ?: Build.MODEL
    private val clientId = BuildConfig.SPOTIFY_CLIENT_ID
    private val mutex = Mutex()
    private val http = OkHttpClient.Builder().callTimeout(14, TimeUnit.SECONDS)
        .followRedirects(false).retryOnConnectionFailure(false).build()
    private var blockedUntil = 0L
    private var saved: JSONObject? = null
    private fun read() = saved ?: runCatching { JSONObject(file.readFully().decodeToString()) }.getOrNull()?.also { saved = it }
    suspend fun restore() = withContext(Dispatchers.IO) {
        mutex.withLock { connected.value = read() != null }
    }
    suspend fun logout() = withContext(Dispatchers.IO) { mutex.withLock { clear() } }
    private fun clear() { saved = null; file.delete(); connected.value = false }

    private fun random() = Base64.getUrlEncoder().withoutPadding()
        .encodeToString(ByteArray(32).apply { SecureRandom().nextBytes(this) })

    suspend fun login(activity: Activity, onCode: () -> Unit) = withContext(Dispatchers.IO) {
        if (clientId.isBlank()) throw MusicError(0, "Denne versjonen mangler Spotify-klient-ID.")
        val verifier = random()
        val state = random()
        ServerSocket(0, 4, InetAddress.getByName("127.0.0.1")).use { server ->
            val redirect = "http://127.0.0.1:${server.localPort}/callback"
            val url = "https://accounts.spotify.com/authorize".toHttpUrl().newBuilder()
                .addQueryParameter("client_id", clientId).addQueryParameter("response_type", "code")
                .addQueryParameter("redirect_uri", redirect).addQueryParameter("state", state)
                .addQueryParameter("code_challenge_method", "S256").addQueryParameter("code_challenge", spotifyChallenge(verifier))
                .addQueryParameter("scope", "playlist-read-private playlist-read-collaborative user-library-read user-top-read user-read-recently-played user-modify-playback-state user-read-playback-state")
                .build()
            withContext(Dispatchers.Main) {
                activity.openSpotifyTab(url.toString())
            }
            server.soTimeout = 500
            val deadline = System.nanoTime() + TimeUnit.MINUTES.toNanos(3)
            var authorized = false
            while (!authorized && System.nanoTime() < deadline) {
                ensureActive()
                val socket = try { server.accept() } catch (_: SocketTimeoutException) { continue }
                socket.use connection@ {
                    it.soTimeout = 2000
                    val line = try {
                        val input = it.getInputStream().buffered()
                        buildString {
                            while (length < 8192) {
                                val ch = input.read()
                                if (ch < 0 || ch == 10 || ch == 13) break
                                append(ch.toChar())
                            }
                        }
                    } catch (_: IOException) { return@connection }
                    fun reply(result: SpotifyResult) {
                        // An already closed browser does not invalidate the saved session.
                        try { socket.getOutputStream().writeSpotifyPage(result, activity.packageName) }
                        catch (_: IOException) { }
                    }
                    val code = try {
                        if (line.startsWith("GET ")) callbackCode(line.substringAfter("GET ").substringBefore(' '), state) else null
                    } catch (e: MusicError) {
                        reply(SpotifyResult.CANCELLED)
                        throw e
                    }
                    if (code == null) return@connection
                    withContext(Dispatchers.Main.immediate) { onCode() }
                    try {
                        mutex.withLock {
                            ensureActive()
                            token(FormBody.Builder().add("grant_type", "authorization_code").add("code", code)
                                .add("code_verifier", verifier).add("redirect_uri", redirect), null)
                        }
                        reply(SpotifyResult.CONNECTED)
                        authorized = true
                    } catch (e: IOException) {
                        reply(SpotifyResult.FAILED)
                        throw e
                    }
                }
            }
            if (!authorized) throw MusicError(0, "Tiden gikk ut. Prøv å logge inn igjen.")
            activity.finishSpotifyTab(server)
        }
    }

    private fun token(form: FormBody.Builder, old: String?): String {
        val request = Request.Builder().url("https://accounts.spotify.com/api/token")
            .post(form.add("client_id", clientId).build()).build()
        http.newCall(request).execute().use { response ->
            if (!response.isSuccessful) {
                if (response.code == 400 || response.code == 401) {
                    val reason = runCatching { JSONObject(response.body.string()).optString("error") }.getOrNull()
                    if (reason == "invalid_client") throw MusicError(0, "Sjekk Spotify-oppsettet for Rave.")
                    if (old != null && reason == "invalid_grant") {
                        clear()
                        throw MusicError(401, "Logg inn med Spotify på telefonen igjen.")
                    }
                }
                throw MusicError(response.code, "Spotify svarer ikke. Prøv igjen senere.")
            }
            val data = JSONObject(response.body.string())
            val access = data.getString("access_token")
            val refresh = data.optString("refresh_token").ifBlank { old ?: throw IOException() }
            val record = JSONObject().put("access", access).put("refresh", refresh)
                .put("expires", System.currentTimeMillis() + data.getLong("expires_in") * 1000L)
            val output = file.startWrite()
            try {
                output.write(record.toString().toByteArray())
                file.finishWrite(output)
            } catch (e: IOException) { file.failWrite(output); throw e }
            saved = record
            connected.value = true
            return access
        }
    }

    suspend fun request(path: String, play: JSONObject? = null): JSONObject = withContext(Dispatchers.IO) {
        mutex.withLock { requestLocked(path, play) }
    }

    /** In the car the sound comes from this phone, even if a PC was the last active Spotify device. */
    suspend fun playOnPhone(body: JSONObject): JSONObject {
        // An older login may lack access to the device list. Then play on the active device, as before.
        val devices = try { request("/me/player/devices") }
            catch (e: MusicError) { if (e.status == 403) JSONObject() else throw e }
        val device = phoneDevice(devices, phoneName)
        // Spotify leaves out a sleeping phone. Say so instead of starting the music on the PC at home.
        if (device == null && playsElsewhere(devices)) throw MusicError(404, "Start Spotify på telefonen og prøv igjen.")
        return request("/me/player/play" + (device?.let { "?device_id=" + java.net.URLEncoder.encode(it, "UTF-8") } ?: ""), body)
    }

    suspend fun replaceQueue(uris: List<String>, playback: () -> QueuePlayback) = withContext(Dispatchers.IO) {
        mutex.sendQueue(play = {
            val body = JSONObject().put("uris", JSONArray(uris))
            var paused = false
            requestLocked("/me/player/play", body) {
                // Refreshing credentials or waiting for another request may have taken seconds.
                val state = withContext(Dispatchers.Main.immediate) { playback() }
                body.put("position_ms", state.positionMs)
                paused = state.paused
            }
            paused
        }, pause = { requestLocked("/me/player/pause", JSONObject()) })
    }

    private suspend fun requestLocked(path: String, play: JSONObject?, beforeSend: suspend () -> Unit = {}): JSONObject {
        currentCoroutineContext().ensureActive()
        if (System.nanoTime() < blockedUntil) throw MusicError(429, "Spotify ber oss vente. Prøv igjen senere.")
        val session = read() ?: throw MusicError(401, "Koble til Spotify på telefonen.")
        var access = session.optString("access")
        var renew = session.optLong("expires") < System.currentTimeMillis() + 60_000
        for (attempt in 0..1) {
            if (renew) {
                val refresh = read()?.getString("refresh") ?: throw IOException()
                access = token(FormBody.Builder().add("grant_type", "refresh_token").add("refresh_token", refresh), refresh)
            }
            currentCoroutineContext().ensureActive()
            beforeSend()
            val request = Request.Builder().url("https://api.spotify.com/v1$path")
                .header("Authorization", "Bearer $access")
            if (play != null) request.put(play.toString().toRequestBody("application/json".toMediaType()))
            http.newCall(request.build()).execute().use { response ->
                when (response.code) {
                    401 -> renew = true
                    403 -> throw MusicError(403, spotifyDenied(path, play != null))
                    404 -> throw MusicError(404, if (play != null) "Start Spotify på telefonen og prøv igjen." else "Spotify deler ikke låtene i denne listen.")
                    429 -> {
                        blockedUntil = System.nanoTime() + TimeUnit.SECONDS.toNanos(response.header("Retry-After")?.toLongOrNull() ?: 30L)
                        throw MusicError(429, "Spotify ber oss vente. Prøv igjen senere.")
                    }
                    else -> {
                        if (!response.isSuccessful) throw MusicError(response.code, "Spotify kunne ikke fullføre. Prøv igjen.")
                        return if (play != null) JSONObject() else JSONObject(response.body.string())
                    }
                }
            }
        }
        clear()
        throw MusicError(401, "Logg inn med Spotify igjen.")
    }
}
