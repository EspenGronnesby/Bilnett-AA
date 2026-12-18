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


GRID_GENRES = {"HARDSTYLE": (135.0, 200.0), "EDM": (115.0, 140.0)}


def grid_kicks(drums, bass, lo_bpm, hi_bpm, hint=0.0, all_beats=False):
    """Four-on-the-floor (hardstyle, EDM): the kick is on every beat, and in hardstyle it IS the bass, so Demucs splits it
    between the drum and bass tracks. Instead of trusting one track: the low thump of both together gives a beat strength
    per frame; a fine search over tempo and phase lays the grid on it; every grid beat with a clear thump is a kick, moved
    to the thump itself (±35 ms). Beats without a thump (breakdown) are no kick."""
    f = np.fft.rfftfreq(N_FFT, 1 / SR)
    s = spec(drums + bass)
    low = s[(f >= 30) & (f < 200)]
    lg = np.log1p(1000 * low)
    o = np.maximum(0, np.diff(lg, axis=1, prepend=lg[:, :1])).sum(0)
    o = o / (np.percentile(o, 99) + 1e-9)
    fps = SR / HOP
    n = len(o)
    best = (-1.0, 0.0, 0.0)
    bpms = np.arange(lo_bpm, hi_bpm, 0.05)
    if hint:
        h = [b for b in (hint, hint * 2, hint / 2) if lo_bpm <= b <= hi_bpm]
        if h:
            bpms = np.arange(h[0] * 0.98, h[0] * 1.02, 0.02)
    win = np.maximum.reduce([np.roll(o, k) for k in range(-2, 3)])   # tolerate ±2 frames (±12 ms)
    for bpm in bpms:
        per = 60.0 / bpm * fps
        idx0 = np.arange(0, n - 1, per)
        for ph in np.arange(0, per, 1.0):
            idx = (idx0 + ph).astype(int)
            idx = idx[idx < n]
            sc = win[idx].mean()
            if sc > best[0]:
                best = (sc, bpm, ph)
    _, bpm, ph = best
    per = 60.0 / bpm * fps
    strong = []
    reach = int(0.035 * fps)
    for g in np.arange(ph, n - 1, per):
        a, b = max(0, int(g) - reach), min(n, int(g) + reach + 1)
        i = a + int(np.argmax(o[a:b]))
        strong.append((i, o[i]))
    vals = np.array([v for _, v in strong])
    thr = max(0.12, 0.35 * np.percentile(vals, 75)) if len(vals) else 1
    if all_beats:
        return [round(at(i), 4) for i, _ in strong], round(float(bpm), 2)
    kicks = [round(at(i), 4) for i, v in strong if v >= thr]
    return kicks, round(float(bpm), 2)


def thump(drums, bass):
    """Low thump per STFT frame (drums + bass, 30-200 Hz, log flux), scaled to its 99th percentile."""
    f = np.fft.rfftfreq(N_FFT, 1 / SR)
    lg = np.log1p(1000 * spec(drums + bass)[(f >= 30) & (f < 200)])
    o = np.maximum(0, np.diff(lg, axis=1, prepend=lg[:, :1])).sum(0)
    return o / (np.percentile(o, 99) + 1e-9)


def frame_of(t):
    return int(round((t * SR - N_FFT / 2 + HOP / 2) / HOP))


def beat_tempo(beats, lo_bpm, hi_bpm):
    """N beats span N - 1 intervals. Return the tempo of the actual, possibly doubled, beat grid."""
    if len(beats) < 8 or beats[-1] <= beats[0]:
        return None
    bpm = 60.0 * (len(beats) - 1) / float(beats[-1] - beats[0])
    return bpm if lo_bpm * 0.97 <= bpm <= hi_bpm * 1.03 else None


def beat_kicks(drums, bass, mix, lo_bpm, hi_bpm, hint=0.0):
    """Four-on-the-floor kicks from two beat finders, checked by ear 2026-12-18 (Espen: Essentia right on 2 of 3 songs
    where they disagreed, the grid on 1): the fixed-tempo grid and Essentia's beat tracker (follows small tempo drift).
    Essentia at half tempo gets the missing middle beats. Fall back to the fixed grid for out-of-range tempo. Each
    beat moves to the thump (±35 ms), and beats without one (breakdown) are no kick."""
    import essentia.standard as es
    o = thump(drums, np.zeros_like(bass))   # the drum track only: hardstyle's bass thumps between the kicks
    n = len(o)
    ebpm, eb, _, _, _ = es.RhythmExtractor2013(method="multifeature")(mix.astype(np.float32))
    eb = list(eb)
    if lo_bpm * 0.97 <= ebpm * 2 <= hi_bpm * 1.03 and len(eb) > 1:
        eb = sorted(eb + [(a + b) / 2 for a, b in zip(eb, eb[1:])])
    reach = int(0.035 * SR / HOP)
    def snap(times):
        out = []
        for t in times:
            i = frame_of(t)
            if i < 0 or i >= n:
                continue
            a, b = max(0, i - reach), min(n, i + reach + 1)
            j = a + int(np.argmax(o[a:b]))
            out.append((j, o[j]))
        return out
    # Essentia by default (right by ear on 2 of 3); the grid only when Essentia found too few beats in range.
    bpm = beat_tempo(eb, lo_bpm, hi_bpm)
    pick = "essentia"
    if bpm is None:
        pick = "grid"
        eb, bpm = grid_kicks(drums, bass, lo_bpm, hi_bpm, hint=hint, all_beats=True)
    s = snap(eb)
    vals = np.array([v for _, v in s])
    thr = max(0.12, 0.35 * np.percentile(vals, 75)) if len(vals) else 1
    kicks = sorted({round(at(j), 4) for j, v in s if v >= thr})
    return kicks, round(float(bpm), 2), pick


def hint_bpm(name):
    try:
        sb = json.load(open(os.path.join(DATA, "style-book.json")))
    except Exception:
        return 0.0
    for k, v in sb.items():
        if slug(k) == name:
            return float(v.get("bpm") or 0.0)
    return 0.0


KICK_FLOOR = -14
BLEED = 0.3
SNARE_FLOOR = -20


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max", type=int, default=40, help="maks antall per sjanger")
    ap.add_argument("--only", default="", help="kommaseparerte sjangre, f.eks. RAP,HARDSTYLE")
    ap.add_argument("--cache", default="", help="lagre trommer/bass-sporene her (for å justere uten Demucs)")
    ap.add_argument("--redo", default="", help="regn fasiten på nytt fra --cache uten Demucs")
    ap.add_argument("--fresh", action="store_true", help="lag fasiten på nytt også for sanger som har en")
    a = ap.parse_args()
    if a.redo:
        for fn in sorted(os.listdir(a.redo)):
            z = np.load(os.path.join(a.redo, fn)); name = fn[:-4]
            old = json.load(open(os.path.join(OUT, name + ".json")))
            t = truth_of(z["drums"], z["bass"], old["genre"], old["durS"])
            if old["genre"] in GRID_GENRES:
                with gzip.open(os.path.join(OUT, "pcm", name + ".pcm.gz")) as fz:
                    mix = np.frombuffer(fz.read(), dtype="<i2").astype(np.float32) / 32768
                t["kick"], t["gridBpm"], t["kickFrom"] = beat_kicks(z["drums"], z["bass"], mix, *GRID_GENRES[old["genre"]], hint=hint_bpm(name))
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
        if os.path.exists(js) and not a.fresh:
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
        if genre in GRID_GENRES:
            truth["kick"], truth["gridBpm"], truth["kickFrom"] = beat_kicks(drums, bass, x.mean(0), *GRID_GENRES[genre], hint=hint_bpm(name))
        mono = (x.mean(0) * 32767).clip(-32768, 32767).astype("<i2")
        with gzip.open(os.path.join(OUT, "pcm", name + ".pcm.gz"), "wb", compresslevel=6) as fz:
            fz.write(mono.tobytes())
        json.dump(truth, open(js, "w"))
        el = time.time() - t0
        print(f"{n + 1}/{len(picked)} {genre:10} {name[:40]:40} kick {len(truth['kick'])} snare {len(truth['snare'])} "
              f"hat {len(truth['hat'])} bass {len(truth['bass'])}  ({el / (n + 1):.1f} s/sang)", flush=True)


if __name__ == "__main__":
    main()
