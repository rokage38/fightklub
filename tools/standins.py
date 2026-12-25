"""Draws the stand-ins: plain mannequins that fight until somebody's own drawings are ready. Costs nothing, all of it is worked out here.
python3 tools/standins.py            everybody listed in world/standins.json
Writes art/<id>.json, art/<id>-N.webp, the phone set in art/s/, <id>-big.webp and <id>-face.webp, and the throw they share: world/fighters/standin-throw.js

A pose is where things are, in metres from the point between the feet, facing right: hip, how far the back leans, both hands, both ankles. Elbows and knees follow.
n is the near side (the right arm, held back), f the far side (the left, in front)."""
import json, math, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ART = os.path.join(ROOT, 'art'); PPM, SS, S, PAD, SMALL = 360, 3, 4096, 2, .5625
THIGH, SHIN, UPPER, FORE, BACK = .445, .445, .285, .265, .47

GUARD = dict(hip=(-.02, .875), lean=9, head=4, hn=(.2, 1.4), hf=(.4, 1.42), an=(-.27, .1), af=(.24, .08), tn=-14, tf=0, up=0)
def P(base=GUARD, **k): return {**base, **k}
def lerp(a, b, t): return {k: tuple(x + (y - x) * t for x, y in zip(a[k], b[k])) if isinstance(a[k], tuple) else a[k] + (b[k] - a[k]) * t for k in a}
def run(keys, n):                           # keys: [picture, pose, how it gets there: 1 even, below 1 fast first, above 1 fast last]
    out = []
    for i in range(n):
        j = max(q for q, k in enumerate(keys) if k[0] <= i); a = keys[j]; b = keys[min(j + 1, len(keys) - 1)]; t = (i - a[0]) / ((b[0] - a[0]) or 1); e = b[2] if len(b) > 2 else 0
        out.append(lerp(a[1], b[1], t ** e if e else t * t * (3 - 2 * t)))
    return out

# ---- moves ----
CROUCH = P(hip=(-.08, .5), lean=24, head=-10, hn=(.24, 1.0), hf=(.4, 1.04), an=(-.32, .11), tn=-18)
BLOCK = P(hip=(-.06, .83), lean=4, head=12, hn=(.2, 1.55), hf=(.27, 1.6))
def walk(i, n):
    q = i / n * 2 * math.pi; step = .26
    foot = lambda a: (step * math.cos(a), max(0, -math.sin(a)) * .1)       # back along the floor, forward through the air
    f, b = foot(q), foot(q + math.pi); return P(hip=(0, .87 + .018 * math.cos(2 * q)), an=(b[0] - .02, .08 + b[1]), af=(f[0] + .02, .08 + f[1]), tn=-10 * (b[1] > .02), tf=-10 * (f[1] > .02), hn=(.2, 1.4 + .015 * math.cos(2 * q)), hf=(.4, 1.42 + .015 * math.sin(2 * q)))
idle = [P(hip=(-.02 + .012 * math.sin(a), .87 + .01 * math.cos(a)), hn=(.2 + .012 * math.sin(a), 1.395 + .018 * math.cos(a - .7)), hf=(.4 + .012 * math.sin(a), 1.415 + .018 * math.cos(a - .9))) for a in np.arange(14) / 14 * 2 * math.pi]
JAB = P(hip=(.07, .855), lean=14, hf=(.84, 1.45), hn=(.24, 1.42)); CROSS = P(hip=(.13, .85), lean=20, hn=(.93, 1.44), hf=(.3, 1.4), an=(-.24, .13), tn=-34)
WIND = P(hip=(-.08, .85), lean=2, hf=(.3, 1.4), hn=(.02, 1.34))
KNEE = P(hip=(-.02, .9), lean=-8, head=8, hn=(.08, 1.3), hf=(.3, 1.45), an=(.2, .62), tn=-30); KICK = P(hip=(.02, .93), lean=-34, head=22, hn=(-.32, 1.12), hf=(.16, 1.4), an=(.8, 1.34), tn=52, af=(.06, .08))
SWEEP0 = P(CROUCH, an=(-.1, .12), af=(-.05, .08), hip=(-.12, .48), lean=10); SWEEP = P(CROUCH, hip=(-.2, .42), lean=-12, head=16, an=(.64, .12), tn=20, af=(-.14, .08), hn=(-.42, .5), hf=(.05, .92))
HOOK0 = P(hip=(-.03, .85), lean=6, hf=(.12, 1.25), hn=(.18, 1.42)); HOOK = P(hip=(.1, .86), lean=12, hf=(.72, 1.52), hn=(.16, 1.42), an=(-.22, .13), tn=-26)
UPPER0 = P(hip=(-.04, .68), lean=26, hn=(.14, .84), hf=(.36, 1.26)); UPPERCUT = P(hip=(.12, .93), lean=-6, head=-8, hn=(.6, 1.78), hf=(.2, 1.3), an=(-.2, .15), tn=-40)
OVER0 = P(hip=(-.14, .84), lean=-10, hn=(-.3, 1.62), hf=(.42, 1.42)); OVER = P(hip=(.2, .74), lean=36, head=-14, hn=(.98, 1.16), hf=(.32, 1.18), af=(.42, .08), an=(-.32, .15), tn=-40)
TUCK = P(hip=(0, .98), lean=14, an=(-.2, .5), af=(.16, .56), tn=-30, tf=-12, hn=(.16, 1.48), hf=(.34, 1.52)); AIRKICK = P(hip=(0, 1.0), lean=-26, head=16, an=(.8, .86), tn=20, af=(-.02, .56), tf=-30, hn=(-.26, 1.3), hf=(.2, 1.52))
REEL = P(hip=(-.06, .87), lean=-16, head=-26, hn=(-.02, 1.16), hf=(.3, 1.24)); REEL2 = P(hip=(-.12, .86), lean=-20, head=-20, hn=(-.1, 1.05), hf=(.22, 1.1)); FOLD = P(hip=(-.16, .84), lean=34, head=20, hn=(.24, .94), hf=(.34, .98))
BLOWN = P(hip=(-.12, .86), lean=22, head=26, hn=(.44, 1.2), hf=(.52, 1.26), an=(.18, .3), af=(.3, .34), tn=30, tf=30)
FLY = P(hip=(-.06, .74), lean=-30, head=20, hn=(.34, 1.16), hf=(.42, 1.2), an=(.58, .62), af=(.66, .7), tn=60, tf=60); CURL = P(hip=(-.1, .62), lean=-52, head=30, hn=(.2, 1.06), hf=(.28, 1.1), an=(.46, .8), af=(.54, .86), tn=70, tf=70)
FLAT = P(hip=(.1, .14), lean=-88, head=4, hn=(.1, .07), hf=(.0, .16), an=(.9, .1), af=(.94, .12), tn=66, tf=70); SPLASH = P(FLAT, hip=(.08, .16), hn=(-.02, .34), hf=(-.1, .4), an=(.72, .5), af=(.8, .54), head=12)
SIT = P(hip=(.02, .17), lean=-22, head=10, hn=(-.32, .1), hf=(.3, .62), an=(.42, .1), af=(.5, .09), tn=10, tf=6); KNEEL = P(hip=(-.06, .5), lean=20, head=8, hn=(.02, .6), hf=(.34, .62), an=(-.42, .12), af=(.28, .08), tn=-70)
SW = lambda a: P(hip=(-.42, 1.22), lean=62, head=-8, hn=(.17, 1.53), hf=(.19, 1.55), an=(-.42 - .86 * math.sin(math.radians(a)), 1.22 - .86 * math.cos(math.radians(a))), af=(-.42 - .84 * math.sin(math.radians(a - 8)), 1.22 - .84 * math.cos(math.radians(a - 8))), tn=-a, tf=-a)
GRAB = P(hip=(.08, .85), lean=16, hn=(.7, 1.4), hf=(.74, 1.44)); DIP = P(hip=(-.02, .62), lean=22, hn=(.5, 1.0), hf=(.54, 1.02)); LIFT = P(hip=(-.04, .88), lean=-6, head=-14, hn=(.06, 1.9), hf=(.12, 1.92)); SLAM = P(hip=(.12, .62), lean=52, head=-16, hn=(.86, .4), hf=(.9, .42), af=(.4, .08), an=(-.36, .15), tn=-40)
G = GUARD
MOVES = {
    'toss': dict(p=run([[0, G], [4, GRAB], [9, GRAB], [13, DIP], [18, LIFT, .6], [22, LIFT], [25, SLAM, 1.6], [29, SLAM], [35, G]], 36), fps=24),
    'swing': dict(p=[SW(50), SW(88)], fps=24),
    'idle': dict(p=idle, fps=12, loop=1),
    'walk': dict(p=[walk(i, 20) for i in range(20)], fps=32, loop=1, r=1.04),
    'back': dict(p=[walk(-i, 20) for i in range(20)], fps=30, loop=1, r=-1.04),
    'block': dict(p=run([[0, G], [3, BLOCK], [5, G]], 6), fps=30, hold=3), 'jolt': dict(p=run([[0, P(BLOCK, hip=(-.14, .82), lean=-5)], [2, BLOCK]], 3), fps=22),
    'crouch': dict(p=run([[0, P(hip=(-.03, .8))], [5, CROUCH]], 6), fps=26, hold=5),
    'low': dict(p=run([[0, CROUCH], [2, P(CROUCH, hf=(.74, 1.02), lean=32), .7], [3, P(CROUCH, hf=(.78, 1.02), lean=33)], [6, CROUCH]], 7), fps=26, y=1.0, dmg=4, step=.6, hit=[2, 3], chain=5),
    'sweep': dict(p=run([[0, CROUCH], [2, SWEEP0], [4, SWEEP, .7], [5, SWEEP], [8, CROUCH]], 9), fps=22, y=.2, dmg=9, step=1.2, hit=[3, 5], chain=7),
    'air': dict(p=run([[0, P(hip=(0, .84))], [2, TUCK], [3, TUCK], [5, P(hip=(0, .86))]], 6), fps=20),
    'airkick': dict(p=run([[0, TUCK], [2, AIRKICK, .6], [5, AIRKICK], [8, TUCK]], 9), fps=20, y=1.15, dmg=9, hit=[2, 5], chain=8),
    'land': dict(p=run([[0, P(CROUCH, hip=(-.05, .6))], [2, G]], 3), fps=22),
    'lunge': dict(p=run([[0, G], [4, OVER0], [7, OVER, 1.5], [9, OVER], [14, G]], 15), fps=28, y=1.35, dmg=12, step=2.0, hit=[6, 9], chain=12),
    'jab': dict(p=run([[0, G], [1, P(hf=(.32, 1.4), hip=(-.04, .87))], [3, JAB, .6], [4, JAB], [8, G]], 9), fps=30, y=1.45, dmg=4.2, step=1.2, hit=[3, 4], chain=6),
    'cross': dict(p=run([[0, G], [2, WIND], [4, CROSS, .7], [6, CROSS], [11, G]], 12), fps=28, y=1.44, dmg=6, step=1.4, hit=[4, 6], chain=8),
    'kick': dict(p=run([[0, G], [4, KNEE], [7, KICK, .6], [9, KICK], [12, KNEE], [16, G]], 17), fps=26, y=1.42, dmg=11, step=1.4, hit=[7, 9], chain=14),
    'hook': dict(p=run([[0, G], [2, HOOK0], [4, HOOK, .7], [5, HOOK], [9, G]], 10), fps=26, y=1.52, dmg=6.5, step=1.5, kind='mid', hit=[4, 5], chain=7),
    'upper': dict(p=run([[0, G], [3, UPPER0], [5, UPPERCUT, .7], [7, UPPERCUT], [12, G]], 13), fps=26, y=1.5, dmg=10, step=1.6, kind='heavy', hit=[4, 7], chain=9),
    'hit': dict(p=run([[0, P(REEL, lean=-8, head=-12)], [1, REEL], [2, REEL2], [4, REEL2], [6, FOLD], [10, G]], 11), fps=26),
    'down': dict(p=run([[0, FOLD], [1, BLOWN], [3, FLY], [6, CURL], [11, P(CURL, hip=(-.04, .34), lean=-72), 1], [12, SPLASH, 1], [14, SPLASH], [17, FLAT], [20, FLAT], [25, SIT], [28, KNEEL], [34, G]], 35), fps=26, land=12, lie=18),
    'win': dict(p=run([[0, G], [6, P(hip=(0, .91), lean=-2, head=-6, hn=(.1, 2.0), hf=(.16, 1.0), an=(-.16, .08), af=(.14, .08), tn=0)], [9, P(hip=(0, .91), lean=-2, head=-6, hn=(.1, 2.02), hf=(.16, 1.0), an=(-.16, .08), af=(.14, .08), tn=0)]], 10), fps=20),
}
# how somebody can be held: which picture, and which places on the body
HELD = {'reel': ('hit', 1, 'collar ankle waist'), 'hang': ('hit', 2, 'chest collar hand belly'), 'pull': ('hit', 6, 'chest'), 'drag': ('down', 1, 'hand waist neck'), 'curl': ('down', 5, 'collar waist hand belly'), 'bounce': ('down', 12, 'collar ankle waist'), 'settle': ('down', 14, 'ankle'), 'flat': ('down', 18, 'under collar ankle waist'), 'sw50': ('swing', 0, 'hand waist'), 'sw95': ('swing', 1, 'hand waist')}

# ---- body ----
rad = math.radians
def ik(a, b, l1, l2, side):                 # the joint between a and b, and b no further than it can reach. side: +1 bends one way, -1 the other
    dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1e-6; m = min(d, (l1 + l2) * .995); b = (a[0] + dx / d * m, a[1] + dy / d * m); d = m
    k = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - k * k)); ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    return (a[0] + ux * k - uy * h * side, a[1] + uy * k + ux * h * side), b
def body(p):
    hx, hy = p['hip']; l = rad(p['lean']); u = (math.sin(l), math.cos(l)); r = (u[1], -u[0]); at = lambda up, fw: (hx + u[0] * up + r[0] * fw, hy + u[1] * up + r[1] * fw)
    j = dict(hip=(hx, hy), waist=at(.16, .0), chest=at(BACK - .12, .0), neck=at(BACK + .04, .01), sn=at(BACK - .04, -.05), sf=at(BACK - .04, .06)); a = l + rad(p['head']); n = j['neck']; j['head'] = (n[0] + math.sin(a) * .17 + math.cos(a) * .03, n[1] + math.cos(a) * .17 - math.sin(a) * .03); j['ha'] = a
    j['en'], j['wn'] = ik(j['sn'], p['hn'], UPPER, FORE, -1); j['ef'], j['wf'] = ik(j['sf'], p['hf'], UPPER, FORE, -1)
    j['hpn'], j['hpf'] = at(0, -.035), at(0, .04); j['kn'], j['an'] = ik(j['hpn'], p['an'], THIGH, SHIN, 1); j['kf'], j['af'] = ik(j['hpf'], p['af'], THIGH, SHIN, 1); j['tn'], j['tf'] = p['tn'], p['tf']; j['front'] = at(.2, .13); j['breast'] = at(BACK - .14, .15); j['collar'] = at(BACK, .09); return j
def pins(j): return dict(neck=j['neck'], collar=j['collar'], chest=j['breast'], belly=j['front'], waist=j['waist'], hand=((j['wn'][0] + j['wf'][0]) / 2, (j['wn'][1] + j['wf'][1]) / 2), ankle=j['af'], under=(j['waist'][0], j['waist'][1] - .1))

INK = (14, 17, 32); LINE = .0105
def mixc(c, d, t): return tuple(round(a + (b - a) * t) for a, b in zip(c, d))
class Pen:
    def __init__(s, box, ppm): s.x0, s.y1 = box[0], box[3]; s.k = ppm * SS; s.im = Image.new('RGB', (math.ceil((box[2] - box[0]) * s.k), math.ceil((box[3] - box[1]) * s.k)), INK); s.a = Image.new('L', s.im.size); s.d, s.m = ImageDraw.Draw(s.im), ImageDraw.Draw(s.a)
    def q(s, p): return ((p[0] - s.x0) * s.k, (s.y1 - p[1]) * s.k)
    def bone(s, a, b, ra, rb, fill, grow=0, mask=False):
        A, B = s.q(a), s.q(b); ra, rb = (ra + grow) * s.k, (rb + grow) * s.k; dx, dy = B[0] - A[0], B[1] - A[1]; L = math.hypot(dx, dy)
        for d, f in ([(s.d, fill)] + ([(s.m, 255)] if mask else [])):
            for c, r in ((A, ra), (B, rb)): d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=f)
            if L > 1: nx, ny = -dy / L, dx / L; d.polygon([(A[0] + nx * ra, A[1] + ny * ra), (B[0] + nx * rb, B[1] + ny * rb), (B[0] - nx * rb, B[1] - ny * rb), (A[0] - nx * ra, A[1] - ny * ra)], fill=f)
    def limb(s, parts, dark=0):             # one outline round all of it, then shade, then light from in front and above
        for a, b, ra, rb, c in parts: s.bone(a, b, ra, rb, INK, LINE, True)
        for a, b, ra, rb, c in parts: s.bone(a, b, ra, rb, mixc(mixc(c, INK, .34), INK, dark))
        for a, b, ra, rb, c in parts: o = lambda p, r: (p[0] + r * .17, p[1] + r * .2); s.bone(o(a, ra), o(b, rb), ra * .76, rb * .76, mixc(c, INK, dark))
def draw(p, look, ppm=PPM):
    j = body(p); X = [v[0] for v in j.values() if isinstance(v, tuple)]; Y = [v[1] for v in j.values() if isinstance(v, tuple)]; m = .3; box = (min(X) - m, min(Y) - m, max(X) + m, max(Y) + m); s = Pen(box, ppm); skin, top, legs, hand = [tuple(int(look[k][i:i + 2], 16) for i in (1, 3, 5)) for k in ('skin', 'top', 'legs', 'hands')]
    def arm(q, dark): S0, E, W = j['s' + q], j['e' + q], j['w' + q]; d = (W[0] - E[0], W[1] - E[1]); L = math.hypot(*d) or 1; F = (W[0] + d[0] / L * .035, W[1] + d[1] / L * .035); M = tuple(a + (b - a) * .72 for a, b in zip(S0, E)); s.limb([(M, E, .05, .046, skin), (E, W, .047, .037, skin), (S0, M, .074, .066, top), (W, F, .05, .056, hand)], dark)
    def leg(q, dark):
        H, K, A = j['hp' + q], j['k' + q], j['a' + q]; t = rad(j['t' + q]); fw = (math.cos(t), math.sin(t)); dn = (math.sin(t), -math.cos(t)); heel = (A[0] - fw[0] * .045 + dn[0] * .03, A[1] - fw[1] * .045 + dn[1] * .03); toe = (A[0] + fw[0] * .15 + dn[0] * .042, A[1] + fw[1] * .15 + dn[1] * .042); B = tuple(a + (b - a) * .88 for a, b in zip(K, A))
        s.limb([(B, A, .043, .043, skin), (heel, toe, .047, .034, (236, 238, 244)), (H, K, .098, .07, legs), (K, B, .068, .052, legs)], dark)
    arm('f', .22); leg('f', .22); leg('n', 0)
    s.limb([(j['neck'], j['head'], .048, .05, skin)], .1); s.limb([(j['hip'], j['waist'], .118, .112, legs), (j['waist'], j['chest'], .118, .148, top), (j['chest'], tuple(a + (b - a) * .72 for a, b in zip(j['chest'], j['neck'])), .148, .1, top)])
    a = j['ha']; H = j['head']; u, r = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a)); c0, c1 = (H[0] + u[0] * .035, H[1] + u[1] * .035), (H[0] - u[0] * .045 + r[0] * .022, H[1] - u[1] * .045 + r[1] * .022); s.limb([(c0, c1, .104, .078, skin)])
    # a mannequin has no face: only the line where one would go
    e0, e1 = [s.q((H[0] + r[0] * x + u[0] * .012, H[1] + r[1] * x + u[1] * .012)) for x in (.035, .1)]; s.d.line([e0, e1], fill=mixc(skin, INK, .45), width=round(.008 * s.k))
    arm('n', 0)
    im = s.im.convert('RGB').resize((s.im.width // SS, s.im.height // SS), Image.BOX); al = s.a.resize(im.size, Image.BOX); im.putalpha(al); b = al.getbbox(); return im.crop(b), box[0] * ppm + b[0], b[1] - box[3] * ppm, j

def tip(im, ox): a = np.asarray(im)[..., 3] > 100; return round((np.where(a.any(0))[0][-1] + ox) / PPM, 3)
def hull(im, ox, oy): ys, xs = np.where(np.asarray(im)[..., 3] > 100); i = [np.argmax(xs * math.cos(t) + ys * math.sin(t)) for t in np.arange(16) * math.pi / 8]; return [[round(float(xs[q] + ox) / PPM, 3), round(-float(ys[q] + oy) / PPM, 3)] for q in i]
def make(who):
    id, look = who; pics, meta, first, bones = [], {}, {}, []
    for name, m in MOVES.items():
        f = []
        for p in m['p']:
            k = json.dumps(p)
            if k not in first: first[k] = len(pics); im, ox, oy, j = draw(p, look); pics.append((im, ox, oy)); bones.append(j)
            f.append(first[k])
        n = len(f); d = {k: v for k, v in m.items() if k not in ('p', 'r')}; r = m.get('r', 0); meta[name] = {'f': f, 'r': [round(r * i / n, 4) for i in range(n)], **d}
        if r: meta[name]['speed'] = round(abs(r) / n * m['fps'], 3)
        if 'hit' in m: meta[name]['tip'] = max(tip(*pics[q][:2]) for q in f[m['hit'][0]:m['hit'][1] + 1])
    grip = {}
    for k, (mv, i, want) in HELD.items(): q = meta[mv]['f'][i]; P0 = pins(bones[q]); grip[k] = {'f': q, 'pins': {w: [round(v, 3) for v in P0[w]] for w in want.split()}, 'hull': hull(*pics[q])}
    order = sorted(range(len(pics)), key=lambda i: -pics[i][0].height); sheets, spots = [], [None] * len(pics); x = y = row = 0
    for i in order:
        im, ox, oy = pics[i]
        if not sheets or x + im.width + PAD > S: x = 0; y += row + PAD if sheets else 0; row = 0
        if not sheets or y + im.height > S: sheets.append(Image.new('RGBA', (S, S))); x = y = row = 0
        sheets[-1].paste(im, (x, y)); spots[i] = [len(sheets) - 1, x, y, im.width, im.height, round(ox, 1), round(oy, 1)]; x += im.width + PAD; row = max(row, im.height)
    for f in os.listdir(ART):
        if re.fullmatch(id + r'-\d+\.webp', f): os.remove(f'{ART}/{f}')
    os.makedirs(ART + '/s', exist_ok=True)
    for n, a in enumerate(sheets):
        h = min(S, -(-a.getbbox()[3] // 16) * 16); a = a.crop((0, 0, S, h)); a.save(f'{ART}/{id}-{n}.webp', quality=82, method=4); a.convert('RGBa').resize((round(S * SMALL), round(h * SMALL)), Image.LANCZOS).convert('RGBA').save(f'{ART}/s/{id}-{n}.webp', quality=80, method=4)
    big, ox, oy, _ = draw(GUARD, look, 800); big.save(f'{ART}/{id}-big.webp', quality=88, method=5); tall = round(-pics[meta['idle']['f'][0]][2] / PPM, 3)
    H = big.height * .27; W = H * 184 / 208; hx = body(GUARD)['head'][0] * 800 - ox; c = big.crop((round(hx - W / 2), round(-H * .1), round(hx + W / 2), round(H * .9))).resize((184, 208), Image.LANCZOS); b = Image.new('RGB', (184, 208), look['back']); b.paste(c, (0, 0), c)
    if not look.get('card'): b.save(f'{ART}/{id}-face.webp', quality=84)      # somebody drawn for the menus keeps their own face
    # somebody taller is the same drawing with fewer dots to the metre, so everything measured in metres grows with it
    k = size(look); tall = round(tall * k, 3); mul = lambda l: [[round(v * k, 3) for v in p] for p in l]
    for d in meta.values(): d['r'] = [round(v * k, 4) for v in d['r']]; d.update({q: round(d[q] * k, 3) for q in ('speed', 'tip') if q in d})
    for g in grip.values(): g['pins'] = dict(zip(g['pins'], mul(g['pins'].values()))); g['hull'] = mul(g['hull'])
    json.dump({'ppm': round(PPM / k, 3), 'tall': tall, 'sheets': len(sheets), 'spots': spots, 'moves': meta, 'side': 1, 'big': {'x': round(ox / 800 * k, 4), 'top': round(-oy / 800 * k, 4), 'w': round(big.width / 800 * k, 4), 'h': round(big.height / 800 * k, 4)}, 'grip': grip}, open(f'{ART}/{id}.json', 'w'), separators=(',', ':'))
    return id, len(pics), len(sheets), sum(os.path.getsize(f'{ART}/{f}') for f in os.listdir(ART) if f.startswith(id)) // 1024, tall
def size(look): return look.get('cm', 173) / 173      # 173 cm is how tall the mannequin is drawn, next to Ro at 175
def throw():                                # the other one goes where the hands are. The forearms come in front again while they hold
    J = [body(p) for p in MOVES['toss']['p']]; hand = lambda i: [round((J[i]['wn'][k] + J[i]['wf'][k]) / 2 + (.03 if k == 0 else .02), 3) for k in (0, 1)]; keys = []
    for i, how, by, turn in [(4, 'reel', 'collar', 0), (9, 'reel', 'collar', -3), (10, 'curl', 'belly', 8), (13, 'curl', 'belly', 26), (15, 'curl', 'belly', 56), (18, 'curl', 'belly', 86), (22, 'curl', 'belly', 90), (23, 'curl', 'belly', 110), (24, 'curl', 'belly', 150)]: keys.append([i, *hand(i), how, by, turn])
    x = hand(25)[0] + .12; keys += [[25, x, .2, 'flat', 'waist', 0], [40, x, .2, 'flat', 'waist', 0]]
    over = [[i, i, [[*[round(v, 3) for v in J[i]['en']], *[round(v, 3) for v in J[i]['wn']], .075]]] for i in range(4, 25)]
    T = dict(start=1, end=33, pace=[[1, .55], [9, .5], [18, .3], [22, .55], [26, .5]], ev=[[4, 'grab'], [13, 'swing'], [23, 'swing'], [25, 'slam']], keys=keys, over=over, pics=list(range(len(J))))
    open(ROOT + '/world/fighters/standin-throw.js', 'w').write('/* Written by tools/standins.py. What the numbers mean is in engine/grip.js */\nexport default ' + json.dumps(T, separators=(',', ':')) + ';\n')
if __name__ == '__main__':
    throw(); who = json.load(open(ROOT + '/world/standins.json')); L = [(k, {'skin': '#c9cfdb', 'legs': '#2b3148', 'hands': '#f3f5fa', 'back': '#1b2550', **v}) for k, v in who.items() if len(sys.argv) < 2 or k in sys.argv[1:]]
    open(ROOT + '/world/fighters/standin-size.js', 'w').write('/* Written by tools/standins.py from the cm in world/standins.json: how much bigger than the mannequin each one is */\nexport default ' + json.dumps({k: round(size(v), 4) for k, v in who.items()}) + ';\n')
    with ProcessPoolExecutor() as ex:
        for r in ex.map(make, L): print('%s: %d pictures, %d sheets, %d KB, %.3f m' % r)
