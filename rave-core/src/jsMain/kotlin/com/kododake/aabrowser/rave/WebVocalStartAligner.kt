@file:OptIn(ExperimentalJsExport::class)

package com.kododake.aabrowser.rave

/** Browser adapter for the same conservative lyric alignment used by the car app. */
@JsExport
class WebVocalStartAligner {
    private val sync = VocalStartAligner()
    fun reset() = sync.reset()
    fun observe(positionMs: Double, firstLineMs: Double, vocal: Double, vocalHit: Double, screech: Double): Int =
        sync.observe(positionMs.toLong(), firstLineMs.toLong(), vocal.toFloat(), vocalHit.toFloat(), screech.toFloat())
}
