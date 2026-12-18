# Lessons Learned — Bilnett

> Problemer vi har løst og hvordan unngå dem. Sjekk her før du løser noe vanskelig.
> Etter et løst problem: spør Espen om det skal inn her (bruk `lesson-skriver`).

---

### Rave: egen kø med dra og slipp (Spotify kan ikke flytte sanger i kø)
**Dato:** 2026-12-18
**Kategori:** Android / Spotify (kø, Compose)
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/RaveActivity.kt` (`reorderQueue`), `app/src/main/java/com/kododake/aabrowser/rave/Playlist.kt` (LazyColumn-dra)

**Problem:** Spotify kan ikke flytte eller fjerne enkeltsanger i sin egen kø. MediaSession og Web API kan bare legge til sanger og hoppe til en sang.

**Løsning:**
- `reorderQueue` kaller `PUT /me/player/play` med `{uris: [nåværende sang] + ny rekkefølge, position_ms: posisjon nå}`. Lista blir ny kontekst, og sangen fortsetter der den var. Er Spotify på pause, kalles `/me/player/pause` etterpå.
- Queue-items er `spotify:track:`-URI-er, så ingen ekstra oppslag trengs.
- Dra og slipp: gesten ligger på LazyColumn (ikke raden). Callbacken holdes med `rememberUpdatedState`. Hendelsene leses i `PointerEventPass.Initial` og consumes. `userScrollEnabled = false` mens en sang holdes.
- Flytting til/fra første synlige rad: `scrollToItem(first, offset)`.
- Den nye rekkefølgen vises til Spotify sender ny kø (maks 10 s), ellers hopper den tilbake.

**Ulempe:** Etter flyttingen spiller bare sangene som sto i køen. Resten av spillelista fortsetter ikke av seg selv.

**Forebygging:**
- Ikke anta at Spotify kan redigere køen. Sjekk API-et først.
- Gesten på listeelementet mister grepet når raden flyttes. Legg den på lista.
- Lambdaer i `pointerInput(key)` restarter gesten ved recomposition. Bruk `rememberUpdatedState`.

**🟢 Enkelt forklart:** Spotify kan ikke flytte sanger, så Rave starter avspillingen på nytt med den nye rekkefølgen og hopper til der sangen var. Dra og slipp følger fingeren, uten å miste grepet.

---

### Bygg fra ny worktree mangler git-ignorerte filer: Spotify gir «invalid_client»
**Dato:** 2026-12-18
**Kategori:** Build / Git (worktree, gitignore)
**Berørte filer:** `app/build.gradle.kts` (leser `SPOTIFY_CLIENT_ID` fra `web/.env.local`), `local.properties`

**Problem:** Spotify-kall i Rave feilet med «Sjekk Spotify-oppsettet for Rave» (`invalid_client` ved token-fornyelse). Bare i bygget fra worktreet `Bilnett-AA-samlet`.

**Årsak:** `web/.env.local` og `local.properties` er git-ignorert og følger ikke med i en ny worktree. `VITE_SPOTIFY_CLIENT_ID` ble tom, og bygget fikk ingen id.

**Løsning:** Kopier fila fra hovedmappa med `cp`. Ikke vis innholdet. Sjekk at `BuildConfig` i det genererte bygget har en id på 32 tegn før du installerer.

**Forebygging:**
- Ny worktree: kopier `web/.env.local` og `local.properties` først.
- Sjekk `BuildConfig` etter bygg, før `adb install`.

**🟢 Enkelt forklart:** Worktreet manglet hemmelige innstillinger som ligger utenfor git. Appen hadde derfor ingen Spotify-id. Kopier dem over, så virker det.

---

### Systemlyd (AudioPlaybackCapture) gir stillhet fra Spotify: slått av som standard
**Dato:** 2026-12-18
**Kategori:** Android / Lyd (Party)
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/SystemAudioService.kt`, `app/src/main/java/com/kododake/aabrowser/rave/RaveActivity.kt`

**Problem:** Spotify har flagget `ALLOW_AUDIO_PLAYBACK_CAPTURE`, men systemlyden var 0,0 % (Pixel 9, Android 17), selv mens Spotify spilte.

**Årsak:** Ikke bevist. Mistanke: Spotify spiller via AAudio, og den raske lydveien kan ikke tas opp av AudioPlaybackCapture.

**Løsning:** `SystemAudioService` er av som standard. Party bruker Visualizer og mikrofon som kilder.

**Forebygging:**
- Test systemlyd med faktisk avspilling før du bygger videre på den.
- Når en kilde gir 0,0 %, sjekk først at kilden faktisk spiller, og så om kilden kan tas opp.

**🟢 Enkelt forklart:** Lyden fra Spotify kunne ikke leses av Rave på denne telefonen. Derfor er den funksjonen av til den er fikset eller testet på nytt.

---

### Chrome: fullskjerm og skjermdeling i samme klikk — fullskjerm først
**Dato:** 2026-12-09
**Kategori:** Web / Browser-API (Fullscreen, getDisplayMedia)
**Berørte filer:** `web/src/ui/useFullscreen.ts`, `web/src/party/useParty.ts`

**Problem:** Første klikk skulle åpne delingsdialogen (systemlyd til Party) og gå til fullskjerm. Delingen virket, men fullskjerm kom ikke på Windows Chrome.

**Årsak:** Dialogen åpnet først. `requestFullscreen` kom etterpå og ble avvist. `requestFullscreen` bruker opp brukeraktiveringen (`navigator.userActivation.isActive` blir false), men `getDisplayMedia` krever den ikke i Chrome. Testet i Chromium: fullskjerm først → dialogen åpnes fortsatt.

**Løsning:**
- `requestFullscreen` kjøres FØR `getDisplayMedia`.
- Fullskjerm-lytteren står på `window` (capture), Party-lytteren på `document` (capture). Capture på `window` kjører alltid før capture på `document`, uansett registreringsrekkefølge.
- Shift/Tab/F-taster er ikke brukeraktivering. Ignorer taster med `e.key.length > 1` (unntatt Enter), ellers brukes «første tast»-forsøket opp uten effekt.

**Forebygging:**
- Kall `requestFullscreen` først i en klikk-handler, og deleger deretter andre dialoger.
- Test med Playwright og falsk `getDisplayMedia` som logger `navigator.userActivation.isActive` og rekkefølgen.
- Ikke regn med at tastetrykk gir brukeraktivering.

**🟢 Enkelt forklart:** Chrome lar fullskjerm bare gå hvis det er et klikk nylig. Dialogen brukte opp klikket før fullskjermen fikk sjansen. Nå går fullskjermen først.

---

### Deling mellom enheter: web og app serialiserer JSON ulikt — sammenlign bare mot egen serialisering
**Dato:** 2026-12-09
**Kategori:** TypeScript / Kotlin (synk, JSON)
**Berørte filer:** `web/src/party/presetMerge.ts`, `app/src/main/java/com/kododake/aabrowser/rave/party/PresetShare.kt`, `web/scripts/preset-merge-cases.json` (felles testtilfeller)

**Problem:** Samme data ble serialisert ulikt på web (`JSON.stringify`) og app (`org.json`): nøkkelrekkefølge, tallformat og float-presisjon. Når tekst ble sammenlignet på tvers, trodde begge enheter at noe var endret, og de sendte i ring.

**Årsak:** Sammenligning mellom to enheters tekst. Kotlin `Float` 0.3f blir 0.30000001192092896 i JSON.

**Løsning:**
- Hver enhet sammenligner bare mot sin EGEN serialisering.
- «Endret her» = diff mot `known` (egen tekst fra forrige fletting). Editoren slipper å vite om delingen.
- «Må sendes» = egen kanonisk tekst av resultatet ≠ egen kanonisk tekst av det hentede. Kanonisk = sortert på id.
- Slettemerker ligger i synk-tilstanden, ikke i biblioteket (editorens `read()` ville filtrert dem bort).
- Serverens klokke (`now`) brukes til tidsstempler.
- Floats rundes før JSON.
- Felles testtilfeller i `web/scripts/preset-merge-cases.json` kjøres av både node-test og JUnit. Hvert tilfelle sjekker også at en ny runde med svaret er stabil (ingen send, ingen endring).
- Server: ny bok svarer med markør (`bok: 'oppsett'`). Klienten skriver aldri til en server uten markøren, fordi en gammel server ville lagt data i notatboka. Hver bok har egen AES-GCM AAD, så bøkene ikke kan byttes.

**Forebygging:**
- Sammenlign aldri serialisert tekst på tvers av plattformer. Bruk egen kanonisk form per enhet.
- Rund floats før JSON.
- Ny server-funksjon: klienten sjekker markøren før første skriving.
- Test med felles JSON-tilfeller i alle klienter, og med en ny runde etter sammenslåing.

**🟢 Enkelt forklart:** Web og telefon skrev samme data med litt ulik tekst, så de trodde hele tiden at det var noe nytt å sende. Nå sammenligner hver enhet bare med seg selv, og da stopper sendingen i ring.

---

### Vercel: ETag blir svak (W/) — sammenlign alltid i sterk form
**Dato:** 2026-12-07
**Kategori:** Vercel / Blob (API-lagring med If-Match)
**Berørte filer:** `web/api/sangkart.ts` (load, PUT), `tools/party-analyse/sangkart_api_test.mjs` («stor boks»-testen). Commit 9aa28df.

**Problem:** Sangkart-deling ga 412 på all skriving i produksjon: sending nr. 2 og all stenging (POST). Små testfiler i forhåndsvisning fungerte.

**Årsak:** Svak ETag (`W/"…"`) fra tre kilder:
1. Vercel komprimerer svaret og gjør ETag-headeren svak. Klienten sendte den tilbake i `If-Match`, og serveren sammenlignet mot sterk form.
2. Vercel Blob gir svak etag fra `get()` (`r.blob.etag`) når filen er stor nok til å komprimeres (~10+ KB, fra ca. 9 sanger).

**Løsning:**
- `strong()` fjerner `W/` fra klientens header før sammenligning.
- `load()` returnerer `r.blob.etag.replace(/^W\//, '')`, og etag fra put-svaret normaliseres likeså. Blob godtar sterk form i `ifMatch`.
- Klienten gir opp etter gjentatte 412 (backoff: 1 time etter 3×412), i stedet for å prøve hvert minutt og spise kvoten.

**Forebygging:**
- Normaliser ETag til sterk form på alle kilder (klient-header, `blob.get`, `blob.put`-svar) før sammenligning og `ifMatch`.
- Test med en stor, komprimerbar fil, f.eks. `'QUJD'.repeat(50000)`. Små testdata skjuler feilen.
- Klienter må ha backoff etter gjentatte 412.

**🟢 Enkelt forklart:** Serveren og klienten var uenige om «versjonsnummeret» på filen, fordi Vercel la til en liten merkelapp (`W/`) når filen ble komprimert. Nå fjerner vi merkelappen på alle steder før vi sammenligner. Testene passerte fordi testfilene var for små til å bli komprimert.

### Sangkart: Rave husker hvor delene er i hver sang, men automatikken styrer ikke ennå
**Dato:** 2026-12-03
**Kategori:** Build / Party-analyse (Kotlin + JS, lagring)
**Berørte filer:** `rave-core/src/commonMain/kotlin/com/kododake/aabrowser/rave/SongMap.kt`, `SongMapper.kt`, `SongRecord.kt`, `SongKey.kt`; `app/src/main/java/com/kododake/aabrowser/rave/party/SongMapBook.kt`; `web/src/party/songMaps.ts`; `tools/party-analyse/sync.py` + `merge_records.mjs`. Del 1: b03f24e (main). Del 2 (SongRecord, deling): ucommittet på `feat/sangkart-steg1`.

**Problem:** Party gjettet intro, build-up, drop og breakdown live, uten å se fremover. Treffsikkerheten var 69 % (build-up 2 av 16). Spotify gir ikke lydfil, og Audio Analysis er stengt for nye apper.

**Løsning:** Et sangkart er hukommelse per sang, bare tidspunkter. Espens eget kart gir 98 % på samme opptak. Automatisk kart gir 62 %, dårligere enn live-gjetningen, så `AUTO_MAY_CONTROL=false` (skyggemodus).

**Lærdommer:**
1. **Hold automatikken utenfor det som styrer.** AUTO-deler lekket inn via LAST-drop/dip, så kartet lærte av seg selv. Bruk `follower.active` (kart uten AUTO). Opptak og analyse må være kartfrie.
2. **Kotlin/JS:** en privat konstant mellom `@JsExport` og klassen gjorde at eksporten forsvant. Legg konstanten nederst i filen.
3. **Lagre i lag.** Godkjent, trykk og utkast lagres hver for seg. Kartet bygges ved lesing. Da kan to enheter flettes med samme svar i alle rekkefølger. Test med tilfeldige rekkefølger og tre enheter. Reaksjonstid trekkes fra først ved bygging.
4. **Sett beslutningsregelen FØR målingen.** «Flett to halve avspillinger» ga 62 %, men det var en feil: to like store halvdeler ble behandlet som samme stykke, og den ene ble kastet. Riktig tall var 58 %, så bare den lengste avspillingen beholdes.
5. **Samme avspilling kan lagres flere ganger** (onStop, pagehide, sangbytte). Flett alltid mot utkastet slik det var da sangen startet, ellers teller én avspilling dobbelt.

**Forebygging:**
- Hold analyse- og opptaksdata fri for det systemet skal lære av.
- Test flettelogikk med tilfeldig rekkefølge og flere enheter, ikke bare én kjørt rekkefølge.
- Skriv beslutningsregelen ned før du måler, og endre den ikke etterpå for å få et bedre tall.

**🟢 Enkelt forklart:** Rave skal vite hvor intro, build-up og drop ligger i en sang, før de kommer. Vi lagrer et kart per sang. Espens egne merkinger gir et godt kart, men det automatiske kartet var dårligere enn det appen gjetter live, så det får ikke styre ennå. Kartet skal også tåle at samme avspilling lagres flere ganger og at flere telefoner slår sammen dataene, uten at noe telles to ganger.

---

### Sangbytte i bil-appen: NESTE-kortet skal være samme liggende stripe og flyvning som på nettsiden
**Dato:** 2026-12-03
**Kategori:** UI / Android (Compose)
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/RaveActivity.kt` (NextSongPreview, NextSongCard, CoverFlightLayer, ColorWave, Cover, Info, isAnnounced, startCoverFlight). Fasit: `web/src/ui/SongSwap.tsx`, `web/src/party/TrackChange.tsx`, `web/src/styles.css`, `web/src/App.tsx`. Commit 57b7ea9.

**Problem:** I bilen var NESTE-kortet og sangbyttet en stor, nesten kvadratisk firkant med feil proporsjoner over sangteksten. Nettsiden var riktig. Flyvningen (NESTE-bildet som flyr bort og blir det store coveret) startet aldri i testene.

**Årsak** (funnet ved å filme byttet bilde for bilde):
1. Kortet var stablet loddrett (bilde over tekst). Nettsiden har liggende stripe 150×42 u. Kortteksten var i `sp`, og telefonens `font_scale` var 1.3, så teksten ble 30 % større.
2. `nextCardShownAt` ble satt i `SideEffect`, som bare kjører ved rekomposisjon. «Sist vist» var derfor ca. 5 s gammel når byttet kom, og vernet på 2 s stoppet flyvningen hver gang.
3. I Party hoppet kortet til sangen etter neste. Kø og posisjon oppdateres før metadata.
4. `BlurredEdgeTreatment.Rectangle` ga harde kanter på det gamle coveret som krymper (firkant i firkanten).
5. Målposisjonen for flyvningen ble målt ved start. I stående flytter coveret seg når sangteksten forsvinner, så bildet landet feil.
6. Tittelen manglet ut-animasjon. Fargebølgen hadde easing på styrken og manglet skråstilling.

**Løsning:**
- Kortet i dp (`size.toSp()`) med nettsidens mål.
- `nextCardShownAt` oppdateres i en 200 ms-løkke. `announced` og `nextCardBitmap` settes i kortets `SideEffect` når det ikke er på vei ut.
- `isAnnounced = id`, ellers tittel + artist, innen 2 s. Lik tittel innen 1,5 s regnes som samme sangbytte.
- `BlurredEdgeTreatment.Unbounded` med CSS-blur × ca. 1,7 (10 px → 16, 8 px → 13).
- Flyvningen leser `coverRectInRoot` hver frame. `coverRectInRoot` nullstilles i `DisposableEffect` (Filmvisning har ikke cover). Ny flyvning avbryter den gamle ved rask hopping.
- CSS-keyframes: posisjon eases over hele animasjonen, styrke per keyframe-segment.

**Testmetode (gjenbruk denne: bilskjerm uten bil, virker med låst telefon):**
1. Nettsiden: `npx vite` + `/?demo&cycle=12&novideo` i 720×480 med headless Chrome (CDP): skjermbilder og `getBoundingClientRect`.
2. Kopier repoet til en midlertidig mappe. Sett en egen `applicationId`, så blir det en egen app og Espens Party-data røres ikke. Bytt `SPOTIFY`-konstanten i `RaveActivity.kt` til samme id.
3. Legg til en `BroadcastReceiver` i `app/src/debug` som lager en falsk `MediaSession` (kø, metadata, posisjon, ingen lyd). Bygg og installer.
4. `adb shell cmd notification allow_listener <id>/com.kododake.aabrowser.rave.NowPlayingListener`
5. `scrcpy --new-display=720x480/160 --no-audio --no-window --record=x.mkv --time-limit=26` (bruk mkv og tidsgrense; mp4 ble ødelagt da scrcpy ble stoppet). Skjerm-id står i loggen.
6. `adb shell am start --display <skjerm-id> -n <id>/com.kododake.aabrowser.rave.RaveActivity` (én gang `SecurityException`, gikk på nytt forsøk). Send sang 0 nær slutten, så sang 1.
7. Kontaktark: `ffmpeg -ss … -i x.mkv -vf "fps=10,scale=480:-1,tile=4x5" -frames:v 1 ark.png`. Avinstaller test-appen etterpå.

Testet slik: 720×480, 1280×720, 480×800 og Party (720×480). Etter de siste rettelsene bare 720×480, vanlig og Party.

**Ikke testet / begrensninger:**
- Kun med falsk Spotify, ikke i ekte bil eller med ekte Spotify ennå.
- Kantfeilene (Filmvisning, rask hopping, lik tittel) er ikke testet enkeltvis.
- Android kan ikke backdrop-blur, så glasset er tettere enn på nettsiden. Fargebølgen mangler ekstra blur.

**Forebygging:**
- Når app og web skal være like: port mål og kurver tall for tall, og sammenlign bilde for bilde på bilens størrelse.
- Mål faste kort i dp, ikke sp. Sjekk `font_scale` på telefonen.
- Ikke sett tidsstempler i `SideEffect`. Bruk en egen løkke eller `LaunchedEffect`.
- Lagre hva kortet annonserte. Kø, posisjon og metadata kommer i ulik rekkefølge.
- Test rett på skjermstørrelsen (`scrcpy --new-display`), og test både liggende, stående og Party.

**🟢 Enkelt forklart:** Sangbyttet i bilen så annerledes ut enn på nettsiden. Kortet var for høyt og for stort, og teksten var større enn planlagt fordi telefonen har større skrift. Bildet fløy heller aldri inn, fordi appen trodde kortet var borte for lenge siden. Nå har kortet samme form og størrelse som på nettsiden, og tidspunktet oppdateres jevnlig. Dette er testet med falsk musikkavspiller, så ekte bil-test gjenstår.

---

### AI-video av tegnefiguren (Koko-hakken): mal først, sjekk pris med riktige innstillinger, Kling Motion Control
**Dato:** 2026-12-01
**Kategori:** Assets / AI-verktøy
**Berørte filer:** `rave-core/src/commonMain/kotlin/com/kododake/aabrowser/rave/KokoHakken.kt`, `app/src/main/java/com/kododake/aabrowser/rave/RaveDancer.kt` (`FrameStrip`), `web/src/party/Koko.tsx` (laster `/koko_hakken` ved første harde drop), rammene i `app/src/main/assets/koko_hakken/` og `web/public/koko_hakken/`. Bilnett-AA-assets/koko/mal/ (utenfor git: STIL.md, 8 rensede filmrammer, lag_samleark.py)

**Problem:** Koko-spøkelset skulle danse ekte hakken i hard drops, med bevegelser kopiert fra en kort video av en hakken-danser (bare beinarbeidet). Kode-only-forsøk (Koko-rammer blandet etter takt, 3-ramme-stomp, «turbo», deler av glidet) så dårlige ut. Higgsfield Genjutsu Lite ga feil kameravinkel og gjorde Koko til en hvit menneskefigur. Genjutsu i full 1080p kostet 200 credits og hadde samme vinkelproblem. Kontoen (Starter, 270 credits) gikk til ca. 4 credits på én kveld.

**Årsak:**
- Prisen ble sjekket med andre parametre enn det som ble kjørt. Default 720p ga 70, men 1080p ble 200.
- Kostnadsestimatene er upålitelige: video-oppskalering estimerte 1 og ble belastet 3,1. Kling motion control kunne ikke estimeres i det hele tatt, fordi CLI-en krever `duration`. Den belastet 17 for ca. 10 s std.
- Motion transfer-verktøyene kopierer kameravinkelen fra referansevideoen.
- Video-oppskalering av glidet gjorde ansiktet verre. Bilde-oppskalering per ramme er bedre, men 194 × 2 credits er for dyrt.

**Løsning:**
1. Lag en karakterMAL før animasjon. STIL.md med fast prompt, en «aldri»-liste og kameraregler. Åtte ekte filmrammer, rensede og oppskalert med `bytedance_image_upscale --resolution 2k` (2 credits). Det ga trofast figur. Nano Banana-tegning ga feil figur.
2. Rens filmkorn før oppskalering (ffmpeg `hqdn3d`, og maske fra make_frames.py for svart bakgrunn). Ellers blir kornet skarpt. Velg rammer der ansiktet er stort. Små ansikter gjør at oppskaleren finner på nese og lepper. Bruk full bildebredde, ikke smale utsnitt (260 px feilet).
3. `--remove_bg true` på oppskaleren feilet (refundert). Bruk `image_background_remover` (1 credit) separat.
4. Animer med Kling 3.0 Motion Control, ikke Genjutsu:
   `higgsfield generate create kling3_0_motion_control --mode std --background_source input_image --image-references <koko på grønn bakgrunn> --video-references <dans.mp4>`. Ikke `generate workflow` (gir «Unknown workflow»). Den beholdt Koko-utseendet og bildeutsnittet bedre. Armene er fortsatt litt menneskelige.
5. Integrer: grønn nøkling (G − max(R,B)), største sammenhengende del, fyll hull, despill. Stabiliser zoom med glidende median av figurhøyde. Forankre føttene som i make_frames.py.
6. Legg rammene på danserens takt-rutenett. Tempo målt fra lyd (220 BPM, spektral flux-autokorrelasjon og kammsjekk, fase fra flux). 24 takter × 6 rammer = 144 rammer. Loop-punkt valgt med mask-IoU på takt-rutenettet.
7. KokoHakken (rave-core) går ett klipp-takt per oppdaget kick. Uten kick stepper den automatisk ved ca. 1,05 × takt. Den synkroniseres på nytt ved sen kick, og oppdateres bare når Koko er på skjermen. FrameStrip dekoder et vindu på 16 rammer per klipp.

**Forebygging:**
- Kjør `higgsfield generate cost` med NØYAKTIG samme parametre som kjøringen, særlig oppløsning og varighet. Behandle estimater som nedre grense.
- Spør brukeren før alt over 10 credits.
- Test billig først: én ramme eller 2-sekunders klipp. Sjekk figuren og vinkelen før dyr kjøring.
- Velg motion control-verktøy som beholder bildets utsnitt. Sjekk vinkel og figur på første klipp.
- Ikke oppskaler video hvis ansiktet skal bevares. Oppskaler bilder per ramme eller behold originalen.

**🟢 Enkelt forklart:** Vi prøvde flere verktøy for å få figuren til å danse. Det som virket var å lage en fast «mal» av figuren først, og så la Kling animere den etter dansevideoen. Dyre prøvekjøringer ble stoppet tidlig fordi prisen ble sjekket med feil innstillinger. Nå spør vi før større kjøringer.

---

### Rave web: volumlinja var ukontrollert og viste ikke faktisk volum
**Dato:** 2026-11-29
**Kategori:** React / Other
**Berørte filer:** `web/src/ui/Controls.tsx` (volum-slider), `web/src/sdk.ts` (leser volum), `web/src/nowPlaying.ts` (viser og lagrer volum)

**Problem:** Musikken ble av og til lavere uten at volumlinja på Rave-nettsiden (rave-espen.vercel.app) viste det. Et trykk på linja «der den var» ga lyden tilbake.

**Årsak:** Slideren var `<input type="range" defaultValue={device.volume} key=...>`, altså ukontrollert. Den leste volumet én gang og fulgte aldri etter. For «Rave PC» (Web Playback SDK) var verdien `settings.volume`, ikke spillerens faktiske volum. Spotify kan endre volumet selv (volumknapper på en annen enhet, overføring av avspilling). Et trykk sendte den gamle verdien tilbake. Rave PC husket i tillegg bare volum satt med linja, så spilleren kunne starte på et gammelt volum etter reload.

**Løsning:**
- `sdk.ts` leser `player.getVolume()` hvert sekund (`actualVolume`).
- `nowPlaying.ts` viser det faktiske volumet og lagrer det i settings.
- `Controls.tsx` er kontrollert: `value = dratt verdi ?? device.volume`. Dratt verdi holdes til Spotify melder sendt verdi (±1), med 8 s sikkerhetsnett.
- Party-visningen følger faktisk volum.

**Forebygging:**
- En slider som viser ekstern tilstand må være kontrollert (`value`, ikke `defaultValue`) og følge den faktiske verdien.
- Diagnose på Android: `adb shell dumpsys audio` viser hvem som endret STREAM_MUSIC. Her var det bare volumknapper, så Android-appen var frikjent.
- Hvis Spotify selv senker volumet, skjer det fortsatt, men nå synlig og husket.
- Avklar prosjekt før feilsøking. Første forsøk ble gjort i timetracker fordi «musikken» og «baren» ble tolket som iPhone-ducking. Når brukeren beskriver noe som kan gjelde flere apper, spør hvilken app og hvilken del det gjelder.

**🟢 Enkelt forklart:** Volumlinja viste en gammel verdi og ikke det som faktisk spilte. Når Spotify endret volumet selv, husket ikke linja det. Nå leser siden det faktiske volumet hvert sekund og viser det.

### Innstillinger i bil-appen: fire store ikon-fliser i appens egne farger
**Dato:** 2026-11-26
**Kategori:** UI
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/RaveActivity.kt` (SettingsSheet, SettingsMain, TileGrid, ToggleRow, NavRow, enum SettingsPage med `parent`)

**Problem:** Innstillingene var en lang liste med knapper, glidebrytere og grå undertekster, og flere valg lå direkte på skjermen under kjøring. I bil er det for mye å lese og for mange trykk å ta. Samtidig passet et fremmed fargetema (lilla fra en annen app) dårlig til Rave.

**Løsning:**
- Hovedsiden i innstillingene er fire store ikon-fliser i 2×2 (Visning, Tekst, Party, Bilen), ca. 128 dp høye. Ingen grå undertekst under navn, verken på fliser, rader eller grupper.
- Undersider åpnes i samme ark med «‹ tilbake». Av/På vises som piller. Valgt = krem flis/pille med mørk tekst.
- Fargene er Rave sine egne (krem #F5F2EC på mørk #101012, kort #1E1E21), ikke fra Timetracker.
- På skjermen står bare tannhjulet. Ut av appen til bilens apper = tannhjul → «Bilen».
- Tilbakepil går ett nivå opp (`SettingsPage.parent`), ikke alltid til start.
- Arket er helt ugjennomsiktig. Gjennomsiktig bakgrunn gjorde at teksten bak skinte gjennom flisene.

**Hvorfor:** Under kjøring skal man bruke ett blikk. Store flater og ikoner leses raskt, og undertekst er støy. Fire valg er nok til å nå alt med 2–3 trykk. Knapper og glidebrytere ble flyttet inn i innstillingene, slik at skjermen under kjøring er mest mulig fri.

**Fallgruver:**
1. **Ett trykk traff to ting:** Når en rad åpnet en ny side, kunne samme trykk treffe knappen som dukket opp på samme sted (Auto ble slått av, og 0 % ble lagret). Løsning: stemple tiden ved sidebytte og ignorer trykk i 350 ms (`settingsReady()`), også på Ferdig og tilbake.
2. **Undersider åpnet midt i:** Én felles rulleposisjon for alle sider. Løsning: `key(page) { rememberScrollState() }`.
3. **For høye fliser** ble kuttet på telefonen i liggende format. Mål på minste skjerm (bilens 800×480 og telefon liggende) før høyden låses.
4. Be om skjermbilde fra telefonen tidlig ved stilendringer. Espen ser forskjeller raskere på bilde enn i beskrivelse.

**Forebygging:**
- Nye valg legges under en av de fire flisene, ikke som nye knapper på hovedskjermen.
- Ingen forklaringstekst under navn i bil-UI.
- Test nye sider på bilens oppløsning og liggende telefon før commit.

**🟢 Enkelt forklart:** Innstillingene er delt i fire store knapper med bilde og navn, så man rekker å se og trykke med ett blikk. Alt annet ligger bak disse fire. Skjermen under kjøring er tom for knapper, og fargene er Rave sine egne.


### Rave web: Vercel hoppet over utrullingen når siste commit ikke rørte web/
**Dato:** 2026-11-19
**Kategori:** Vercel / Build
**Berørte filer:** `web/README.md` (endret for å tvinge ny bygging), Vercel-prosjektet (rotmappe `web/`)

**Problem:** En opplasting med to commits: først en endring i `web/` (Party-ringen), så en commit som bare endret app, test og docs. Vercel-status ble CANCELED, og nettsiden sto på forrige versjon. «Redeploy» av samme commit via API ble også avbrutt.

**Årsak:** Vercel-prosjektet har rotmappe `web/` og hopper over bygging når den siste commiten ikke endrer `web/`. Hele opplastingen ble derfor hoppet over, også web-endringen som kom først.

**Løsning:** En ekte endring i `web/` (oppdatert `web/README.md`), ny commit. Da ble bygget READY.

**Forebygging:**
- Når en opplasting har web-endringer og siste commit ikke rører `web/`: sjekk utrullingen før du melder at den er ute.
- Vurder å sette «Ignored Build Step» i Vercel → Settings → Git, slik at den sammenligner med forrige vellykkede utrulling i stedet for bare siste commit.
- Sjekk status med Vercel-API-et (`list_deployments`: BUILDING / READY / CANCELED), ikke bare ved å se etter bundle-navnet.

**🟢 Enkelt forklart:** Vercel bygger bare nettsiden når den siste endringen gjelder nettsidemappen. Har du sendt flere endringer i samme pakke og den siste ikke gjelder nettsiden, hoppes hele pakken over. Løsningen er å gjøre en liten, ekte endring i nettsidemappen og sende den på nytt.

### Rave web: Vercel-sikkerhetssjekk (403) etter tett polling av nettsiden
**Dato:** 2026-11-19
**Kategori:** Vercel / Other
**Berørte filer:** Ingen kodefiler. Gjelder hvordan deploy-status ble sjekket.

**Problem:** En løkke som hentet forsiden med `curl` hvert 5. sekund i flere minutter, for å se om ny bundle var ute. Etter en stund fikk curl HTTP 403 med `x-vercel-mitigated: challenge` og siden «Vercel Security Checkpoint».

**Årsak:** Vercels bot-beskyttelse oppdaget tett, automatisk polling. Vanlige nettlesere slipper gjennom, men `curl` fra maskinen ble blokkert en stund.

**Løsning:** Stoppet polling. Brukte Vercel-API-et (`list_deployments`) for status. Én enkelt sjekk av bundle-navnet etterpå.

**Forebygging:**
- Ikke poll nettsiden tett. Bruk Vercel-API-et for status.
- Gjør høyst én direkte sjekk av nettsiden når utrullingen er READY.

**🟢 Enkelt forklart:** Vercel tror en robot banker på døra når den spør hver 5. sekund. Da stenges døra en stund. Spør heller Vercel om status, og kikk på nettsiden én gang når den er klar.

### Rave web: Party-ringen lå inni coveret og coveret pulserte over den
**Dato:** 2026-11-19
**Kategori:** React / UI
**Berørte filer:** `web/src/party/visuals.ts` (`OrbLayer.draw`), `web/src/party/PartyLayers.tsx`, `web/src/party/PartyCoverFx.tsx`

**Problem:** Party-ringen rundt coveret så ut til å ligge inni coveret. Coveret pulserte også opptil ca. 15 % uten at ringen fulgte med, så coveret la seg over ringen.

**Årsak:** Grunnradius var `side * 0.45` (ca. 0,52 × coveret), altså 2–3 % innenfor kanten og rett på de avrundede hjørnene (superellipse n=8). Pulsen (`scale`) ble regnet etter ringen, og det fantes i tillegg en dobbel «breath».

**Løsning:**
- Radius `side * 0.48` (ca. 0,56 × coveret), som klarer hjørnene.
- Pulsen regnes før ringen tegnes og ganges inn i `size`, slik at ringen vokser med coveret.
- Dobbel «breath» fjernet.

Verifisert med nærbilder i rolig tilstand og med tvunget maks kick (`Object.defineProperty` på motoren med `get` og tom `set`). Commit `4278bf6`.

**Forebygging:**
- Når noe skal ligge rundt et element som pulserer: regn pulsen først og bruk den i størrelsen til begge.
- Test hjørnene, ikke bare midten av kanten.
- Test med tvunget maks verdi, ikke bare i det tilfeldige øyeblikket.

**🟢 Enkelt forklart:** Ringen var lagt litt for tett inntil coveret, og coveret vokste mer enn ringen. Nå er ringen litt større, og den vokser i takt med coveret, så den alltid ligger rundt det.

### Rave web: Party-kontrollene lagde et tomt hull og viste seg bare over en usynlig sone
**Dato:** 2026-11-19
**Kategori:** React / UI
**Berørte filer:** `web/src/styles.css`, `web/src/party/PartyLayers.tsx` (`PartyControls`), bunnstripen i `web/src/App.tsx`

**Problem:** Party-kontrollene lå i en egen skjult sone mellom sangtekst og bunnstripe. Plassen ble holdt av også når de var skjult, og kontrollene viste seg bare når musen var over den usynlige sonen.

**Årsak:** Kontrollene var lagt i en egen `Zone` som kunne skjules, i stedet for å være del av den felles bunnstripen.

**Løsning:** Flyttet inn øverst i bunnstripen, som vises og skjules sammen med resten. I liggende side ligger de side om side med visningsknappene i ¾ størrelse. Liggende Party-scene er bygd om til tittel | cover | tekst. Commits `cdc8f43`, `16c9181`.

**Forebygging:**
- Kontroller som skal vises og skjules sammen med andre, legges i samme felles stripe, ikke i egen skjult sone.
- En skjult sone skal ikke reservere plass.

**🟢 Enkelt forklart:** Knappene lå i en egen boks som var usynlig, men tok likevel plass. Nå ligger de i samme felt som resten av knappene nederst, og forsvinner sammen med dem.

### adb-tilkoblingen falt ut midt i bygging
**Dato:** 2026-11-19
**Kategori:** Other
**Berørte filer:** Ingen kodefiler. Gjelder installasjon på telefon.

**Problem:** Telefonen var `device` før `assembleDebug`, men `adb install` svarte «no devices» etter bygget.

**Årsak:** Tilkoblingen til telefonen ble borte under bygging (trolig USB-kabel, skjermlås eller ADB-forbindelsen som brøt).

**Løsning:** Sjekk `adb get-state` rett før `adb install`. Prøv igjen etter noen sekunder når den viser `device`.

**Forebygging:**
- Kjør `adb get-state` rett før install, ikke bare i starten av økten.
- Hvis den mister tilkoblingen: koble til på nytt og godkjenn USB-feilsøking på telefonen.

**🟢 Enkelt forklart:** Telefonen var koblet til, men falt av mens appen ble bygget. Før du installerer, sjekk at telefonen fortsatt er der. Hvis ikke, koble til igjen og prøv på nytt.

### Rave web: knapper lå oppå hverandre, finn dem med elementFromPoint
**Dato:** 2026-11-19
**Kategori:** Web / UI
**Berørte filer:** `web/src/App.tsx` (`useZoneHeight`, `HeroColumn`), `web/src/styles.css` (stående oppsett, `.corner-zone`, `.stage.wide`, `.lyrics-foot`, `.party-controls`), `web/src/party/PartyLayers.tsx` (`PartyControls`)

**Problem:** Tekststil-knapper (Myk rulling, Ord for ord) og valget for stående oppsett i hjørnet kunne ikke trykkes i enkelte oppsett. Bygget og typesjekken var grønne, og skjermen så riktig ut.

**Årsak:** (1) Knappeområdet i stående oppsett var `position: absolute` med z-index 4 oppå tekstpanelet, så tekstpanelets egne knapper fikk aldri klikk. (2) `.cover-wrap .cover` har z-index 1, og `.corner-zone` hadde ingen z-index, så coveret lå over hjørneknappene. (3) I liggende med Party ble venstre kolonne høyere enn skjermen, og `overflow-x: auto` på `.lyrics-foot` gjemte knappene sidelengs.

**Løsning:**
- Knappeområdet får egen grid-rad (`grid-row: -2 / -1`) i stedet for absolute.
- Coveret krymper etter målt plass: ResizeObserver setter `--zone-h` og `--info-h`, og CSS bruker dem i `calc()`. Målingen følger gjeldende tittel via MutationObserver, fordi tittelen har `key={track.id}` og byttes ut for hver sang.
- `.corner-zone { z-index: 6 }`.
- I liggende brukes padding/negativ margin rundt kolonnen, så Party-ringen ikke klippes.
- `.lyrics-foot` får `flex-wrap: wrap`, og Party-kontrollene blir mindre.

**Forebygging:**
- Grønt bygg betyr ikke klikkbart. Når noe ikke lar seg trykke: kjør `document.elementFromPoint` på midten og hjørnene av hver knapp, i alle oppsett og skjermstørrelser (Playwright). Gjett ikke ut fra skjermbilder.
- Sett `autoHide: false` i innstillingene før testen, og vent til sangteksten er lastet, ellers blir målingene feil.
- Unngå `position: absolute` for knapperader som deler plass med annet innhold. Bruk grid-rader.
- Når et element har z-index, må overlegg som skal ligge over det også ha z-index.
- `overflow` på én akse klipper begge. Gi plass med padding eller negativ margin hvis noe skal stikke ut.
- Ved CSS-rydding: mål nøkkelelementer før og etter med samme skript og diff resultatet.

**🟢 Enkelt forklart:** Knappene lå under andre elementer på siden, så fingeren (musen) traff noe annet. Vi fant det ved å la et program sjekke hva som ligger øverst på hver knapp, i stedet for å se på bildet. Etter fiksen er alle 1273 knappene tilgjengelige i alle testede oppsett.

---

### Ikke legg inn bevegelse/effekter eieren ikke har bedt om
**Dato:** 2026-11-18
**Kategori:** Party / UI
**Berørte filer:** `rave/party/GenreRules.kt` (`look`, `swayX`/`swayRot`), `rave/RaveActivity.kt` (`sceneShake`), `rave/FestivalShow.kt` (`GENRE_SWAY_DP`/`GENRE_SWAY_DEG`)

**Problem:** I Party-modus vugget hele scenen med albumcoveret fra side til side og vippet litt ved reggae. Eieren hadde ikke bedt om det. Han sa: «en ting jeg ikke liker er at coveret går side til side, ta dette vekk» og «jeg spurte aldri om dette».

**Årsak:** En tidligere økt la inn bevegelsen som en del av «sjangerfølelse» (reggae svaier, reggaeton hopper). Den ble ikke foreslått først, bare implementert. Bevegelsen gikk via `swayX`/`swayRot` i `sceneShake`.

**Løsning:** Fjernet `swayX`/`swayRot` fra `sceneShake` i `RaveActivity` (commit `7ac7831`). Reggaeton-hoppet (`bounceY`) og drop-rist ble beholdt. `GenreRules` beregner fortsatt `swayX` (tester avhenger av det), men det brukes ikke.

**Forebygging:**
- Bevegelse av cover, tekst, knapper eller hele scenen merkes straks. Eieren har tidligere sagt nei til spinning/spiral. Slike effekter legges bare inn når han har bedt om dem, eller etter at du har spurt konkret («skal coveret vugge til reggae?»).
- Ved kreative tolkninger («sjangerfølelse» og lignende): foreslå, ikke implementer stille. Skriv i oppsummeringen hva som beveger seg.
- Sjekk «Beslutninger» i `.claude/CLAUDE.md` og memory før du legger til visuelle effekter.
- Hvis noe uønsket dukker opp: grep etter `translationX`/`rotationZ` i `sceneShake`, fjern bruken, og behold resten.

**🟢 Enkelt forklart:** Appen fikk en egen bevegelse som eieren ikke ville ha. Den ble fjernet, og resten av effektene er like. Lærdommen er å spørre før man legger til noe som beveger seg på skjermen.

---

### Rave krasjet ved ny sjanger: `getValue` på map nøklet på enum
**Dato:** 2026-11-06
**Kategori:** Android / Kotlin
**Berørte filer:** `rave/SpotifyVideoLookup.kt` (`genreVideos`, `VIBE_TERMS`), `rave/GenreDetector.kt` (`enum Genre`)

**Problem:** Rave krasjet og kastet Espen ut om og om igjen rett etter at en sang startet. Logcat: `java.util.NoSuchElementException: Key REGGAE is missing in the map`, i `SpotifyVideoLookup.genreVideos`, på bakgrunnstråd fra `fetchSpotifyVideo`.

**Årsak:** Nye verdier `REGGAE` og `REGGAETON` ble lagt til i `enum Genre`. Kompilatoren tvang fram nye grener i `when`, men `VIBE_TERMS = mapOf(Genre.RAP to …)` ble slått opp med `.getValue(wanted)`, som kaster når nøkkelen mangler. Kompilatoren sjekker ikke map-oppslag. En reggae-sang (gjenkjent via Apple-sjanger) traff den manglende nøkkelen.

**Løsning:** La til `REGGAE` og `REGGAETON` i `VIBE_TERMS`, og byttet `getValue(x)` med `VIBE_TERMS[x]?.let { … }.orEmpty()`. En ukjent sjanger gir da bare ingen videoer, og appen krasjer ikke. Feilen ble funnet med `adb logcat -d -b crash`.

**Forebygging:**
- Når en enum får nye verdier: søk etter alle steder som slår opp enumen i map eller lister (`grep -rn "getValue(\|mapOf(Genre" app/src`), ikke bare der kompilatoren klager.
- Bruk aldri `getValue` på et map nøklet på en enum som kan vokse. Bruk `map[x] ?: reserve`.
- Ved «appen kaster meg ut»: sjekk `adb logcat -d -b crash` først.

---

### Sjanger fra lyd alene er upålitelig: metadata først
**Dato:** 2026-11-06
**Kategori:** Android / Kotlin
**Berørte filer:** `rave/GenreDetector.kt`, `rave/RaveActivity.kt` (updateMeta), `rave/DeezerLookup.kt`, `rave/SpotifyVideoLookup.kt` (appleGenre), `rave/GenreBook.kt`

**Problem:** Rap ble vist som «UPTEMPO», og pop («Hey, Soul Sister», Train) ble klassifisert som HARDSTYLE.

**Årsak:** (a) Regelen «rått drop» (tung og forvrengt bass i 0,8 s) låste hele sangen som hardstyle før Apple-svaret kom 1–3 s senere. Låsen ble aldri nullstilt. (b) Takt måles ofte dobbelt (rap 95 → 190 BPM, pop 97 → 180). (c) Strummet gitar og ukulele leses som «grit». (d) Pop fantes ikke som sjanger, så lyden bestemte.

**Løsning:** Apple (eksakt sangtreff, ikke artist-fallback) og Deezer albumsjanger (`/album/{id}`, `genres`) avgjør. Sikker rap-, pop- eller rolig-sjanger låses for hele sangen. Rått drop venter på metadata i maks 4 s. Lås ikke hvis en kilde sier Dance (Apple merker rå hardstyle som Hip-Hop/Rap).

**Forebygging:** Lyd er et hjelpesignal, ikke fasit. Metadata først. Deezer-sjanger er ikke alltid riktig («Rock, Hard Rock» på en hardstyle-anthem), så Apple vektes høyest.

---

### Sjanger og lås arvet mellom sanger
**Dato:** 2026-11-06
**Kategori:** Android / Kotlin
**Berørte filer:** `rave/GenreDetector.kt`, `rave/RaveActivity.kt` (newTrack)

**Problem:** Ny sang startet som hardstyle fordi forrige sang var i hardstyle.

**Årsak:** `GenreDetector.genre` ble ikke nullstilt i `newTrack`. Hysteresen «bli i hardstyle» og låsen (`target == HARDSTYLE && genre == HARDSTYLE`) gjaldt uansett når sangen startet.

**Løsning:** Hver sang starter som STANDARD. Lås og hysterese krever `changedAt >= trackStart`.

**Forebygging:** Tilstand som styrer klassifisering må nullstilles i samme funksjon som bytter sang. Gå gjennom alle felt som lever på objektet mellom sanger.

---

### Refreng-deteksjon: snittet må ikke starte på 0
**Dato:** 2026-11-06
**Kategori:** Android / Lyd
**Berørte filer:** `rave/GenreDetector.kt` (refreng-deteksjon)

**Problem:** De første ~20 s av en popsang ble klassifisert som «refreng».

**Årsak:** Energi-snittet startet på 0, så alt over snittet ble refreng. Pop er jevnt mikset, og terskel .04/.12 slo nesten aldri ut.

**Løsning:** Snittet følger med de første ~10 s med musikk. Terskler .015/.07 med 40 s snitt.

**Forebygging:** Glidende snitt trenger oppvarming, ellers avgjør startverdien resultatet. Juster terskler med faktisk musikk, ikke gjetning.

---

### Fake drop-løkke: nytt «drop» hvert sekund etter fake drop
**Dato:** 2026-11-06
**Kategori:** Android / Lyd
**Berørte filer:** `rave/GenreDetector.kt` (eller tilsvarende drop-logikk i `RaveActivity.kt`)

**Problem:** Etter FAKE DROP kom nytt drop med en gang, og fake kom igjen hvert sekund under build-up.

**Årsak:** `primed = true` ble satt, og `backFromDip` (subFast − subMin ≥ 6 dB) var fortsatt sann. Neste frame trigget drop.

**Løsning:** 2 takters pause etter fake. `subMin = sub1` ved fake. Banneret vises maks én gang per 8 s.

**Forebygging:** Når en hendelse utløser en tilstand, nullstill grunnlaget den ble målt mot. Ellers trigges den på nytt umiddelbart.

---

### Feilsøk sangklassifisering: logg én linje per sang
**Dato:** 2026-11-06
**Kategori:** Android / Logging
**Berørte filer:** `rave/GenreDetector.kt`, `rave/RaveActivity.kt` (updateMeta)

**Problem:** Det var vanskelig å se hvorfor en sang fikk feil sjanger ut fra støyende logg.

**Årsak:** Ingen samlet logglinje per beslutning.

**Løsning:** Logg én linje per sang med tittel, Apple- og Deezer-sjanger, eksakt/artist-treff og lås (tag `RaveGenre`). Kjør `adb logcat` i en løkke med `adb wait-for-device`, fordi USB-forbindelsen faller ut. Pakkenavnet på telefonen er `no.espen.bilnett.aa`. `pidof com.kododake.aabrowser` finner ingenting.

**Forebygging:** Ett loggformat per beslutning gjør feilsøking i bil mulig. Sjekk pakkenavnet på enheten før du leter etter prosessen.

---

### Krasj på hver build-up: `%` i format-streng («BUILD-UP 66%»)
**Dato:** 2026-11-04
**Kategori:** Android / Kotlin
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/GenreDetector.kt` (takt-loggen)

**Problem:** Appen startet på nytt hver gang en build-up startet, og sangteksten sto på «Henter tekst …». Det så ut som en tekstfeil.

**Årsak:** Logglinjen bygde en streng med Kotlin-template (`"... | $partName | ...".format(...)`). Når `partName` var «BUILD-UP 66%», tolket `String.format` `%` som formatkode → `UnknownFormatConversionException` → krasj.

**Løsning:** Aldri sett variabel tekst inn i selve format-strengen. Send den som argument: `"... | %s | ...".format(partName, ...)`.

**Lærdom:** Når tekst «ikke laster» og det ligner nettverk/parsing, sjekk først `adb logcat | grep AndroidRuntime`. Krasj vises der, ikke i UI.

---

### WebView-video svart: iframe hadde høyde 0 px
**Dato:** 2026-11-04
**Kategori:** Android / WebView
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/YouTubeClipView.kt`

**Problem:** YouTube-spilleren rapporterte PLAYING og tiden gikk, men skjermen var svart. Iframen var 923×0.

**Årsak:** WebView lages i Compose/`AndroidView` før den får endelig størrelse. CSS `height:100%` og `100vh` ble derfor 0 px (body clientHeight 0, innerHeight 411).

**Løsning:** Sett størrelsen i piksler fra JS (`innerWidth`/`innerHeight`) ved `onReady`, ved `resize`, og med jevne mellomrom.

**Lærdom:** Mål før du gjetter. Logg hvert 3. s (`getCurrentTime`, `getBoundingClientRect` på iframe, body/html `clientHeight`) og fang det via `WebChromeClient.onConsoleMessage` til logcat. Ikke endre bakgrunnsfarge eller z-order før størrelsen er målt.

---

### YouTube-embed droppet i Rave
**Dato:** 2026-11-04
**Kategori:** Android / Video
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/SpotifyVideoLookup.kt` (`YOUTUBE_ON = false`)

**Problem:** YouTube-grensesnittet (spinner, tittel, «Flere videoer», topic-kanaler med bare albumbilde) dukket opp i Rave, selv med `controls=0`, zoom/beskjæring og «vis først etter 2,5 s ren avspilling».

**Årsak:** YouTube-iframen kan ikke skjules pålitelig. Overlegg og beskjæring hjelper, men ikke nok.

**Løsning:** Espen valgte å droppe YouTube. Koden er beholdt bak bryteren `YOUTUBE_ON = false`. API-nøkkel ligger kun i `local.properties`, aldri i git.

**Lærdom:** Stol ikke på at en tredjeparts-embed kan skjules i sin helhet. Bruk en kilde du kontrollerer. Se lesson om Apple-kilder under.

---

### Musikkvideo og animert cover fra Apple i stedet for YouTube
**Dato:** 2026-11-04
**Kategori:** Android / Video
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/SpotifyVideoLookup.kt`, `rave/SilentClipView.kt`

**Problem:** Rave trengte videokilder uten YouTube-grensesnitt. Vanlig iTunes-søk bommer ofte, f.eks. «Dark Knight Dummo».

**Årsak:** Funnet ved å lese iBailas URL-cache read-only (`~/Library/Caches/com.posegraphic.halo/Cache.db`, kopiert til tmp og spurt med `sqlite3`). iBaila bruker Apple-kilder som gir treff.

**Løsning:**
- Sangens egen musikkvideo: `itunes.apple.com/lookup?id=<artistId>&entity=musicVideo&limit=100&country=us`, deretter tittel-match. artistId/collectionId fra `search?entity=song`.
- Animert albumcover: HTML fra `music.apple.com/us/album/<collectionId>`, nøkkel `"motionDetailSquare"`/`"motionDetailTall"`, HLS-URL (`mvod.itunes.apple.com/...m3u8`) ca. 400 tegn etter nøkkelen.
- Animert artistbilde: `music.apple.com/us/artist/<artistId>`, nøkler `"motionArtistWide16x9"` / `"motionArtistFullscreen16x9"` / `"motionArtistSquare1x1"`.
- Rekkefølge: Sang → Cover → Artistbilde → Album → Artist → Vibe.
- `MediaPlayer` spiller HLS uten ekstra bibliotek. `TextureView` strekker video, så bruk center-crop via `setTransform(Matrix)` i `onSurfaceTextureSizeChanged`.
- Søk med hovedartist + tittel uten «(feat. …)», f.eks. «BlocBoy JB, Drake» + «Look Alive», ikke «Look Alive (feat. Drake)».

**Lærdom:** Les hva en fungerende app faktisk kaller (URL-cache) før du bygger søk fra bunnen. Apple-kilder er bedre enn generelt søk for musikkvideo.

---

### Android Auto sa «du kjører» selv når bilen sto parkert (Kenwood DMX)
**Dato:** 2026-11-03
**Kategori:** Android Auto / Bil-installasjon
**Berørte filer:** — (maskinvare)

**Problem:** Kenwood DMX-radio (Android Auto: make=DMX, model=After Market, 2020) i Citroën Berlingo 2018. Android Auto låste tastatur, apper og video («kan ikke brukes mens du kjører») selv når bilen sto parkert.
Diagnose: koble telefonen til radioen med USB, og til Mac via trådløs ADB (`adb tcpip 5555` over USB, deretter `adb connect <ip>:5555`). Kjør `adb shell dumpsys activity service com.google.android.projection.gearhead` og se på `CarSensorService`. Sensor type 6 = parkeringsbrems (0 = ikke på). Type 11 = kjørestatus (11 = NO_VIDEO|NO_KEYBOARD|NO_CONFIG = «kjører»). Verdiene endret seg ikke da håndbrekket ble trukket, så radioen fikk aldri bremsesignalet.

**Årsak:** Den lysegrønne «PRK SW»/«Parking sensor»-ledningen på Kenwood var ikke koblet til noe. Kenwood leser «ledning jordet = parkert». Ingen meny-innstilling i Kenwood slår dette av, og telefonen kan ikke overstyre det uten root.

**Løsning:** Isolasjonen ble fjernet fra den lysegrønne parkeringsledningen, og ledningen ble jordet til en av skruene på radioens metallkasse. Da sluttet Android Auto å blokkere, og appene virket.

**Lærdom:** Permanent jording betyr at radioen aldri blokkerer, også ikke under kjøring. Ikke se video eller betjen apper mens du kjører (trolig ulovlig). Alternativer: av/på-bryter mellom ledning og jord, eller CAN-boks (f.eks. InCarTec 29-UC-050-PGA for Berlingo II B9). Slå av trådløs ADB etterpå (`adb usb` eller omstart).

---

### Party-modus hørte ikke musikken over Android Auto USB
**Dato:** 2026-11-03
**Kategori:** Android / lyd
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/MicFftSource.kt` (ny), `rave/RaveActivity.kt` (handleFft, startMic/stopMic, stille-vakt i frame-løkka)

**Problem:** Party-modus reagerte ikke på musikken når telefonen var koblet til bilradioen med USB (Android Auto). Telefonen alene, med headset og Bluetooth, fungerte.

**Årsak:** Ikke offisielt dokumentert, men beste forklaring: Android `Visualizer(0)` lytter på telefonens vanlige utgangsmiks. Med Android Auto over USB sendes musikken som data gjennom Android Autos egen lydkanal til radioen, forbi den miksen. Visualizer hører da bare stillhet.

**Løsning:** Reserve-lydkilden `MicFftSource` tar opp mikrofonen (`AudioSource.UNPROCESSED`, fallback `MIC`), bruker Hann-vindu og egen radix-2 FFT, og gir samme byteformat som `Visualizer.getFft()`. Langsom auto-gain (~30 s) bevarer drop vs. build-up. `RaveActivity` bytter til mikrofon når Visualizer har vært stille i 2,5 s mens musikk spiller, og tilbake når Visualizer hører lyd igjen. Foretrekker ekstern mikrofon (bilens, via USB/BT) med `setPreferredDevice`, ellers telefonens. Analysepanelet viser «Lyd: …».

**Lærdom:** `Visualizer` kan ikke lese lyd som rutes via Android Auto. Bruk mikrofon som reserve og vis lydkilden i UI. Bekreftet i bil av Espen.

---

### «Parker bilen for å bruke Rave» var vår egen kode, ikke Android Auto
**Dato:** 2026-11-02
**Kategori:** Android Auto
**Berørte filer:** `app/src/main/java/com/kododake/aabrowser/rave/RaveActivity.kt`

**Problem:** Rave viste en parkeringsmelding under kjøring. Det så ut som en Android Auto-sperre.

**Årsak:** `RaveActivity` leste GPS-hastighet (`LocationManager`) og satte `driving = true` over ~9 km/t,
som skjulte visualizer, pauset video og viste meldingen.

**Løsning:** Fjernet hastighetsmålingen og alle `driving`-sjekker. Android Auto selv sperrer ikke,
fordi aktivitetene har `distractionOptimized=true` i manifestet.

**Lærdom:** Grep etter tekststrengen og `speed`/`LocationListener` i egen kode før du antar at
plattformen sperrer. Android Autos egne meldinger ser annerledes ut (AA-design, ikke appens).

---

### Gradle: «Unable to locate a Java Runtime»
**Dato:** 2026-11-02
**Kategori:** Bygg
**Berørte filer:** —

**Problem:** `./gradlew assembleDebug` feilet med «Unable to locate a Java Runtime».

**Årsak:** Ingen JDK globalt og ingen Android Studio installert. Homebrew har JDK-er under `/opt/homebrew/opt/`.

**Løsning:**
```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
./gradlew assembleDebug
```

**Lærdom:** I zsh er exit code i en pipe `${pipestatus[1]}` (små bokstaver), ikke `${PIPESTATUS[0]}`.

---

### Push til nytt GitHub-repo feilet: «remote unpack failed: index-pack failed»
**Dato:** 2026-11-02
**Kategori:** Git
**Berørte filer:** —

**Problem:** `gh repo create … --push` laget repoet, men pushen ble avvist.

**Årsak:** Prosjektet var en *shallow clone* (bare del av historikken). GitHub godtar ikke push
av et nytt repo med manglende forelder-commits.

**Løsning:**
```bash
git rev-parse --is-shallow-repository   # true = problemet
git fetch --unshallow origin
git push -u espen main
```

**Lærdom:** Sjekk `--is-shallow-repository` før første push av en fork til et nytt repo.

---

### Stil-læreren låste feil sjanger: euphoric hardstyle ble «house»
**Dato:** 2026-11-12
**Kategori:** Party / sjanger
**Berørte filer:** `rave/FestivalShow.kt` (`TEACHER_LOCK_MIN`), `rave/party/StyleBook.kt`, `rave/GenreDetector.kt` (`setTeacher`)

**Problem:** DEEZL – «Rebirth» (euphoric hardstyle) fikk EDM-effekter. Læreren på Mac-en hadde hørt
30 s-smakebiten som house, og appen låste sjangeren på det.

**Årsak:** Smakebiten fra iTunes/Deezer er ofte et rolig, melodisk utdrag (intro/breakdown), ikke dropet.
Essentia gir da lave, spredte score. `StyleBook.styleToGenre` godtar en familie fra sum ≥ 0,25, og
`setTeacher` låste sjangeren på alt som passerte. En usikker gjetning slo dermed ut både Apple-sjangeren
og lyd-detektoren.

**Løsning:** To terskler. ≥ 0,25 = læreren får *uttale seg* (logges, hint). Først ≥ 0,4
(`TEACHER_LOCK_MIN`) får den *låse* sjangeren. Under det bestemmer Apple/lyd som før.
Espens eget valg (handLock) slår alltid læreren.

**Lærdom:** En modell som bare har hørt 30 s av sangen skal ikke ha siste ord når den er usikker.
Skill mellom «hint» og «lås», og krev høyere sikkerhet for å låse. Sjekk familie-summen i
`rapport.html` (lærer-tabellen) før du stoler på en lærer-sjanger.


---

### Animert figur fra en gammel tegnefilm: klipp ut den ekte bevegelsen i stedet for å la AI lage den
**Dato:** 2026-11-18
**Kategori:** Assets / AI-verktøy
**Berørte filer:** `rave/RaveDancer.kt`, `app/src/main/assets/koko/` (rammer), `Bilnett-AA-assets/koko/make_frames.py` (utenfor repoet)

**Problem:** Koko-spøkelset fra Betty Boop-tegnefilmen (1933) skulle danse i Party. AI-genererte bilder
(8 poser) så barnslige og goofy ut. Higgsfield Genjutsu (motion control) ville koste 4–15 credits, og
kontoen hadde 3,2 credits uten daglig påfyll.

**Årsak:** Å la AI tegne bevegelsen fra scratch gir en generisk, «kopiert» stil. Motion control trenger en
referansevideo, og dyre verktøy betales per sekund. Små klipp blir dyrere per sekund (minstepris).

**Løsning:**
1. Finn et klipp der figuren står alene. Lag kontaktark: `ffmpeg -i klipp.mp4 -vf "fps=0.5,scale=240:-1,tile=5x4" -frames:v 1 ark.png`.
2. Klipp ut biten: `ffmpeg -ss 21.5 -i ref.mp4 -an -c:v libx264 -crf 16 ut.mp4` (15 s).
3. Sjekk pris først: `higgsfield generate cost video_background_remover --video ut.mp4` (1 credit for 15 s).
   Kjør deretter `higgsfield generate create video_background_remover --video ut.mp4 --wait --json` og last ned `result_url`.
   Resultatet er en mp4 med **svart** bakgrunn, ikke alfakanal.
4. Gjør svart gjennomsiktig uten å spise de svarte omrissene: lysstyrke > 45 = kropp → `binary_fill_holes` →
   behold biter ≥ 25 % av største (fjerner rester) → `binary_dilation` 3 px (tar med det mørke omrisset) →
   gaussian 0.8 på kanten. Vanlig «chroma key på svart» spiser omrisset.
5. Felles høyde, fast bredde sentrert på føttene (median x av nederste 18 % av figuren), 256 px høyde, webp q82.
   Annenhver ramme (12,5 fps) holder fordi tegnefilmen er tegnet «på toere». Resultat: 194 rammer, 1,5 MB.
6. I appen: rammene ligger i `assets/` (ikke `res/drawable`, da får man 194 R-id-er). Dekodet blir det ~60 MB,
   så `RaveDancer.kt` dekoder bare ~16 rammer fremover i en bakgrunns-coroutine og viser forrige ramme hvis neste
   ikke er klar. Av/på-knapp «Koko» i Party (standard av).

**Resultat:** Figuren danser flytende, og den er laget for 1 credit.

**Prevention:**
- Sjekk alltid saldo (`higgsfield account status`) og pris (`generate cost`) før en kjøring.
- Vurder først et billigere verktøy som bare trenger én mp4 (background remover) før et dyrt motion control-verktøy.
- Ny git worktree mangler `local.properties` → «SDK location not found». Kopier den fra hovedmappa (gitignored).
- Higgsfield `sam_3_video` ga HTTP 500 på cost-sjekk. Ikke testet.
- Rettigheter: rammer fra en film fra 1933 i et offentlig repo er en gråsone. Vurder dette før publisering.

**🟢 Enkelt forklart:** I stedet for å be en AI tegne dansen på nytt, klipte vi ut den ekte dansen fra
filmen og fjernet bakgrunnen. Det ble billigere, og det ser mer ekte ut. Figuren er lagt inn som en
rekke bilder som spilles av etter hverandre, og bare en liten del lastes om gangen så appen ikke blir for stor i minnet.

### Rave web: ti nye innstillinger — fallgruver ved testing og CSS-variabler
**Dato:** 2026-11-19
**Kategori:** React / CSS / Testing
**Berørte filer:** `web/src/settings.ts`, `web/src/App.tsx` (HeroColumn, layoutKey, useShortcut), `web/src/party/visuals.ts`, `web/src/party/PartyLayers.tsx`, `web/src/styles.css`, `web/src/ui/useZone.ts`

**Problem:** Ti nye innstillinger i Rave-nettsiden (commits 03ed4f9..349d8b8) ga flere stille feil: blink-test viste ingen forskjell, tekststørrelse ble NaN, øktvalg ble lagret, og coveret bevegde seg selv om det bare skulle skjules.

**Årsak:**
1. Demoen (`/?demo&party`) spiller på 70 % volum, men strobe/flash starter først fra ~85 %. Testen målte derfor null forskjell.
2. `LyricsView` leser `--u` med `parseFloat`. `calc(...)` gir teksten «calc(…)» → NaN → stille fallback.
3. `process.env` finnes ikke i nettleseren. Init-scriptet i Playwright døde stille, og testen kjørte med standardinnstillinger.
4. «Ren visning» gikk via samme `update()` som andre innstillinger og ble lagret i localStorage.
5. `HeroColumn` forskyver coveret når knapper skjules, også i ren visning.
6. Stående stablet struktur passer ikke liggende Party-scene (knappesonen ~500 px ved u=2.2).
7. `.danger` ble overstyrt av `.text-button` (samme spesifisitet, senere regel vinner).

**Løsning:**
1. Tving motorverdier i testen: `Object.defineProperty(engine, 'strobe', { get, set() {}, configurable: true })` på `window.__raveParty`. Settet må være med, fordi motoren skriver til feltene i `tick`. En ren getter stopper tegnesløyfen.
2. Regn ut px i JS (`--u-lyrics: ${u*scale}px` på `.screen`) og bruk `.lyrics-body { --u: var(--u-lyrics) }`.
3. Send verdier inn som `arg` til `page.addInitScript(fn, arg)`. Les `process.env` i Node-delen.
4. Fjern `clean` før `setItem` (`const { clean: _c, ...saved } = next`), sett `clean = false` i `read()`, og behold egen verdi ved `storage`-event.
5. Frys forskyvningen med `useRef` så lenge ren visning er på.
6. Liggende Party-scene: tre kolonner (tittel | cover + tekstbånd | knapper). Chips får `white-space: nowrap`.
7. Bruk `.text-button.danger`.

**Forebygging:**
- Test visuelle effekter med tvungne motorverdier, ikke demo-lyd.
- CSS-variabler som JS leser skal være ferdige px-verdier, ikke `calc()`.
- Init-script-argumenter sendes fra Node, ikke leses i nettleseren.
- Øktvalg (som ren visning) lagres aldri.
- For alt som «bare skjuler»: mål posisjon før/etter. Coveret skal ikke bevege seg.
- Kjør overlapp-testen (`elementFromPoint`) for alle nye oppsett.

**🟢 Enkelt forklart:** Flere innstillinger så ut til å fungere, men testene var feil oppsatt, og noen effekter kom ikke fram før lyden var høy nok. Det viktigste er å tvinge verdiene i testen, lagre bare det brukeren må ha, og måle at ting faktisk står stille.

### Rave web: innstillingsarket ble for fullt — kort oversikt med undersider, som Timetracker
**Dato:** 2026-11-19
**Kategori:** React / UI
**Berørte filer:** `web/src/ui/Settings.tsx`, `web/src/styles.css`, `web/src/ui/useShortcut.ts`

**Problem:** Etter ti nye innstillinger ble innstillingsarket på Rave-nettsiden én lang side: Konto og enhet, Skjerm (10 rader), Tekst og bakgrunn, Party, Hurtigtaster og Tilbakestill. Det føltes for mye.

**Årsak:** Hver ny innstilling fikk en ny rad eller seksjon i samme ark. Det fantes ingen gruppering og ingen nivåer.

**Løsning:** Mønster hentet fra Timetracker (`EstimationSettingsDialog.tsx`, «Rolig oversikt» i `design.md`):
- Toppnivå er en kort, gruppert liste: grå ikonboks, tittel, nåverdi til høyre og ›. Rave: Konto og enhet, Skjerm, Utseende, Hurtigtaster, og Tilbakestill (rød, uten ›).
- Trykk bytter innholdet i samme ark (`section`-state), med «‹ Innstillinger» og ny tittel. Ark legges aldri oppå ark. Ingen «Lagre», fordi Rave lagrer med en gang.
- Fjernet overflødige valg: bryter for ren visning og «Fullskjerm – Slå på» (finnes allerede som knapp og tast). Små seksjoner er slått sammen (Party med én bryter ble «Utseende»).
- Ingen ikonbibliotek: inline Material-ikoner (Apache-2.0) som SVG-paths.

Fallgruver som måtte fikses:
1. Data oversikten viser (kontonavn fra `getMe()`) ble hentet inne i undersiden og fantes ikke på oversikten. Hentingen ble løftet til arket og sendt ned som prop.
2. Esc-lytteren på `window` må ha `section` i avhengighetene. Den skal ignorere Esc når fokus er i en `<select>`, ellers lukkes arket ved et uhell.
3. Når raden med fokus fjernes ved bytte av del, havner fokus på `body`. Arket fikk `tabIndex={-1}` og `focus({ preventScroll: true })` etter bytte, og `.sheet:focus { outline: none }`.
4. Globale `select`-stiler må bruke `--u`, ellers blir nedtrekkslistene bittesmå på store skjermer.

Verifisert med Playwright: alle 12 innstillinger endret fra sine undersider og lagret, navigering og Esc fungerer, og 87 knapper i arket ble sjekket i tre skjermstørrelser (ingen dekket, ingen sideveis rulling).

**Forebygging:**
- Når en innstillingsside passerer 6–8 rader eller får mer enn 3 seksjoner: bytt til oversikt med undersider.
- Spør «finnes valget allerede som knapp eller tast der det brukes?» før en ny innstilling legges til.

**🟢 Enkelt forklart:** Innstillingene var blitt som en lang kassalapp. Nå er det en kort meny. Trykker du på en linje, åpnes bare den delen du trenger, og du kommer tilbake med «‹ Innstillinger». Det er færre valg på første side, og ingenting blir borte.

### Rave web: avspillingsknappene på samme sted i alle oppsett — én bunnstripe med målt høyde
**Dato:** 2026-11-19
**Kategori:** React / UI
**Berørte filer:** `web/src/App.tsx`, `web/src/styles.css`, `web/src/lyrics/LyricsPanel.tsx`

**Problem:** Liggende oppsett føltes litt dårligere enn stående. Forrige/pause/neste lå et nytt sted i hvert oppsett (venstre kolonne, høyre kolonne, under tekst). Tekst/synk/Ren/Video lå i tekstpanelets fot i liggende, men i knappesonen i stående. Ønsket var samme sted nederst i alle oppsett, med litt mindre knapper.

**Årsak:** Hvert oppsett plasserte kontrollene selv. Det fantes ingen felles plass for det man bruker oftest.

**Løsning:**
- Én `.dock` nederst i alle oppsett, som direkte barn av `.screen`. Øverst visningsknappene (Tekst · synk · Ren · Video), under forrige/pause/neste (40u/52u).
- Liggende: én rad med «Spiller på …» | knapper (midt) | volum (`grid-template-columns: 1fr auto 1fr`). Stående og under 720 px: knappene på egen rad, enhet og volum under. Uten dette ble «Spiller på …» kuttet til «Spi…».
- Stripens høyde måles med ResizeObserver (`useDockHeight` som callback-ref) og settes som `--dock-h` på `.screen`. Den brukes i `padding-bottom` på `.stage` og i alle coverformlene. Da kan ingenting havne under stripen, uansett høyde.
- Gamle plasseringer fjernet: kontroller fra kolonnene og knappesonen, moduser fra tekstpanelets fot (`footer`-prop ryddet bort).
- `.screen.clean .dock { visibility: hidden }`. Plassen beholdes, så coveret flytter seg ikke.

Fallgruver:
1. Liggende kolonne med `margin-block: -40u` (plass til Party-ringen) stakk ned i stripen og dekket «Auto». Bruk negativ margin bare oppover (`margin-block: -40u 0`).
2. Liggende Party-scene: høyre kolonne med `align-content: safe center` startet øverst ved overløp og kolliderte med hjørneknappene. Gi kolonnen egen `padding-top` under hjørneknappene.
3. Når innholdet under coveret forsvant, ble coveret «glidet» 6 px fordi glidet bare var `row-gap`. Hopp over glidet når høyden er 0.
4. Lange chips (f.eks. «Neste · 2/5 · Apple Music») kan bryte raden og gjøre stripen høyere, slik at coveret krymper når video slås på. Hold chips korte.

Verifisert med overlapp-test (`elementFromPoint`) på 2040 knapper i 6 størrelser og alle oppsett. Eneste unntak: «Tidligere original» og bærbar liggende 1366×768 med Party, som krever rulling (testet).

**Forebygging:**
- Det man bruker oftest (avspilling) skal ha én fast plass i alle oppsett.
- Når et felles element ligger oppå eller utenfor layouten: mål høyden og reserver plassen med en CSS-variabel, ikke med faste tall.
- Kjør overlapp-testen for alle nye oppsett.

**🟢 Enkelt forklart:** Knappene for å spille av musikken lå flere steder, avhengig av hvordan skjermen var vendt. Nå ligger de på samme sted nederst i alle oppsett. Stripen måler seg selv, så coveret og teksten vet hvor mye plass som trengs og havner aldri under knappene.
