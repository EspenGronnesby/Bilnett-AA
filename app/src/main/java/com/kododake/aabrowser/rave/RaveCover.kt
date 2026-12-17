package com.kododake.aabrowser.rave

import android.graphics.Bitmap
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlin.math.abs

/** Copy hardware artwork only once. Progressive scaling gives a soft blur without per-frame work. */
internal fun prepareCover(src: Bitmap): Pair<List<Color>, ImageBitmap?> {
    val soft = try {
        if (src.config == Bitmap.Config.HARDWARE) src.copy(Bitmap.Config.ARGB_8888, false) else src
    } catch (_: Exception) { null } ?: return DEFAULT_COLORS to null
    val palette = coverPalette(soft)
    val blur = try {
        val aspect = soft.height.toFloat() / soft.width.coerceAtLeast(1)
        var image = soft
        for (width in intArrayOf(128, 64, 32, 16, 32, 64, 128, 256)) {
            image = Bitmap.createScaledBitmap(image, width, (width * aspect).toInt().coerceAtLeast(1), true)
        }
        image.asImageBitmap()
    } catch (_: Exception) { null }
    return palette to blur
}

internal val DEFAULT_COLORS = listOf(Color(0xFF6B4F3A), Color(0xFF2E4A5C), Color(0xFF4A3550))

internal fun coverPalette(src: Bitmap?): List<Color> {
    if (src == null) return DEFAULT_COLORS
    return try {
        val soft = if (src.config == Bitmap.Config.HARDWARE) src.copy(Bitmap.Config.ARGB_8888, false) else src
        val s = Bitmap.createScaledBitmap(soft, 24, 24, true)
        val hsv = FloatArray(3)
        val candidates = mutableListOf<Pair<Float, FloatArray>>()
        for (x in 0 until s.width) for (y in 0 until s.height) {
            android.graphics.Color.colorToHSV(s.getPixel(x, y), hsv)
            candidates.add((hsv[1] * hsv[2]) to hsv.copyOf())
        }
        candidates.sortByDescending { it.first }
        val picked = mutableListOf<FloatArray>()
        for ((_, c) in candidates) {
            if (picked.none { hueDistance(it[0], c[0]) < 35f }) picked.add(c)
            if (picked.size == 3) break
        }
        while (picked.size < 3) picked.add(picked.firstOrNull()?.copyOf() ?: floatArrayOf(30f, 0.4f, 0.5f))
        picked.map { c ->
            val v = floatArrayOf(c[0], c[1].coerceIn(0.35f, 0.85f), c[2].coerceIn(0.45f, 0.8f))
            Color(android.graphics.Color.HSVToColor(v))
        }
    } catch (_: Exception) {
        DEFAULT_COLORS
    }
}

private fun hueDistance(a: Float, b: Float): Float {
    val d = abs(a - b) % 360f
    return if (d > 180f) 360f - d else d
}
