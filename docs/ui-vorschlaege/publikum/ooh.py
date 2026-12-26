"""Das „Oooh“ des Publikums (#129): viele Stimmen, die auf „o“ kurz hoch- und dann absinken.

Synthetisch erzeugt, ohne fremde Aufnahmen. Aufruf vom Repository aus:
python3 docs/ui-vorschlaege/publikum/ooh.py web/public/sounds/ooh.mp3
"""
import subprocess
import sys

import numpy as np

RATE = 44100
SECONDS = 1.7
VOICES = 36
# Formanten des Vokals „o“: Frequenz, Breite, Stärke.
FORMANTS = [(430, 90, 1.0), (820, 110, 0.55), (2500, 200, 0.06)]

rng = np.random.default_rng(129)
track = np.zeros(int(RATE * (SECONDS + 0.4)))

for _ in range(VOICES):
    seconds = SECONDS * rng.uniform(0.75, 1)
    t = np.arange(int(RATE * seconds)) / RATE
    p = t / seconds
    base = rng.choice([115, 135, 200, 230, 260]) * rng.uniform(0.92, 1.08)
    glide = 1 + 0.16 * np.sin(np.pi * np.minimum(1, p / 0.5)) * (p < 0.5) - 0.22 * np.maximum(0, p - 0.4)
    wobble = 1 + 0.008 * np.sin(2 * np.pi * rng.uniform(4, 6) * t + rng.uniform(0, 6))
    phase = 2 * np.pi * np.cumsum(base * glide * wobble) / RATE
    voice = np.zeros_like(t)
    for harmonic in range(1, int(3200 / base)):
        f = base * harmonic
        gain = sum(a / (1 + ((f - c) / w) ** 2) for c, w, a in FORMANTS)
        voice += gain * np.sin(harmonic * phase + rng.uniform(0, 6))
    envelope = np.minimum(1, t / rng.uniform(0.12, 0.25)) * np.minimum(1, (seconds - t) / 0.55)
    start = int(RATE * rng.uniform(0, 0.16))
    track[start : start + len(t)] += voice * envelope * rng.uniform(0.5, 1)

breath = np.convolve(rng.normal(0, 1, len(track)), np.ones(24) / 24, 'same')
track += breath * np.abs(track).max() * 0.05 * np.minimum(1, np.linspace(6, 0, len(track)))
track *= 0.8 / np.abs(track).max()
subprocess.run(
    ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
     '-b:a', '96k', sys.argv[1]],
    input=(track * 32767).astype(np.int16).tobytes(), check=True)
