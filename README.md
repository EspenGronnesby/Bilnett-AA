# Bilnett

Android Auto-nettleser med Rave: musikkvisualisering i bilen.

> **Dette er en modifisert versjon av [AABrowser](https://github.com/kododake/AABrowser) av kododake, lisensiert under GPL-3.0. Endret av Espen Grønnesby fra november 2026.**

[![Android](https://img.shields.io/badge/Android-15%2B-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://www.android.com/)
[![Lisens](https://img.shields.io/badge/Lisens-GPLv3-blue.svg?style=for-the-badge)](https://www.gnu.org/licenses/gpl-3.0)

Bilnett krever Android 15 eller nyere.

---

## Rave og Party-modus

Rave er hovedfunksjonen i Bilnett. Det er en fullskjerm «nå spilles»-visning som følger musikken på telefonen.

Rave viser:

- cover og tittel på sangen som spilles
- sangtekst
- musikkvideo

**Party-modus** gjør Rave om til en lydvisualisering i Trap Nation- og Bass Boosted-stil:

- En lydspekter-ring rundt coveret som beveger seg med musikken.
- Overdrevne spikes og lys på tunge zaag- og rawstyle-drops.
- Den følger telefonens volum. Fra 70 % kommer det ekstra streker, flere partikler og risting. Ved 90-100 % tar ringen helt av.
- Strobe ved maks volum og tunge kick.
- Ripple-bølger kun på sterk og forvrengt bass.

Rave har eget ikon, slik at du finner den raskt.

Rave trenger to tilganger:

- **Mikrofon:** brukes til lydanalysen (Android Visualizer).
- **Varsler:** gir tilgang til å lese hva som spilles. Slå på «Bilnett Rave».

---

## Lag din egen Rave (nettsiden)

Rave finnes også som nettside for PC-skjermen. Du kan lage din egen kopi med ett trykk. Den er din: egen adresse, egen
Spotify-nøkkel og egen lagring. Ingen andre ser sangkartene dine, heller ikke serveren (de låses i nettleseren før de sendes).

Du trenger **Spotify Premium** og gratis kontoer på [GitHub](https://github.com) og [Vercel](https://vercel.com).
Knappen lager en kopi av koden i din GitHub. Kopien oppdateres ikke av seg selv når Bilnett endres.

1. **Spotify-nøkkel.** Gå til [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) → *Create app*.
   Velg *Web API*. Skriv `https://example.com/callback` som Redirect URI foreløpig (den byttes i steg 4). Kopier *Client ID*.
2. **Hemmelighet til delingen.** Minst 32 tilfeldige tegn. Lag den i passordbehandleren din, eller åpne
   [rave-espen.vercel.app/#hemmelighet](https://rave-espen.vercel.app/#hemmelighet) og trykk *Kopier* (den lages i nettleseren
   din og sendes ingen steder). Ta vare på den.
3. **Trykk knappen** og fyll inn de to verdiene:

   [![Deploy med Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FEspenGronnesby%2FBilnett-AA&root-directory=web&project-name=rave&repository-name=rave&env=VITE_SPOTIFY_CLIENT_ID,RAVE_SYNC_SECRET&envDescription=VITE_SPOTIFY_CLIENT_ID%20%3D%20Client%20ID%20fra%20Spotify.%20RAVE_SYNC_SECRET%20%3D%20hemmeligheten%20fra%20steg%202.&envLink=https%3A%2F%2Fgithub.com%2FEspenGronnesby%2FBilnett-AA%23lag-din-egen-rave-nettsiden&stores=%5B%7B%22type%22%3A%22blob%22%7D%5D)

   - `VITE_SPOTIFY_CLIENT_ID`: Client ID fra steg 1.
   - `RAVE_SYNC_SECRET`: hemmeligheten fra steg 2.
   - Lagringen (Blob) lages av seg selv.
4. **Spotify-adressen.** Når siden er ute (for eksempel `https://rave-abc.vercel.app`): gå tilbake til Spotify-appen →
   *Settings* → bytt Redirect URI til `https://rave-abc.vercel.app/callback`. Du trenger ikke legge ut siden på nytt.
5. **Start delingen.** Åpne siden din → ⚙️ → *Deling* → *Start deling på denne Rave* → lim inn hemmeligheten.
   Trykk så *Kopier administratorkode* og legg den i passordbehandleren. Med den kan du styre delingen fra en annen nettleser.
6. **Koble til flere enheter.** *Deling* → *Legg til enhet*. Skann QR-koden med mobilen, eller kopier lenken til en annen PC.
   Lenken virker i 15 minutter og bare én gang. På Android kan lenken åpne Rave-appen direkte.
   Mister du en enhet: trykk *Steng* ved den.

Spotify begrenser hvor mange som kan bruke én Spotify-nøkkel i utviklermodus (5 personer i 2026). Kopien passer for deg og husstanden din.
Gratisnivået hos Vercel holder godt for én person. Lisens: GPL-3.0, som resten av Bilnett.

---

## Nettleseren

Nettleseren kommer fra AABrowser og er laget for bilskjermer.

- **Material 3-utseende:** tilpasset bilskjermer, med myke animasjoner og ekte svart AMOLED-tema.
- **Video i fullskjerm:** støtter DRM-beskyttet video (Widevine L3). Ett trykk for fullskjerm.
- **Startside:** opptil 6 snarveier du kan sortere ved å dra, med lagrede ikoner og eget bakgrunnsbilde.
- **Faner:** åpne, bytt, lukk og gjenopprett flere faner.
- **Bilvennlig:** bytt mellom mobil- og skrivebordsvisning, skaler hele grensesnittet og administrer bokmerker.

---

## Endringer fra AABrowser

Endringer i Bilnett:

- Fartssperren i Rave er fjernet.
- Analytics til opprinnelig forfatters server er slått av. Bilnett sporer ingenting.
- Party-modus er ny.
- Rave har eget ikon.

Alt annet, som nettleseren, startsiden, fanene og Material 3-designet, kommer fra AABrowser og dets bidragsytere. Se [Takk til](#takk-til).

---

## Installer

Appfila ligger under [Releases](https://github.com/EspenGronnesby/Bilnett-AA/releases) (`rave.apk`). Den er laget for
Espens telefon og oppdaterer seg selv fra «Oppdater appen» i Rave-innstillingene. Android godtar bare oppdateringer signert
med samme nøkkel, så vil du ha din egen versjon (egen YouTube-nøkkel, egen server), bygger du appen selv.

Kort versjon, hvis du har gjort dette før (krever JDK 21, Android SDK og `adb`):

```bash
./gradlew assembleDebug
adb install -r app/build/renamedApks/debug/AABrowser-3.3_debug.apk
```

### Steg for steg: sett opp Bilnett i din egen bil

Følg stegene i rekkefølge. Det tar ca. 30–60 minutter første gang, mest fordi verktøyene må lastes ned.

#### Vil du heller la en AI gjøre jobben?

Har du en AI-agent som kan kjøre kommandoer på datamaskinen din (for eksempel Claude Code, Codex eller Cursor), kan du kopiere teksten under og lime den inn. Agenten laster ned det som trengs, bygger og installerer appen. Den sier fra når du må gjøre noe selv på telefonen eller i bilen.

<details>
<summary><b>📋 Klikk for å vise prompten (kopier alt i boksen)</b></summary>

```text
Hjelp meg å installere Bilnett (https://github.com/EspenGronnesby/Bilnett-AA) på Android-telefonen min,
slik at den kan brukes i bilen via Android Auto. Følg README-en i repoet, seksjonen
"Steg for steg: sett opp Bilnett i din egen bil", ett steg om gangen.

Slik vil jeg at du jobber:
- Forklar kort og enkelt hva du gjør og hvorfor, på norsk. Jeg er ikke utvikler.
- Finn ut selv hvilket operativsystem jeg har (Mac, Windows eller Linux), og bruk riktige kommandoer.
- Sjekk hva jeg allerede har installert før du installerer noe: git, JDK 21, Android SDK og adb.
- Spør meg FØR du installerer programmer eller endrer noe utenfor prosjektmappen.
  Foretrekk vanlige pakkebehandlere (Homebrew på Mac, winget på Windows, apt på Linux)
  eller Android Studio / Android command-line tools fra developer.android.com.
- Klon repoet til en mappe jeg godkjenner, og bygg med Gradle-wrapperen (assembleDebug).
  Hvis bygget klager på SDK-plassering, finn Android SDK og lag local.properties med sdk.dir.
  local.properties skal aldri sendes til GitHub.
- Når noe må gjøres på telefonen eller i bilen, stopp og gi meg en kort oppskrift.
  Vent til jeg sier at jeg er ferdig. Dette gjelder:
  slå på USB-feilsøking, godta "Tillat USB-feilsøking?", gi mikrofon- og varseltilgang til Bilnett Rave,
  og slå på "Ukjente kilder" i Android Auto sine utviklerinnstillinger.
- Sjekk at telefonen er koblet til med "adb devices", og installer APK-en med "adb install -r".
  Bekreft at svaret er "Success".
- Hvis noe feiler: vis feilmeldingen, forklar hva den betyr, og foreslå neste steg.
  Ikke prøv det samme om igjen og om igjen.
- Til slutt: gi meg en kort sjekkliste for å teste i bilen.
  Minn meg på å parkere før jeg tester Rave og nettleseren.
- Ikke endre appens kode, og ikke installer noe fra ukjente kilder.
```

</details>

**Du trenger**

- En Android-telefon med **Android 15 eller nyere**.
- En bil (eller bilradio) med **Android Auto**, med kabel eller trådløst.
- En datamaskin (Mac, Windows eller Linux) og en USB-kabel som kan overføre data.

**1. Slå på USB-feilsøking på telefonen**

1. Gå til **Innstillinger → Om telefonen** og trykk **7 ganger på «Build-nummer»**. Da får du «Utvikleralternativer».
2. Gå til **Innstillinger → System → Utvikleralternativer** og slå på **USB-feilsøking**.

**2. Installer verktøyene på datamaskinen**

Det enkleste er å installere **[Android Studio](https://developer.android.com/studio)**. Da får du JDK, Android SDK og `adb` på én gang.

- Har du Mac og Homebrew, holder det med: `brew install openjdk@21 android-platform-tools`. Du trenger også Android SDK, og den følger med Android Studio.

**3. Last ned koden**

```bash
git clone https://github.com/EspenGronnesby/Bilnett-AA.git
cd Bilnett-AA
```

Uten `git` kan du trykke **Code → Download ZIP** på GitHub og pakke ut mappen.

**4. Bygg appen**

- **Enklest:** Åpne mappen i Android Studio, vent til den er ferdig med å laste («Gradle sync»), og velg **Build → Build APK(s)**.
- **Fra terminalen:** Kjør `./gradlew assembleDebug` på Mac/Linux eller `gradlew.bat assembleDebug` på Windows.

Den ferdige appen havner her: `app/build/renamedApks/debug/AABrowser-3.3_debug.apk`

> Får du feilen «SDK location not found»? Åpne prosjektet én gang i Android Studio, så ordner den det automatisk.

**5. Installer på telefonen**

1. Koble telefonen til datamaskinen med USB-kabelen.
2. Kjør `adb devices`. Godta spørsmålet «Tillat USB-feilsøking?» på telefonen. Telefonen skal stå oppført som `device`.
3. Kjør:

   ```bash
   adb install -r app/build/renamedApks/debug/AABrowser-3.3_debug.apk
   ```

   Svaret skal være `Success`.

**6. Gi Rave tilgangene den trenger**

1. Åpne **Rave** på telefonen én gang.
2. Gi **mikrofon**-tilgang når den spør. Den brukes til å analysere lyden.
3. Gå til **Innstillinger → Varsler → Enhetstilgang til varsler** og slå på **Bilnett Rave**. Da kan Rave se hvilken sang som spilles.

**7. Slå på Ukjente kilder i Android Auto**

Android Auto viser bare apper fra Play Store, med mindre du slår på dette. Se [Slik slår du på Ukjente kilder i Android Auto](#slik-slår-du-på-ukjente-kilder-i-android-auto) under.

**8. Koble til bilen**

1. Koble telefonen til bilen og start Android Auto.
2. Åpne app-listen på bilskjermen. **Bilnett** (nettleseren) og **Rave** skal ligge der.
3. Start musikk (for eksempel i Spotify), åpne Rave og trykk på skjermen for å få frem knappene.

**9. Test med bilen parkert**

Kontroller at du ser hele sangtittelen, at tidslinjen reagerer på trykk, og at «Neste» viker når du henter frem knappene. Se [Sikkerhet i bilen](#sikkerhet-i-bilen).

**Oppdatere senere**

```bash
git pull
./gradlew assembleDebug
adb install -r app/build/renamedApks/debug/AABrowser-3.3_debug.apk
```

> Oppdateringen må bygges på **samme datamaskin** som første gang. Appen signeres med en nøkkel som ligger på den maskinen. Bytter du datamaskin, må du avinstallere Bilnett fra telefonen før du installerer på nytt.

### Slik slår du på Ukjente kilder i Android Auto

Appen er ikke installert fra Play Store, så du må låse opp utviklerinnstillingene i Android Auto.

1. **Åpne Android Auto-innstillinger:** Søk etter «Android Auto» i telefonens innstillinger.
2. **Lås opp utviklermodus:** Bla til bunnen og **trykk 10 ganger på «Versjon»**. Trykk **OK** i dialogen.
3. **Åpne utviklerinnstillinger:** Trykk på **trepunktsmenyen (⋮)** øverst til høyre, og velg **Utviklerinnstillinger**.
4. **Slå på Ukjente kilder:** Finn **Ukjente kilder** og slå den på.

---

## Sikkerhet i bilen

Bruk fullskjermvisningen i Rave og nettleseren bare når bilen er parkert. Bruk de vanlige mediekontrollene i Android Auto under kjøring. La posisjon og sikkerhetssperrer være på.

Bilnett har ingen egen fartssperre. Rave viser blant annet video, sangtekster og animerte lyseffekter. Selv om appen vises i bilens appmeny, er fullskjermvisningen ikke verifisert for bruk under kjøring. Se [Googles kvalitetskrav til bilapper](https://developer.android.com/docs/quality-guidelines/car-app-quality), særlig SA-1 og DD-3.

Bilnett leveres uten garanti, slik GPL-3.0 sier.

---

## Personvern

Bilnett sender ingen analytics.

Internett brukes bare til:

- nettsidene du selv åpner
- søk etter musikkvideo (iTunes Search)
- sangtekster

---

## Feilsøking

**Appen starter ikke?**
Prøv å åpne en annen navigasjonsapp enn Google Maps først, for eksempel **Waze**. Åpne deretter Bilnett.

**Rave eller nettleseren stopper når bilen kjører?**
Vent til bilen er parkert før du åpner appen igjen. Se [Sikkerhet i bilen](#sikkerhet-i-bilen).

**Bilnett vises ikke i bilen?**
Sjekk at **Ukjente kilder** fortsatt er slått på. Den kan bli slått av etter en oppdatering av Android Auto.

---

## Takk til

Bilnett bygger på [AABrowser](https://github.com/kododake/AABrowser) av [kododake](https://github.com/kododake). Uten det arbeidet fantes ikke Bilnett.

Takk også til bidragsytere i AABrowser:

- [Colin Crowther](https://github.com/cmacrowther): opprinnelig design
- [jigneshbhavani](https://github.com/jigneshbhavani): mikrofonstøtte
- [SaveEditors](https://github.com/SaveEditors): flere faner og opprinnelig startskjerm
- [gregorixG](https://github.com/gregorixG): håndtering av skrivebordsvisning (UA)
- [breakzplatform](https://github.com/breakzplatform): egendefinert UA

**Støtt originalutvikleren:**

- [Buy Me a Coffee](https://buymeacoffee.com/kododake)
- [GitHub Sponsors](https://github.com/sponsors/kododake)

---

## Lisens

GPL-3.0. Se [LICENSE](LICENSE).

### Min musikk i Rave

Android og web bruker Spotifys Web API. Registrer `http://127.0.0.1:5173/callback` i Spotify Dashboard i tillegg til den publiserte nettadressen. Android bruker [PKCE med lokal returadresse](https://developer.spotify.com/personal/documentation/web-api/concepts/redirect_uri) på telefonen og velger ledig port. Bygget leser den offentlige `VITE_SPOTIFY_CLIENT_ID` fra miljøet eller `web/.env.local`. Ingen klienthemmelighet skal inn i appen.

1. Åpne **Innstillinger → Min musikk** på telefonen. Første gang åpnes Spotify i nettleseren. Etter godkjenning lukker Rave innloggingsfanen etter tre sekunder. Trykk **Tilbake til Rave** for å gå rett tilbake, eller hvis nettleseren blir stående åpen. Hvis du avbrøt eller koblet fra, velger du **Koble til Spotify**. Bilskjermen bruker samme tilgang som telefonen. På web inkluderer nye innlogginger biblioteket. Har du en eldre innlogging, kan du gi den ekstra tilgangen én gang via **M**.
2. Start Spotify på ønsket enhet. Avspillingsstyring krever Premium. Android bruker den aktive Spotify-enheten. Web bruker den valgte spilleren.
3. Velg en liste eller åpne **Oppdag**. Trykk på en låt for å starte fra den raden i utvalget. Bruk **Spill hele listen** for å spille hele Spotify-listen.
4. For å koble fra på telefonen åpner du kontoknappen i Min musikk. Tilgangsnøklene oppbevares i appens private mappe uten sikkerhetskopiering.

«Favoritter» viser Spotifys rangering for omtrent fire uker, seks måneder eller ett år, og en egen fane for likte sanger. «Oppdag» bruker topplåter fra de siste fire ukene som grunnlag. Under «Sjangre» kan du bruke treff fra sjangersøk eller velge en egen liste. En valgt liste brukes som den er. Nye låter hentes med Spotifys årssøk, med sjangerfilter når du har valgt sjanger. Utvalget er midlertidig og endrer ingen lagrede spillelister.

[Spotify-eide lister](https://developer.spotify.com/personal/documentation/web-api/concepts/playlists) kan mangle tilgjengelig låtinnhold. Hvis en slik liste vises, kan du prøve avspillingsknappen direkte. Rave har ingen egen DJ-start.
