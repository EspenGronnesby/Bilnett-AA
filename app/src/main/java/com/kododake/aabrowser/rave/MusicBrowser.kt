package com.kododake.aabrowser.rave

import android.app.Activity
import android.content.Context
import android.graphics.Bitmap
import androidx.core.content.edit
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.QueueMusic
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.*
import org.json.JSONObject

private val shape = RoundedCornerShape(16.dp)
private val pillShape = RoundedCornerShape(50)
private val destinations = listOf("Favoritter" to Icons.Rounded.Favorite, "Spillelister" to Icons.AutoMirrored.Rounded.QueueMusic,
    "Sjangre" to Icons.Rounded.GraphicEq, "Oppdag" to Icons.Rounded.Explore,
    "Historikk" to Icons.Rounded.History, "Søk" to Icons.Rounded.Search)

@Composable
private fun Action(text: String, modifier: Modifier = Modifier, selected: Boolean = false, run: () -> Unit) {
    Box(modifier.heightIn(min = 48.dp).clip(pillShape).background(if (selected) ST_TEXT else ST_CARD)
        .clickable(role = Role.Button, onClick = run).padding(horizontal = 12.dp, vertical = 6.dp),
        contentAlignment = Alignment.Center) {
        Text(text, color = if (selected) ST_ON else ST_TEXT, fontWeight = FontWeight.SemiBold, fontSize = 16.sp,
            maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun Grid(options: List<Pair<String,ImageVector>>, wide: Boolean, select: (String) -> Unit) {
    val columns = if (wide) 3 else 2
    val rows = options.chunked(columns)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val h = ((maxHeight - 10.dp * rows.size) / rows.size).coerceIn(76.dp, 184.dp)
        Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            for (row in rows) Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                for ((label, icon) in row) Column(Modifier.weight(1f).height(h).clip(shape).background(ST_CARD)
                    .clickable(role = Role.Button) { select(label) }.padding(4.dp),
                    verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(icon, null, tint = ST_ACCENT, modifier = Modifier.size(if (h < 100.dp) 26.dp else 36.dp))
                    Spacer(Modifier.height(if (h < 100.dp) 3.dp else 10.dp))
                    Text(label, color = ST_TEXT, fontWeight = FontWeight.SemiBold, fontSize = 19.sp,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

@Composable
private fun SmallIcon(icon: ImageVector, label: String, run: () -> Unit) {
    Box(Modifier.size(50.dp).clip(pillShape).clickable(role = Role.Button, onClickLabel = label, onClick = run),
        contentAlignment = Alignment.Center) { Icon(icon, label, tint = ST_TEXT, modifier = Modifier.size(28.dp)) }
}

private fun Exception.explain() = (this as? MusicError)?.message ?: "Får ikke kontakt med Spotify. Sjekk nettet."

@Composable
internal fun MusicPanel(activity: Activity, session: SpotifySession, image: @Composable (String) -> Bitmap?,
    back: () -> Unit, close: () -> Unit) {
    val car = LocalCarScreen.current
    val prefs = remember { activity.getSharedPreferences("rave-music", Context.MODE_PRIVATE) }
    val connected by session.connection.collectAsState()
    var error by remember { mutableStateOf("") }
    var working by remember { mutableStateOf(false) }
    var waitingForBrowser by remember { mutableStateOf<Job?>(null) }
    val scope = rememberCoroutineScope()
    var loginVersion by remember { mutableIntStateOf(0) }
    val catalog = remember(connected, loginVersion) { MusicCatalog { session.request(it) } }
    fun authenticate(out: Boolean) {
        if (working || car) return
        working = true
        error = ""
        scope.launch {
            try {
                if (out) {
                    session.logout()
                    prefs.edit { clear(); putBoolean("askedSpotify", true) }
                } else {
                    prefs.edit { putBoolean("askedSpotify", true) }
                    val updating = connected == true
                    waitingForBrowser = coroutineContext.job
                    session.login(activity) { waitingForBrowser = null }
                    // Renewed consent keeps the session connected. Reload the catalog and return home.
                    if (updating) loginVersion++
                }
            } catch (e: CancellationException) { throw e }
            catch (e: Exception) { error = e.explain() }
            finally { waitingForBrowser = null; working = false }
        }
    }
    // Opening Min musikk on the phone is the only automatic entry to browser consent.
    // Never redirect on the car, after cancellation, or following an explicit logout.
    LaunchedEffect(session) {
        session.restore()
        if (!car && session.connection.value == false && !prefs.getBoolean("askedSpotify", false)) {
            authenticate(false)
        }
    }
    key(connected, loginVersion) {
        MusicBrowser(car, connected, working, error, catalog, prefs, image, ::authenticate,
            expired = { error = "Logg inn igjen for å fortsette." },
            play = { body -> if (car) session.playOnPhone(body) else session.request("/me/player/play", body); close() }, back, close,
            cancelLogin = waitingForBrowser?.let { job -> { job.cancel() } })
    }
}

@Composable
internal fun MusicBrowser(car: Boolean, connected: Boolean?, working: Boolean, loginError: String, catalog: MusicCatalog,
    prefs: android.content.SharedPreferences, image: @Composable (String) -> Bitmap?, authenticate: (Boolean) -> Unit,
    expired: () -> Unit, play: suspend (JSONObject) -> Unit, onBack: () -> Unit, close: () -> Unit,
    cancelLogin: (() -> Unit)? = null) {
    var section by remember { mutableStateOf("") }
    var list by remember { mutableStateOf<MusicItem?>(null) }
    var genre by remember { mutableStateOf("") }
    var source by remember { mutableStateOf<MusicItem?>(null) }
    var picking by remember { mutableStateOf(false) }
    var period by remember { mutableStateOf("short_term") }
    var ratio by remember { mutableIntStateOf(0) }
    var query by remember { mutableStateOf("") }
    var term by remember { mutableStateOf("") }
    var kind by remember { mutableStateOf("track") }
    var account by remember { mutableStateOf(false) }
    var pinned by remember(connected) { mutableStateOf(prefs.getStringSet("pins", emptySet()).orEmpty()) }
    val scope = rememberCoroutineScope()
    var sending by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf("") }
    val mix = !picking && (genre.isNotBlank() || section == "Oppdag")
    val home = section.isEmpty()
    fun back() {
        feedback = ""
        when {
            account -> account = false
            list != null -> list = null
            picking -> picking = false
            genre.isNotEmpty() -> { genre = ""; source = null }
            home || connected != true -> onBack()
            else -> { section = ""; source = null; term = ""; query = "" }
        }
    }
    BackHandler { back() }
    fun start(item: MusicItem, tracks: List<MusicItem>) {
        if (sending) return
        val playlist = list
        sending = true
        feedback = ""
        scope.launch {
            try { play(musicPlay(item, tracks, playlist)) }
            catch (e: CancellationException) { throw e }
            catch (e: Exception) { if ((e as? MusicError)?.status == 401) expired() else feedback = e.explain() }
            finally { sending = false }
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize().background(ST_BG).pointerInput(Unit) { detectTapGestures { } }) {
        val wide = maxWidth >= 580.dp && maxWidth > maxHeight
        Column(Modifier.fillMaxSize().padding(horizontal = if (wide) 18.dp else 12.dp)) {
            Row(Modifier.fillMaxWidth().height(if (this@BoxWithConstraints.maxHeight < 400.dp) 60.dp else 72.dp), verticalAlignment = Alignment.CenterVertically) {
                SmallIcon(Icons.AutoMirrored.Rounded.ArrowBack, "Tilbake", ::back)
                val title = when {
                    account -> "Spotify"
                    picking -> "Velg grunnliste"
                    else -> list?.name ?: genre.ifBlank { section.ifBlank { "Min musikk" } }
                }
                Text(title, Modifier.weight(1f), color = ST_TEXT, fontWeight = FontWeight.SemiBold, fontSize = 22.sp,
                    maxLines = 1, overflow = TextOverflow.Ellipsis)
                if (home && connected == true && !car && !account) SmallIcon(Icons.Rounded.Person, "Spotify-konto") { account = true }
                Action("Ferdig", run = close)
            }
            if (account || connected != true) {
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
                    horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(when {
                        working -> "Venter på Spotify …"
                        connected == null -> "Åpner …"
                        car -> "Koble til Spotify i Min musikk på telefonen når du har parkert."
                        account -> "Spotify er koblet til på denne telefonen."
                        else -> "Koble til Spotify for å finne musikken din."
                    }, color = ST_TEXT, fontSize = 19.sp)
                    if (loginError.isNotEmpty()) Text(loginError, color = ST_MUTED)
                    if (!car && cancelLogin != null) Action("Avbryt innlogging", run = cancelLogin)
                    if (!car && !working && connected != null) {
                        Action(if (account) "Oppdater tilgang" else "Koble til Spotify", selected = true) {
                            authenticate(false)
                        }
                        if (account) Action("Koble fra Spotify") { authenticate(true) }
                    }
                }
                return@Column
            }
            if (home) {
                Grid(destinations, wide) { section = it; ratio = if (it == "Oppdag") 50 else 0 }
                return@Column
            }
            if (section == "Sjangre" && genre.isEmpty()) {
                Grid(musicGenres.keys.map { it to Icons.Rounded.GraphicEq }, wide) { genre = it; ratio = 0 }
                return@Column
            }
            if (section == "Søk") {
                if (!car) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(query, { query = it.take(100) }, Modifier.weight(1f), singleLine = true,
                        placeholder = { Text("Søk i Spotify", color = ST_MUTED) },
                        colors = OutlinedTextFieldDefaults.colors(focusedTextColor = ST_TEXT, unfocusedTextColor = ST_TEXT,
                            focusedBorderColor = ST_TEXT, cursorColor = ST_TEXT))
                    Action("Søk", selected = true) {
                        term = query.trim()
                        if (term.isNotEmpty()) prefs.edit { putString("last", term) }
                    }
                } else {
                    val last = prefs.getString("last", "").orEmpty()
                    if (last.isEmpty()) { EmptySongs("Søk på telefonen når du har parkert. Siste søk vises her."); return@Column }
                    LaunchedEffect(last) { term = last }
                    Text("Siste søk · $last", color = ST_MUTED, fontSize = 17.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
            val choices = when {
                section == "Favoritter" -> musicPeriods
                section == "Søk" -> musicTypes
                mix -> musicRatios.mapKeys { it.key.toString() }.mapValues { (key, label) ->
                    if (key == "0" && genre.isNotBlank() && source == null) "Treff" else label
                }
                else -> emptyMap()
            }
            if (choices.isNotEmpty()) {
                val columns = if (!wide && choices.size == 4) 2 else choices.size
                for (row in choices.entries.chunked(columns)) Row(Modifier.fillMaxWidth().padding(vertical = 3.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    row.forEach { (id, name) ->
                        Action(name, Modifier.weight(1f), id == (if (mix) ratio.toString() else if (section == "Søk") kind else period)) {
                            when { mix -> ratio = id.toInt(); section == "Søk" -> kind = id; else -> period = id }
                        }
                    }
                }
            }
            if (mix && ratio != 100) {
                val basis = source?.name ?: if (genre.isBlank()) "Topplåter · 4 uker" else "Sjangersøk"
                Action(basis + if (source == null) " · Velg liste" else " · Fjern", modifier = Modifier.fillMaxWidth()) {
                    if (source == null) picking = true else source = null
                }
            }
            val path = when {
                picking -> "/me/playlists"
                list != null -> "/playlists/${list!!.id}/items"
                section == "Spillelister" -> "/me/playlists"
                section == "Favoritter" -> if (period == "saved") "/me/tracks" else "/me/top/tracks?time_range=$period"
                section == "Historikk" -> "/me/player/recently-played"
                section == "Søk" && term.isNotEmpty() -> musicSearch(term, kind)
                mix -> "mix"
                else -> return@Column
            }
            val resultsKey = listOf(path, genre, ratio, source)
            val selectedGenre = genre
            val selectedRatio = ratio
            val selectedSource = source
            var rows by remember(resultsKey) { mutableStateOf<List<MusicItem>>(emptyList()) }
            var offset by remember(resultsKey) { mutableIntStateOf(0) }
            var retry by remember(resultsKey) { mutableIntStateOf(0) }
            var next by remember(resultsKey) { mutableStateOf<Int?>(null) }
            var loading by remember(resultsKey) { mutableStateOf(true) }
            var error by remember(resultsKey) { mutableStateOf("") }
            // A retry fetches the failed page without replacing earlier pages or their scroll state.
            val requestedOffset = offset
            LaunchedEffect(resultsKey, requestedOffset, retry) {
                loading = true
                error = ""
                feedback = ""
                try {
                    val page = withContext(Dispatchers.IO) {
                        when {
                            mix -> catalog.mix(selectedGenre, selectedRatio, selectedSource)
                            path == "/me/playlists" && requestedOffset == 0 -> catalog.playlists(pinned)
                            else -> catalog.page(path, requestedOffset)
                        }
                    }
                    rows = rows + page.rows
                    next = page.next
                } catch (e: CancellationException) { throw e }
                catch (e: Exception) { if ((e as? MusicError)?.status == 401) expired() else error = e.explain() }
                finally { loading = false }
            }
            if (sending || feedback.isNotBlank()) Text(if (sending) "Starter …" else feedback, color = ST_TEXT, fontSize = 17.sp)
            if (list != null) Action("Spill hele listen", selected = true) { start(list!!, emptyList()) }
            if (error.isBlank() && rows.isEmpty() && next == null) {
                EmptySongs(if (loading) "Henter fra Spotify …" else if (mix) "For få ulike låter. Prøv en annen liste eller andel." else "Ingen treff.")
            }
            val sorted = remember(rows, pinned) { if (path == "/me/playlists") rows.sortedByDescending { it.id in pinned } else rows }
            key(resultsKey) {
                BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
                    // Fit complete touch targets even below the mix controls at 640 × 360.
                    val count = (maxHeight.value / 71).toInt().coerceAtLeast(1)
                    val rowHeight = if (wide) (maxHeight / count - 1.dp).coerceIn(70.dp, 104.dp) else 72.dp
                    LazyColumn(Modifier.fillMaxSize()) {
                        items(sorted) { item ->
                            val playlist = item.type == "playlist"
                            Row(Modifier.fillMaxWidth().heightIn(min = rowHeight), verticalAlignment = Alignment.CenterVertically) {
                                Row(Modifier.weight(1f).heightIn(min = rowHeight).clickable(role = Role.Button) {
                                    when { picking -> { source = item; picking = false }; playlist -> list = item; else -> start(item, rows) }
                                }.padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Artwork(item.image?.let { image(it) }, Modifier.size(56.dp))
                                    SongText(SongSummary(item.name, item.by, null), Modifier.weight(1f).padding(horizontal = 12.dp))
                                    if (!playlist) Icon(Icons.Rounded.PlayArrow, null, tint = ST_TEXT)
                                }
                                if (playlist && !picking) {
                                    val pin = item.id in pinned
                                    SmallIcon(if (pin) Icons.Rounded.Star else Icons.Rounded.StarBorder, if (pin) "Løsne" else "Fest øverst") {
                                        pinned = if (pin) pinned - item.id else pinned + item.id
                                        prefs.edit { putStringSet("pins", pinned) }
                                    }
                                    SmallIcon(Icons.Rounded.PlayArrow, "Spill ${item.name}") { start(item, emptyList()) }
                                }
                            }
                            Spacer(Modifier.fillMaxWidth().height(1.dp).background(ST_LINE))
                        }
                        if (error.isNotBlank()) {
                            item {
                                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(error, Modifier.weight(1f), color = ST_MUTED, fontSize = 17.sp)
                                    Action("Prøv igjen") { retry++ }
                                }
                            }
                        } else next?.let { more ->
                            item { Action(if (loading) "Henter …" else "Vis flere", Modifier.fillMaxWidth()) { offset = more } }
                        }
                    }
                }
            }
        }
    }
}
