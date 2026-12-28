# Endringslogg

Bilnett er en modifisert versjon av [AABrowser](https://github.com/kododake/AABrowser) av kododake (GPL-3.0).
Endringer under er gjort i Bilnett fra november 2026.

## Bilnett 3.3 (309) — 28. desember 2026

- «Ord for ord», «Karaoke-fyll», «Én stor linje» og «Bass-puls» tilpasser skriftstørrelsen til plassen på bilskjermen. Lange linjer kan bruke mer enn tre rader. Når det blir trangt, skjules forhåndsvisningen av neste linje.
- «Karaoke-fyll» viser fremdriften med farge alene når teksten går over flere rader, så prikken ikke dekker ordene over. «Bass-puls» beholder gløden uten å riste teksten i bilen.

## Bilnett 3.3 (308) — 24. desember 2026

- Feil i «Min musikk» på web vises på norsk, også når innloggingen eller nettet svikter.
- Mangler Rave tilgang til biblioteket ditt, får du beskjed om å oppdatere tilgangen. På web er det en egen knapp for det.

## Bilnett 3.3 (307) — 24. desember 2026

- Festede spillelister vises øverst også når de ligger etter de 50 første i Spotify (Android og web).
- Når du velger musikk på bilskjermen, spiller den på telefonen selv om Rave på PC-en sist var aktiv enhet i Spotify. Finner ikke Spotify telefonen, får du beskjed om å starte Spotify der.

## Bilnett 3.3 (306) — 24. desember 2026

- I Standard på bilskjermen beholder coveret størrelsen og plasseringen når sangteksten overtar høyre kolonne. Tittel og artist vises mens teksten lastes, før første og etter siste tekstlinje og når teksten mangler.
- Avspillingsknappene og tidslinjen står i ro når teksten kommer. Lange titler tilpasser seg plassen over artistnavnet, og «Neste» får mer luft.
- «Neste» venter til de siste åtte sekundene i stedet for å sjekke posisjonen fem ganger i sekundet gjennom hele låten. Ved spoling eller endret avspillingshastighet beregnes starttidspunktet på nytt.
- Systemlyd sjekker at opptakstillatelsen fortsatt er gyldig før lydopptakeren opprettes.

## Bilnett 3.3 (305) — 18. desember 2026

- Når du velger en låt i en Spotify-spilleliste på Android eller web, fortsetter avspillingen i hele listen. Dette fungerer også for duplikater og låter på neste side.
- På Android beholder «Prøv igjen» plassen i listen ved nettfeil. Du kan også avbryte innloggingen hvis du har lukket nettleseren.
- En angret køflytting sendes ikke videre mens den venter på Spotify. Rave venter med å aktivere avspillingspilene til køen er oppdatert.
- På web gjenbruker samtidige Spotify-forespørsler fornyet tilgang. Forsinkede svar fra en eldre innlogging skal ikke logge deg ut.
- Hvis Spotify mangler tilgang til køen, kan du velge «Oppdater tilgang» under «Min musikk» → Spotify-konto på telefonen. Festede lister blir værende.
- Rave avbryter flyttingen hvis en sang ikke kan identifiseres entydig, eller hvis sangen eller køen endres mens du flytter.

- I «Kø» kan du holde på en sang og dra den dit du vil, slik som i Spotify. Rave sender den nye rekkefølgen til Spotify, og sangen som spilles fortsetter der den var. Etter en flytting spiller Spotify sangene som står i køen, men ikke resten av spillelisten. Hvis du var logget inn før, kan Spotify be om ny innlogging.
- Innstillinger har like store kort: Min musikk, Kø og historikk, Visning, Bilen og Analyse. Tekst stilles på skjermen. Party-innstillingene ligger under Visning → Party-scene. Delene i Visning og Party-scene er lukket til du åpner dem.
- Analyse åpnes i fullskjerm. Der ser du AI-en live og kan rette sangdeler, sjanger og effekter for hele sangen. Party-visningen vises uten analysepanel.
- Under Analyse → Effekter kan du prøve «Systemlyd», som lar Party høre lyden fra telefonen direkte. Spotify gir foreløpig bare stillhet, så den er av som standard.
- Vi tester nye «trommeører» for kick, snare, hi-hat og bass på lydklipp. Appen bruker fortsatt den eksisterende detektoren.

- Etter vellykket Spotify-innlogging på Android kan du trykke «Tilbake til Rave» med én gang eller vente tre sekunder på automatisk retur til «Min musikk». Begge lukker innloggingsfanen uten å åpne Androids appvelger. Ved avbrutt eller mislykket innlogging får du en lenke tilbake.

- «Min musikk» åpner Spotify-biblioteket fra bilskjermen, mobilen eller M på web. Finn topplåter og likte sanger, fest spillelister, åpne nylig spilte låter eller søk etter låter, album og artister. Bilskjermen viser siste søk fra telefonen.
- «Oppdag» blander topplåter eller en valgt liste med utgivelser fra inneværende år. «Sjangre» avgrenser søket til én sjanger. Android og web bruker samme Kotlin-kode for rekkefølge, andeler og duplikater.
- På Android har «Min musikk» og «Kø og historikk» fått store kort øverst i Innstillinger. Første gang du åpner «Min musikk» på telefonen, ber Spotify om tilgang i nettleseren. Bilen bruker samme tilgang.
- På web ber Rave om avspilling og bibliotek i én innlogging. Eldre økter kan fortsatt brukes til avspilling uten å gi bibliotektilgang.

- Standard på bilskjermen sentrerer cover og sanginformasjon når knappene og tekstpanelet er skjult. Klokken og innstillingene får plass når de trenger det.
- «Kø og historikk» åpnes fra Innstillinger eller «Neste». Du kan bytte sang direkte når avspilleren støtter det. I Party-historikken velger du sjanger for neste avspilling eller går tilbake til Auto.
- På web åpner Q avspillingskøen. Historikken husker opptil 50 unike spor i økten, og plussknappen legger en sang i køen.

## Bilnett 3.3 (294) — 17. desember 2026

- På bilskjermen viser «Myk rulling» skarpere nabolinjer og tilpasser skriftstørrelsen til plassen. Etter lange spolehopp sentreres sanglinjen ut fra målt høyde, også på pause.
- Android finner riktig sanglinje med binærsøk. Linjevis tekst slipper å tegnes på nytt for hvert tidssteg, mens ord og karaoke følger avspillingen fortløpende.
- Rave frigjør lydvisualiseringen når avspillingen pauses. Hvis en mikrofon kobles fra, stopper appen lesingen og venter før den prøver igjen.

## Bilnett 3.3 (293) — 17. desember 2026

### Endret
- Standard på bilskjerm gir coveret egen plass også med sangtekst. Spoling har minst 48 dp trykkhøyde, og «Neste» tilpasser seg bredden i høyre kolonne når knappene er skjult.
- Android deler Deezer-oppslaget mellom sjanger og tekst. Pause stopper mikrofonen og lar Party-effektene roe seg før bildeoppdateringene stanser.
- Android og web hopper over videosøk når video er av. På web har små skjermer større knapper, og sangtekster som skifter linjevis oppdateres sjeldnere enn karaoke.
- På brede bilskjermer viser Standard uten sangtekst cover og avspilling side om side. Party-scene gir lange titler flere linjer, og visningsmenyen samler de fire modusene på én rad der det er plass.
- Rave på Android beregner bakgrunn og farger for nytt cover i bakgrunnen. Party bruker samme avspillingsposisjon gjennom hele bildet.
- Tidslinjen har større trykkflate og oppgir spilletid til skjermlesere. Den slutter å oppdatere seg periodisk ved pause og når visningen er skjult.
- Rave på web laster innstillinger og AI-trener ved behov. Tilbake og Ferdig forblir synlige når du ruller i innstillingene.
- Nettleseren hopper over lagring av faneøkten når adressen og tittelen er uendret.

### Rettet
- Rave PC går tilbake til fjernstyring når Spotify-spilleren mister forbindelsen. Den prøver igjen når nettet kommer tilbake. Sene svar fra den gamle spilleren ignoreres.
- Web fortsetter å hente avspillingsstatus etter tidsavbrudd og ugyldige svar, respekterer ventetid ved for mange kall og oppdaterer sanglinjen ved spoling på pause.
- Android regner ikke lenger tiden siden omstart som avspillingstid når Spotify mangler tidsstempel. Ved feil i videoprosessen kan Rave gå videre uten å forkaste klippet permanent.
- Rave gir sangtittel og artist plass før coveret i bilens tekstvisning. «Neste» viker mens avspillingsknappene er synlige i bilen.
- Når en sang mangler tekst, forsvinner det tomme feltet i bilens liggende visning og på web. Tekstvalget beholdes til neste sang.
- Låter med samme navn skilles ved teksthenting. På web stopper tekstanimasjonen ved pause og nedtellingen for neste sang når fanen skjules.
- Tidslinjen slipper spolemålet etter tre sekunder også når avspillingen er satt på pause og Spotify ikke bekrefter hoppet.
- Enhetslisten skiller mellom en tom liste og tilkoblingsfeil. Hvis Spotify avviser et bytte til en annen enhet, vises en feilmelding.
- Nettleseren avslutter talegjenkjenning når den erstatter en fane med en ny økt. Oppsettseditoren går tilbake til Visning hvis nettprosessen stopper.

## Bilnett — 2026-11

### Lagt til
- Rave: fullskjerm «nå spilles» med cover, sangtekst og musikkvideo.
- Party-modus: lydspekter-ring rundt coveret i Trap Nation-/Bass Boosted-stil.
- Gjenkjenning av tung og distortert bass (zaag-/rawstyle-drops) med overdrevne spikes og lys på frekvenstoppene.
- Samspill med telefonens volum: rolig på lavt volum, ekstra strek, flere partikler og risting fra 70 %, ringen «tar av» ved 90–100 %.
- Strobe-blink ved maks volum og tunge kick.
- Ripple-bølger over hele skjermen, kun på sterk og distortert bass.
- Eget ikon for Rave.

### Endret
- Fartssperren i Rave («Parker bilen …») er fjernet. Rave leser ikke lenger GPS-hastighet.

### Fjernet
- Analytics-sporing til opprinnelig forfatters server (Umami). Bilnett sender ingen statistikk.

## Fra AABrowser (upstream, før Bilnett)
- Added new User Agent profiles (Firefox, Edge, Samsung Internet).
- Added a Custom User Agent profile with user-defined string.
