package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.SongBox
import com.kododake.aabrowser.rave.SongRecords
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.TimeUnit

/**
 * Deler sangkartene med Espens andre enheter (Mac, nettsiden) gjennom https://rave-espen.vercel.app/api/sangkart (2026-12-07).
 * Notatboka låses her før den sendes ([SongBox]); serveren ser aldri sangene. Flettingen er kjernens ([SongRecords.sync]) med
 * SERVERENS klokke. Koblingskoden legges i `no_backup/rave-sync.txt` av Mac-en (kobling.mjs telefon), utenfor Googles skykopi,
 * eller av [KobleActivity] fra en lenke (plan B): da står serverens adresse på linje 2 (`https://…`). Uten den: Espens server.
 *
 * Når (bare mens Rave er åpen, ingen bakgrunnsjobb): ved start og hvert 30. min, 60 s etter et trykk, og når Rave legges bort.
 * Utkast sendes med annet eller høyst hver 5. time. Høyst 12 sendinger i døgnet, 20 min mellom (2 min når Rave legges bort).
 * Alt nett skjer på egen tråd; det nye leveres til hovedtråden ([post]) som [SongMapBook.absorb], bare de endrede sangene.
 */
internal class CloudSync(
    private val noBackup: File,
    private val book: SongMapBook,
    private val post: (Runnable) -> Unit,
    http: Http? = null,
    /** «Mine oppsett» (2026-12-09): deles også, i egen fil (`?bok=oppsett`). null = ikke (tester av notatboka). */
    private val presets: PresetLibrary? = null,
    private val clock: () -> Long = System::currentTimeMillis,
) {
    /** Biblioteket med Mine oppsett (SharedPreferences i appen). Kalles på worker-tråden. */
    interface PresetLibrary {
        fun read(): String?
        /** Skriver [json] bare hvis biblioteket fortsatt er [expected] (Espen kan ha lagret i editoren imens). */
        fun replace(expected: String?, json: String): Boolean
    }
    /** Serveren koden hører til (linje 2 i kodefila), satt hver gang koden leses. */
    @Volatile private var server = URL
    private val http: Http = http ?: OkHttpHttp { server }

    /** Ett kall til serveren: status og svaret som JSON (null ved 304 / tomt svar). Kaster ved nettfeil. */
    fun interface Http { fun call(method: String, token: String, headers: Map<String, String>, body: String?, query: String): Pair<Int, JSONObject?> }

    private val worker = Executors.newSingleThreadScheduledExecutor { r -> Thread(r, "cloud-sync").apply { isDaemon = true } }
    private val stateFile = File(noBackup, "rave-sync-state.json")
    private var ticker: ScheduledFuture<*>? = null
    /** Siste beskjed (logges; vises ikke i bilen). */
    @Volatile var problem: String? = null
        private set(v) { if (v != null && v != field) android.util.Log.w("CloudSync", "deling stoppet: $v"); field = v }

    private class Code(val key: ByteArray, val token: String)
    private fun code(): Code? {
        val (text, base) = readConnection(noBackup) ?: return null
        val m = CODE.matchEntire(text) ?: return null
        server = "$base/api/sangkart"
        return SongBox.key(m.groupValues[1])?.let { Code(it, m.groupValues[2]) }
    }

    // ---- tilstand (bare på worker-tråden) ----
    private var etag: String? = null; private var checked = 0L; private var sent = 0L; private var draftSent = 0L
    private var day = ""; private var sends = 0
    /** Når noe Espen sa / et utkast sist ble endret og ikke er sendt (0 = ingenting). */
    private var mine = 0L; private var draft = 0L
    /** Siste runde som gikk galt (0 = gikk bra): neste forsøk tidligst etter [RETRY_MS]. */
    private var failed = 0L
    /** Enheten tilstanden gjelder (id fra koden). Ny kode = nettopp koblet til: alt her er nytt for skyen, sendes med en gang. */
    private var who = ""
    private var loaded = false

    private fun loadState() {
        if (loaded) return
        loaded = true
        try {
            val j = JSONObject(stateFile.readText())
            etag = j.optString("etag").ifEmpty { null }; checked = j.optLong("checked"); sent = j.optLong("sent")
            draftSent = j.optLong("draftSent"); day = j.optString("day"); sends = j.optInt("sends"); mine = j.optLong("mine"); draft = j.optLong("draft"); failed = j.optLong("failed"); who = j.optString("who")
        } catch (_: Exception) { }
    }
    private fun saveState() {
        try {
            val j = JSONObject().put("etag", etag ?: "").put("checked", checked).put("sent", sent).put("draftSent", draftSent)
                .put("day", day).put("sends", sends).put("mine", mine).put("draft", draft).put("failed", failed).put("who", who)
            val tmp = File(noBackup, stateFile.name + ".tmp"); tmp.writeText(j.toString()); tmp.renameTo(stateFile)
        } catch (_: Exception) { }
    }

    /** Rave er synlig: del nå hvis det er på tide, og sjekk hvert minutt. */
    fun start() {
        if (ticker != null) return
        ticker = worker.scheduleWithFixedDelay({ safely { tick() } }, 0, 60, TimeUnit.SECONDS)
    }

    /** Rave legges bort: send det Espen har sagt (hvis grensene tillater det), og stopp sjekkingen. */
    fun stop() {
        ticker?.cancel(false); ticker = null
        worker.execute { safely { loadState(); if (mine > 0 && sends < SENDS_PER_DAY && !waiting(clock())) round(hiding = true) } }
    }

    /** Fra [SongMapBook.onChange] (hovedtråden). */
    fun changed(mineChange: Boolean) {
        val t = clock()
        worker.execute { if (code() == null) return@execute; loadState(); if (mineChange) { if (mine == 0L) mine = t } else if (draft == 0L) draft = t; saveState() }
    }

    private fun safely(block: () -> Unit) { try { block() } catch (_: Exception) { /* nettet: neste gang */ } }

    private fun connected(c: Code) {
        val id = c.token.substringBefore('.')
        if (id == who) return
        who = id; etag = null; failed = 0; problem = null; mine = clock(); sends = 0; sent = 0
        saveState()
    }

    private fun waiting(now: Long) = failed > 0 && now - failed < RETRY_MS

    internal fun tick() {
        loadState()
        val c = code() ?: return
        connected(c)
        safely { presetTick(c) }
        val now = clock()
        if (waiting(now)) return
        val mineDue = mine > 0 && now - mine >= AFTER_CHANGE_MS && now - sent >= SEND_GAP_MS && sends < SENDS_PER_DAY
        if (now - checked >= CHECK_MS || mineDue) round(hiding = false)
    }

    /** Én runde: hent, flett, send hvis noe er nytt og grensene tillater det. Bare på worker-tråden. Synlig for tester. */
    internal fun round(hiding: Boolean) {
        loadState()
        val c = code() ?: return
        connected(c)
        repeat(3) {
            val dirty = mine > 0 || draft > 0
            val (status, got) = http.call("GET", c.token, if (!dirty && etag != null) mapOf("If-None-Match" to etag!!) else emptyMap(), null, "")
            val now = clock()
            checked = now
            if (status == 304) { problem = null; failed = 0; saveState(); return }
            if (status == 401) return fail(if (got?.optString("error") == "stengt") "stengt" else "feil kode")
            if (status != 200 && status != 404) return fail(null)
            val fetched = if (status == 200) SongBox.unlock(got?.optString("box").orEmpty(), c.key) ?: return fail("kan ikke låse opp") else null
            val local = book.savedText() ?: return fail("notatboka kan ikke leses")
            val serverNow = got?.optLong("now")?.takeIf { it > 0 } ?: now
            val res = SongRecords.sync(local, fetched, serverNow)
            if (res.problem != null) return fail(res.problem)
            problem = null; failed = 0
            // Bare de sangene som er nye eller endret her, til hovedtråden.
            val mineNow = SongRecords.decode(local, serverNow)
            val updates = SongRecords.decode(res.text, serverNow).filter { (k, r) -> mineNow[k]?.encode() != r.encode() }
            if (updates.isNotEmpty()) post(Runnable { book.absorb(updates) })
            etag = if (status == 200) got?.optString("etag")?.ifEmpty { null } else null
            val today = java.time.Instant.ofEpochMilli(now).toString().take(10)
            if (day != today) { day = today; sends = 0 }
            if (!res.send) { mine = 0; draft = 0; saveState(); return }
            val draftDue = draft > 0 && now - draftSent >= DRAFT_GAP_MS
            val gapOk = now - sent >= if (hiding) SEND_GAP_HIDDEN_MS else SEND_GAP_MS
            if (!(mine > 0 || draftDue) || !gapOk || sends >= SENDS_PER_DAY) {
                if (mine == 0L && draft == 0L) draft = now           // det egne sendes senere
                saveState(); return
            }
            val before = mine to draft
            mine = 0; draft = 0
            val body = JSONObject().put("box", SongBox.lock(res.text, c.key)).toString()
            val (put, answer) = http.call("PUT", c.token, if (etag != null) mapOf("If-Match" to etag!!) else mapOf("If-None-Match" to "*"), body, "")
            if (put == 412) { mine = before.first; draft = before.second; return@repeat }
            if (put != 200) {
                mine = before.first; draft = before.second
                if (put == 429) sends = SENDS_PER_DAY
                if (put == 413) mine = 0
                return fail(when (put) { 413 -> "for stor"; 401 -> "stengt"; else -> null })
            }
            etag = answer?.optString("etag")?.ifEmpty { null }
            sent = now; sends++
            if (before.second > 0) draftSent = now
            saveState(); return
        }
        fail(null)                                                    // 3 × «endret» på rad: prøv om en time
    }

    // ---- Mine oppsett (egen tilstand, egen fil på serveren) ----
    private val presetStateFile = File(noBackup, "rave-oppsett-state.json")
    private var pState = PresetShare.State(); private var pEtag: String? = null; private var pChecked = 0L; private var pFailed = 0L
    private var pUnsupported = 0L; private var pDay = ""; private var pSends = 0; private var pWho = ""; private var pLoaded = false
    private fun loadPresetState() {
        if (pLoaded) return
        pLoaded = true
        try {
            val j = JSONObject(presetStateFile.readText())
            pState = PresetShare.State.parse(j.optJSONObject("merge")); pEtag = j.optString("etag").ifEmpty { null }
            pChecked = j.optLong("checked"); pFailed = j.optLong("failed"); pUnsupported = j.optLong("unsupported")
            pDay = j.optString("day"); pSends = j.optInt("sends"); pWho = j.optString("who")
        } catch (_: Exception) { }
    }
    private fun savePresetState() {
        try {
            val j = JSONObject().put("merge", pState.toJson()).put("etag", pEtag ?: "").put("checked", pChecked).put("failed", pFailed)
                .put("unsupported", pUnsupported).put("day", pDay).put("sends", pSends).put("who", pWho)
            val tmp = File(noBackup, presetStateFile.name + ".tmp"); tmp.writeText(j.toString()); tmp.renameTo(presetStateFile)
        } catch (_: Exception) { }
    }
    private fun libraryItems(text: String?) = try { PresetShare.itemsOf(JSONObject(text ?: "{}")) } catch (_: Exception) { emptyList() }
    /** Endret i Mine oppsett siden forrige fletting? */
    private fun presetsDirty(text: String?): Boolean {
        val items = libraryItems(text)
        return items.size != pState.known.size || items.any { pState.known[it.id] != it.preset.toString() }
    }

    /** Hvert minutt (fra [tick]): hent hvert 30. min, eller når noe er endret her (høyst hvert minutt). */
    private fun presetTick(c: Code) {
        val lib = presets ?: return
        loadPresetState()
        val who = c.token.substringBefore('.')
        if (pWho != who) { pState = PresetShare.State(); pEtag = null; pChecked = 0; pFailed = 0; pUnsupported = 0; pSends = 0; pWho = who; savePresetState() }
        val now = clock()
        if (pUnsupported > 0 && now - pUnsupported < UNSUPPORTED_MS) return
        if (pFailed > 0 && now - pFailed < RETRY_MS) return
        if (now - pChecked < CHECK_MS && !(now - pChecked >= AFTER_CHANGE_MS && presetsDirty(lib.read()))) return
        presetRound(c, lib)
    }

    /** Én runde for Mine oppsett. Bare på worker-tråden. */
    private fun presetRound(c: Code, lib: PresetLibrary) {
        loadPresetState()
        repeat(3) {
            val before = lib.read()
            val (status, got) = http.call("GET", c.token, if (!presetsDirty(before) && pEtag != null) mapOf("If-None-Match" to pEtag!!) else emptyMap(), null, "?bok=oppsett")
            val now = clock()
            pChecked = now
            if (status == 304) { pFailed = 0; savePresetState(); return }
            // En eldre server svarer uten `bok` (og ville gitt notatboka): rør ingenting på et døgn.
            if ((status == 200 || status == 404 || status == 400) && got?.optString("bok") != "oppsett") { pUnsupported = now; savePresetState(); return }
            if (status != 200 && status != 404) { pFailed = now; savePresetState(); return }
            val fetched = if (status == 200) SongBox.unlock(got?.optString("box").orEmpty(), c.key, SongBox.PRESET_AAD)
                ?: run { pFailed = now; savePresetState(); return } else null
            val serverNow = got?.optLong("now")?.takeIf { it > 0 } ?: now
            val res = when (val o = PresetShare.merge(libraryItems(before), pState, fetched, serverNow)) {
                is PresetShare.Outcome.Problem -> { pFailed = now; savePresetState(); return }
                is PresetShare.Outcome.Ok -> o.r
            }
            if (res.localChanged) {
                val active = try { JSONObject(before ?: "{}").optString("active").takeIf { a -> a.isNotEmpty() && res.items.any { it.id == a } } } catch (_: Exception) { null }
                val doc = JSONObject().put("active", active ?: JSONObject.NULL)
                    .put("items", org.json.JSONArray(res.items.map { JSONObject().put("id", it.id).put("preset", it.preset) }))
                if (!lib.replace(before, doc.toString())) { savePresetState(); return }   // endret i editoren imens: neste runde
            }
            pState = res.state; pFailed = 0
            pEtag = if (status == 200) got?.optString("etag")?.ifEmpty { null } else null
            val today = java.time.Instant.ofEpochMilli(now).toString().take(10)
            if (pDay != today) { pDay = today; pSends = 0 }
            if (!res.send || pSends >= SENDS_PER_DAY) { savePresetState(); return }
            savePresetState()
            val body = JSONObject().put("box", SongBox.lock(res.text, c.key, aad = SongBox.PRESET_AAD)).toString()
            val (put, answer) = http.call("PUT", c.token, if (pEtag != null) mapOf("If-Match" to pEtag!!) else mapOf("If-None-Match" to "*"), body, "?bok=oppsett")
            if (put == 412) return@repeat
            if (put != 200) { pFailed = clock(); if (put == 429) pSends = SENDS_PER_DAY; savePresetState(); return }
            pEtag = answer?.optString("etag")?.ifEmpty { null }
            pSends++
            savePresetState(); return
        }
        pFailed = clock(); savePresetState()
    }

    /** Runden gikk galt: neste forsøk tidligst om [RETRY_MS] (ellers ett forsøk i minuttet, og kvoten er brukt opp på noen dager). */
    private fun fail(message: String?) { failed = clock(); if (message != null) problem = message; saveState() }

    /** Venter til køen er tom (tester). */
    internal fun flush() { worker.submit { }.get() }

    internal companion object {
        const val HOME = "https://rave-espen.vercel.app"
        const val URL = "$HOME/api/sangkart"
        /** Bare https og et vanlig vertsnavn (ingen sti, ingen innlogging i adressen). */
        val SERVER = Regex("""https://([a-z0-9-]+\.)+[a-z]{2,}""")

        /** Koden og serverens adresse (uten /api/…), eller null når appen ikke er koblet til / fila er ødelagt. */
        fun readConnection(noBackup: File): Pair<String, String>? {
            val lines = try { File(noBackup, "rave-sync.txt").takeIf { it.exists() }?.readLines() } catch (_: Exception) { null } ?: return null
            val code = lines.firstOrNull()?.trim()?.takeIf { it.isNotEmpty() } ?: return null
            val base = lines.getOrNull(1)?.trim()?.takeIf { it.isNotEmpty() } ?: HOME
            return if (SERVER.matches(base)) code to base else null
        }

        /**
         * Serverens adresse (uten /api/…) og enhetens adgangskode («<id>.<rolle>.<sig>», uten låsnøkkelen), til andre
         * kall mot den samme serveren (YouTube-søket). Null når appen ikke er koblet til.
         */
        fun deviceAuth(noBackup: File): Pair<String, String>? {
            val (text, base) = readConnection(noBackup) ?: return null
            return CODE.matchEntire(text)?.let { base to it.groupValues[2] }
        }

        /** Lagrer koden og adressen i én operasjon (CloudSync leser aldri en halvskrevet fil). */
        fun writeConnection(noBackup: File, code: String, base: String) {
            noBackup.mkdirs()
            val tmp = File(noBackup, "rave-sync.tmp")
            tmp.writeText("$code\n$base\n")
            if (!tmp.renameTo(File(noBackup, "rave-sync.txt"))) { tmp.delete(); throw java.io.IOException("kunne ikke lagre") }
        }

        val CODE = Regex("""rave1\.([A-Za-z0-9_-]{43})\.([a-z0-9-]{1,24}\.[da]\.[A-Za-z0-9_-]{43})""")
        const val CHECK_MS = 30 * 60_000L
        const val AFTER_CHANGE_MS = 60_000L
        const val SEND_GAP_MS = 20 * 60_000L
        const val SEND_GAP_HIDDEN_MS = 2 * 60_000L
        const val DRAFT_GAP_MS = 5 * 3_600_000L
        const val SENDS_PER_DAY = 12
        const val RETRY_MS = 60 * 60_000L
        const val UNSUPPORTED_MS = 24 * 3_600_000L
    }
}

/** Serveren via OkHttp (som resten av appen). */
internal class OkHttpHttp(private val url: () -> String = { CloudSync.URL }) : CloudSync.Http {
    private val client = OkHttpClient.Builder().callTimeout(20, TimeUnit.SECONDS).build()
    override fun call(method: String, token: String, headers: Map<String, String>, body: String?, query: String): Pair<Int, JSONObject?> {
        val b = Request.Builder().url(url() + query).header("Authorization", "Bearer $token").header("User-Agent", "Bilnett Rave")
        headers.forEach { (k, v) -> b.header(k, v) }
        b.method(method, body?.toRequestBody("application/json".toMediaType()))
        client.newCall(b.build()).execute().use { r ->
            val text = r.body.string()
            return r.code to (try { if (text.isBlank()) null else JSONObject(text) } catch (_: Exception) { null })
        }
    }
}
