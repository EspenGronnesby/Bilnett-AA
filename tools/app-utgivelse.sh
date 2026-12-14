#!/bin/zsh
# Legger ut bilappen på GitHub Releases, så «Oppdater appen» på telefonen finner den (AppUpdater.kt).
# Bruk (fra prosjektroten, på main, alt committet og pushet):  tools/app-utgivelse.sh
# Utgivelsen heter app-<versionCode> (= antall commits) og har fila rave.apk. Appen sammenligner tallet med sitt eget.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=EspenGronnesby/Bilnett-AA

[[ "$(git branch --show-current)" == main ]] || { echo "❌ Ikke på main"; exit 1; }
[[ -z "$(git status --porcelain)" ]] || { echo "❌ Ucommittede endringer"; exit 1; }
git fetch -q espen main
[[ "$(git rev-parse HEAD)" == "$(git rev-parse espen/main)" ]] || { echo "❌ main er ikke pushet (eller ikke oppdatert)"; exit 1; }

export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew -q assembleDebug
APK=app/build/renamedApks/debug/AABrowser-3.3_debug.apk

SDK=$(grep '^sdk.dir=' local.properties | cut -d= -f2)
TOOLS=$(ls -d "$SDK"/build-tools/* | tail -1)
AAPT="$TOOLS/aapt2"

# Telefonen godtar bare en oppdatering signert med samme nøkkel (debug.keystore på Espens Mac).
CERT=3DD6039F3825683E1B773B367B9308E184482A34   # samme som ANDROID_CERT i web/api/youtube.ts
SIGNED=$("$TOOLS/apksigner" verify --print-certs "$APK" | sed -n 's/.*certificate SHA-1 digest: //p' | head -1 | tr 'a-f' 'A-F')
[[ "$SIGNED" == "$CERT" ]] || { echo "❌ Appfila er signert med en annen nøkkel ($SIGNED). Telefonen ville ikke tatt den."; exit 1; }

# Appfila blir offentlig: ingen Google-nøkler skal ligge i den (YouTube går via /api/youtube). Hele fila skannes.
UNZIPPED=$(mktemp)
unzip -p "$APK" > "$UNZIPPED" || { rm -f "$UNZIPPED"; echo "❌ Fikk ikke pakket ut appfila"; exit 1; }
if LC_ALL=C grep -aqE 'AIza[0-9A-Za-z_-]{35}' "$UNZIPPED"; then rm -f "$UNZIPPED"; echo "❌ Appfila inneholder en Google-nøkkel. Stopper."; exit 1; fi
rm -f "$UNZIPPED"
CODE=$("$AAPT" dump badging "$APK" | sed -n "s/.*versionCode='\([0-9]*\)'.*/\1/p" | head -1)
[[ "$CODE" == "$(git rev-list --count HEAD)" ]] || { echo "❌ versionCode $CODE passer ikke med commit-tallet"; exit 1; }
TAG="app-$CODE"
if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then echo "❌ $TAG finnes fra før (lag en ny commit først)"; exit 1; fi

DIR=$(mktemp -d); cp "$APK" "$DIR/rave.apk"
gh release create "$TAG" "$DIR/rave.apk" --repo "$REPO" --target "$(git rev-parse HEAD)" --latest \
  --title "Rave-appen $CODE" --notes "Bilappen (Android Auto), versjon $CODE. Installeres fra «Oppdater appen» i Rave-innstillingene. Fork av AABrowser av kododake, GPL-3.0."
rm -rf "$DIR"
echo "✅ $TAG lagt ut. Trykk «Oppdater appen» i Rave på telefonen."
