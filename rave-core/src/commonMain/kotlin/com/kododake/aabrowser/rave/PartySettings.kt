package com.kododake.aabrowser.rave

import kotlin.math.abs
import kotlin.math.ln
import kotlin.math.pow
import kotlin.math.round
import kotlin.math.roundToLong

// Party-innstillinger (Espen 2026-11-20, auraen 2026-11-26): åtte gangetall som appen og nettsiden bruker likt.
// 1 = slik Party er uten innstillinger (samme tall som før), 0 = av, 2 = mer.
// Analysen (sjanger, sangdeler, drop) bruker dem aldri: de endrer bare hvor sterkt effektene vises.

/**
 * Én innstilling: [key] lagres (appen: SharedPreferences «rave» som «party_<key>», nettsiden: localStorage),
 * [min]..[max] er lovlig område. [log]: glidebryteren er logaritmisk (0,5–2 med 1 på midten).
 * [default]: verdien uten innstilling (1 = som før, unntatt lysbølgene, som er av fra 2026-11-26).
 */
enum class PartyFx(val key: String, val min: Float, val max: Float, val log: Boolean, val default: Float = 1f) {
    /** Lysbølgenes styrke: ganger [WAVE_ALPHA]. 0 = ingen bølger, og det er standard (Espen 2026-11-26: minst mulig på skjermen). */
    WAVE_STRENGTH("bolger_styrke", 0f, 2f, false, default = 0f),
    /** Lysbølgenes bredde: ganger [WAVE_WIDTH_FROM] og [WAVE_WIDTH_TO]. */
    WAVE_WIDTH("bolger_bredde", .5f, 2f, true),
    /** Hvor ofte det kan komme en ny bølge: minste avstand er [RIPPLE_MIN_GAP_MS] delt på dette (0,5 = dobbelt så lenge). */
    WAVE_OFTEN("bolger_ofte", .5f, 2f, true),
    /** Risting: ganger dyttet og vridningen. 0 = ingen risting. */
    SHAKE("risting", 0f, 2f, false, default = .1f),
    /** Strobe: ganger styrken. 0 = av (og bruker da ikke av blinkbudsjettet). */
    STROBE("strobe", 0f, 2f, false, default = 0f),
    /** Hvite blink (heavy-blink og drop-treffet): ganger styrken. 0 = av (bruker da ikke av blinkbudsjettet). */
    FLASHES("blink", 0f, 2f, false, default = .1f),
    /** Auraens utslag (2026-11-26): ganges med bulenes størrelse, også bunnen ([OrbGeometry.auraSize]). */
    AURA_SIZE("aura_utslag", .5f, AURA_SIZE_REACH_MAX, false, default = .6f),
    /** Auraens skarphet: 0 = myk og tåkete med mye glød, 2 = klar og spiss med lite tåke ([auraSharp]). */
    AURA_SHARP("aura_skarphet", 0f, 2f, false);

    /** Klemt til lovlig område; ugyldig tall blir 1. */
    fun clamp(value: Float): Float = if (value.isNaN()) default else value.coerceIn(min, max)

    /** Glidebryterens plass 0..1 → verdi. Midten (± [PARTY_FX_SNAP]) er nøyaktig 1. */
    fun fromSlider(position: Float): Float {
        val p = if (position.isNaN()) .5f else position.coerceIn(0f, 1f)
        if (abs(p - .5f) < PARTY_FX_SNAP) return 1f
        return clamp(if (log) min * (max / min).pow(p) else min + (max - min) * p)
    }

    /** Verdi → glidebryterens plass 0..1 (motsatt av [fromSlider]). */
    fun toSlider(value: Float): Float {
        val v = clamp(value)
        return (if (log) ln(v / min) / ln(max / min) else (v - min) / (max - min)).coerceIn(0f, 1f)
    }

    companion object {
        fun of(key: String): PartyFx? = entries.firstOrNull { it.key == key }
    }
}

/**
 * Party-nivå (Espen 2026-12-09): tre valg i stedet for åtte glidebrytere, likt i appen og på nettsiden.
 * Middels = [PartyFx.default]. Lav: ingen strobe, mindre risting og blink. Høy: mer av alt, med lysbølger.
 * 2026-12-09 (Espen: «alt er for mye», «Lav kunne vært Høy» på rap): Høy ≈ den første Lav + svake bølger og litt strobe,
 * Middels og Lav enda roligere, uten strobe.
 * Nivået lagres som de åtte tallene (appen «party_<key>», nettsiden `partyFx`, Mine oppsett `look.partyFx`).
 */
enum class PartyLevel(
    val key: String, val label: String,
    /** Styrken 0..1 (før fast .5); under [party.GenreRules.STROBE_FROM_STRENGTH] blinker ingenting. */
    val strength: Float,
    /**
     * Hvor mye alt beveger seg (auraens spikes, lyskorn, risting, hopp), ganget inn i stedet for strengthMul (før 1×).
     * Espen 2026-12-09: «Lav og Middels ser like ut, ta ned maksen», «skal føles veldig langt ifra»: Høy .88×, Middels .5×, Lav .15×.
     */
    val motion: Float,
    /**
     * Ganges bare med taket for hvor langt auraen når ([OrbGeometry.auraReach]), ikke med bulene (Espen 2026-12-09: «maksgrensen
     * skal gå betraktelig ned fra Høy til Middels til Lav»). Taket utenfor coveret: Høy .16, Middels .09, Lav .05 × coverbredden.
     * (Ganget med bulene også ble Middels nesten borte: «nå er jo ingen aura».)
     */
    val reach: Float,
    /**
     * Hvor følsom auraen er: lydnivå (0..1 per bånd) under dette gir ingen bule, resten skaleres opp til 1
     * ([OrbGeometry.auraFloor]). Høy 0 (som før), Middels .15, Lav .35: lavere nivå reagerer bare på det som smeller.
     */
    val floor: Float,
    private val values: Map<PartyFx, Float>,
) {
    // Espen 2026-12-09 (etter 3c57cbc): «Lav kan være Middels nå» → Middels = den Lav, ny Lav enda roligere.
    LOW("lav", "Lav", 0f, .4f, .67f, .35f, mapOf(PartyFx.SHAKE to 0f, PartyFx.FLASHES to 0f, PartyFx.AURA_SIZE to .5f)),
    MEDIUM("middels", "Middels", 0f, .65f, .85f, .2f, emptyMap()),
    HIGH("hoy", "Høy", .4f, .88f, 1f, 0f, mapOf(PartyFx.WAVE_STRENGTH to .4f, PartyFx.SHAKE to .5f, PartyFx.STROBE to .3f, PartyFx.FLASHES to .5f,
        PartyFx.AURA_SIZE to .85f));

    /** Tallet dette nivået gir [fx]. */
    fun value(fx: PartyFx): Float = fx.clamp(values[fx] ?: fx.default)

    companion object {
        fun of(key: String): PartyLevel? = entries.firstOrNull { it.key == key }
        /** Nivået [get] tilsvarer, eller null (egne tall fra glidebryterne før 2026-12-09). */
        fun matching(get: (PartyFx) -> Float): PartyLevel? =
            entries.firstOrNull { l -> PartyFx.entries.all { abs(get(it) - l.value(it)) < .001f } }

        /**
         * Tallene nivåene hadde før (eldst først), som de kan stå lagret hos Espen og i oppsett. 0: a94fb23 (før de ble
         * skrudd ned), 1: 11a2ed8–3c57cbc (Middels; den Lav er nå Middels og passer av seg selv, Høy er uendret).
         */
        private val OLD: List<Map<PartyLevel, Map<PartyFx, Float>>> = listOf(mapOf(
            LOW to mapOf(PartyFx.WAVE_STRENGTH to 0f, PartyFx.SHAKE to .5f, PartyFx.STROBE to 0f, PartyFx.FLASHES to .5f, PartyFx.AURA_SIZE to .8f),
            MEDIUM to mapOf(PartyFx.WAVE_STRENGTH to 0f),
            HIGH to mapOf(PartyFx.WAVE_STRENGTH to 1f, PartyFx.WAVE_WIDTH to 1.3f, PartyFx.WAVE_OFTEN to 1.5f, PartyFx.SHAKE to 1.5f,
                PartyFx.STROBE to 1.6f, PartyFx.FLASHES to 1.4f, PartyFx.AURA_SIZE to 1.3f, PartyFx.AURA_SHARP to 1.2f)),
            mapOf(MEDIUM to mapOf(PartyFx.WAVE_STRENGTH to 0f, PartyFx.SHAKE to .3f, PartyFx.STROBE to 0f, PartyFx.FLASHES to .3f, PartyFx.AURA_SIZE to .7f)))

        /**
         * Står [get] på et nivå med de gamle tallene, gir den nivået (så det kan settes på nytt med de nye tallene).
         * Null når tallene allerede er et nåværende nivå, eller egne tall.
         */
        fun upgrade(get: (PartyFx) -> Float): PartyLevel? {
            if (matching(get) != null) return null
            for (gen in OLD.indices) entries.firstOrNull { l ->
                OLD[gen].containsKey(l) && PartyFx.entries.all { abs(get(it) - oldValue(gen, l, it)) < .001f }
            }?.let { return it }
            return null
        }
        /** Hvor mange gamle utgaver av tallene det finnes ([oldValue]). */
        val oldGenerations: Int get() = OLD.size
        /** Tallet nivået [level] hadde for [fx] i utgave [gen]; NaN når nivået ikke fantes / ikke er endret der. */
        fun oldValue(gen: Int, level: PartyLevel, fx: PartyFx): Float =
            OLD.getOrNull(gen)?.get(level)?.let { it[fx] ?: 1f } ?: Float.NaN
    }
}

/** Så nær midten av glidebryteren (andel) regnes som nøyaktig 1×, så «som før» er lett å treffe med fingeren. */
const val PARTY_FX_SNAP = .03f

/** Verdien som tekst: «Av», «0,5×», «1×», «1,3×». */
fun partyFxText(value: Float, fx: PartyFx? = null): String {
    // Skarphet 0 is not «off»: the aura is there, just soft (as it was before 24 Nov).
    if (value <= 0f) return if (fx == PartyFx.AURA_SHARP) "Myk" else "Av"
    val tenths = round(value * 10f).toInt()
    return if (tenths % 10 == 0) "${tenths / 10}×" else "${tenths / 10},${tenths % 10}×"
}

/** De åtte gangetallene, standard [PartyFx.default]. Les tallene effektene trenger herfra. */
class PartySettings {
    private val values = FloatArray(PartyFx.entries.size) { PartyFx.entries[it].default }

    operator fun get(fx: PartyFx): Float = values[fx.ordinal]
    operator fun set(fx: PartyFx, value: Float) { values[fx.ordinal] = fx.clamp(value) }
    fun reset() { PartyFx.entries.forEach { values[it.ordinal] = it.default } }
    /** Alt står på standard. */
    // Med slingring: i JS er FloatArray en Float32Array, så .85f blir lagret som 0.8500000238…
    val isDefault: Boolean get() = PartyFx.entries.all { abs(values[it.ordinal] - it.default) < .001f }

    /** Lysbølgenes sterkeste lys (før: [WAVE_ALPHA]). */
    val waveAlpha: Float get() = WAVE_ALPHA * this[PartyFx.WAVE_STRENGTH]
    /** Lysbølgenes bredde ved start og slutt (før: [WAVE_WIDTH_FROM] / [WAVE_WIDTH_TO]). */
    val waveWidthFrom: Float get() = WAVE_WIDTH_FROM * this[PartyFx.WAVE_WIDTH]
    val waveWidthTo: Float get() = WAVE_WIDTH_TO * this[PartyFx.WAVE_WIDTH]
    /** Minste tid mellom bølgene i ms (før: [RIPPLE_MIN_GAP_MS]). */
    val rippleGapMs: Long get() = (RIPPLE_MIN_GAP_MS / this[PartyFx.WAVE_OFTEN]).roundToLong()
    /** Ganges med ristingens dytt og vridning. */
    val shake: Float get() = this[PartyFx.SHAKE]
    /** Ganges med strobens styrke; 0 = ingen strobe. */
    val strobe: Float get() = this[PartyFx.STROBE]
    /** Ganges med heavy-blink og drop-treffet; 0 = ingen hvite blink. */
    val flashes: Float get() = this[PartyFx.FLASHES]
    /** Auraens utslag og skarphet ([OrbGeometry.auraSize] / [OrbGeometry.auraSharpness]). */
    val auraSize: Float get() = this[PartyFx.AURA_SIZE]
    /** Taket for hvor langt auraen når, se [PartyLevel.reach]. */
    val auraReach: Float get() = level.reach
    /** Hvor følsom auraen er, se [PartyLevel.floor]. */
    val auraFloor: Float get() = level.floor
    val auraSharp: Float get() = this[PartyFx.AURA_SHARP]
    /** Styrken til nivået tallene står på (egne tall: som Middels), se [PartyLevel.strength]. */
    val strength: Float get() = level.strength
    /** Hvor mye alt beveger seg ved nivået tallene står på, se [PartyLevel.motion]. */
    val motion: Float get() = level.motion
    private val level: PartyLevel get() = PartyLevel.matching { this[it] } ?: PartyLevel.MEDIUM
}
