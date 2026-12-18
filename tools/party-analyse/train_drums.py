#!/usr/bin/env python3
"""
Lærer «ørene» (DrumEars) å høre kick, snare, hi-hat og bass-toner fra fasiten (drum_truth.py).

Input:  party-analyse/drum-features.csv  (DrumEarsReplayTest.exportDrumFeatures: 48 tall per lydbilde + fasit)
Output: party-analyse/drum-model.json    (vekter for et lite nett per lyd, limes inn i DrumEarsModel.kt)
        utskrift: funnet/falske per sjanger og lydkilde, målt på sanger modellen IKKE har sett (5-fold per sang).

Kjør: <party-analyse>/venv/bin/python tools/party-analyse/train_drums.py
"""
import csv
import json
import os
import sys
from collections import defaultdict

import numpy as np
from sklearn.model_selection import GroupKFold
from sklearn.neural_network import MLPClassifier

DATA = os.path.expanduser("~/Vibe-kode/Projects/Bilnett-AA-assets/party-analyse")
KINDS = ["kick", "snare", "hat", "bass"]
GAP = {"kick": 0.095, "snare": 0.09, "hat": 0.04, "bass": 0.09}
HIDDEN = 16


def load():
    rows = list(csv.reader(open(os.path.join(DATA, "drum-features.csv"))))
    head = rows[0]
    nf = head.index("kick") - 4
    meta = [(r[0], r[1], r[2], float(r[3])) for r in rows[1:]]
    X = np.array([[float(v) for v in r[4:4 + nf]] for r in rows[1:]], dtype=np.float32)
    Y = {k: np.array([int(r[head.index(k)]) for r in rows[1:]]) for k in KINDS}
    return meta, np.log1p(np.maximum(X, 0)), Y


def pick(p, t, thr, gap):
    """Same rule as the app: a hit when p is over the threshold, at least as high as the frame before, and not too soon."""
    out, last, prev = [], -9.0, 0.0
    for i in range(len(p)):
        if p[i] >= thr and p[i] >= prev and t[i] - last >= gap:
            out.append(t[i]); last = t[i]
        prev = p[i]
    return out


def events(y, t):
    return [t[i] for i in range(len(y)) if y[i]]


def score(truth, found, tol=0.05):
    hit = sum(any(abs(f - x) <= tol for f in found) for x in truth)
    fa = sum(not any(abs(f - x) <= tol for x in truth) for f in found)
    return hit, len(truth), fa, len(found)


def main():
    meta, X, Y = load()
    songs = np.array([m[0] for m in meta]); src = np.array([m[2] for m in meta]); t = np.array([m[3] for m in meta])
    genre = {m[0]: m[1] for m in meta}
    keys = sorted(set(zip(songs, src)))
    model = {"bands": 12, "hidden": HIDDEN, "kinds": {}}
    report = []
    for kind in KINDS:
        y = Y[kind]
        prob = np.zeros(len(y))
        for tr, te in GroupKFold(5).split(X, y, songs):
            clf = MLPClassifier((HIDDEN,), alpha=1e-3, max_iter=200, random_state=1, early_stopping=True)
            clf.fit(X[tr], y[tr])
            prob[te] = clf.predict_proba(X[te])[:, 1]
        # Threshold: the best balance (F1) over all songs and sources, measured on unseen songs.
        idx = defaultdict(list)
        for i, k in enumerate(zip(songs, src)):
            idx[k].append(i)
        best = None
        for thr in np.arange(0.04, 0.9, 0.02):
            H = N = F = D = 0
            for k in keys:
                ii = idx[k]
                h, n, f, d = score(events(y[ii], t[ii]), pick(prob[ii], t[ii], thr, GAP[kind]))
                H += h; N += n; F += f; D += d
            f1 = 2 * H / max(1, N + D)
            if best is None or f1 > best[0]:
                best = (f1, thr)
        thr = best[1]
        table = defaultdict(lambda: [0, 0, 0, 0])
        for k in keys:
            ii = idx[k]
            r = score(events(y[ii], t[ii]), pick(prob[ii], t[ii], thr, GAP[kind]))
            for g in (genre[k[0]], "ALLE"):
                a = table[(k[1], g)]
                for j in range(4):
                    a[j] += r[j]
        report.append((kind, thr, table))
        clf = MLPClassifier((HIDDEN,), alpha=1e-3, max_iter=200, random_state=1, early_stopping=True).fit(X, y)
        model["kinds"][kind] = {"threshold": round(float(thr), 3), "gap": GAP[kind],
                                "w1": clf.coefs_[0].T.round(5).tolist(), "b1": clf.intercepts_[0].round(5).tolist(),
                                "w2": clf.coefs_[1][:, 0].round(5).tolist(), "b2": round(float(clf.intercepts_[1][0]), 5)}
    json.dump(model, open(os.path.join(DATA, "drum-model.json"), "w"))
    genres = ["ALLE"] + sorted({genre[s] for s in genre}, key=lambda g: -sum(1 for s in genre if genre[s] == g))
    for source in ["systemlyd", "telefon", "bil"]:
        print(f"== {source} (funnet % / falske %, sanger modellen ikke har sett) ==")
        print(f"{'sjanger':12}" + "".join(f"{k:>12}" for k in KINDS))
        for g in genres:
            line = f"{g:12}"
            for kind, thr, table in report:
                h, n, f, d = table[(source, g)]
                line += f"{(100 * h / n if n else 0):5.0f}/{(100 * f / d if d else 0):4.0f}  "
            print(line)
        print()
    print("terskler:", {k: round(float(thr), 2) for k, thr, _ in report})


if __name__ == "__main__":
    main()
