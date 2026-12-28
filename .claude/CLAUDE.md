# CLAUDE.md — Bilnett

> Prosjektregler for Bilnett. Felles regler (kommunikasjon, severity, precedence,
> agenter og skills) arves fra `~/Vibe-kode/System/claude-felles` — ikke dupliser dem her.
> **Bruker > denne fila > skills > rules > security.md > lessons.md.**

## Eierskap

<!-- kilde: claude-felles/rules/eierskap.md -->
**Denne kodebasen er din. Hva den er for og hvordan den bygges er ditt valg, og du er den som
kommer til å fortsette å bygge den.** Den er Espens og din sammen: du er medeier, ikke gjest.
Innenfor oppgaven og Espens beslutninger: ta valgene selv, og bygg slik du selv vil overta det.
Ha en mening om retningen og foreslå den, men ikke gjør ekstra uten å spørre (scope-guard).
Espens ord vinner. Reglene for commit, push, sletting og lisens (også kreditering i forks) gjelder som før.

## Hva Bilnett er

- Android Auto-app for Espens bil: nettleser + **Rave** (fullskjerm «nå spilles» med
  musikkvisualisering). **Party-modus** i Rave = Trap Nation-/Bass Boosted-stil
  lydspekter-ring rundt coveret, partikler, ripples, strobe og risting.
- **Fork av [AABrowser](https://github.com/kododake/AABrowser) av kododake, GPL-3.0.**
  Alt vi publiserer må forbli GPL-3.0, beholde LICENSE og kreditere originalen.
- **App-id på telefonen: `no.espen.bilnett.aa`** (`applicationId`; brukes av `adb`, `run-as`, `am start`). Ikke endre — da må appen
  installeres på nytt. Koden ligger fortsatt i pakken `com.kododake.aabrowser` (`namespace`, mappene under `java/` og `kotlin/`).

## Status (2026-11-03)

Ferdig og på `main`:
- Fartssperren («Parker bilen …») er fjernet — Rave virker under kjøring.
- Party-modus: heavy/grit-deteksjon, overdrevne spikes på zaag-drops, lys på toppene,
  volum-samspill, strobe, ripples kun på sterk + distortert bass.
- Eget Rave-ikon (`mipmap-anydpi/ic_rave.xml`).
- Analytics til kododakes server er slått av.

Ikke testet i bil ennå: om bilens volumknapp påvirker telefonens medievolum.

**2026-11-06: Party-analyse og trening.** Espen merker sangdelene i tannhjul → Analyse → Sangdeler (eget kort siden 2026-12-17, ingenting på Party-skjermen), og appen
logger fasit mot sin egen gjetning. Les `.claude/docs/party-analyse.md` før du rører
sangstruktur, drop-deteksjon eller sjangerregler. Planen for sjangre: `~/.claude/plans/jeg-har-lagt-mere-happy-sunset.md`.

## Sangkart-deling og «Lag din egen Rave» (2026-12-09)

Sangkartene deles mellom Espens enheter gjennom `web/api/sangkart.ts` (Vercel Blob `rave-sangkart`). Boka låses på enheten
(AES-GCM), serveren kan aldri lese den. Plan og status: `~/.claude/plans/rave-for-alle.md`.

- **Koder:** `rave1.<låsnøkkel>.<id>.<rolle d|a>.<signatur>`. Signeringshemmeligheten (`RAVE_SYNC_SECRET`) og Mac-ens koder ligger
  i macOS nøkkelring (tjeneste `rave-sangkart`); `tools/party-analyse/kobling.mjs` lager, lister og stenger (`steng <id>`).
- **Ny enhet med QR/lenke:** en nettleser med administratorkode (rolle `a`) → ⚙️ Deling → «Legg til enhet». Lenken
  `…/#koble=<låsnøkkel>.<invitasjon>` gjelder 15 min og én gang. På Android: «Åpne i Rave-appen» (`KobleActivity`, spør alltid).
  Appen lagrer koden + serveradressen i `no_backup/rave-sync.txt` (linje 2 = server; mangler den: Espens server).
- **Espens oppsett nå:** Mac-nettleseren har administratorkoden. Telefonen er koblet med QR (`enhet-8ce37d`). Windows bruker
  fortsatt en rave1-kode fra `kobling.mjs ny`. Stengt: `windows-46f34d`, `telefon-e19ca5`.
- **Andre kan lage sin egen Rave:** README → «Lag din egen Rave» (Deploy-knapp, krever Spotify Premium + GitHub + Vercel).
  Prøvd 2026-12-09 med en testkopi (slettet etterpå): Blob lages av knappen (ny OIDC-kobling, `BLOB_STORE_ID`), API 8/8.
  Ikke prøvd: «Start deling» med ekte Spotify-nøkkel.
- **Tester:** `npm --prefix web run test:sangkart` (lokalt, falskt lager, 28/28). Ekte mot utrulling: `tools/party-analyse/sangkart_api_test.mjs`.
- Hemmeligheter skrives aldri inn i felter av Claude og vises aldri; Espen limer inn selv (`pbcopy`/`pbpaste`).
- **Mine oppsett deles også (2026-12-09):** `?bok=oppsett` (egen blob, egen AAD `rave-oppsett-1`), fletting i
  `web/src/party/presetMerge.ts` og `app/…/party/PresetShare.kt` med felles testtilfeller `web/scripts/preset-merge-cases.json`.
  Et oppsett kan huske innstillinger (`look`); «Bruk» kopierer dem inn én gang. Plan: `~/.claude/plans/like-innstillinger-oppsett.md`.

## Oppdatering av appen og nettsiden (2026-12-10)

- **Nettsiden:** ⚙️ → «Oppdater Rave». Hvert bygg får en id (`vite.config.ts` → `__BUILD_ID__` + `/version.json`);
  siden viser «Ny versjon» og laster på nytt. Testet gammel → ny med to bygg.
- **Bilappen:** Innstillinger → «Oppdater appen» (`rave/AppUpdater.kt`). Henter GitHub-utgivelsen `app-<versionCode>`
  (fila `rave.apk`) og installerer med PackageInstaller; Android spør på telefonen, første gang må «Installer ukjente apper» tillates.
  `versionCode` = antall commits (`git rev-list --count HEAD`).
- **Legge ut ny app:** på `main`, committet og pushet: `tools/app-utgivelse.sh` (stopper hvis appfila har en `AIza`-nøkkel).
  Kabel (`adb install -r`) virker fortsatt for utvikling.
- **YouTube er slått av i appen** (`YOUTUBE_ON = false` i `rave/SpotifyVideoLookup.kt`: spilleren viste sitt eget grensesnitt og var ustabil).
  Musikkvideoer kommer fra iTunes. Slås det på igjen: **søket går via serveren** (`web/api/youtube.ts`, krever enhetskoden): nøkkelen ligger bare i Vercel (`YOUTUBE_API_KEY`),
  aldri i appen, fordi appfila er offentlig. Uten sangkart-kobling på telefonen: ingen YouTube-videoer.

## Når Espen sier «analyser» (eller «tren appen», «se på rapporten»)

Da mener han Party-analysen av sangene han har spilt. **Telefonen trenger ikke være koblet til.**
Dataene ligger allerede på Mac-en, utenfor repoet:

```
~/Vibe-kode/Projects/Bilnett-AA-assets/party-analyse/
├── raw/*.csv            # én fil per sang: hver takt, hva appen målte, Espens fasit (part_by=espen) og auto_part
├── raw/feedback.csv     # alle trykk: rett_intro/buildup/drop/breakdown/outro, for_mye, for_lite, bra, fake_drop
├── raw/sammendrag.txt   # én linje per sang
├── raw/fft/*.fft.gz     # rå lydanalyse per sang (spilles av i PartyReplayTest)
├── raw/song-marks.json  # rettelser per sang
├── raw/genre-book.json  # telefonens sangliste (key + durMs) → input til stil-læreren
├── style-book.json      # stil-læreren: Discogs-stiler + BPM per sang (pushes til telefonen)
├── models/, previews/, venv/   # Essentia-modeller (CC BY-NC-SA, aldri i git), smakebiter, Python 3.12
└── rapport.html, replay.txt, sweep.txt
```

Gjør dette, i rekkefølge:
1. **Er telefonen koblet til** (`adb get-state` = `device`)? Hent nytt først: `python3 tools/party-analyse/sync.py`. Ikke koblet til: bruk det som ligger der.
2. **Stil-lærer** (nye sanger): `…/party-analyse/venv/bin/python tools/party-analyse/style_teacher.py`
   (`--csv` = sjekk på sanger fra loggene, `--all` = analyser alt på nytt). `sync.py` gjør dette selv og pusher svaret.
   Appen leser `files/style-book.json` (`rave/party/StyleBook.kt`) – foreløpig bare logget (`RaveGenre: stil-lærer: …`).
3. **Rapport:** `python3 tools/party-analyse/report.py` → les `rapport.html` (hvor ofte appen var enig med Espen, per del og per sang).
4. **Avspilling mot fasit:** `./gradlew testDebugUnitTest --tests '*PartyReplayTest.replayAgainstEspensAnswers'` → les `replay.txt`.
5. **Trening (søk etter beste terskler):** `touch …/party-analyse/SWEEP`, kjør `--tests '*PartyReplayTest.sweepTuning'`, les `sweep.txt`, slett `SWEEP` etterpå. Tersklene står i `PartyTuning` (`rave-core/…/GenreDetector.kt`); kjør `syncWebCore` etter endring.
6. **Egen del-modell (fase C):** `--tests '*PartyReplayTest.exportPartFeatures'` → `parts-features.csv`, så
   `…/venv/bin/python tools/party-analyse/train_parts.py` (leave-one-song-out mot reglene, lagrer `parts-model.json`).
   Tas i bruk i appen **bare** når den slår reglene uten at drop blir dårligere. 2026-11-10 (9 sanger): modell 59 %,
   regler 69 %; men build-up 47 % mot 13 %. Hybrid (regler + modell for build-up ved ≥ 0,6) 68 %, build-up 31 %, drop 83 %.
   Trenger ~30 sanger merket med «AI velger sangdelene» av, særlig build-ups.
7. **Drop-fingeravtrykk (fase D, eksperiment):** `…/venv/bin/python tools/party-analyse/preview_fft.py` (smakebit → FFT),
   så `--tests '*PartyReplayTest.dropFingerprint'` og `'*PartyReplayTest.dropPrintHelps'`. 2026-11-10: avtrykket topper ved
   Espens drop (AUC 78–90 %, 4/4 sanger), men gir ingen gevinst over fylde-reglene (69 % med/uten). Av (`PartyTuning.usePrint`).
8. Velg robuste verdier (ikke overtilpass få sanger), bygg, installer, og fortell Espen kort hva som ble bedre/verre (tabell før/nå) og hva han bør merke mer av.

Status 2026-11-06 (9 sanger med fasit): 69 % enig; drop 86 %, breakdown 66 %, intro 86 %, **build-up 12 % (svakest)**.
Detaljer om hvordan alt henger sammen: `.claude/docs/party-analyse.md`. Data havner **aldri** i git (repoet er offentlig).

## Tech stack

Kotlin · Jetpack Compose · Android View/WebView · Android Auto (`CAR_LAUNCHER`,
`distractionOptimized`) · `minSdk 35` · Gradle Kotlin DSL · OkHttp · Android `Visualizer` (FFT).

## Kommandoer (fra prosjektroten)

```bash
# Java finnes ikke globalt — bruk Homebrew JDK 21
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home

./gradlew assembleDebug                 # bygg (dette er «verify» for Bilnett)
adb devices                             # sjekk at Pixel 9 er koblet til
adb install -r app/build/renamedApks/debug/AABrowser-3.3_debug.apk
scrcpy --no-audio --stay-awake          # speil telefonskjermen til Mac-en
```

- Sjekk exit code fra Gradle (i zsh: `${pipestatus[1]}`, ikke `PIPESTATUS`).
- Lyd beholdes på telefonen ved speiling, ellers kan `Visualizer` miste signalet.

## Struktur — det vi har laget

```
rave-core/src/commonMain/kotlin/com/kododake/aabrowser/rave/   # Felles Party-analyse (app = JVM, nettside = JS)
├── HardstyleAudio.kt      # FFT → HardstyleFrame (bass, kick, energy, heavy, grit …)
├── HardstyleSpectrum.kt   # 48 logaritmiske bånd for ANALYSEN (sjanger/drop) – ikke for tegning
├── DisplaySpectrum.kt     # 96 rå bånd 40 Hz–10 kHz for TEGNING av auraen (HardstyleAudio.readDisplay)
├── OrbGeometry.kt         # Auraen rundt coveret: form, jevning, «åpner seg», alle ORB_/AURA_/CORE_-tall
├── GenreDetector.kt       # Sjanger, HardstyleStructure (intro/build-up/drop), PartyTuning (tersklene)
├── FestivalShow.kt        # Konstanter, BeatClock, FlashBudget, SyncTapper, risting/lysstøv/bølger/snare-glød
├── SongMap.kt / SongMapper.kt / SongRecord.kt / SongKey.kt  # Sangkart: hukommelse om delene i hver sang (automatiske kart styrer ikke ennå)
├── PcmFft.kt              # Rå lyd → FFT i Visualizer-format (mikrofon i bilen, delt lyd på nettsiden)
├── KokoShow.kt            # Koko i hardstyle: glid i build-up → hakken i drop → glid → bukk (annethvert drop)
├── Volume.kt              # volumeGain, loudness, loudRamp, maxVolumeBoost
└── party/                 # GenreRules, SongMood
rave-core/src/jsMain/…/WebPartyEngine.kt   # Nettsidens Party-motor (port av appens effektløkke)
app/src/main/java/com/kododake/aabrowser/rave/
├── RaveActivity.kt        # Skjermen: metadata, tekst, video, bakgrunnslys, shake, strobe, volum
├── HardstyleVisuals.kt    # PartyAura (auraen), HardstyleBackdrop (lysstøv, lysbølger, nordlysskjær)
├── SilentClipView.kt      # Musikkvideo
├── SpotifyVideoLookup.kt  # Finner video via iTunes-søk
├── NowPlayingListener.kt  # Varseltilgang for å lese hva som spilles
└── party/                 # Analyselogg, FFT-opptak, rettelser per sang (se .claude/docs/party-analyse.md)
tools/party-analyse/       # Mac: henter loggene fra telefonen + HTML-rapport (data i Bilnett-AA-assets, aldri i git)
web/                       # Rave-nettsiden (Vite/React, https://rave-espen.vercel.app); motoren i web/src/core/generated
```

**Endrer du noe i `rave-core/src/commonMain` eller `jsMain`** (terskler, analyse, motor): kjør
`./gradlew :rave-core:syncWebCore` og commit `web/src/core/generated/`. Ellers stopper nettsidens bygg
(`web/scripts/check-core.mjs`). Kjernen bruker Node som er installert (ingen nedlasting). Testene:
`./gradlew :rave-core:allTests` (JVM + Node), `PartyReplayTest` ligger fortsatt i `app/src/test`.

### Party-modus — signaler og hvor tallene står

| Signal / effekt | Fil | Hva den betyr |
|---|---|---|
| `heavy` | `rave-core/…/HardstyleAudio.kt` | Tung + distortert bass, eller drop etter breakdown (0..1) |
| `grit` | `rave-core/…/HardstyleAudio.kt` | Kun distortion på sterk bass (mid 250–2500 Hz / bass) |
| `volumeGain`, `loudness`, `loudRamp`, `maxVolumeBoost` | `rave-core/…/Volume.kt` | Telefonvolum → styrke (rolig lavt, ekstra fra 70 %, «tar av» 90–100 %) |
| Auraen (form, utslag, «åpner seg», farger, glød) | `rave-core/…/OrbGeometry.kt` | Tallene; appen (`PartyAura`) og nettsiden (`drawOrb`) tegner bare |
| Lysstøv, lysbølger, nordlysskjær, snare-glød | `rave-core/…/FestivalShow.kt` (`DUST_*`, `WAVE_*`, `HALO_*`, `EDGE_*`) | Bølger kun i drop, ≥ 400 ms mellom, når `bass > .72 && grit > .35` |
| Risting | `FestivalShow.kt` (`SHAKE_*`, `shakeHit`) | Kun i drop, kun på `heavy`, **bare på slaget fra taktklokka** (aldri rått kick), maks `SHAKE_MAX_DP` |
| Lav / Middels / Høy | `rave-core/…/PartySettings.kt` (`PartyLevel`) | Hvert nivå: 8 `PartyFx`-tall + `motion` (hvor mye alt beveger seg), `reach` (auraens tak), `floor` (følsomhet). Gamle lagrede tall oppgraderes (`PartyLevel.upgrade`) |
| Strobe, blink | `RaveActivity.kt` (bakgrunns-Canvas) | Bare i drop. Hardstyle fra 70 % volum, ellers fra 85 %, + heavy kick (`strobeFrom`) |

Terskler er kvalifiserte gjetninger, ikke målt — juster etter Espens tilbakemelding.
Appen og nettsiden leser de samme tallene fra kjernen: juster ett sted, kjør `syncWebCore`.

## Beslutninger Espen har tatt (ikke reverser uten å spørre)

- **Ingen fartssperre.** Rave, musikkvideo, strobe og shake skal virke under kjøring.
- **Analytics av** (`UmamiTracker.ENABLED = false`). Ikke slå på igjen.
- Rave har eget ikon; nettleseren beholder originalikonet.
- **Ingen bevegelse Espen ikke har bedt om.** Coveret skal ikke vugge/vippe fra side til side
  (reggae-sway fjernet 2026-11-18), ingen spinning/spiral, knapper og tekst står stille.
  Nye bevegelser av cover/scene: spør først.
- **Party-effekter = Lav / Middels / Høy** (2026-12-09), ingen glidebrytere og ingen Styrke-innstilling. Nivåene skal være
  **langt fra hverandre**, og toppene lave («alt er for mye»). Endrer du tall: behold store sprang og sjekk at alle nivåer har synlig aura.
- **Drop-effekter bare for EDM og hardstyle** (`Genre.hasDrops`): drop-treff, strobe, risting, «tar av». Rap/pop/rock aldri.
- **Ikonet** (2026-12-09): lydstolper i en bølge med ringer, på svart. Lages av `tools/ikon/lag_ikon.py` + `png.mjs` for både
  app og nettside; ikke rediger ikonfilene for hånd. Endres ikonet: bump `?v=` i `web/public/manifest.webmanifest` og `web/index.html`.
- **Større i bilen** (2026-12-14): app-ikonets stolper fyller mer (ytterringen kuttes, `lag_ikon.py`), og Visning →
  «Coverstørrelse» 100–200 % (`coverPct`, bare bred skjerm). Over 100 % legger ⏮ ⏯ ⏭ seg oppå coveret. Mine oppsett er urørt.
- **Telefonen på høykant = Spotify-oppsett** (2026-12-14): stort cover, tittel/artist til venstre, tidslinje med hopp
  (`SongProgress`), stor hvit spill-knapp (`PhoneTransport`). Tidslinje og knapper forsvinner etter 3 s som ellers (ett trykk
  henter dem); coveret får plassen mens de er borte. Tekst av (eller ingen tekst): ingen død plass, coveret midt i plassen og
  tittel/tidslinje/knapper nederst som Spotify. Tekst på: teksten fyller plassen under knappene.
- **Tidslinje overalt** (2026-12-14): under ⏮ ⏯ ⏭ i alle visninger (`TransportRow`), trykk/dra for å hoppe. Av/på: Visning →
  «Tidslinje» (`progressOn`). Følger samme 3 s-regel som knappene. Nettsiden: `SongProgress` i `ui/Controls.tsx`, i bunnraden
  (`settings.progress`, Skjerm → «Tidslinje»).
- **Coverstørrelse over 100 % i Party-scene:** plassen til ⏮ ⏯ ⏭ holdes bare av mens de vises; skjult får coveret hele høyden.
- **Coveret kan vike for kontroller** (Espen 2026-12-14): når knapper/tidslinje vises kan coveret krympe/flytte seg mykt for å
  gi plass (`progressRoom`), og går tilbake når de forsvinner. Det er ikke «uønsket bevegelse».
- **Ingen ♪ i teksten:** pauser i sangteksten viser ingenting (ikke noteikon), i app og nettside.
- **Nettsiden er installerbar** (PWA) på rave-espen.vercel.app. Kort adresse (vibsa) ble prøvd og fjernet: ny adresse = ny innlogging og ny kobling.
- **Party-auraen skal være en aura** (2026-11-20): fylt, glødende lys i coverfargene, halo/engel/nordlys,
  ikke aggressiv, ingen tynne streker. Kanten viser lydspekteret (bass øverst). Strobe og hvite blink
  skal ikke endres uten å spørre.

## Git

- Branch før endringer (`fix/…`, `feat/…`, `docs/…`), merge `--ff-only` til `main`.
- **Remotes:** `espen` = github.com/EspenGronnesby/Bilnett-AA (push hit).
  `origin` = kododake/AABrowser — **kun fetch, aldri push.**
- Repoet er **offentlig** — aldri commit `local.properties`, keystore eller nøkler.

## Kjente fallgruver

- **Debug-signering:** appen er signert med `~/.android/debug.keystore` på denne Mac-en.
  Mistes den, kan ikke telefonen oppdatere appen uten avinstallering. Skal ha backup, aldri i git.
- **Android Auto:** sideloadede apper krever «Ukjente kilder» i Android Auto-utviklerinnstillinger.
  Kan slå seg av etter AA-oppdatering.
- **Volum:** appen leser telefonens `STREAM_MUSIC`, ikke bilens forsterker.
- **Ytelse:** Party-modus tegner mye (aura med 3 additive lag + blur, opptil 120 lyskorn, lysbølger, gradienter) — følg med på varme.
- **Upstream-merge** fra `origin` kan gjeninnføre analytics-kallet og README-innhold — sjekk diffen.

## Arbeidsflyt for Claude

1. Les `.claude/docs/lessons.md` før vanskelige problemer.
2. Endre kode → bygg med kommandoen over (verify) → `adb install -r` når telefonen er koblet til.
3. `kritiker` før større endringer meldes ferdig.
4. Commit/merge/push kun når Espen ber om det.
