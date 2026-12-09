package com.kododake.aabrowser.rave.party

import org.json.JSONArray
import org.json.JSONObject

/**
 * «Mine oppsett» delt mellom enhetene (2026-12-09): flettingen, uten nett og lagring. Samme regler som nettsiden
 * (web/src/party/presetMerge.ts); testtilfellene i web/scripts/preset-merge-cases.json kjøres i begge (PresetShareTest).
 *
 * Det som deles: `{ v: 1, items: [{ id, preset, at }], gone: [{ id, at }] }`, sortert på id. `at` = serverens klokke da endringen
 * ble sett. Hvilket oppsett som er aktivt, deles ikke. Endringer finnes ved å sammenligne med forrige fletting (`known`), så
 * editoren ikke trenger å vite om delingen. Per id vinner nyeste `at`; slettet vinner ved likt. Slettemerker glemmes etter 90 dager.
 */
internal object PresetShare {
    const val GONE_KEEP_MS = 90L * 24 * 3_600_000
    private val ID = Regex("[A-Za-z0-9_-]{1,64}")

    class State(val known: Map<String, String> = emptyMap(), val at: Map<String, Long> = emptyMap(), val gone: Map<String, Long> = emptyMap()) {
        fun toJson(): JSONObject = JSONObject().put("known", JSONObject(known)).put("at", JSONObject(at)).put("gone", JSONObject(gone))
        companion object {
            fun parse(o: JSONObject?): State {
                if (o == null) return State()
                fun <T> map(k: String, f: (JSONObject, String) -> T?): Map<String, T> = o.optJSONObject(k)?.let { m ->
                    m.keys().asSequence().mapNotNull { key -> f(m, key)?.let { key to it } }.toMap()
                } ?: emptyMap()
                return State(map("known") { m, k -> m.optString(k, null) }, map("at") { m, k -> (m.opt(k) as? Number)?.toLong() },
                    map("gone") { m, k -> (m.opt(k) as? Number)?.toLong() })
            }
        }
    }

    class Item(val id: String, val preset: JSONObject)
    class Result(val items: List<Item>, val state: State, val text: String, val send: Boolean, val localChanged: Boolean)
    sealed interface Outcome { class Ok(val r: Result) : Outcome; class Problem(val why: String) : Outcome }

    private class Entry(val id: String, val preset: JSONObject?, val at: Long)

    private fun okId(o: Any?) = (o as? String)?.takeIf { ID.matches(it) }
    private fun okAt(o: JSONObject) = (o.opt("at") as? Number)?.toDouble()?.takeIf { it.isFinite() }?.toLong()

    /** Den delte teksten, alltid i samme form (sortert på id). */
    private fun shared(items: List<Entry>, gone: List<Entry>): String = JSONObject().put("v", 1)
        .put("items", JSONArray(items.sortedBy { it.id }.map { JSONObject().put("id", it.id).put("preset", it.preset).put("at", it.at) }))
        .put("gone", JSONArray(gone.sortedBy { it.id }.map { JSONObject().put("id", it.id).put("at", it.at) }))
        .toString()

    fun merge(local: List<Item>, before: State, remoteText: String?, now: Long): Outcome {
        val remoteItems = mutableListOf<Entry>(); val remoteGone = mutableListOf<Entry>()
        if (remoteText != null) {
            val doc = try { JSONObject(remoteText) } catch (_: Exception) { return Outcome.Problem("ødelagt") }
            if (doc.opt("v") != 1) return Outcome.Problem("nyere")
            doc.optJSONArray("items")?.let { a -> for (i in 0 until a.length()) {
                val o = a.optJSONObject(i) ?: continue
                val id = okId(o.opt("id")) ?: continue; val at = okAt(o) ?: continue
                val p = o.opt("preset") as? JSONObject ?: continue
                if (p.opt("name") !is String) continue
                remoteItems += Entry(id, p, at)
            } }
            doc.optJSONArray("gone")?.let { a -> for (i in 0 until a.length()) {
                val o = a.optJSONObject(i) ?: continue
                remoteGone += Entry(okId(o.opt("id")) ?: continue, null, okAt(o) ?: continue)
            } }
        }

        // 1. Hva er endret her siden forrige fletting?
        val at = before.at.toMutableMap(); val gone = before.gone.toMutableMap()
        val mine = local.filter { ID.matches(it.id) }.distinctBy { it.id }
        val localIds = mine.map { it.id }.toSet()
        for (x in mine) if (before.known[x.id] != x.preset.toString()) { at[x.id] = now; gone.remove(x.id) }
        for (id in before.known.keys) if (id !in localIds) { gone[id] = now; at.remove(id) }

        // 2. Per id: nyeste vinner (slettet ved likt; to ulike med lik tid: den største teksten).
        val pick = LinkedHashMap<String, Entry>()
        for (x in mine) pick[x.id] = Entry(x.id, x.preset, at[x.id] ?: 0)
        for ((id, t) in gone) if (id !in pick) pick[id] = Entry(id, null, t)
        for (r in remoteItems) {
            val cur = pick[r.id]
            if (cur == null || r.at > cur.at || (r.at == cur.at && cur.preset != null && r.preset.toString() > cur.preset.toString())) pick[r.id] = r
        }
        for (g in remoteGone) { val cur = pick[g.id]; if (cur == null || g.at >= cur.at) pick[g.id] = g }

        // 3. Rekkefølgen her beholdes; nye fra de andre kommer til slutt.
        val items = mutableListOf<Entry>(); val goneOut = mutableListOf<Entry>(); val seen = mutableSetOf<String>()
        for (id in mine.map { it.id } + remoteItems.map { it.id } + pick.keys) {
            if (!seen.add(id)) continue
            val p = pick[id] ?: continue
            if (p.preset != null) items += p else if (now - p.at < GONE_KEEP_MS) goneOut += p
        }
        val state = State(items.associate { it.id to it.preset!!.toString() }, items.associate { it.id to it.at }, goneOut.associate { it.id to it.at })
        val text = shared(items, goneOut)
        val out = items.map { Item(it.id, it.preset!!) }
        val localChanged = out.size != mine.size || out.zip(mine).any { (a, b) -> a.id != b.id || a.preset.toString() != b.preset.toString() } ||
            mine.size != local.size
        return Outcome.Ok(Result(out, state, text,
            send = if (remoteText == null) items.size + goneOut.size > 0 else text != shared(remoteItems, remoteGone), localChanged = localChanged))
    }

    /** Elementene i biblioteket (`{active, items:[{id, preset}]}`). */
    fun itemsOf(library: JSONObject): List<Item> {
        val a = library.optJSONArray("items") ?: return emptyList()
        return (0 until a.length()).mapNotNull { i -> a.optJSONObject(i)?.let { o -> (o.opt("preset") as? JSONObject)?.let { Item(o.optString("id"), it) } } }
    }
}
