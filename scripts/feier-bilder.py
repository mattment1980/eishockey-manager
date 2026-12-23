#!/usr/bin/env python3
"""
Feierbilder (P-31) einlesen: Rohbild mit grüner Signalfarbe -> Bild ohne Grün + Maske (Typ S).
Die Maske trägt, wie stark die Vereinsfarbe je Bildpunkt deckt; das Spiel legt sie als Farbfläche darüber (Scene.tsx).
Aufruf: python3 scripts/feier-bilder.py <Ordner mit JPGs> [alt=neu ...]    (alt=neu benennt um, z. B. fans-01=fans-13)
Braucht: numpy, opencv-python-headless, pillow
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'apps/web/public/images/feier'
NOISE = 8      # Grünüberschuss, der noch als Rauschen gilt
STRONG = 70    # ab hier zählt ein Punkt sicher zur Signalfarbe


def split(path: Path):
    b, g, r = cv2.split(cv2.imread(str(path)))
    rest = cv2.max(r, b)
    excess = cv2.subtract(g, rest)
    strong = excess[excess > STRONG]
    full = float(np.percentile(strong, 90)) if strong.size else 170.0
    lut = np.clip((np.arange(256) - NOISE) / (full - NOISE) * 255, 0, 255).astype(np.uint8)
    alpha = cv2.LUT(excess, lut)
    rgb = cv2.merge([r, cv2.min(g, rest), b])
    # Unter der Vereinsfarbe bleibt nur neutrales Grau (Schatten), sonst schimmert bei dunklen Farben Grün durch
    grey = cv2.merge([cv2.min(r, b)] * 3)
    a3 = cv2.merge([alpha] * 3)
    rgb = cv2.add(cv2.multiply(rgb, 255 - a3, scale=1 / 255), cv2.multiply(grey, a3, scale=1 / 255))
    return rgb, alpha


def main():
    src = Path(sys.argv[1])
    names = dict(a.split('=') for a in sys.argv[2:])
    OUT.mkdir(parents=True, exist_ok=True)
    for f in sorted(src.glob('*.jpg')):
        name = names.get(f.stem, f.stem)
        rgb, alpha = split(f)
        Image.fromarray(rgb).save(OUT / f'{name}.webp', quality=82, method=6)
        mask = np.dstack([np.full_like(rgb, 255), alpha])
        Image.fromarray(mask, 'RGBA').save(OUT / f'{name}-maske.webp', quality=1, alpha_quality=70, method=6)
        print(name, *(round((OUT / f'{name}{s}.webp').stat().st_size / 1024) for s in ('', '-maske')), 'KB')


main()
