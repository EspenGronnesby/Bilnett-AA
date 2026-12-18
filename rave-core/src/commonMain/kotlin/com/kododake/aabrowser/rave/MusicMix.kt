package com.kododake.aabrowser.rave

/** Order whole tracks in a temporary play queue. Do not store listening profiles or modify playlists.
 * Keep Spotify's order within each source and exclude the base tracks from the release pool. */
fun musicMix(base: Array<String>, releases: Array<String>, percent: Int): Array<String> {
    require(percent in listOf(0, 20, 50, 100))
    val known = base.distinct().take(40)
    val fresh = releases.distinct().filterNot { it in known }
    if (percent == 0) return known.toTypedArray()
    if (percent == 100) return fresh.take(40).toTypedArray()
    // With a small pool return fewer tracks, keeping the requested proportions.
    val step = 100 / percent
    val groups = minOf(40 / step, known.size / (step - 1), fresh.size)
    return Array(groups * step) { i ->
        if (i % step == step - 1) fresh[i / step] else known[i - i / step]
    }
}
