#!/usr/bin/env python3
"""Makes the sounds that were not recorded for this game, out of two packs of CC0 ones (free for anything, no credit needed):
     npm pack game-sound-effects @fastmotion/sfx      each unpacked into a folder of its own
   python3 tools/sounds.py FOLDER                     FOLDER holds both
   SPEC: name of the file in snd/, how loud (the loudest 30 ms), how long at most, then the layers: file, how much of it, when it comes in, from where in it, how much of it, how fast.
   Any level is only a start: MIX in engine/audio.js has the last word."""
import subprocess, sys, os, numpy as np
SR = 48000
SPEC = {
    # a parked car, or anything made of tin: a crash, a dull panel under it, no ring
    'crunch0': (.42, 1.5, [('car_crash-1', 1), ('impactPlate_heavy_001', 1.1), ('impactSoft_heavy_000', .6)]),
    'crunch1': (.42, 1.5, [('car_crash-2', 1), ('impactPlate_heavy_004', 1.1), ('impactSoft_heavy_002', .6)]),
    'crunch2': (.42, 1.3, [('ice-4', .8, 0, .2, .7), ('car_crash-1', .5, .03, 0, 1, .82), ('impactPlate_medium_003', 1.2)]),
    # a blow that sends somebody
    'smash0': (.45, 1.0, [('impactPunch_heavy_000', 1), ('explosionCrunch_000', .5, .01)]),
    'smash1': (.45, 1.0, [('impactPunch_heavy_002', 1), ('impactWood_heavy_001', .7), ('boom-hit-medium', 1.1, .01)]),
    'smash2': (.45, 1.0, [('impactSoft_heavy_001', 1), ('slap-1', .5), ('lowFrequency_explosion_001', .5, .0, .04)]),
    # somebody hitting the ground
    'quake0': (.45, .9, [('ground_slam-1', 1), ('impactSoft_heavy_000', 1)]),
    'quake1': (.45, .9, [('ground_slam-2', 1), ('impactSoft_heavy_003', 1)]),
    'quake2': (.45, .9, [('ground_slam-4', 1), ('impactSoft_heavy_004', 1)]),
    'quake3': (.45, .9, [('ground_slam-5', 1), ('impactWood_heavy_002', 1)]),
    # everything goes at once
    'burst0': (.42, 1.5, [('explosionCrunch_002', 1), ('boom-hit-strong', 1.2)]),
    'burst1': (.42, 1.5, [('explosionCrunch_001', 1), ('impactPunch_heavy_001', .8)]),
    # the one blow of an ending
    'epic0': (.48, 3, [('cinematic-slam-massive', 1)]),
    'epic1': (.48, 3, [('cinematic-drum-massive', 1), ('explosionCrunch_003', .35)]),
    'epic2': (.48, 3, [('cinematic-thunder-massive', 1), ('impactPunch_heavy_004', .5)]),
    # a steel door
    'iron0': (.4, 1.2, [('mechanical-latch-heavy', 1.2, .02), ('impactPlate_heavy_003', 1), ('impactMetal_heavy_001', .4)]),
    'iron1': (.4, 1.2, [('mechanical-lock-heavy', 1.2, .02), ('impactPlate_heavy_002', 1), ('impactMetal_heavy_003', .4)]),
    # a blow knocked aside, in time
    'snap0': (.34, .4, [('wood_chop-2', 1), ('impactPunch_medium_001', .5)]),
    'snap1': (.34, .4, [('wood_chop-4', 1), ('impactPunch_medium_003', .5)]),
    'snap2': (.34, .4, [('slap-1', .8), ('impactWood_medium_002', .7)]),
    # it all rushes in before a special
    'rush0': (.34, 1.2, [('reverse-whoosh-short-strong', 1), ('whoosh-medium-hard', .7, .1)]),
    'rush1': (.34, 1.2, [('reverse-whoosh-short-strong', 1, 0, 0, 9, 1.15), ('zip-in-hard', .5, .1)]),
    # who takes the round; the wrong arrow; all right; ready; money in
    'taken0': (.42, 2, [('cinematic-drum-big', 1)]),
    'wrong0': (.3, .7, [('notification-failure-knock', 1)]),
    'right0': (.24, 1, [('notification-success-pluck', 1)]),
    'ready0': (.22, 1, [('notification-attention-clear', 1)]),
    'paid0': (.28, 1.2, [('cash-1', 1)]),
    # air: more of it, so that nobody hears the same one twice
    'swing4': (.22, .35, [('swish-hard', 1)]), 'swing5': (.22, .35, [('swish-medium', 1)]), 'swing6': (.22, .35, [('whoosh-fast-hard', 1)]),
    'bigswing3': (.3, .6, [('whoosh-medium-hard', 1)]), 'bigswing4': (.3, .6, [('whoosh-fast-medium', 1)]), 'bigswing5': (.3, .6, [('whoosh-medium-medium', 1)]),
    # everybody's power-up is their own
    'pw-pun0': (.42, 2.2, [('roar-2', 1), ('boom-hit-strong', .9)]),
    'pw-yas0': (.4, 1.6, [('electric-1', .7, 0, 2.6, 1.2), ('chain-3', .7, .1), ('boom-hit-medium', 1.2)]),
    'pw-aram0': (.38, 1.6, [('bubbles-5', .9), ('bubbles-2', .9, .22), ('bubbles-3', .8, .5), ('bubbles-5', .9, .68, 0, 9, .85), ('boom-hit-medium', 1)]),
    'pw-ro0': (.42, 1.6, [('drum-3', .7), ('drum-3', .85, .15), ('drum-4', 1.1, .3), ('boom-hit-medium', .8, .3)]),
    'pw-bk0': (.38, 1.6, [('lighter-3', .7), ('matchstick-1', .8, .12), ('impactPunch_heavy_003', 1, .42), ('impactPunch_heavy_001', 1.1, .58)]),
    'pw-hass0': (.36, 2.2, [('crowd-1', .9, 0, 1.4, 2.1), ('drum-2', .8), ('drum-2', .8, .24), ('drum-3', 1, .48)]),
    'pw-ahmz0': (.42, 1.6, [(('drum-2', 'drum-3')[i % 2] if i < 7 else 'drum-4', .55 + i * .07, i * .085) for i in range(8)]),
    'pw-scribz0': (.36, 1.8, [('drink-2', .8), ('impactGlass_light_000', .7, .42), ('impactGlass_light_003', .5, .5), ('boom-hit-medium', 1, .42)]),
}
def load(root, name):
    hit = [os.path.join(d, f) for d, _, F in os.walk(root) for f in F if f in (name + '.mp3', name + '.flac')]
    if len(hit) != 1: raise SystemExit(f'{name}: {len(hit)} files')
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', hit[0], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def loud(a): return np.sqrt(np.convolve(a * a, np.ones(1440) / 1440, 'same')).max()
def mix(root, secs, layers):
    out = np.zeros(int(secs * SR))
    for L in layers:
        name, g, at, start, take, rate = (list(L) + [0, 0, 9, 1][len(L) - 2:]); a = load(root, name)[int(start * SR):int((start + take) * SR)]
        if rate != 1: a = np.interp(np.arange(0, len(a) - 1, rate), np.arange(len(a)), a)
        if start or take < 9: n = min(len(a), int(.02 * SR)); a[:n] *= np.linspace(0, 1, n); n = min(len(a), int(.25 * SR)); a[-n:] *= np.linspace(1, 0, n)
        a = a / loud(a) * g; i = int(at * SR); n = min(len(a), len(out) - i); out[i:i + n] += a[:n]
    n = int(.12 * SR); out[-n:] *= np.linspace(1, 0, n); return out
def buzzer():
    """the horn that says the next man is in"""
    t = np.arange(int(.75 * SR)) / SR; a = sum(np.sign(np.sin(2 * np.pi * f * t)) * g for f, g in ((174, .5), (176.5, .5), (220, .35))); k = np.exp(-np.arange(200) / 14); a = np.convolve(a, k / k.sum(), 'same'); return a * np.minimum(1, t / .012) * np.minimum(1, (.75 - t) / .08)
def whistle():
    """a referee's, with the pea going round in it"""
    t = np.arange(int(.62 * SR)) / SR; pea = .5 + .5 * np.sin(2 * np.pi * 38 * t); f = 2750 + 130 * pea; a = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.13) / SR) + .1 * np.random.default_rng(1).standard_normal(len(t)); return a * (.45 + .55 * pea) * np.minimum(1, t / .015) * np.minimum(1, (.62 - t) / .06)
if __name__ == '__main__':
    root = sys.argv[1]; made = {k: (v[0], mix(root, v[1], v[2])) for k, v in SPEC.items()}; made['buzz0'] = (.26, buzzer()); made['pw-gus0'] = (.18, whistle())
    for k, (level, a) in made.items():
        a = a * level / loud(a); top = np.abs(a).max(); a = np.tanh(a * 1.0) if top > .97 else a
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '112k', f'snd/{k}.mp3'], input=a.astype(np.float32).tobytes(), check=True); print(k, f'{len(a) / SR:.2f}s peak {top:.2f}')
