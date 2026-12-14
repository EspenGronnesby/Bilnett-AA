package com.kododake.aabrowser.rave

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class AppUpdaterTest {
    private val SHA = "ab".repeat(32)
    private fun release(tag: String, name: String = "rave.apk", url: String = "https://github.com/x/rave.apk") =
        """{"tag_name":"$tag","assets":[{"name":"annet.txt","browser_download_url":"https://x/a","size":1},
           {"name":"$name","browser_download_url":"$url","size":96724667,"digest":"sha256:$SHA"}]}"""

    @Test fun readsAppRelease() =
        assertEquals(AppUpdater.Release(291, "https://github.com/x/rave.apk", 96724667, SHA), AppUpdater.parse(release("app-291")))

    @Test fun ignoresOtherTags() { assertNull(AppUpdater.parse(release("v3.3"))); assertNull(AppUpdater.parse(release("app-x"))) }

    @Test fun needsTheApk() = assertNull(AppUpdater.parse(release("app-291", name = "AABrowser.apk")))

    @Test fun onlyHttps() = assertNull(AppUpdater.parse(release("app-291", url = "http://github.com/x/rave.apk")))

    @Test fun withoutDigest() = assertEquals(null,
        AppUpdater.parse(release("app-291").replace(",\"digest\":\"sha256:$SHA\"", ""))?.sha256)

    @Test fun badJson() = assertNull(AppUpdater.parse("ikke json"))
}
