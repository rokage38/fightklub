#!/usr/bin/env python3
"""Makes the loop somebody's song carries on with after their finisher:
    python3 tools/carry.py <name> <song file> <from> <to> [<from> <to> ...]
from and to: seconds in the song. Several stretches are played one after another. Where one ends and the next begins (and the last and the first) the song has to be at the same place in the bar: the same music, whole bars apart.
Every end is moved by up to 25 ms to where the two fit best, and blended over. Writes snd/loop-<name>.mp3 and prints from and to for LOOPS in world/world.js, and how well each join fits (1 is the very same recording). Needs numpy, scipy and ffmpeg."""
import os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
SR, PAD, MIX = 44100, .25, .03
name, song, cuts = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3:]]; P = [[a, b] for a, b in zip(cuts[::2], cuts[1::2])]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', song, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
y = np.frombuffer(raw, 'f4').reshape(-1, 2); m = y.mean(1); at = lambda s: int(round(s * SR))
def fit(end, start, w=.6, near=.025):
    """the end that runs best into this start, looking at what is on both sides of it"""
    w = min(w, start, len(m) / SR - end - near - .01, end - near); q = m[at(start - w):at(start + w)]; g = m[at(end - w - near):at(end - w - near) + len(q) + 2 * at(near)]
    e = np.r_[0, (g.astype('f8') ** 2).cumsum()]; c = fftconvolve(g, q[::-1], 'valid') / np.sqrt(np.maximum((e[len(q):] - e[:-len(q)])[:len(g) - len(q) + 1], 1e-9)) / np.linalg.norm(q); k = int(c.argmax()); return end - near + k / SR, float(c[k])
out = []; n = at(MIX); u = np.linspace(0, 1, n)[:, None]
for i, (a, b) in enumerate(P):
    nxt = P[(i + 1) % len(P)][0]; b, how = fit(b, nxt); x = y[at(a):at(b)].copy()
    before = y[at(nxt) - n:at(nxt)]; k = np.sqrt if how < .6 else (lambda v: v); x[-n:] = x[-n:] * k(1 - u) + before * k(u); out.append(x); print(f'{b:.3f} into {nxt:.3f}: {how:.2f}')
x = np.concatenate(out); L = len(x) / SR; p = at(PAD); full = np.concatenate([x[-p:], x, x[:p]])
f = tempfile.mktemp('.wav'); wavfile.write(f, SR, full); dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'snd', f'loop-{name}.mp3')
# one gain for all of it: anything that rides the level would be heard at the join
I = [l for l in subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines() if ' I:' in l][-1]; g = -14 - float(I.split()[1]); g = min(g, -1 - 20 * np.log10(np.abs(full).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={g:.2f}dB', '-map_metadata', '-1', '-ar', str(SR), '-ac', '2', '-b:a', '128k', dst], check=True); os.unlink(f)
print(f"{name}: from: {PAD}, to: {PAD + L:.4f} ({L:.3f} s, turned {g:+.1f} dB)")
