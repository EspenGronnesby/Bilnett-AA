"""Lager Rave-ikonet (E2, Espen 2026-12-09): fargede lydstolper som følger en bølge, med to ringer som tones ut, på svart.

Ett sted for formen, så nettsiden (web/public) og bilappen (app/src/main/res/drawable) får det samme ikonet.
Kjør: python3 tools/ikon/lag_ikon.py   (PNG-ene lages etterpå med tools/ikon/png.mjs)
"""
import math, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BG = '#0B0B0F'
PURPLE, PINK = '#7B2FF7', '#F2378F'

# Formen i et 1024-rutenett med midten i 512.
BAR_W, BAR_GAP = 64, 40
HEIGHTS = [int(140 + 300 * (0.5 + 0.5 * math.sin(i * 1.15 - 0.6))) for i in range(5)]
RINGS = [(300, .45), (390, .2)]   # radius, synlighet
RING_W = 34
BAR_TOP, BAR_BOTTOM = 512 - max(HEIGHTS) / 2, 512 + max(HEIGHTS) / 2


def bars():
    total = len(HEIGHTS) * BAR_W + (len(HEIGHTS) - 1) * BAR_GAP
    x0 = 512 - total / 2
    return [(x0 + i * (BAR_W + BAR_GAP), 512 - h / 2, BAR_W, h) for i, h in enumerate(HEIGHTS)]


def svg(rounded=True, scale=1.0):
    """rounded = avrundet firkant med gjennomsiktige hjørner (Windows/Mac); ellers hel flate (telefonen runder selv)."""
    t = f'translate({512 - 512 * scale:.1f} {512 - 512 * scale:.1f}) scale({scale})'
    rect = f'<rect width="1024" height="1024" rx="228" fill="{BG}"/>' if rounded else f'<rect width="1024" height="1024" fill="{BG}"/>'
    rings = ''.join(f'<circle cx="512" cy="512" r="{r}" fill="none" stroke="url(#ring)" stroke-opacity="{o}" stroke-width="{RING_W}"/>' for r, o in RINGS)
    rects = ''.join(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w}" height="{h}" rx="{w / 2:.0f}"/>' for x, y, w, h in bars())
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <!-- Rave-ikonet (lages av tools/ikon/lag_ikon.py, ikke rediger for hånd). -->
  <defs>
    <linearGradient id="ring" x1="112" y1="112" x2="912" y2="912" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{PURPLE}"/><stop offset="1" stop-color="{PINK}"/></linearGradient>
    <linearGradient id="bar" x1="0" y1="{BAR_BOTTOM:.0f}" x2="0" y2="{BAR_TOP:.0f}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{PURPLE}"/><stop offset="1" stop-color="{PINK}"/></linearGradient>
  </defs>
  {rect}
  <g transform="{t}">{rings}<g fill="url(#bar)">{rects}</g></g>
</svg>
'''


def android(mono=False):
    """Forgrunnen i bilappen: 108 dp. Stolpene og den indre ringen innenfor den trygge sirkelen (66 dp).
    Espen 2026-12-14: «føles så lite ut i bilen» → den svake ytterringen får gå ut over kanten (kuttes av bilens sirkel),
    så stolpene blir ~35 % større."""
    s = 33.0 / (RINGS[0][0] + RING_W / 2)           # indre ring ender 33 dp fra midten (kanten av den trygge sirkelen)
    P = lambda v: 54 + (v - 512) * s
    def circle(r):
        return f'M{54 - r * s:.2f},54a{r * s:.2f},{r * s:.2f} 0 1,0 {2 * r * s:.2f},0a{r * s:.2f},{r * s:.2f} 0 1,0 {-2 * r * s:.2f},0z'
    def pill(x, y, w, h):
        x, y, w, h, r = P(x), P(y), w * s, h * s, w * s / 2
        return f'M{x + r:.2f},{y:.2f}h0a{r:.2f},{r:.2f} 0 0,1 {r:.2f},{r:.2f}v{h - 2 * r:.2f}a{r:.2f},{r:.2f} 0 0,1 {-r:.2f},{r:.2f}a{r:.2f},{r:.2f} 0 0,1 {-r:.2f},{-r:.2f}v{-(h - 2 * r):.2f}a{r:.2f},{r:.2f} 0 0,1 {r:.2f},{-r:.2f}z'
    def grad(x1, y1, x2, y2, attr):
        return (f'<aapt:attr name="android:{attr}"><gradient android:type="linear" android:startX="{x1:.2f}" android:startY="{y1:.2f}" '
                f'android:endX="{x2:.2f}" android:endY="{y2:.2f}" android:startColor="#FF{PURPLE[1:]}" android:endColor="#FF{PINK[1:]}" /></aapt:attr>')
    out = []
    for r, o in RINGS:
        if (r - RING_W / 2) * s >= 36: continue   # helt utenfor det synlige (72 dp): tas ikke med
        if mono:
            out.append(f'<path android:pathData="{circle(r)}" android:fillColor="#00000000" android:strokeWidth="{RING_W * s:.2f}" android:strokeColor="#FFFFFFFF" android:strokeAlpha="{o}" />')
        else:
            out.append(f'<path android:pathData="{circle(r)}" android:fillColor="#00000000" android:strokeWidth="{RING_W * s:.2f}" android:strokeAlpha="{o}">{grad(P(112), P(112), P(912), P(912), "strokeColor")}</path>')
    d = ''.join(pill(*b) for b in bars())
    if mono:
        out.append(f'<path android:pathData="{d}" android:fillColor="#FFFFFFFF" />')
    else:
        out.append(f'<path android:pathData="{d}">{grad(0, P(BAR_BOTTOM), 0, P(BAR_TOP), "fillColor")}</path>')
    body = '\n    '.join(out)
    note = 'ensfarget versjon (Android «tematiserte ikoner»)' if mono else 'lydstolper i en bølge med ringer som tones ut'
    return f'''<?xml version="1.0" encoding="utf-8"?>
<!-- Rave-ikon, {note}. Lages av tools/ikon/lag_ikon.py, ikke rediger for hånd. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    {body}
</vector>
'''


def write(rel, text):
    with open(os.path.join(ROOT, rel), 'w') as f: f.write(text)


write('web/public/icon.svg', svg())
write('tools/ikon/icon-full.svg', svg(rounded=False))                 # apple-touch-icon (iOS runder selv)
write('tools/ikon/icon-maskable.svg', svg(rounded=False, scale=.82))  # maskable: innenfor den trygge sirkelen
write('app/src/main/res/drawable/ic_rave_foreground.xml', android())
write('app/src/main/res/drawable/ic_rave_monochrome.xml', android(mono=True))
write('app/src/main/res/drawable/ic_rave_background.xml', f'''<?xml version="1.0" encoding="utf-8"?>
<!-- Rave-ikon: svart bakgrunn. Lages av tools/ikon/lag_ikon.py. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z" android:fillColor="#FF{BG[1:]}" />
</vector>
''')
print('ok')
