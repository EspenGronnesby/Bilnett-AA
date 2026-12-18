#!/usr/bin/env python3
"""
Fasit for trommene: hvor er kick, snare/clap, hi-hat og bass-toner i smakebitene (30 s ekte musikk)?

Demucs (MIT, htdemucs) deler lyden i trommer og bass. På de rene sporene er det enkelt å finne
slagene: kick = smell under 150 Hz i trommesporet, snare = smell 200–5000 Hz, hi-hat = smell over 6 kHz,
bass = ny tone i bass-sporet. Ikke en perfekt fasit (hardstyle-kick lekker inn i bass-sporet, 808 er
tvetydig), men langt bedre enn det appen hører i blandingen. Sjekkes mot en liten håndmerket mengde.

Skriver (aldri i git):
  party-analyse/drum-truth/<slug>.json      slagene + sjanger
  party-analyse/drum-truth/pcm/<slug>.pcm.gz  hele lyden, mono 16 bit 44,1 kHz (for PartyReplayTest: «systemlyd»)

Kjør: <party-analyse>/venv-demucs/bin/python tools/party-analyse/drum_truth.py [--max 40] [--only RAP,HARDSTYLE]
"""
import argparse
import gzip
import json
import os
import re
import subprocess
import sys
import time

import numpy as np
import torch

DATA = os.path.expanduser("~/Vibe-kode/Projects/Bilnett-AA-assets/party-analyse")
OUT = os.path.join(DATA, "drum-truth")
SR = 44100
N_FFT, HOP = 2048, 256          # 46 ms vindu, 5,8 ms steg


def slug(key):
    return re.sub(r"[^a-z0-9]+", "_", key)[:80]


def genres():
    gb = json.load(open(os.path.join(DATA, "raw", "genre-book.json")))
    return {slug(e["key"]): (e.get("override") or e.get("genre") or "").upper() for e in gb if e.get("key")}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.copy()


def spec(x):
    t = torch.from_numpy(x.astype(np.float32))
    s = torch.stft(t, N_FFT, HOP, window=torch.hann_window(N_FFT), return_complex=True).abs().numpy()
    return s  # [bins, frames]


def at(i):
    """The STFT frame i is centred on i·HOP and first jumps when the hit enters its right edge (N_FFT/2 later):
    the hit itself lies within the last HOP before that edge. (v1 wrote i·HOP: ~20 ms early.)"""
    return (i * HOP + N_FFT / 2 - HOP / 2) / SR


def onsets(s, lo, hi, gap_ms, k=4.0, rel=0.3, floor_db=-30, over=None):
    """Smell i et bånd: positiv økning i log-styrke over et glidende median-nivå (1 s), sterk nok i forhold
    til sangens tydelige slag (rel × 95-persentilen), ikke for svak (floor_db under bandets topp), og med minste avstand.
    over=(lo2, hi2, ratio): båndet må ha minst ratio × styrken i et annet bånd i øyeblikket (et hi-hat er ikke et kick
    selv om sangen ikke har kick og bandets egen topp derfor er lav)."""
    f = np.fft.rfftfreq(N_FFT, 1 / SR)
    band = s[(f >= lo) & (f < hi)]
    if band.shape[0] == 0:
        return []
    lg = np.log1p(1000 * band)
    flux = np.maximum(0, np.diff(lg, axis=1, prepend=lg[:, :1])).sum(0)
    energy = band.sum(0)
    other = s[(f >= over[0]) & (f < over[1])].sum(0) if over else None
    ref = np.percentile(energy, 98) + 1e-9
    w = int(0.5 * SR / HOP)
    pad = np.pad(flux, w, mode="edge")
    med = np.array([np.median(pad[i:i + 2 * w + 1]) for i in range(len(flux))])
    mad = np.median(np.abs(flux - np.median(flux))) + 1e-9
    strong = np.percentile(flux, 95)
    thr = np.maximum(med + k * mad, rel * strong)
    gap = int(gap_ms / 1000 * SR / HOP)
    out, last, lastv = [], -10 ** 9, 0.0
    for i in range(1, len(flux) - 1):
        if flux[i] < thr[i] or flux[i] < flux[i - 1] or flux[i] < flux[i + 1]:
            continue
        if 20 * np.log10(energy[i:i + 4].max() / ref + 1e-12) < floor_db:
            continue
        if other is not None and energy[i:i + 4].max() < over[2] * other[i:i + 4].max():
            continue
        if i - last < gap:
            if flux[i] > lastv and out and i - last <= 5:   # a stronger hit within 30 ms: that one is the real start
                out[-1] = round(at(i), 4); last, lastv = i, flux[i]
            continue
        out.append(round(at(i), 4))
        last, lastv = i, flux[i]
    return out


def near(t, others, tol):
    return any(abs(t - o) < tol for o in others)


def truth_of(drums, bass, genre, dur):
    sd, sb = spec(drums), spec(bass)
    f = np.fft.rfftfreq(N_FFT, 1 / SR)
    # Kick: the low thump in the drum track, among the song's strongest (bass bleeding into the drum track is weaker).
    kick = onsets(sd, 30, 150, 100, floor_db=KICK_FLOOR, over=(1000, 16000, 0.12))
    # Bass leaking into the drum track: the drum track's low thump must be a real part of the low end right then.
    lo_d = sd[(f >= 30) & (f < 150)].sum(0); lo_b = sb[(f >= 30) & (f < 150)].sum(0)
    kick = [t for t in kick if (lambda i: lo_d[i:i + 4].max() >= BLEED * lo_b[i:i + 4].max())(int(t * SR / HOP))]
    # Snare/clap: the noisy crack 1–4 kHz (a kick's own body lies lower and is not counted).
    snare = onsets(sd, 1000, 4000, 90, floor_db=SNARE_FLOOR, over=(6000, 16000, 0.15))
    hat = onsets(sd, 6000, 16000, 40, k=3.0, rel=0.2)
    # A snare's noise reaches the hi-hat band: a hat right on a snare counts only if it is strong.
    strong_hat = onsets(sd, 6000, 16000, 40, k=3.0, rel=0.6)
    hat = [t for t in hat if not near(t, snare, 0.02) or t in strong_hat]
    # Bass: a new note in the bass track; one starting together with a kick is the kick's own tail (hardstyle).
    bass = [t for t in onsets(sb, 30, 300, 100, rel=0.35, floor_db=-20) if not near(t, kick, 0.03)]
    return {
        "v": 2,
        "genre": genre,
        "durS": round(dur, 3),
        "kick": kick,
        "snare": snare,
        "hat": hat,
        "bass": bass,
        "hatShareDb": round(float(20 * np.log10(sd[f >= 6000].sum() / (sd.sum() + 1e-9) + 1e-12)), 1),
    }


KICK_FLOOR = -14
BLEED = 0.3
SNARE_FLOOR = -20


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max", type=int, default=40, help="maks antall per sjanger")
    ap.add_argument("--only", default="", help="kommaseparerte sjangre, f.eks. RAP,HARDSTYLE")
    ap.add_argument("--cache", default="", help="lagre trommer/bass-sporene her (for å justere uten Demucs)")
    ap.add_argument("--redo", default="", help="regn fasiten på nytt fra --cache uten Demucs")
    a = ap.parse_args()
    if a.redo:
        for fn in sorted(os.listdir(a.redo)):
            z = np.load(os.path.join(a.redo, fn)); name = fn[:-4]
            old = json.load(open(os.path.join(OUT, name + ".json")))
            t = truth_of(z["drums"], z["bass"], old["genre"], old["durS"])
            json.dump(t, open(os.path.join(OUT, name + ".json"), "w"))
            print(f"{old['genre']:10} {name[:40]:40} kick {len(t['kick'])} snare {len(t['snare'])} hat {len(t['hat'])} bass {len(t['bass'])}")
        return
    from demucs.apply import apply_model
    from demucs.pretrained import get_model
    model = get_model("htdemucs")
    dev = "mps" if torch.backends.mps.is_available() else "cpu"
    model.to(dev)
    os.makedirs(os.path.join(OUT, "pcm"), exist_ok=True)
    g = genres()
    only = {x.strip().upper() for x in a.only.split(",") if x.strip()}
    picked, count = [], {}
    for p in sorted(os.listdir(os.path.join(DATA, "previews"))):
        name, ext = os.path.splitext(p)
        if ext not in (".m4a", ".mp3"):
            continue
        genre = g.get(name, "")
        if not genre or (only and genre not in only):
            continue
        if count.get(genre, 0) >= a.max:
            continue
        count[genre] = count.get(genre, 0) + 1
        picked.append((name, genre, os.path.join(DATA, "previews", p)))
    print("valgt:", dict(sorted(count.items(), key=lambda x: -x[1])), flush=True)
    t0 = time.time()
    for n, (name, genre, path) in enumerate(picked):
        js = os.path.join(OUT, name + ".json")
        if os.path.exists(js):
            continue
        try:
            x = load(path)
        except Exception as e:
            print("kan ikke lese", name, e); continue
        if x.shape[1] < SR * 10:
            continue
        with torch.no_grad():
            stems = apply_model(model, torch.from_numpy(x)[None], device=dev, split=True, overlap=0.1, progress=False)[0].cpu().numpy()
        src = model.sources
        drums = stems[src.index("drums")].mean(0)
        bass = stems[src.index("bass")].mean(0)
        if a.cache:
            np.savez_compressed(os.path.join(a.cache, name + ".npz"), drums=drums, bass=bass)
        truth = truth_of(drums, bass, genre, x.shape[1] / SR)
        mono = (x.mean(0) * 32767).clip(-32768, 32767).astype("<i2")
        with gzip.open(os.path.join(OUT, "pcm", name + ".pcm.gz"), "wb", compresslevel=6) as fz:
            fz.write(mono.tobytes())
        json.dump(truth, open(js, "w"))
        el = time.time() - t0
        print(f"{n + 1}/{len(picked)} {genre:10} {name[:40]:40} kick {len(truth['kick'])} snare {len(truth['snare'])} "
              f"hat {len(truth['hat'])} bass {len(truth['bass'])}  ({el / (n + 1):.1f} s/sang)", flush=True)


if __name__ == "__main__":
    main()
