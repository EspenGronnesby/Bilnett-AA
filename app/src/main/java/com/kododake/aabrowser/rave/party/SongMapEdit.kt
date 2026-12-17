package com.kododake.aabrowser.rave.party

import com.kododake.aabrowser.rave.MapPart
import com.kododake.aabrowser.rave.MapSource
import com.kododake.aabrowser.rave.SongMap
import com.kododake.aabrowser.rave.SongPart

/**
 * Espen retter delene i en sang for hånd (Analyse → Deler). Svaret er bare det HAN har sagt: AI-ens andre gjetninger blir ikke med,
 * ellers ville de blitt lagret som godkjent av ham og ødelagt fasiten. Hullene fylles av AI-ens utkast igjen ([SongMapBook.approve]).
 */
internal object SongMapEdit {
    const val MIN_PART_MS = 1_000L

    /** [at]: midt i delen som ble endret, så den fortsatt er valgt etterpå. */
    class Edit(val map: SongMap, val at: Long)

    fun setPart(map: SongMap, index: Int, part: SongPart, fake: Boolean = false): Edit? {
        val p = map.parts.getOrNull(index) ?: return null
        return said(map, map.parts.toMutableList().also { it[index] = p.copy(part = part, fake = fake) }, index, setOf(index))
    }

    /** Flytter starten. En del som ligger inntil følger med, så det ikke blir hull eller overlapp. */
    fun moveStart(map: SongMap, index: Int, to: Long): Edit? {
        val p = map.parts.getOrNull(index) ?: return null
        val before = map.parts.getOrNull(index - 1)
        val joined = before != null && p.startMs - before.endMs <= SongMap.JOIN_GAP_MS
        val from = if (joined) before!!.startMs + MIN_PART_MS else before?.endMs ?: 0L
        val last = p.endMs - MIN_PART_MS
        if (last < from) return null
        val start = to.coerceIn(from, last)
        if (start == p.startMs) return null
        val parts = map.parts.toMutableList()
        parts[index] = p.copy(startMs = start)
        if (joined) parts[index - 1] = before!!.copy(endMs = start)
        return said(map, parts, index, if (joined) setOf(index - 1, index) else setOf(index))
    }

    fun moveEnd(map: SongMap, index: Int, to: Long): Edit? {
        val p = map.parts.getOrNull(index) ?: return null
        val after = map.parts.getOrNull(index + 1)
        val joined = after != null && after.startMs - p.endMs <= SongMap.JOIN_GAP_MS
        val from = p.startMs + MIN_PART_MS
        val last = if (joined) after!!.endMs - MIN_PART_MS else after?.startMs ?: map.durationMs
        if (last < from) return null
        val end = to.coerceIn(from, last)
        if (end == p.endMs) return null
        val parts = map.parts.toMutableList()
        parts[index] = p.copy(endMs = end)
        if (joined) parts[index + 1] = after!!.copy(startMs = end)
        return said(map, parts, index, if (joined) setOf(index, index + 1) else setOf(index))
    }

    /** AI-en bestemmer her igjen. null: det er AI-ens egen del, eller det siste Espen har sagt (et tomt kart kan ikke lagres). */
    fun delete(map: SongMap, index: Int): SongMap? {
        val p = map.parts.getOrNull(index)?.takeIf { it.source != MapSource.AUTO } ?: return null
        val rest = map.parts.filter { it !== p && it.source != MapSource.AUTO }
        return if (rest.isEmpty()) null else SongMap(map.durationMs, false, rest)
    }

    private fun said(map: SongMap, parts: List<MapPart>, index: Int, touched: Set<Int>) = Edit(
        SongMap(map.durationMs, map.complete && !map.hasAuto, parts.filterIndexed { i, p -> i in touched || p.source != MapSource.AUTO }),
        parts[index].let { (it.startMs + it.endMs) / 2 })
}
