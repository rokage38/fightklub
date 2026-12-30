"""Whoever lands a blow in a full-screen shot used to be a black glove, because the clip is made once and has to fit anybody. This takes the glove out and draws the real arm.
python3 tools/arms.py fist           an arm for every fighter: img/reels/fist-<id>.webp (and fist-pun2, for when he has turned)
python3 tools/arms.py hit [id ...]   the shot of somebody being hit without the glove, and where it was: img/reels/<id>-h.reel out of <id>-v.reel
python3 tools/arms.py more           a few more poses of everybody: img/reels/<id>-t.reel (idle, walk, head)
python3 tools/arms.py film [id ...]  the shots of a finisher that still had a black figure in them: img/reels/<id>-k.reel. Where he was is either painted over, with where to stand somebody (at), or left as a hole for a colour to show through
The arm is Ro's, traced from his own film, in everybody's skin and sleeve; Ahmz's is his own, with the wraps on it."""
import io, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from stand import IDS, REELS, read, shadow, webp, write
def frame(p, s, k): L, F = read(REELS / f'{p}.reel'); return Image.open(io.BytesIO(F[L['shots'][s][0] + k])).convert('RGB')
def smooth(P, n=8):
    """a soft line through the points"""
    P = np.array(P, float); out = []; N = len(P)
    for i in range(N):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % N], P[(i + 2) % N]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(p) for p in out]
def cutout(im, P, soft=1):
    S = 4; m = Image.new('L', (im.width * S, im.height * S)); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in P], fill=255); m = m.resize(im.size, Image.LANCZOS); o = im.convert('RGBA'); o.putalpha(m); return o
ARM = [(0, 239), (60, 239), (110, 239), (168, 233), (205, 240), (300, 235), (380, 229), (440, 224), (490, 220), (518, 219), (540, 227), (556, 246), (563, 284), (574, 330), (582, 380), (587, 424), (581, 440), (560, 452), (538, 463), (536, 484), (524, 502), (498, 509), (470, 516), (450, 512), (438, 497), (441, 480), (412, 475), (385, 477), (340, 473), (300, 463), (268, 448), (245, 432), (226, 418), (212, 412), (160, 413), (105, 416), (50, 423), (0, 436)]
WRAP = [(312, 230), (330, 221), (362, 214), (400, 219), (440, 226), (466, 210), (500, 185), (540, 172), (600, 166), (660, 170), (720, 176), (758, 180), (800, 160), (828, 148), (836, 126), (890, 100), (940, 66), (985, 46), (1010, 40), (1012, 200), (1008, 330), (980, 280), (948, 236), (918, 262), (880, 280), (820, 300), (775, 325), (730, 358), (700, 380), (672, 388), (610, 398), (540, 404), (470, 412), (430, 408), (395, 410), (368, 405), (345, 398), (340, 372), (326, 345), (314, 318), (316, 290), (310, 258)]
# skin as it is lit in their own films, and what they wear on the arm: colour, shade, what it is
SKIN = dict(pun='#dd9f7c', gus='#cf9a72', yas='#cd9676', aram='#d6a27e', ro='#dfa46a', bk='#b98063', hass='#c48c66', scribz='#eab295', mo='#d79a72', wishah='#e0a880')
SLEEVE = dict(bk=('#aeb0bd', '#7e8094', 'puffer'), aram=('#2b2a31', '#1b1a21', 'specks'), scribz=('#6f7348', '#4c5033', 'parka'))
def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
W, H, X0, TOP, FIST = 1040, 580, 12, 170, 240      # the picture of an arm: fist on the left, X0 in; the knuckles from TOP to TOP + FIST
def fist(i):
    if i == 'ahmz':
        a = cutout(frame('ahmz-g', 'arm', 20), smooth(WRAP)).crop((280, 30, 1020, 430)); k = FIST / 185; a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); o = Image.new('RGBA', (W, H)); o.alpha_composite(a, (X0 - round(28 * k), TOP - round(186 * k) + 4)) if TOP - round(186 * k) + 4 >= 0 else o.paste(a.crop((0, round(186 * k) - 4 - TOP, a.width, a.height)), (max(0, X0 - round(28 * k)), 0)); return save(i, o)
    a = cutout(frame('ro-g', 'inch', 0), smooth(ARM)).transpose(Image.FLIP_LEFT_RIGHT).crop((1120 - 590, 200, 1120, 530)); p = np.array(a).astype(float); v = p[..., :3]; lum = v.max(2) / 255
    base = hx('#e2ab6f'); to = hx('#6fbf2e') if i == 'pun2' else hx(SKIN[i]); q = v / base * to; q = np.where((lum < .3)[..., None], v * [.9, .85, .95], q); p[..., :3] = np.clip(q, 0, 255); a = Image.fromarray(p.astype('uint8'), 'RGBA')
    # longer than he was filmed: the end of the forearm, drawn out to the side and a little thicker as it goes
    o = Image.new('RGBA', (W, H)); n = 520; q = np.array(a); c = q[:, n:n + 1]; t = np.zeros((H, W, 4), 'uint8'); y0 = TOP - 18; mid = 105
    for x in range(X0 + n, W): z = 1 + (x - X0 - n) / 1500; col = cv2.resize(c, (1, round(a.height * z)), interpolation=cv2.INTER_LINEAR).reshape(-1, 4); y = y0 + mid - round(mid * z); t[y:y + len(col), x] = col[:H - y]
    o.alpha_composite(Image.fromarray(t)); o.paste(a.crop((0, 0, n, a.height)), (X0, y0)); s = SLEEVE.get(i)
    if s: o.alpha_composite(sleeve(*s))
    return save(i, o)
def sleeve(c, d, kind):
    S = 3; o = Image.new('RGBA', (W * S, H * S)); g = ImageDraw.Draw(o); R = np.random.default_rng(3); c, d = (tuple(int(q) for q in hx(k)) + (255,) for k in (c, d)); ink = (18, 16, 22, 255); x0 = 392; y0, y1 = TOP - 18, TOP + 214; z = 1.0
    top = lambda x: y0 - 10 - (x - x0) * .055 - (8 * abs(np.sin((x - x0) / 62)) if kind == 'puffer' else 3 * np.sin((x - x0) / 40)); low = lambda x: y1 + 14 + (x - x0) * .10 + (10 * abs(np.sin((x - x0) / 62 + .5)) if kind == 'puffer' else 4 * np.sin((x - x0) / 47))
    X = np.arange(x0, W + 8, 4); P = [(x * S, top(x) * S) for x in X] + [(x * S, low(x) * S) for x in X[::-1]]; g.polygon(P, fill=c); m = Image.new('L', o.size); ImageDraw.Draw(m).polygon(P, fill=255)
    sh = Image.new('RGBA', o.size); q = ImageDraw.Draw(sh); q.polygon([(x * S, (y0 + (y1 - y0) * (.66 + .05 * np.sin(x / 33)) + (x - x0) * .03) * S) for x in X] + [(x * S, (H + 40) * S) for x in X[::-1]], fill=d)
    if kind == 'puffer':
        for x in range(x0 + 62, W, 78): q.line([((x + 16 * np.sin(t * np.pi)) * S, (top(x) + (low(x) - top(x)) * t) * S) for t in np.linspace(0, 1, 24)], fill=d, width=9 * S); q.line([((x + 16 * np.sin(t * np.pi)) * S, (top(x) + (low(x) - top(x)) * t) * S) for t in np.linspace(0, 1, 24)], fill=ink, width=2 * S)
    if kind == 'specks':
        for _ in range(150): x, y, a = R.uniform(x0 + 60, W), R.uniform(y0, y1 + 40), R.uniform(0, 3.1); q.line([((x - 7 * np.cos(a)) * S, (y - 7 * np.sin(a)) * S), ((x + 7 * np.cos(a)) * S, (y + 7 * np.sin(a)) * S)], fill=(196, 194, 200, 255), width=4 * S)
    if kind != 'puffer':
        for x, u, l in [(x0 + 90, .1, 60), (x0 + 130, .9, -70), (x0 + 230, .06, 90), (x0 + 300, .92, -90), (x0 + 400, .1, 70), (x0 + 470, .85, -80)]: q.line([((x + l * t) * S, (top(x) + (low(x) - top(x)) * (u + (.32 if u < .5 else -.3) * t ** .7)) * S) for t in np.linspace(0, 1, 16)], fill=ink, width=round(2.4 * S))
    # the cuff
    cuff = dict(puffer=(30, 30, 42, 255), specks=(20, 19, 24, 255), parka=d)[kind]; q.polygon([((x0 - 6 + 8 * np.sin(t * np.pi)) * S, (top(x0) - 2 + (low(x0) - top(x0) + 4) * t) * S) for t in np.linspace(0, 1, 20)] + [((x0 + 46 + 10 * np.sin(t * np.pi)) * S, (top(x0) - 2 + (low(x0) - top(x0) + 4) * t) * S) for t in np.linspace(1, 0, 20)], fill=cuff, outline=ink, width=3 * S)
    for k in range(6, 20): y = top(x0) + (low(x0) - top(x0)) * (k - 5) / 15; q.line([((x0 + 6) * S, y * S), ((x0 + 46) * S, y * S)], fill=ink, width=round(1.2 * S))
    m2 = Image.new('L', o.size); w = ImageDraw.Draw(m2); w.polygon(P, fill=255); w.polygon([((x0 - 8 + 8 * np.sin(t * np.pi)) * S, (top(x0) - 3 + (low(x0) - top(x0) + 6) * t) * S) for t in np.linspace(0, 1, 20)] + [((x0 + 46) * S, (low(x0) + 3) * S), ((x0 + 46) * S, (top(x0) - 3) * S)], fill=255)
    o.alpha_composite(sh); g = ImageDraw.Draw(o); g.line([(x * S, top(x) * S) for x in X], fill=ink, width=4 * S); g.line([(x * S, low(x) * S) for x in X], fill=ink, width=4 * S); m2 = m2.filter(ImageFilter.MaxFilter(5)); r = Image.new('RGBA', o.size); r.paste(o, (0, 0), m2); return r.resize((W, H), Image.LANCZOS)
def save(i, o): o.save(REELS / f'fist-{i}.webp', quality=86, method=6); print(i, (REELS / f'fist-{i}.webp').stat().st_size // 1024, 'KB')
# the row through the middle of the glove, how dark it is, and its top and bottom without the thumb
HIT = dict(pun=(300, 46, 172, 470), gus=(330, 40, 228, 505), yas=(340, 46, 198, 500), aram=(330, 60, 216, 500), ro=(330, 110, 155, 548), bk=(300, 30, 186, 520), hass=(310, 46, 238, 478), ahmz=(300, 46, 256, 480), scribz=(330, 40, 238, 440), mo=(300, 34, 205, 500)); FIRST = dict(mo=[683, 676, 653, 620, 608, 590, 575, 549, 523, 508, 478, 462, 430, 420, 398, 385, 352, 345, 322, 318], pun=[921, 560, 505, 505], aram=[700, 700, 698, 690, 680, 660, 640, 620, 600], ro=[690, 640, 600], hass=[620, 610, 600])
def behind():
    """Mo's: the arm has a bright line of light along it, so what is behind it comes out of the picture before it, with nobody's arm in it"""
    L, F = read(REELS / 'mo-n.reel'); a = np.array(Image.open(io.BytesIO(F[8])).convert('RGB'))[:, 850:1112]; return cv2.GaussianBlur(cv2.resize(np.hstack([a[:, ::-1], a]), (1120, 630), interpolation=cv2.INTER_CUBIC), (0, 0), 3)
def hit(i):
    L, F = read(REELS / f'{i}-v.reel'); s, n = L['shots']['hit']; yc, lim, t, b = HIT[i]; A = [np.array(Image.open(io.BytesIO(q)).convert('RGB')) for q in F[s:s + n]]; X, D = [], []
    for a in A:
        d = (a.max(2) < lim) | ((a.max(2).astype(int) - a.min(2) < 24) & (a.max(2) < lim + 40)); d = cv2.morphologyEx(d.astype('uint8'), cv2.MORPH_CLOSE, np.ones((15, 31))); band = d[yc - 24:yc + 24].mean(0) > .7; x = 1119
        while x > 0 and band[x]: x -= 1
        X.append(x + 1); D.append(d)
    for k, x in enumerate(FIRST.get(i, ())): X[k] = x
    X = [X[0]] + [int(np.median(X[k - 1:k + 2])) for k in range(1, n - 1)] + [X[-1]]; out, at = [], []
    for a, d, x in zip(A, D, X):
        z = np.zeros_like(d); h = b - t; z[max(0, t - 26):b + round(h * .42), max(0, x - 6):x + round(h * 1.25)] = 1; z[max(0, t - 80):b + round(h * .1), x + round(h * 1.1):] = 1; m = cv2.dilate(d & z, np.ones((dict(ahmz=25, mo=37).get(i, 13),) * 2, 'uint8')) & cv2.dilate(z, np.ones((3, 3), 'uint8')); m[:, :max(0, x - 5)] = 0
        c = cv2.inpaint(cv2.resize(a, (560, 315), interpolation=cv2.INTER_AREA), cv2.resize(m, (560, 315), interpolation=cv2.INTER_NEAREST), 4, cv2.INPAINT_TELEA); c = cv2.resize(c, (1120, 630), interpolation=cv2.INTER_CUBIC) if i != 'mo' else behind(); s2 = cv2.GaussianBlur(m.astype('float32'), (0, 0), 1.5)[..., None]; out.append(webp((a * (1 - s2) + c * s2).astype('uint8'), 70)); at.append([x, t, b] if i != 'mo' else [x - 18, t - 12, b])
    write(REELS / f'{i}-h.reel', dict(w=1120, h=630, fps=L['fps'], shots=dict(hit=[0, n]), at=dict(hit=at)), out)
HEAD = dict(pun=(57, 92, 47), gus=(57, 93, 43), yas=(54, 87, 43), aram=(52, 92, 43), ro=(22, 56, 41), bk=(62, 104, 42), hass=(58, 93, 43), ahmz=(50, 84, 43), scribz=(57, 96, 47), mo=(60, 94, 47), wishah=(51, 106, 50), aliab=(49, 84, 43))      # left, right and chin of him, standing, at .42
def more(i):
    import json; from stand import ROOT, lean; j = json.loads((ROOT / f'art/{i}.json').read_text()); M = j['moves']; F, at, shots = [], [], {}; w = M['walk']['f']
    def pic(n): a, x, y, W, H, *_ = j['spots'][n]; return np.array(Image.open(ROOT / f'art/{i}-{a}.webp').convert('RGBA').crop((x, y, x + W, y + H)))
    l, r, c = (round(v / .42) for v in HEAD[i]); q = pic(M['idle']['f'][0]); h = q[:c + 8, max(0, l - 4):r + 4].copy(); m = Image.new('L', (h.shape[1] * 4, h.shape[0] * 4)); ImageDraw.Draw(m).rounded_rectangle((0, -200, m.width - 1, m.height - 1), 44 * 4 // 2, fill=255); h[..., 3] = np.minimum(h[..., 3], np.array(m.resize((h.shape[1], h.shape[0]), Image.LANCZOS)))
    for name, L in dict(idle=[q], walk=[pic(w[k * len(w) // 6]) for k in range(6)], head=[h]).items():
        shots[name] = [len(F), len(L)]
        for p in L: g, x, y = lean((p[..., 3] > 90).astype('uint8')); F.append(webp(p, 82)); at.append([round(x), round(y), round(g, 3), p.shape[1], p.shape[0]])
    write(REELS / f'{i}-t.reel', dict(w=0, h=0, fps=15, tall=round(j['tall'] * j['ppm']), shots=shots, at=at), F)
def blobs(m, least=1): n, l, s, c = cv2.connectedComponentsWithStats(m.astype('uint8')); return [((l == k), s[k], c[k]) for k in range(1, n) if s[k][4] >= least]
def hole(a, m, shade, lines=1):
    """the black of him left open, so that whatever is under the picture shows: only his outline, the lines on him and his shadow stay. shade: how dark each place on him is, 0 to 1"""
    v = a.max(2).astype(float); k = cv2.erode(m.astype('uint8'), np.ones((5, 5), 'uint8')); q = np.clip((cv2.GaussianBlur(v, (0, 0), .8) - 17) / 26, 0, 1) if lines else np.zeros_like(v)
    fat = cv2.morphologyEx(q.astype('float32'), cv2.MORPH_OPEN, np.ones((23, 23), 'uint8')); q = np.where(fat > .25, .28, q)
    al = np.maximum(shade * .42, q * .85); al = np.where(k > 0, al, 1); al = np.where((v > 95), 1, al); al = cv2.GaussianBlur(al.astype('float32'), (0, 0), .7); rgb = np.where((k > 0)[..., None] & (v <= 95)[..., None], np.array([34, 14, 16]), a); return np.dstack([rgb, al * 255]).astype('uint8')
def across(m, axis, a, b):
    """for every place on him: how far through him it is, along the axis, from 0 to 1, and then dark from a to b"""
    n = np.cumsum(m, axis=axis); t = n / np.maximum(n.max(axis=axis, keepdims=True), 1); return np.clip((t - a) / max(b - a, 1e-3), 0, 1) * m
def paint(a, m, fat=11): z = cv2.dilate(m.astype('uint8'), np.ones((fat, fat), 'uint8')); c = cv2.inpaint(a, z, 5, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(z.astype('float32'), (0, 0), 1.2)[..., None]; return (a * (1 - s) + c * s).astype('uint8')
def spot(m, *more): from stand import lean; g, x, y = lean(m.astype('uint8')); X = np.where(m.any(0))[0]; Y = np.where(m.any(1))[0]; return [round(x), round(y), round(g, 3), int(X[0]), int(Y[0]), int(X[-1]), int(Y[-1]), *more]
dark = lambda a, lim: cv2.morphologyEx((a.max(2) < lim).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')).astype(bool)
none = lambda a: (np.dstack([a, np.full(a.shape[:2], 255, 'uint8')]), 0)
CUFF = [262, 262, 262, 218, 210, 205, 212, 205, 212, 218, 215, 215, 228, 250, 256]      # where his sleeve would start, at 320 across
def dodge(a, k):
    if k > 17: return none(a)
    d = cv2.morphologyEx(dark(a, 74).astype('uint8'), cv2.MORPH_CLOSE, np.ones((7, 7), 'uint8')).astype(bool)
    if k in (15, 16): m = np.ones_like(d)
    else: m = np.zeros_like(d); [m.__ior__(b) for b, s, c in blobs(d, 300) if s[0] + s[2] > 1112 and s[1] < 330 and c[0] > 560 or k == 17 and c[0] > 330 or 6 < k < 15 and s[1] < 40 and s[4] > 5000]
    return hole(a, m, across(m, 0, .66, .7) if k < 15 else np.zeros(d.shape)), [round(CUFF[k] * 3.5) if k < 15 else 9999]
def dance(a, k):
    if not 11 <= k <= 16: return none(a)
    d = dark(a, 60); m = np.zeros_like(d); [m.__ior__(b) for b, s, c in blobs(d, 300) if s[1] < 60 and c[1] < 330 or k == 11 and c[0] < 260 and c[1] < 360]; return hole(a, m, across(m, 0, .62, .68), 0), [9999 if k == 11 else 0]
def chain(a, k):
    d = dark(a, 16 if k in range(23, 33) else 22); m = np.zeros_like(d); [m.__ior__(b) for b, s, c in blobs(d, 900) if s[0] < 30 and c[0] < 420 or k in range(23, 36) and c[0] < 330]; y, x = np.mgrid[:630, :1120]; f = np.zeros(d.shape, 'float32')
    for p in ([(150, 230), (190, 330), (205, 460), (200, 630)], [(300, 250), (330, 330), (380, 420), (400, 520)], [(60, 300), (90, 420), (80, 560)]): cv2.polylines(f, [np.int32(smooth(p)[:(len(p) - 1) * 8])], False, 1, 4, cv2.LINE_AA)
    return hole(a, m, np.maximum(np.clip(1.15 - across(m, 1, 0, 1) * 1.5, .1, 1), f * 1.9) * m, 0), 0
def inch(a, k):
    d = dark(a, 26); m = np.zeros_like(d); [m.__ior__(b) for b, s, c in blobs(d, 9000) if c[0] > 640]; f = np.zeros(d.shape, 'float32')
    for p in ([(700, 210), (770, 250), (860, 262), (930, 240)], [(690, 330), (760, 372), (850, 380)], [(700, 470), (790, 455), (900, 500), (960, 560)], [(1000, 120), (985, 230), (1010, 350)]): cv2.polylines(f, [np.int32(smooth(p)[:(len(p) - 1) * 8])], False, 1, 5, cv2.LINE_AA)
    return hole(a, m, np.maximum(across(m, 1, .3, 1), f * 1.9) * m, 0), 0
def butt(a, k):
    d = dark(a, 40); d[500:] |= dark(a, 84)[500:]; y0 = {15: 392, 16: 396, 17: 410}.get(k, 418 if k > 17 else 0); d[:y0] = 0; L = [q for q in blobs(d, 20) if abs(q[2][0] - 560) < 45 and (y0 or q[2][1] > 330)]
    if not L: return none(a)
    m = max(L, key=lambda q: q[1][4])[0]; z = m.copy(); z[:, :430] = 0; z[:, 700:] = 0; X = np.where(z.any(0))[0]; Y = np.where(z.any(1))[0]; h = Y[-1] - Y[0]
    if k > 1: y0 = Y[-1] - round(h * .2); y1 = min(629, Y[0] + round(h * 1.5)); q = np.zeros_like(z); q[y0:y1, max(0, X[0] - 14):X[-1] + 14] = True; g = cv2.GaussianBlur(a.max(2), (0, 0), 1); z |= cv2.morphologyEx((q & (g < 150) & (a.max(2).astype(int) - a.min(2) < 60)).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')).astype(bool)
    return none(paint(a, z, 13))[0], spot(z)
def straps(a, k):
    if k < 12: return none(a)
    d = dark(a, 46); x0, x1 = (700, 900) if k < 24 else (640, 900); z = np.zeros_like(d); z[60:615, x0:x1] = d[60:615, x0:x1]; L = [q for q in blobs(cv2.morphologyEx(z.astype('uint8'), cv2.MORPH_CLOSE, np.ones((81, 25), 'uint8')), 3000)]; body = max(L, key=lambda q: q[1][4])[0]; z &= cv2.dilate(cv2.morphologyEx(body.astype('uint8'), cv2.MORPH_OPEN, np.ones((45, 45), 'uint8')), np.ones((15, 15), 'uint8')).astype(bool) | (np.arange(630)[:, None] < np.where(body.any(1))[0][0] + 70) & body; Y = np.where(z.sum(1) > 6)[0]; t = Y[0]; h = z.copy(); h[t + 62:] = 0; q = spot(h); b = a.copy(); b = paint(a, h, 11); r = z & ~h
    Y1 = Y[-1]; o = hole(b, r, across(r, 1, .55, .6) * .8, 0); foot = np.zeros_like(r); foot[Y1 - 34:] = r[Y1 - 34:]; o[..., 3][foot] = 255; c = np.where(z.any(0))[0]; lo = z.copy(); lo[:Y1 - 90] = 0; return o, [q[0], int(t) + 33, round(float(np.arctan2(q[0] - spot(lo)[0], Y1 - t)), 3), 0, 0, 0, int(t + (Y1 - t) * .56)]
def paper(a, k):
    if not 3 <= k <= 29: return none(a)
    d = dark(a, 30); L = [q for q in blobs(d, 12) if abs(q[2][0] - 560) < 30 and 230 < q[2][1] < 420 and q[1][3] > q[1][2] * .8]
    if not L: return none(a)
    m = max(L, key=lambda q: q[1][4])[0]; return none(paint(a, m, 7))[0], spot(m)
def charge(a, k):
    if k > 18: return none(a)
    d = dark(a, 30); L = [q for q in blobs(d, 12) if 300 < q[2][0] < 470 and 300 < q[2][1] < 460 and q[1][3] > q[1][2] * .8 and q[1][2] < 110]
    if not L: return none(a)
    m = max(L, key=lambda q: q[1][4])[0]; return none(paint(a, m, 7))[0], spot(m)
def sit(a, k):
    """lying in the sand a long way off: painted over with a hollow in the sand, and somebody to lie in it"""
    m = shadow(a, lambda x, y, t: 640 < x < 1010 and 345 < y < 425 and t[0] > 620 and t[2] < 150 and t[3] < 70, 118, 40); X = np.where(m.any(0))[0]; Y = np.where(m.any(1))[0]; x0, x1, y0, y1 = int(X[0]), int(X[-1]), int(Y[0]), int(Y[-1]); z = cv2.dilate(m, np.ones((9, 9), 'uint8')); c = cv2.inpaint(a, z, 5, cv2.INPAINT_TELEA).astype(float)
    d = np.zeros(m.shape, 'float32'); cv2.ellipse(d, ((x0 + x1) // 2, y1 - (y1 - y0) // 4), ((x1 - x0) * 45 // 100, (y1 - y0) // 4), 0, 0, 360, 1, -1); d = cv2.GaussianBlur(d, (0, 0), 2.2)[..., None] * .45; c = c * (1 - d) + np.array([120, 74, 46.]) * d; w = cv2.GaussianBlur(np.maximum(z, (d[..., 0] > .02).astype('uint8')).astype('float32'), (0, 0), 1)[..., None]
    return (a * (1 - w) + c * w).astype('uint8'), [(x0 + x1) // 2, (y0 + y1) // 2, 0, x0, y0, x1, y1]
KEEP = dict(ahmz=('g', sit), scribz=('g', dodge, dance), ro=('g', chain, inch), yas=('f', butt, straps), bk=('f', paper, charge))
def film(i):
    part, *D = KEEP[i]; L, F = read(REELS / f'{i}-{part}.reel'); out, shots, at = [], {}, {}
    for do in D:
        s, n = L['shots'][do.__name__]; shots[do.__name__] = [len(out), n]; at[do.__name__] = A = []
        for k in range(n): p, q = do(np.array(Image.open(io.BytesIO(F[s + k])).convert('RGB')), k); out.append(webp(p, 70)); A.append(q)
    write(REELS / f'{i}-k.reel', dict(w=1120, h=630, fps=L['fps'], shots=shots, at=at), out)
if __name__ == '__main__':
    cv2.setNumThreads(1); do, who = sys.argv[1], sys.argv[2:]
    with ProcessPoolExecutor(4) as P: list(P.map(dict(fist=fist, hit=hit, more=more, film=film)[do], who or dict(fist=[*IDS, 'pun2'], film=list(KEEP)).get(do, IDS)))
