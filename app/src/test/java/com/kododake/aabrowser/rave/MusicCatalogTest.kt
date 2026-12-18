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
            assertTrue("intent://rave/min-musikk#Intent;scheme=bilnett;package=no.espen.bilnett.aa;end" in body)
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
