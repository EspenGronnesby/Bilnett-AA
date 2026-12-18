#!/usr/bin/env python3
"""
Bilnett Party-analyse: henter loggene fra telefonen når den er koblet til, og lager rapporten.

Kjøres hvert minutt av macOS (LaunchAgent, se install.sh). Gjør ingenting når telefonen ikke er
koblet til. Henter bare filer som er nye eller har endret størrelse.

Dataene havner i ~/Vibe-kode/Projects/Bilnett-AA-assets/party-analyse/ (aldri i git-repoet,
det er offentlig og loggene inneholder sangtitler).

Kjør for hånd:  python3 tools/party-analyse/sync.py [--open]
"""
import fcntl
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import time

ADB = "/opt/homebrew/bin/adb"
PKG = "no.espen.bilnett.aa"
DATA = os.path.expanduser("~/Vibe-kode/Projects/Bilnett-AA-assets/party-analyse")
RAW = os.path.join(DATA, "raw")
STATE = os.path.join(DATA, "state.json")
REMOTE_DIRS = ["files/rave-analyse", "files/rave-analyse/fft", "files/rave-analyse/pcm"]
REMOTE_FILES = ["files/song-marks.json", "files/genre-book.json", "files/song-records.txt"]
VENV_PY = os.path.join(DATA, "venv", "bin", "python")
# Sangkart: notatboka på Mac-en (telefon + nettside flettet). Legges på telefonen som en EGEN fil som appen fletter inn.
RECORDS = os.path.join(DATA, "song-records.txt")
# Kart fra Espens merker i opptakene (PartyReplayTest.buildSongMaps).
MAPS = os.path.join(DATA, "song-maps-mac.txt")
STYLE_BOOK = os.path.join(DATA, "style-book.json")
NOTIFY_EVERY_S = 10 * 60


def log(msg):
    os.makedirs(DATA, exist_ok=True)
    with open(os.path.join(DATA, "sync.log"), "a") as f:
        f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + msg + "\n")


def adb(*args, timeout=60):
    return subprocess.run([ADB, *args], capture_output=True, timeout=timeout)


def device_ok():
    try:
        r = adb("get-state", timeout=25)  # the first call may start the adb server
        return r.returncode == 0 and r.stdout.strip() == b"device"
    except Exception:
        return False


def listing(remote_dir):
    """{name: size} for the files in a folder of the app (run-as works because the app is a debug build)."""
    r = adb("exec-out", "run-as", PKG, "ls", "-l", remote_dir)
    out = {}
    if r.returncode != 0:
        log(f"ls {remote_dir} feilet: {r.stderr.decode('utf-8', 'replace').strip()[:200]}")
        return out
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        parts = line.split(None, 7)
        if len(parts) == 8 and parts[0].startswith("-"):
            try:
                out[parts[7]] = int(parts[4])
            except ValueError:
                pass
    return out


def pull(remote, local):
    r = adb("exec-out", "run-as", PKG, "cat", remote, timeout=300)
    if r.returncode != 0 or not r.stdout:
        return False
    # exec-out blander inn feilteksten og gir ingen feilkode når filen mangler: da er det ingen fil.
    if r.stdout.startswith(b"cat: ") and len(r.stdout) < 300 and b"\n" not in r.stdout.rstrip(b"\n"):
        return False
    os.makedirs(os.path.dirname(local), exist_ok=True)
    tmp = local + ".tmp"
    with open(tmp, "wb") as f:
        f.write(r.stdout)
    os.replace(tmp, local)
    return True


WEB_DIRS = [os.path.expanduser("~/Downloads/rave-analyse"), os.path.expanduser("~/Downloads")]
WEB_NAME = re.compile(r"^\d{8}-\d{6}-.+\.(fft\.gz|csv)$")


def song_signature(csv_path):
    """(tittel-linje, siste posisjon i hele sekunder) – samme sang spilt til samme sted regnes som duplikat."""
    try:
        with open(csv_path, encoding="utf-8", errors="replace") as f:
            lines = [line for line in f.read().splitlines() if line.strip()]
    except OSError:
        return None
    head = lines[0] if lines and lines[0].startswith("#") else ""
    body = [line for line in lines if not line.startswith("#")][1:]
    try:
        last = int(float(body[-1].split(",")[0])) if body else -1
    except ValueError:
        last = -1
    return head, last


def ingest_web():
    """Henter opptak fra nettsiden (Analyse → «Velg mappe» eller «Eksporter») fra ~/Downloads/rave-analyse og ~/Downloads
    til raw/ (csv) og raw/fft/ (fft.gz). Hopper over filer som finnes og sanger vi allerede har (samme tittel og lengde)."""
    known = set()
    for f in glob.glob(os.path.join(RAW, "*.csv")):
        sig = song_signature(f)
        if sig and sig[0]:
            known.add(sig)
    copied = 0
    for d in WEB_DIRS:
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if not WEB_NAME.match(name) or not name.endswith(".csv") or name.endswith(".events.csv"):
                continue
            stem = name[:-4]
            csv_src = os.path.join(d, name); fft_src = os.path.join(d, stem + ".fft.gz")
            if not os.path.exists(fft_src):
                continue  # den ene filen mangler (eller skrives fortsatt)
            if os.path.exists(os.path.join(RAW, name)):
                continue
            sig = song_signature(csv_src)
            text = open(csv_src, encoding="utf-8", errors="replace").read()
            # Dine merker: live (part_by=espen) eller rettet/merket i AI-treneren og rettings-verktøyet (part_by=review).
            marked = ",espen" in text or ",review" in text or "# kilde: review" in text
            # Samme sang spilt til samme sted regnes som duplikat – men et opptak med Espens merker kastes aldri.
            if sig and sig[0] and sig in known and not marked:
                continue
            os.makedirs(os.path.join(RAW, "fft"), exist_ok=True)
            shutil.copy2(fft_src, os.path.join(RAW, "fft", stem + ".fft.gz"))
            shutil.copy2(csv_src, os.path.join(RAW, name))
            events_src = os.path.join(d, stem + ".events.csv")  # hendelser fra AI-treneren (feil nå, fake drop, bra …)
            if os.path.exists(events_src):
                os.makedirs(os.path.join(RAW, "events"), exist_ok=True)
                shutil.copy2(events_src, os.path.join(RAW, "events", stem + ".events.csv"))
            if sig and sig[0]:
                known.add(sig)
            copied += 1
    if copied:
        log(f"hentet {copied} sanger fra nettsiden")
    return copied


def merge_records():
    """Fletter notatbøkene fra telefonen (raw/) og nettsiden («Lagre sangkart» → Nedlastinger) til RECORDS, og legger en kopi
    nettsiden kan hente («Hent sangkart») i Nedlastinger/rave-analyse. Fletter med kjernens egen kode (Node)."""
    web = [f for d in WEB_DIRS for f in sorted(glob.glob(os.path.join(d, "rave-sangkart*.txt")))]
    inputs = [f for f in [os.path.join(RAW, "song-records.txt"), *web] if os.path.exists(f)]
    stamp = [[f, os.path.getmtime(f)] for f in inputs]
    if not inputs:
        return
    marker = os.path.join(DATA, ".records-inputs.json")
    try:
        if json.load(open(marker)) == stamp:
            return  # ingenting nytt
    except Exception:
        pass
    node = shutil.which("node") or "/opt/homebrew/bin/node"
    here = os.path.dirname(os.path.abspath(__file__))
    try:
        r = subprocess.run([node, os.path.join(here, "merge_records.mjs"), RECORDS, *inputs], capture_output=True, timeout=60)
    except Exception as e:
        log(f"sangkart: fletting feilet: {e!r}")
        return
    if r.returncode != 0:
        log(f"sangkart: fletting feilet: {r.stderr.decode('utf-8', 'replace').strip()[:200]}")
        return
    if os.path.exists(RECORDS):
        try:
            os.makedirs(WEB_DIRS[0], exist_ok=True)
            for_web = os.path.join(WEB_DIRS[0], "fra-mac-sangkart.txt")
            shutil.copyfile(RECORDS, for_web + ".tmp")
            os.replace(for_web + ".tmp", for_web)
        except OSError as e:
            log(f"sangkart: fikk ikke lagt filen til nettsiden: {e!r}")
            return  # prøves igjen neste gang
    json.dump(stamp, open(marker, "w"))
    log("sangkart flettet: " + r.stdout.decode("utf-8", "replace").strip())


def cloud_sync():
    """Deler notatboka (RECORDS) med skyen: andre enheter får det Mac-en vet, og Mac-en får det de vet. Gjør bare noe når boka er
    endret eller det har gått 30 min (sky_sync.mjs). Ikke koblet til (kobling.mjs start) = ingenting skjer."""
    node = shutil.which("node") or "/opt/homebrew/bin/node"
    here = os.path.dirname(os.path.abspath(__file__))
    try:
        r = subprocess.run([node, os.path.join(here, "sky_sync.mjs"), RECORDS, os.path.join(DATA, ".sky-state.json"),
                            os.path.join(DATA, "sky-kopi")], capture_output=True, timeout=120)
    except Exception as e:
        log(f"sky: feilet: {e!r}")
        return
    out = r.stdout.decode("utf-8", "replace").strip()
    if r.returncode != 0:
        log(f"sky: feilet: {r.stderr.decode('utf-8', 'replace').strip()[-200:]}")
    elif out and out not in ("sky: uendret", "sky: hentet, ingenting å sende"):
        log(out)


def push_records(state):
    """Legger notatboka og kartene fra Espens merker på telefonen når de er nye eller mangler der. Appens egen fil røres aldri."""
    on_phone = None
    for local, name in [(RECORDS, "song-records-mac.txt"), (MAPS, "song-maps-mac.txt")]:
        if not os.path.exists(local):
            continue
        if on_phone is None:
            on_phone = listing("files")
        stamp = os.path.getmtime(local)
        if stamp <= state.get("pushed:" + name, 0) and on_phone.get(name) == os.path.getsize(local):
            continue
        with open(local, "rb") as f:
            r = subprocess.run([ADB, "shell", f"run-as {PKG} sh -c 'cat > files/{name}.tmp && mv files/{name}.tmp files/{name}'"],
                               stdin=f, capture_output=True, timeout=60)
        if r.returncode != 0 or listing("files").get(name) != os.path.getsize(local):
            log(f"sangkart: sending av {name} feilet (rc {r.returncode})")
            continue
        state["pushed:" + name] = stamp
        log(f"{name} sendt til telefonen")


def line_count(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            return sum(1 for line in f if not line.startswith("#"))
    except OSError:
        return 0


def notify(text):
    subprocess.run(["osascript", "-e", f'display notification "{text}" with title "Bilnett Party-analyse"'],
                   capture_output=True)


def teach_and_push(state, genre_book_changed):
    """Runs the teacher when the phone's song list changed, and pushes style-book.json when it is
    newer than the last successful push (a failed push is tried again next run)."""
    if not os.path.exists(VENV_PY):
        return
    here = os.path.dirname(os.path.abspath(__file__))
    if genre_book_changed:
        try:
            subprocess.run([VENV_PY, os.path.join(here, "style_teacher.py")], capture_output=True, timeout=1800)
        except Exception as e:
            log(f"stil-lærer feilet: {e!r}")
    if not os.path.exists(STYLE_BOOK) or os.path.getmtime(STYLE_BOOK) <= state.get("styleBookPushed", 0):
        return
    # Binary-safe and atomic: write a .tmp in the app's files, then rename (the app may read any time).
    with open(STYLE_BOOK, "rb") as f:
        # `adb shell` with stdin (no terminal) passes bytes unchanged (checked with shasum, incl. æøå);
        # `adb exec-in` did not run the run-as shell. Write a .tmp first, then rename (atomic).
        r = subprocess.run([ADB, "shell", f"run-as {PKG} sh -c 'cat > files/style-book.json.tmp && "
                                          "mv files/style-book.json.tmp files/style-book.json'"],
                           stdin=f, capture_output=True, timeout=60)
    # Trust the file on the phone, not the exit code: same size as ours?
    on_phone = listing("files").get("style-book.json")
    if r.returncode != 0 or on_phone != os.path.getsize(STYLE_BOOK):
        log(f"push av style-book feilet (rc {r.returncode}, {on_phone} byte på telefonen): "
            f"{r.stderr.decode('utf-8', 'replace').strip()[:200]}")
        return
    state["styleBookPushed"] = os.path.getmtime(STYLE_BOOK)
    log("style-book sendt til telefonen")


def main():
    os.makedirs(RAW, exist_ok=True)
    lock = open(os.path.join(DATA, ".lock"), "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return  # a previous run is still busy
    web_pulled = ingest_web()
    if not device_ok():
        merge_records()
        cloud_sync()
        if web_pulled or "--web" in sys.argv:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import report  # noqa: E402
            report.build(RAW, os.path.join(DATA, "rapport.html"))
        return

    try:
        state = json.load(open(STATE))
    except Exception:
        state = {}
    seen = state.get("sizes", {})
    sizes = {}
    pulled = 0
    for remote_dir in REMOTE_DIRS:
        local_dir = os.path.join(RAW, os.path.relpath(remote_dir, "files/rave-analyse"))
        for name, size in listing(remote_dir).items():
            remote = f"{remote_dir}/{name}"
            sizes[remote] = size
            local = os.path.normpath(os.path.join(local_dir, name))
            if os.path.exists(local) and os.path.getsize(local) == size:
                continue
            # The FFT recording of the song playing right now keeps growing (1–2 MB): fetch it only
            # once its size has stopped changing between two runs.
            if name.endswith(".fft.gz") and seen.get(remote) != size:
                continue
            if pull(remote, local):
                pulled += 1
    pulled += web_pulled
    state["sizes"] = sizes
    gb_path = os.path.join(RAW, "genre-book.json")
    gb_before = open(gb_path, "rb").read() if os.path.exists(gb_path) else b""
    for remote in REMOTE_FILES:
        pull(remote, os.path.join(RAW, os.path.basename(remote)))
    merge_records()
    cloud_sync()
    push_records(state)
    gb_changed = os.path.exists(gb_path) and open(gb_path, "rb").read() != gb_before

    # Style teacher (Mac only): new songs in the phone's genre list → style + BPM → push to the phone.
    teach_and_push(state, gb_changed)
    if pulled == 0 and "--open" not in sys.argv:
        json.dump(state, open(STATE, "w"))
        return

    # Report (always rebuilt when something new came in).
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, here)
    import report  # noqa: E402
    path = report.build(RAW, os.path.join(DATA, "rapport.html"))
    log(f"hentet {pulled} filer, rapport: {path}")

    # Notify only when there are new songs or new taps, and not more than every 10 minutes.
    songs = line_count(os.path.join(RAW, "sammendrag.txt"))
    taps = max(0, line_count(os.path.join(RAW, "feedback.csv")) - 1)
    new_songs = songs - state.get("songs", 0)
    new_taps = taps - state.get("taps", 0)
    if (new_songs > 0 or new_taps > 0) and time.time() - state.get("notified", 0) > NOTIFY_EVERY_S:
        notify(f"{max(new_songs, 0)} nye sanger og {max(new_taps, 0)} nye trykk. Rapporten er klar.")
        state.update(songs=songs, taps=taps, notified=time.time())
    json.dump(state, open(STATE, "w"))
    if "--open" in sys.argv:
        subprocess.run(["open", path])


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # never crash-loop under launchd
        log(f"feil: {e!r}")
