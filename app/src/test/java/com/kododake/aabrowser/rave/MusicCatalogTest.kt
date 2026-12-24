package com.kododake.aabrowser.rave

import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class MusicCatalogTest {
    @Test fun pkceAndCallback() {
        assertEquals("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
            spotifyChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))
        assertNull(callbackCode("/callback?code=abc&state=old", "new"))
        assertNull(callbackCode("/other?code=abc&state=new", "new"))
        assertEquals("yes", callbackCode("/callback?state=new&code=yes", "new"))
    }

    @Test fun browserReturnPage() {
        for (result in SpotifyResult.entries) {
            val output = java.io.ByteArrayOutputStream()
            output.writeSpotifyPage(result, "no.espen.bilnett.aa")
            val (headers, body) = output.toString("UTF-8").split("\r\n\r\n", limit = 2)
            assertTrue("Cache-Control: no-store" in headers && "Referrer-Policy: no-referrer" in headers)
            assertTrue("Content-Length: ${body.toByteArray().size}" in headers)
            if (result == SpotifyResult.CONNECTED) assertTrue("href=\"/return\"" in body)
            else assertTrue("intent://rave/min-musikk#Intent;scheme=bilnett;package=no.espen.bilnett.aa;end" in body)
            assertTrue("Tilbake til Rave" in body)
            assertEquals(result == SpotifyResult.CONNECTED, "3 sekunder" in body)
        }
    }

    @Test fun pagesAndPlayback() = runBlocking {
        val track = """{"type":"track","id":"a","name":"A","artists":[{"name":"Test"}]}"""
        val page = MusicCatalog { url ->
            assertEquals("/playlists/abc/items?limit=50&offset=4", url)
            JSONObject("""{"items":[{"item":$track},null,{"track":$track},{"item":null}],"next":"more"}""")
        }.page("/playlists/abc/items", 4)
        assertEquals(8, page.next)
        assertEquals(2, page.rows.size)
        assertEquals("Test", page.rows.first().by)
        assertEquals(1, musicPlay(page.rows.last(), page.rows).getJSONArray("uris").length())
        assertEquals("spotify:playlist:abc", musicPlay(MusicItem("abc","List","","playlist"), emptyList()).getString("context_uri"))
    }

    @Test fun playlistPlaybackKeepsTheSelectedOccurrenceAcrossPages() {
        val track = """{"type":"track","id":"a","name":"A"}"""
        val page = musicRows(JSONObject("""{"items":[
            {"item":$track},null,{"is_local":true,"item":$track},
            {"track":{"type":"track","id":"b","name":"B","is_playable":false}},{"track":$track}
        ],"next":"more"}"""), 50)
        val playlist = MusicItem("abc", "Liste", "", "playlist")
        assertEquals(55, page.next)
        assertEquals(2, page.rows.size)
        val positions = page.rows.map { item ->
            val play = musicPlay(item, page.rows, playlist)
            assertEquals(playlist.uri, play.getString("context_uri"))
            assertFalse(play.has("uris"))
            play.getJSONObject("offset").getInt("position")
        }
        assertEquals(listOf(50, 54), positions)
        // A mix may reuse rows from a playlist, but has its own playback order.
        val mix = musicPlay(page.rows.last(), page.rows)
        assertFalse(mix.has("context_uri"))
        assertEquals(1, mix.getJSONArray("uris").length())
    }

    @Test fun failedNextPageCanBeRetriedWithoutRefetchingTheFirstPage() = runBlocking {
        val requests = mutableListOf<Int>()
        val catalog = MusicCatalog { url ->
            val offset = url.substringAfter("offset=").toInt()
            requests += offset
            if (requests.size == 2) throw java.io.IOException("offline")
            JSONObject("""{"items":[null,{"track":{"type":"track","id":"id$offset","name":"Song"}}],"next":"more"}""")
        }
        val path = "/playlists/abc/items"
        val first = catalog.page(path)
        val next = requireNotNull(first.next)
        try {
            catalog.page(path, next)
            fail("Expected second page to fail")
        } catch (_: java.io.IOException) { }
        assertSame(first, catalog.page(path))
        val second = catalog.page(path, next)
        assertEquals(listOf(0, 2, 2), requests)
        assertEquals(listOf(1, 3), (first.rows + second.rows).map { it.sourcePosition })
    }

    private fun lists(calls: MutableList<Int>, failAt: Int = -1) = MusicCatalog { url ->
        val offset = url.substringAfter("offset=").toInt()
        calls += offset
        if (offset == failAt) throw java.io.IOException("offline")
        val items = (offset until offset + 50).joinToString(",") { """{"type":"playlist","id":"p$it","name":"P$it"}""" }
        JSONObject("""{"items":[$items],"next":"more"}""")
    }

    @Test fun pinnedListsBeyondTheFirstPageAreFound() = runBlocking {
        val calls = mutableListOf<Int>()
        val page = lists(calls).playlists(setOf("p3", "p120"))
        assertEquals(listOf(0, 50, 100), calls)
        assertTrue(page.rows.any { it.id == "p120" })
        assertEquals(150, page.rows.distinct().size)
        assertEquals(150, page.next)
    }

    @Test fun pinSearchStopsEarlyAndSurvivesAFailedPage() = runBlocking {
        val none = mutableListOf<Int>()
        lists(none).playlists(emptySet())
        assertEquals(listOf(0), none)
        val deleted = mutableListOf<Int>()
        assertEquals(PIN_SEARCH_LIMIT, lists(deleted).playlists(setOf("gone")).next)
        assertEquals(10, deleted.size)
        val page = lists(mutableListOf(), failAt = 50).playlists(setOf("p120"))
        assertEquals(50, page.rows.size)
        assertEquals(50, page.next)
    }

    @Test fun carPlaysOnThisPhone() {
        fun device(id: String?, name: String, type: String, restricted: Boolean = false) =
            """{"id":${id?.let { "\"$it\"" }},"name":"$name","type":"$type","is_restricted":$restricted}"""
        fun pick(vararg d: String) = phoneDevice(JSONObject("""{"devices":[${d.joinToString(",")}]}"""), "Pixel 9")
        val pc = device("pc", "Rave PC", "Computer")
        assertEquals("a", pick(pc, device("a", "Annet navn", "Smartphone")))
        assertEquals("b", pick(pc, device("a", "Gammel", "Smartphone"), device("b", "pixel 9", "smartphone")))
        assertNull(pick(device("a", "En", "Smartphone"), device("b", "To", "Smartphone")))
        assertNull(pick(pc, device(null, "Pixel 9", "Smartphone"), device("r", "Pixel 9", "Smartphone", true)))
        assertNull(phoneDevice(JSONObject("{}"), "Pixel 9"))
    }

    @Test fun carNeverStartsMusicOnAnotherActiveDevice() {
        fun elsewhere(type: String, active: Boolean) =
            playsElsewhere(JSONObject("""{"devices":[{"id":"x","type":"$type","is_active":$active}]}"""))
        assertTrue(elsewhere("Computer", true))
        assertFalse(elsewhere("Computer", false))
        assertFalse(elsewhere("Smartphone", true))
        assertFalse(playsElsewhere(JSONObject()))
    }

    @Test fun deniedAccessTellsWhatToDo() {
        for (path in listOf("/me/playlists?limit=50&offset=0", "/me/tracks?limit=50&offset=0", "/me/player/queue"))
            assertTrue(path, "Oppdater tilgang" in spotifyDenied(path, false))
        assertFalse("Oppdater tilgang" in spotifyDenied("/playlists/abc/items?limit=50&offset=0", false))
        assertFalse("Oppdater tilgang" in spotifyDenied(musicSearch("a", "track"), false))
        assertTrue("Premium" in spotifyDenied("/me/player/play", true))
    }

    @Test fun searchAndGenre() = runBlocking {
        val requests = mutableListOf<String>()
        val catalog = MusicCatalog { path ->
            requests += path
            val id = if ("year" in path) "new" else "old"
            JSONObject("""{"tracks":{"items":[{"id":"$id","name":"A","type":"track"}]}}""")
        }
        assertEquals(listOf("old", "new"), catalog.mix("Hardstyle", 50, null).rows.map { it.id })
        assertTrue(requests.all { "genre%3A%22hardstyle%22" in it })
        assertTrue("a%26b" in musicSearch("a&b", "artist"))
    }
}
