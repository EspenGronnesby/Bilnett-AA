package com.kododake.aabrowser.rave

import android.webkit.JavascriptInterface
import org.json.JSONObject

/**
 * «Mine oppsett»: layouts of your own, made in the same editor as on the website (web/public/oppsett,
 * copied into assets/oppsett at build time). One variant per side; percentages are 100 = as before.
 * The library is the editor's own JSON document ({active, items:[{id, preset}]}), stored as is.
 */
internal data class PresetVariant(
    val base: String, val cover: Int, val title: Int, val lyrics: Int, val clock: Int, val split: Int,
    val corner: String, val showClock: Boolean,
) {
    val coverF get() = cover / 100f
    val titleF get() = title / 100f
    val lyricsF get() = lyrics / 100f
    val clockF get() = clock / 100f
    val splitF get() = split / 100f
    val clockTop get() = corner.startsWith("t")
    val clockLeft get() = corner.endsWith("l")
}

internal data class LayoutPreset(val id: String, val name: String, val portrait: PresetVariant, val landscape: PresetVariant,
                                 val look: PresetLook? = null)

/**
 * Oppsett v2 (2026-12-09): innstillingene et oppsett husker («look»). Valgfritt felt; samme regler som nettsiden
 * (web/src/ui/presetLook.ts) og editoren (editor.js cleanLook): ukjent eller ugyldig hoppes over.
 * [lyricsStyle] er nettsidens id (scroll, words …) = LyricsStyle-navnet med små bokstaver.
 */
internal data class PresetLook(
    val lyricsStyle: String? = null, val lyricsGlass: Boolean? = null, val showLyrics: Boolean? = null, val videoOn: Boolean? = null,
    val dim: Int? = null, val koko: Boolean? = null, val partyFx: Map<String, Float>? = null,
) {
    fun toJson(): JSONObject = JSONObject().apply {
        lyricsStyle?.let { put("lyricsStyle", it) }; lyricsGlass?.let { put("lyricsGlass", it) }
        showLyrics?.let { put("showLyrics", it) }; videoOn?.let { put("videoOn", it) }
        dim?.let { put("dim", it) }; koko?.let { put("koko", it) }
        // Fire desimaler: en Float som 0.3f blir ellers 0.30000001192092896 på nettsiden.
        partyFx?.let { fx -> put("partyFx", JSONObject().apply { fx.forEach { (k, v) -> put(k, kotlin.math.round(v * 10_000.0) / 10_000.0) } }) }
    }

    companion object {
        val STYLES = setOf("scroll", "words", "karaoke", "big", "bass")
        val FX_KEYS = setOf("bolger_styrke", "bolger_bredde", "bolger_ofte", "risting", "strobe", "blink", "aura_utslag", "aura_skarphet")

        fun parse(o: JSONObject?): PresetLook? {
            if (o == null) return null
            fun bool(k: String) = o.opt(k) as? Boolean
            val dim = (o.opt("dim") as? Number)?.takeIf { it.toDouble() % 1.0 == 0.0 }?.toInt()?.takeIf { it in 0..100 }
            val fx = o.optJSONObject("partyFx")?.let { f ->
                f.keys().asSequence().filter { it in FX_KEYS }.mapNotNull { k -> (f.opt(k) as? Number)?.toFloat()?.takeIf { it.isFinite() }?.let { k to it } }.toMap()
            }?.takeIf { it.isNotEmpty() }
            val look = PresetLook((o.opt("lyricsStyle") as? String)?.takeIf { it in STYLES }, bool("lyricsGlass"), bool("showLyrics"),
                bool("videoOn"), dim, bool("koko"), fx)
            return look.takeIf { it != PresetLook() }
        }
    }
}

internal object LayoutPresets {
    const val PREF_KEY = "layouts.v1"
    /** Oppsettet som sist ble tatt i bruk ("" = grunnoppsett; mangler = første gang, da kopieres ingenting). Som nettsidens rave.layouts.applied. */
    const val APPLIED_KEY = "layouts.applied"
    /** The editor's ids for the app's «Modus» choices (same as the website's layout ids). */
    val LANDSCAPE_IDS = mapOf("standard" to RaveMode.STANDARD, "lyrics" to RaveMode.LYRICS, "party" to RaveMode.PARTY, "cinema" to RaveMode.CINEMA)
    /** Portrait on the phone: the app has one portrait layout («Tidligere original»), plus Filmvisning without cover.
     *  (The editor offers only those two in the app; lyrics/party from the website count as «original».) */
    val PORTRAIT_IDS = mapOf("original" to RaveMode.STANDARD, "lyrics" to RaveMode.LYRICS, "party" to RaveMode.PARTY, "cinema" to RaveMode.CINEMA)
    private val PORTRAIT_FILE_IDS = PORTRAIT_IDS.keys + "poster"
    private val CORNERS = setOf("tl", "tr", "bl", "br")

    fun idOf(mode: RaveMode): String = LANDSCAPE_IDS.entries.first { it.value == mode }.key
    fun modeFor(base: String, portrait: Boolean): RaveMode =
        if (portrait) PORTRAIT_IDS[base] ?: RaveMode.STANDARD
        else LANDSCAPE_IDS[base] ?: RaveMode.STANDARD

    /** Same rules as the editor's import and the website (web/src/ui/useLayoutPreset.ts); anything else = no preset. */
    private fun variant(o: JSONObject?, bases: Set<String>): PresetVariant? {
        if (o == null) return null
        val base = o.optString("base"); val corner = o.optString("corner")
        if (base !in bases || corner !in CORNERS || o.opt("showClock") !is Boolean) return null
        fun pct(k: String, min: Int, max: Int): Int? = (o.opt(k) as? Number)?.takeIf { it.toDouble() % 1.0 == 0.0 }?.toInt()?.takeIf { it in min..max }
        return PresetVariant(base,
            pct("cover", 70, 150) ?: return null, pct("title", 70, 150) ?: return null, pct("lyrics", 70, 150) ?: return null,
            pct("clock", 70, 150) ?: return null, pct("split", 30, 70) ?: return null, corner, o.getBoolean("showClock"))
    }

    fun parseActive(library: String?): LayoutPreset? = try {
        val lib = JSONObject(library ?: "{}")
        val active = lib.optString("active").takeIf { it.isNotEmpty() && !lib.isNull("active") }
        val items = lib.optJSONArray("items")
        var found: LayoutPreset? = null
        if (active != null && items != null) for (i in 0 until items.length()) {
            val item = items.optJSONObject(i) ?: continue
            if (item.optString("id") != active) continue
            val p = item.optJSONObject("preset") ?: break
            val name = p.optString("name").takeIf { it.isNotBlank() } ?: break
            val portrait = variant(p.optJSONObject("portrait"), PORTRAIT_FILE_IDS) ?: break
            val landscape = variant(p.optJSONObject("landscape"), LANDSCAPE_IDS.keys) ?: break
            found = LayoutPreset(active, name, portrait, landscape, PresetLook.parse(p.optJSONObject("look"))); break
        }
        found
    } catch (_: Exception) { null }
}

/**
 * What the editor page calls as `window.PresetHost` (see editor.js). Called on the WebView's own thread,
 * so everything that touches the screen is handed to [post].
 */
internal class PresetHost(
    private val configJson: () -> String,
    private val readLibrary: () -> String?,
    private val onSave: (String) -> Unit,
    private val onPick: () -> Unit,
    private val onShare: (String) -> Unit,
    private val post: (() -> Unit) -> Unit,
) {
    @JavascriptInterface fun config(): String = configJson()
    @JavascriptInterface fun library(): String = readLibrary() ?: """{"active":null,"items":[]}"""
    @JavascriptInterface fun save(json: String) {
        if (json.length > 512 * 1024) return
        try { JSONObject(json) } catch (_: Exception) { return }
        post { onSave(json) }
    }
    @JavascriptInterface fun pick() { post { onPick() } }
    @JavascriptInterface fun share(json: String) { if (json.length <= 64 * 1024) post { onShare(json) } }
}
