"""The click of a photographer's camera at the red carpet (issue 459): the mirror flips up, the
shutter closes a moment later.

Synthesised, without any recording of others. Run from the repository:
python3 scripts/arrival-sounds/camera_click.py web/public/sounds/camera-click.mp3
"""
import subprocess
import sys

import numpy as np

RATE = 44100
SECONDS = 0.24
# Each clack: start in seconds, loudness, decay in seconds, ringing frequencies of the body.
CLACKS = [
    (0.004, 1.0, 0.007, [2100, 3400, 5200]),
    (0.017, 0.45, 0.005, [2900, 4600]),
    (0.088, 0.85, 0.009, [1700, 2800, 4300]),
    (0.103, 0.35, 0.006, [3300, 6100]),
]

rng = np.random.default_rng(459)
track = np.zeros(int(RATE * SECONDS))
for start, loudness, decay, ringing in CLACKS:
    begin = int(RATE * start)
    t = np.arange(len(track) - begin) / RATE
    noise = np.diff(rng.normal(0, 1, len(t) + 1)) * np.exp(-t / decay)
    body = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in ringing) / len(ringing)
    track[begin:] += loudness * (0.6 * noise + 0.8 * body * np.exp(-t / (decay * 1.6)))
track *= 0.8 / np.abs(track).max()
subprocess.run(
    ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
     '-b:a', '96k', sys.argv[1]],
    input=(track * 32767).astype(np.int16).tobytes(), check=True)
