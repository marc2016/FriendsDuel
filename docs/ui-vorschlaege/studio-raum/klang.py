"""Hörproben für das Studio (#197): Titelmelodie, Talkshow-Musik, Applaus, Kamerafahrt, Trommelwirbel.

Alles wird synthetisch erzeugt, ohne fremde Aufnahmen, im Stil von 8-Bit-Konsolen.
Aufruf vom Repository aus: python3 docs/ui-vorschlaege/studio-raum/klang.py
"""
import os
import subprocess
import wave

import numpy as np

RATE = 44100
OUT = os.path.join(os.path.dirname(__file__), '../../screenshots/studio-room/sounds')
rng = np.random.default_rng(7)


def note(name):
    names = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}
    base, octave = name[:-1], int(name[-1])
    semis = names[base[0]] + (1 if '#' in base else 0) + (octave - 4) * 12
    return 440.0 * 2 ** (semis / 12)


def square(freq, seconds, duty=0.5, volume=0.2):
    t = np.arange(int(RATE * seconds)) / RATE
    wave_ = np.where((t * freq) % 1 < duty, 1.0, -1.0) * volume
    env = np.minimum(1, np.linspace(0, 40, len(t))) * np.exp(-t * 2.5)
    return wave_ * env


def triangle(freq, seconds, volume=0.25):
    t = np.arange(int(RATE * seconds)) / RATE
    return (2 * np.abs(2 * ((t * freq) % 1) - 1) - 1) * volume * np.exp(-t * 1.5)


def noise_hit(seconds, decay, volume, highpass=True):
    n = rng.uniform(-1, 1, int(RATE * seconds))
    if highpass:
        n = np.diff(n, prepend=0)
    t = np.arange(len(n)) / RATE
    return n * np.exp(-t * decay) * volume


def place(track, sound, at):
    start = int(at * RATE)
    end = min(len(track), start + len(sound))
    track[start:end] += sound[: end - start]


def sequence(melody, beat, voice, total):
    track = np.zeros(int(RATE * total))
    at = 0.0
    for name, beats in melody:
        if name != '-':
            place(track, voice(note(name), beats * beat), at)
        at += beats * beat
    return track


def save(name, track):
    os.makedirs(OUT, exist_ok=True)
    track = track / max(1e-9, np.max(np.abs(track))) * 0.85
    path = os.path.join(OUT, name + '.wav')
    with wave.open(path, 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((track * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-b:a', '96k', path[:-4] + '.mp3'], check=True)
    os.remove(path)


def drums(total, beat, pattern):
    track = np.zeros(int(RATE * total))
    for i, hit in enumerate(pattern * int(total / (beat * len(pattern)) + 1)):
        at = i * beat
        if at >= total:
            break
        if hit == 'K':
            t = np.arange(int(RATE * 0.15)) / RATE
            place(track, np.sin(2 * np.pi * (120 - 300 * t) * t) * np.exp(-t * 25) * 0.6, at)
        elif hit == 'S':
            place(track, noise_hit(0.15, 22, 0.35), at)
        elif hit == 'h':
            place(track, noise_hit(0.05, 80, 0.12), at)
    return track


def title_jingle():
    beat = 0.15
    lead = [('C5', 1), ('E5', 1), ('G5', 1), ('C6', 2), ('G5', 1), ('C6', 4), ('-', 1),
            ('A5', 1), ('C6', 1), ('D6', 1), ('E6', 2), ('D6', 1), ('E6', 1), ('G6', 6)]
    bass = [('C3', 4), ('C3', 4), ('F3', 4), ('G3', 4), ('C3', 8)]
    total = sum(b for _, b in lead) * beat + 0.8
    track = sequence(lead, beat, lambda f, s: square(f, s + 0.05, 0.25, 0.22), total)
    track += sequence(bass, beat, lambda f, s: triangle(f, s), total)
    track += drums(total, beat * 2, ['K', 'h', 'S', 'h'])
    return track


def talk_show_loop():
    beat = 0.25
    chords = [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']]
    total = 16 * beat * 2
    track = np.zeros(int(RATE * total))
    for bar, chord in enumerate(chords * 2):
        for step in range(4):
            name = chord[step % 3]
            place(track, square(note(name), beat * 0.9, 0.125, 0.08), (bar * 4 + step) * beat)
        place(track, triangle(note(chord[0][0] + '2'), beat * 4, 0.22), bar * 4 * beat)
    melody = [('E5', 2), ('G5', 2), ('A5', 3), ('G5', 1), ('E5', 4), ('-', 4),
              ('F5', 2), ('A5', 2), ('G5', 3), ('E5', 1), ('D5', 4), ('-', 4)]
    track += sequence(melody, beat, lambda f, s: square(f, s, 0.5, 0.09), total)
    track += drums(total, beat, ['K', 'h', 'h', 'h', 'S', 'h', 'h', 'h'])
    return track


def applause():
    total = 5.0
    track = np.zeros(int(RATE * total))
    for _ in range(1400):
        at = rng.uniform(0, total - 0.1)
        swell = min(1, at / 0.8) * (1 if at < 3.4 else max(0, (total - at) / 1.6))
        if rng.uniform() < swell:
            place(track, noise_hit(0.06, rng.uniform(60, 110), rng.uniform(0.2, 0.5)), at)
    # a few whistles of happy viewers
    for at in (1.1, 2.3):
        t = np.arange(int(RATE * 0.5)) / RATE
        f = 1800 + 600 * np.sin(np.pi * t / 0.5)
        place(track, np.sin(2 * np.pi * np.cumsum(f) / RATE) * 0.08 * np.sin(np.pi * t / 0.5), at)
    return track


def camera_move():
    total = 1.6
    n = rng.uniform(-1, 1, int(RATE * total))
    t = np.arange(len(n)) / RATE
    out = np.zeros_like(n)
    level = 0.0
    for i in range(len(n)):
        cut = 0.02 + 0.25 * np.sin(np.pi * t[i] / total)
        level += cut * (n[i] - level)
        out[i] = level
    return out * np.sin(np.pi * t / total) ** 2


def drum_roll_and_ding():
    total = 2.6
    track = np.zeros(int(RATE * total))
    at = 0.0
    while at < 1.8:
        place(track, noise_hit(0.05, 60, 0.15 + 0.2 * at / 1.8), at)
        at += 0.035
    place(track, square(note('C6'), 0.8, 0.5, 0.25), 1.85)
    place(track, square(note('G6'), 0.8, 0.5, 0.18), 1.85)
    return track


if __name__ == '__main__':
    save('title-jingle', title_jingle())
    save('talk-show-music', talk_show_loop())
    save('applause', applause())
    save('camera-move', camera_move())
    save('drum-roll-ding', drum_roll_and_ding())
