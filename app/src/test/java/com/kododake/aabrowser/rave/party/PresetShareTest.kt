package com.kododake.aabrowser.rave.party

import org.json.JSONObject
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/** Samme testtilfeller som nettsiden (web/scripts/preset-merge-cases.json, kjøres der av preset-merge-test.mjs). */
class PresetShareTest {
    @Test fun sameCasesAsTheWebsite() {
        val cases = JSONObject(File("../web/scripts/preset-merge-cases.json").readText()).getJSONArray("cases")
        val fails = mutableListOf<String>()
        for (i in 0 until cases.length()) {
            val c = cases.getJSONObject(i)
            val now = c.getLong("now")
            val local = PresetShare.itemsOf(JSONObject().put("items", c.getJSONArray("local")))
            // `known` i tilfellene er nettsidens JSON-tekst: les den om til appens form (samme innhold).
            val b = c.getJSONObject("before")
            val known = b.getJSONObject("known").let { k -> k.keys().asSequence().associateWith { JSONObject(k.getString(it)).toString() } }
            val before = PresetShare.State.parse(JSONObject().put("known", JSONObject(known)).put("at", b.getJSONObject("at")).put("gone", b.getJSONObject("gone")))
            val remote = if (c.isNull("remote")) null else c.getJSONObject("remote").toString()
            val e = c.getJSONObject("expect")
            val out = PresetShare.merge(local, before, remote, now)
            val bad = mutableListOf<String>()
            if (e.has("problem")) { if ((out as? PresetShare.Outcome.Problem)?.why != e.getString("problem")) bad += "problem" }
            else if (out !is PresetShare.Outcome.Ok) bad += "problem ${(out as PresetShare.Outcome.Problem).why}"
            else {
                val r = out.r
                val ids = r.items.joinToString(",") { it.id }
                val gone = r.state.gone.keys.sorted().joinToString(",")
                if (ids != (0 until e.getJSONArray("ids").length()).joinToString(",") { e.getJSONArray("ids").getString(it) }) bad += "ids $ids"
                if (gone != (0 until e.getJSONArray("gone").length()).joinToString(",") { e.getJSONArray("gone").getString(it) }) bad += "gone $gone"
                if (r.send != e.getBoolean("send")) bad += "send ${r.send}"
                if (r.localChanged != e.getBoolean("localChanged")) bad += "localChanged ${r.localChanged}"
                e.optJSONObject("at")?.let { a -> a.keys().forEach { if (r.state.at[it] != a.getLong(it)) bad += "at $it" } }
                e.optJSONObject("x")?.let { x -> x.keys().forEach { id -> if (r.items.first { it.id == id }.preset.optInt("x") != x.getInt(id)) bad += "x $id" } }
                // Neste runde med svaret: ingenting mer skal skje.
                val again = PresetShare.merge(r.items, r.state, r.text, now + 1)
                if (again !is PresetShare.Outcome.Ok || again.r.send || again.r.localChanged) bad += "ikke stabil"
            }
            if (bad.isNotEmpty()) fails += "${c.getString("name")}: ${bad.joinToString()}"
        }
        assertTrue(fails.joinToString("\n"), fails.isEmpty())
    }
}
