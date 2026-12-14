package com.kododake.aabrowser.rave

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.provider.Settings
import android.util.Log
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.io.IOException
import java.security.MessageDigest
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * «Oppdater appen» (2026-12-10): henter den nyeste appen fra GitHub Releases (tools/app-utgivelse.sh legger den ut som
 * `app-<versionCode>` med fila `rave.apk`) og installerer den med Androids PackageInstaller. Android spør før den
 * installerer; første gang må «Installer ukjente apper» tillates for Rave. Bekreftelsen vises alltid på telefonen.
 */
internal object AppUpdater {
    const val LATEST = "https://api.github.com/repos/EspenGronnesby/Bilnett-AA/releases/latest"
    const val TAG_PREFIX = "app-"
    const val ASSET = "rave.apk"
    private const val CHECK_GAP_MS = 10 * 60_000L

    /** [sha256] = GitHubs kontrollsum av fila (hex), når GitHub oppgir den. */
    data class Release(val code: Long, val url: String, val size: Long, val sha256: String? = null)

    sealed interface State {
        data object Unknown : State
        data object Checking : State
        data object Latest : State
        data object Newer : State
        data class Downloading(val pct: Int) : State
        data object Installing : State
        data object Confirm : State
        data object Allow : State
        data object Failed : State
    }

    /** Kort tekst til høyre i raden (ingen undertekst). */
    fun label(s: State): String? = when (s) {
        State.Unknown -> null
        State.Checking -> "Sjekker …"
        State.Latest -> "Nyeste"
        State.Newer -> "Ny versjon"
        is State.Downloading -> "Laster ned ${s.pct} %"
        State.Installing -> "Installerer …"
        State.Confirm -> "Trykk for å installere"
        State.Allow -> "Tillat på telefonen"
        State.Failed -> "Prøv igjen"
    }

    private val _state = MutableStateFlow<State>(State.Unknown)
    val state: StateFlow<State> = _state
    @Volatile private var release: Release? = null
    /** Androids «Installer?»-spørsmål, så et nytt trykk kan vise det igjen (lukket, eller blokkert fra bakgrunnen). */
    @Volatile private var confirm: Intent? = null
    @Volatile private var checkedAt = 0L
    private val worker = Executors.newSingleThreadExecutor { r -> Thread(r, "rave-oppdatering").apply { isDaemon = true } }
    private val api = OkHttpClient.Builder().callTimeout(15, TimeUnit.SECONDS).build()
    // Bare https hele veien (også etter GitHubs videresending til lagringen).
    private val download = OkHttpClient.Builder().connectTimeout(15, TimeUnit.SECONDS).readTimeout(60, TimeUnit.SECONDS)
        .followSslRedirects(false).build()

    /** GitHubs svar på «nyeste utgivelse» → utgivelsen, eller null når den ikke er en app-utgivelse med rave.apk. */
    fun parse(json: String): Release? = try {
        val o = JSONObject(json)
        val code = o.optString("tag_name").removePrefix(TAG_PREFIX).takeIf { o.optString("tag_name").startsWith(TAG_PREFIX) }?.toLongOrNull()
        val assets = o.optJSONArray("assets")
        val apk = assets?.let { a -> (0 until a.length()).map { a.getJSONObject(it) }.firstOrNull { it.optString("name") == ASSET } }
        val url = apk?.optString("browser_download_url").orEmpty()
        val sha = apk?.optString("digest").orEmpty().removePrefix("sha256:").lowercase().takeIf { Regex("[0-9a-f]{64}").matches(it) }
        if (code == null || code <= 0 || apk == null || !url.startsWith("https://")) null
        else Release(code, url, apk.optLong("size", -1L), sha)
    } catch (_: Exception) { null }

    private fun installedCode(context: Context): Long =
        context.packageManager.getPackageInfo(context.packageName, 0).longVersionCode

    /** Ser etter en nyere versjon (når innstillingene åpnes). [force] = også om den nettopp er sjekket. */
    fun check(context: Context, force: Boolean = false) {
        val app = context.applicationContext
        worker.execute {
            val s = _state.value
            if (s is State.Downloading || s == State.Installing || s == State.Confirm) return@execute
            if (!force && s != State.Unknown && s != State.Failed && System.currentTimeMillis() - checkedAt < CHECK_GAP_MS) return@execute
            _state.value = State.Checking
            val found = try {
                api.newCall(Request.Builder().url(LATEST).header("Accept", "application/vnd.github+json").build()).execute().use { r ->
                    when {
                        r.code == 404 -> null                      // ingen utgivelse ennå
                        !r.isSuccessful -> throw IOException("HTTP ${r.code}")
                        else -> parse(r.body.string())
                    }
                }
            } catch (e: Exception) {
                Log.w(TAG, "sjekk feilet: ${e.javaClass.simpleName} ${e.message}"); _state.value = State.Failed; return@execute
            }
            checkedAt = System.currentTimeMillis()
            release = found?.takeIf { it.code > installedCode(app) }
            _state.value = if (release != null) State.Newer else State.Latest
            Log.i(TAG, "installert ${installedCode(app)}, nyeste ${found?.code ?: "ingen"}")
        }
    }

    /**
     * Trykk på raden (fra skjermen, [context] = aktiviteten): oppdater når en ny versjon er funnet, vis Androids spørsmål
     * igjen når det venter, ellers sjekk på nytt. Bare ett trykk starter en nedlasting (tilstanden byttes med én gang).
     */
    fun tap(context: Context) {
        val app = context.applicationContext
        when (val s = _state.value) {
            State.Newer, State.Allow, State.Failed -> {
                if (release == null) { check(app, force = true); return }
                if (!app.packageManager.canRequestPackageInstalls()) { askToAllow(context); return }
                if (_state.compareAndSet(s, State.Downloading(0))) worker.execute { install(app) }
            }
            State.Confirm, State.Installing -> {
                val c = confirm
                if (c != null) try { context.startActivity(Intent(c).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return } catch (_: Exception) { }
                // Spørsmålet er borte: begynn på nytt. (Installerer Android uten å spørre, er det bare å vente.)
                if (s == State.Confirm) _state.value = State.Newer
            }
            State.Latest, State.Unknown -> check(app, force = true)
            else -> Unit
        }
    }

    /** Første gang: Android må tillate at Rave installerer apper (egen side i innstillingene). */
    private fun askToAllow(context: Context) {
        _state.value = State.Allow
        try {
            context.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (e: Exception) { Log.w(TAG, "fikk ikke åpnet tillatelsen: ${e.message}") }
    }

    private fun install(app: Context) {
        val r = release ?: run { _state.value = State.Failed; return }
        confirm = null
        val installer = app.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
            setAppPackageName(app.packageName)
            if (r.size > 0) setSize(r.size)
            // Når appen selv installerte forrige versjon, trenger ikke Android å spørre (ellers spør den uansett).
            setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        }
        val id = try { installer.createSession(params) } catch (e: Exception) {
            Log.w(TAG, "kunne ikke starte installasjon: ${e.message}"); _state.value = State.Failed; return
        }
        try {
            installer.openSession(id).use { session ->
                download.newCall(Request.Builder().url(r.url).build()).execute().use { resp ->
                    if (!resp.isSuccessful) throw IOException("nedlasting HTTP ${resp.code}")
                    val total = resp.body.contentLength().takeIf { it > 0 } ?: r.size
                    val sha = MessageDigest.getInstance("SHA-256")
                    session.openWrite(ASSET, 0, total).use { out ->
                        resp.body.byteStream().use { input ->
                            val buf = ByteArray(256 * 1024); var done = 0L; var shown = 0
                            while (true) {
                                val n = input.read(buf); if (n < 0) break
                                out.write(buf, 0, n); sha.update(buf, 0, n); done += n
                                val pct = if (total > 0) (done * 100 / total).toInt().coerceIn(0, 100) else 0
                                if (pct != shown) { shown = pct; _state.value = State.Downloading(pct) }
                            }
                        }
                        session.fsync(out)
                    }
                    // Fila må være akkurat den GitHub sier den er (ellers installeres ingenting).
                    val got = sha.digest().joinToString("") { "%02x".format(it) }
                    if (r.sha256 != null && got != r.sha256) throw IOException("kontrollsummen stemmer ikke")
                }
                val intent = Intent(app, AppUpdateReceiver::class.java)
                val sender = PendingIntent.getBroadcast(app, id, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE).intentSender
                _state.value = State.Installing
                session.commit(sender)
            }
        } catch (e: Exception) {
            Log.w(TAG, "oppdatering feilet: ${e.javaClass.simpleName} ${e.message}")
            try { installer.abandonSession(id) } catch (_: Exception) { }
            _state.value = State.Failed
        }
    }

    /** Svaret fra Androids installasjon. */
    internal fun onResult(context: Context, intent: Intent) {
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        when (status) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                _state.value = State.Confirm
                // Vises med én gang når Rave er på skjermen; ellers står raden på «Trykk for å installere».
                val ask = intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                confirm = ask
                if (ask == null) { _state.value = State.Failed; return }
                try { context.startActivity(Intent(ask).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                catch (e: Exception) { Log.w(TAG, "fikk ikke vist spørsmålet nå: ${e.message}") }
            }
            PackageInstaller.STATUS_SUCCESS -> { release = null; confirm = null; _state.value = State.Latest }
            PackageInstaller.STATUS_FAILURE_ABORTED -> { confirm = null; _state.value = State.Newer }   // Espen trykket Avbryt
            else -> {
                confirm = null
                Log.w(TAG, "installasjon feilet ($status): ${intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)}")
                _state.value = State.Failed
            }
        }
    }

    private const val TAG = "RaveOppdatering"
}

/** Tar imot svaret fra PackageInstaller (manifest, ikke eksportert). */
class AppUpdateReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) = AppUpdater.onResult(context, intent)
}
