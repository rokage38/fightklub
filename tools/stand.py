"""The other man in a filmed finisher is a black shadow, because a clip is made once and has to fit anybody. This takes him out of the film, so that engine/reel.js can put whoever is really being hit in his place.
python3 tools/stand.py cut            every fighter's own poses for it: img/reels/<id>-s.reel
python3 tools/stand.py film ahmz ...  a finisher without its shadow, and where he was in every drawing: img/reels/<id>-g.reel out of <id>-f.reel"""
import io, json, re, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; REELS = ROOT / 'img/reels'; IDS = 'pun gus yas aram ro bk hass ahmz scribz mo wishah'.split()
PLATES = Path('/mnt/project-files/friends-fighter/reels/plates')      # a drawing of the same place without him, for where no other drawing shows it
# where in the clip of somebody going down they are off their feet
FLY = dict(pun=[3, 4, 5], gus=[1, 3, 4, 5], yas=[1, 2, 3, 4], aram=[2, 3, 4, 5], ro=[3, 4, 6, 7], bk=[2, 3, 4, 5], hass=[3, 4, 5, 6], ahmz=[2, 3, 4, 5], scribz=[1, 2, 3, 4], mo=[2, 3, 4, 5], wishah=[3, 4, 5, 6], aliab=[2, 3, 4, 5])
def read(p):
    b = p.read_bytes(); n = struct.unpack('<I', b[:4])[0]; L = json.loads(b[4:4 + n]); at = 4 + n; F = []
    for s in L['sizes']: F.append(b[at:at + s]); at += s
    return L, F
def write(p, L, F): L['sizes'] = [len(b) for b in F]; h = json.dumps(L, separators=(',', ':')).encode(); p.write_bytes(struct.pack('<I', len(h)) + h + b''.join(F)); print(p.name, len(F), p.stat().st_size // 1024, 'KB')
def webp(a, q): o = io.BytesIO(); Image.fromarray(a).save(o, 'WEBP', quality=q, method=5); return o.getvalue()
def lean(m):
    q = cv2.moments(m, True); return float(.5 * np.arctan2(2 * q['mu11'], q['mu20'] - q['mu02'])), q['m10'] / q['m00'], q['m01'] / q['m00']
def poses(i):
    j = json.loads((ROOT / f'art/{i}.json').read_text()); M = j['moves']; sheet = {}; F, shots, at = [], {}, []
    fold = [M['bent']['f'][k] for k in (0, 3, 5, 6)]; lie = M['down']['f'][M['down'].get('lie', 9)]
    for name, L in dict(fly=[M['down']['f'][k] for k in FLY[i]], fold=fold, hit=[M['hit']['f'][k] for k in (1, 2, 3, 4)], swing=M['cross']['f'][2:5], lie=[lie], knee=[M['down']['f'][int(re.search(r'\n  kneel: (\d+)', (ROOT / f'world/fighters/{i}.js').read_text())[1])]]).items():
        shots[name] = [len(F), len(L)]
        for n in L:
            a, x, y, w, h, ox, oy = j['spots'][n]; S = sheet.setdefault(a, None)
            if S is None: S = sheet[a] = Image.open(ROOT / f'art/{i}-{a}.webp').convert('RGBA')
            p = np.array(S.crop((x, y, x + w, y + h))); g, cx, cy = lean((p[..., 3] > 90).astype('uint8')); F.append(webp(p, 82)); at.append([round(cx), round(cy), round(g, 3), w, h])
    write(REELS / f'{i}-s.reel', dict(w=0, h=0, fps=15, tall=round(j['tall'] * j['ppm']), shots=shots, at=at), F)
heat = lambda q: np.clip((q[..., 0] - q[..., 2] - 30) / 70, 0, 1) * np.clip((q[..., 0] - 60) / 80, 0, 1)
def shadow(a, zone, lim, least, grey=0, blue=0):
    """the black of him, in as many pieces as the light across him has cut him into. blue: he is against the sky, so whatever has less blue in it than that is him, or on fire"""
    k = (a[..., 2] < blue) & (heat(a.astype('float32')) < .3) if blue else a.max(2) < lim
    if grey: k |= (a.max(2).astype(int) - a.min(2) < 18) & (a.max(2) < 205)      # a white ring over the black of him
    m = cv2.morphologyEx(k.astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3))); n, l, s, c = cv2.connectedComponentsWithStats(m); out = np.zeros_like(m)
    for i in range(1, n):
        if s[i][4] > least and zone(c[i][0], c[i][1], s[i]): out |= (l == i).astype('uint8')
    return out
STAND = [(.33, .02), (.63, .02), (.63, .2), (.7, .27), (.9, .33), (1, .78), (.92, .86), (.8, .6), (.76, 1), (.2, 1), (.2, .6), (.06, .86), (0, .78), (.1, .33), (.28, .27), (.33, .2)]; LYING = [(0.0, 0.35), (0.03, 0.28), (0.06, 0.41), (0.13, 0.39), (0.09, 0.09), (0.12, 0.0), (0.15, 0.19), (0.22, 0.25), (0.44, 0.19), (0.75, 0.19), (0.82, 0.28), (0.88, 0.25), (0.9, 0.17), (0.95, 0.19), (1.0, 0.41), (0.97, 0.62), (0.94, 0.65), (0.84, 0.6), (0.82, 0.73), (0.65, 0.86), (0.49, 1.0), (0.48, 0.9), (0.57, 0.82), (0.31, 0.75), (0.05, 0.75)]; KNEEL = [(0, 1), (0, .82), (.2, .6), (.35, .25), (.6, 0), (.85, 0), (1, .18), (.95, .4), (1, 1)]
def traced(o, k, shape):
    """he is dark, and so is what is round him: his outline by hand, in a box that goes with the camera. keys: (drawing, left, top, right, bottom)"""
    K = np.array(o['keys'], 'float32'); x0, y0, x1, y1 = (np.interp(k, K[:, 0], K[:, j]) for j in range(1, 5)); m = np.zeros(shape, 'uint8'); cv2.fillPoly(m, [np.int32([(x0 + u * (x1 - x0), y0 + v * (y1 - y0)) for u, v in o['trace']])], 1); return m
def boots(a, m, lim):
    """his shoes catch a little light: whatever is nearly as dark, right under him"""
    if not m.any(): return m
    X = np.where(m.any(0))[0]; y = int(np.where(m.any(1))[0][-1]); z = np.zeros_like(m); z[max(0, y - 40):y + 190, max(0, X[0] - 12):X[-1] + 30] = 1
    n, l, s, c = cv2.connectedComponentsWithStats(cv2.morphologyEx((a.max(2) < lim).astype('uint8') & z, cv2.MORPH_OPEN, np.ones((5, 5)))); out = m.copy()
    for i in range(1, n):
        if s[i][4] > 150 and s[i][1] < y + 14: out |= (l == i).astype('uint8')
    return out
def sane(H):
    """the camera only ever drifts: anything else is a wrong guess"""
    P = np.float32([[[0, 0]], [[1120, 0]], [[1120, 630]], [[0, 630]]]); d = cv2.perspectiveTransform(P, H) - P; return H if np.abs(d).max() < 420 and cv2.isContourConvex(np.int32(d + P)) else None
def warp(src, dst, ms, md):
    s = cv2.SIFT_create(1500); g = lambda x: cv2.cvtColor(x, cv2.COLOR_RGB2GRAY); ka, da = s.detectAndCompute(g(src), 255 * (1 - ms)); kb, db = s.detectAndCompute(g(dst), 255 * (1 - md))
    if da is None or db is None: return None
    G = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .72 * q.distance]
    if len(G) < 12: return None
    H, ok = cv2.findHomography(np.float32([ka[p.queryIdx].pt for p in G]), np.float32([kb[p.trainIdx].pt for p in G]), cv2.RANSAC, 3); return sane(H) if H is not None and ok.sum() > 14 else None
def clean(A, M, k, fat, reach, more=()):
    """what is behind him, from drawings of the same shot in which he is somewhere else, and only what is behind him in all of them guessed at"""
    big = lambda m, q=fat: cv2.dilate(m, np.ones((q, q), 'uint8')); hole = big(M[k]).astype(bool); out = A[k].copy(); left = hole.copy(); h, w = hole.shape
    for d in sorted((d for d in range(-reach, reach + 1) if d and 0 <= k + d < len(A)), key=lambda d: -abs(d)):
        if left.sum() < 40: break
        H = warp(A[k + d], A[k], big(M[k + d]), big(M[k]))
        if H is None: continue
        q = cv2.warpPerspective(A[k + d], H, (w, h)); free = cv2.warpPerspective(1 - big(M[k + d], fat + 6), H, (w, h), flags=cv2.INTER_NEAREST).astype(bool) & left; out[free] = q[free]; left &= ~free
    for q in more:      # the same place in another shot of the same film
        if left.sum() < 40: break
        H = warp(q, A[k], np.zeros((h, w), 'uint8'), big(M[k]))
        if H is None: continue
        W = cv2.warpPerspective(q, H, (w, h)); free = cv2.warpPerspective(np.ones((h, w), 'uint8'), H, (w, h), flags=cv2.INTER_NEAREST).astype(bool) & left; out[free] = W[free]; left &= ~free
    if left.any(): out = cv2.inpaint(out, left.astype('uint8'), 5, cv2.INPAINT_TELEA)
    if left.sum() > 9000 and not reach: w = cv2.GaussianBlur(out, (0, 0), 16); e = cv2.GaussianBlur(cv2.erode(left.astype('uint8'), np.ones((15, 15), 'uint8')).astype('float32'), (0, 0), 6)[..., None]; out = (out * (1 - e) + w * e).astype('uint8')      # a big guess is better out of focus
    soft = cv2.GaussianBlur(hole.astype('float32'), (0, 0), 2)[..., None]; return (A[k] * (1 - soft) + out * soft).astype('uint8')
def whole(m, a):
    """him and the fire he is on: the fire goes with him, and comes back in front of whoever takes his place"""
    h = (heat(a.astype('float32')) > .16).astype('uint8') & cv2.dilate(m, np.ones((81, 81), 'uint8')); u = cv2.morphologyEx(m | cv2.dilate(h, np.ones((15, 15), 'uint8')), cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
    C, _ = cv2.findContours(u, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(u, C, -1, 1, -1); return u
def head(a):
    """the ball at the front of its fire: the left end of the biggest warm thing"""
    n, l, s, c = cv2.connectedComponentsWithStats(cv2.morphologyEx((heat(a.astype('float32')) > .3).astype('uint8'), cv2.MORPH_CLOSE, np.ones((21, 21), 'uint8')))
    if n < 2: return None
    i = 1 + int(np.argmax(s[1:, 4])); Y, X = np.where(l == i); near = X < X.min() + 40; return (int(X.min()), int(Y[near].mean())) if s[i][4] > 300 else None
def like(a, L, F, shot, k, size):
    """too dark behind him to find him: he flies the same way as in another shot, so he is where the ball is"""
    t = np.array(Image.open(io.BytesIO(F[L['shots'][shot][0] + k])).convert('RGB')); o = FILM[sys.argv[2].split(':')[0]][shot]; m = shadow(t, o['zone'], o['lim'], o['least'], 0, o.get('blue', 0)); p, q = head(t), head(a)
    return np.zeros(m.shape, 'uint8') if q is None else cv2.warpAffine(whole(m, t) if size > 1.4 else m, np.float32([[size, 0, q[0] - p[0] * size], [0, size, q[1] - p[1] * size]]), m.shape[::-1], flags=cv2.INTER_NEAREST)
def front(a, m, plate, all):
    """what is in front of him: the ball that is taking him along, its fire, and glass. Everything warm near him, and everything on the black of him that isn't black or the wall behind"""
    q = a.astype('float32'); warm = heat(q); ins = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((41, 41), 'uint8')).astype('float32')
    ins *= np.clip((np.abs(q - plate).max(2) - 24) / 40, 0, 1) * np.clip((q.max(2) - 50) / 90, 0, 1); x = np.maximum(warm * cv2.dilate(m, np.ones((81, 81), 'uint8')), ins * all)
    C, _ = cv2.findContours((warm > .5).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ball = np.zeros(m.shape, 'uint8')      # the dark patches on the ball belong to it
    if C: cv2.drawContours(ball, [max(C, key=cv2.contourArea)], -1, 1, -1)
    x = np.maximum(x, cv2.GaussianBlur(ball.astype('float32'), (0, 0), 1.2) * (ball > 0)); X = np.where((x > .06).any(0))[0]; Y = np.where((x > .06).any(1))[0]
    if not len(X): return None
    b = [int(X[0]), int(Y[0]), int(X[-1]) + 1, int(Y[-1]) + 1]; col = np.clip(q / np.maximum(x, .25)[..., None], 0, 255) * (m[..., None]) + q * (1 - m[..., None]); return b[:2], np.dstack([col, x * 255]).astype('uint8')[b[1]:b[3], b[0]:b[2]]
# shot: (from, to), where he is, how dark, the smallest piece, how much wider than him to clean, how far to look for what is behind him
mid = lambda x, y, s: 200 < x < 980 and 200 < y < 380
FILM = dict(
    ahmz={**{d: dict(zone=mid, lim=lim, least=500, fat=17, reach=0) for d, lim in dict(mon=34, tue=34, wed=30, thu=16, fri=16).items()},
          'sea': dict(k=(5, 11), zone=lambda x, y, s: 300 < x < 1050 and y > 150 and s[2] < 400, lim=40, least=500, fat=13, reach=3), 'sat': dict(zone=lambda x, y, s: s[2] < 700 and s[4] < 60000, lim=44, least=250, fat=11, reach=8), 'sit': dict(zone=lambda x, y, s: x > 760 and 300 < y < 420, lim=70, least=25, fat=9, reach=0)},
    ro={'lift': dict(zone=lambda x, y, s: x > 560 and s[1] > 90 and s[0] > 500, lim=26, least=160, fat=13, reach=12), 'land': dict(k=(0, 24), zone=lambda x, y, s: 540 < x < 990 and 250 < y < 420 and s[2] < 170 and s[3] < 170, lim=26, least=160, fat=11, reach=14)},
    scribz={'push': dict(zone=lambda x, y, s: x > 520 and y > 140, lim=60, least=300, fat=19, reach=0, grey=1, more=('front', 'sip', 'fly')), 'fly': dict(k=(0, 14), zone=lambda x, y, s: x > 480, lim=34, least=160, fat=17, reach=8), 'ring': dict(zone=lambda x, y, s: abs(x - 560) < 110 and 180 < y < 420, lim=30, least=60, fat=9, reach=0), 'whirl': dict(zone=lambda x, y, s: abs(x - 560) < 75 and 110 < y < 400, lim=44, least=14, fat=9, reach=0)},
    mo={'back': dict(zone=lambda x, y, s: 690 < x < 880 and 280 < y < 440, lim=16, least=20, fat=13, reach=0), 'up': dict(zone=lambda x, y, s: 350 < x < 800 and y > 300, lim=18, least=400, fat=17, reach=6), 'ram': dict(zone=lambda x, y, s: 300 < x < 720 and 150 < y < 520, lim=24, least=40, fat=15, reach=0),
        'side': dict(zone=lambda x, y, s: 400 < x < 900 and 140 < y < 520, lim=20, least=60, fat=15, reach=4), 'air': dict(zone=lambda x, y, s: 300 < x < 820 and 100 < y < 480, lim=16, least=500, fat=15, reach=3), 'top': dict(zone=lambda x, y, s: 460 < x < 720 and 100 < y < 330, lim=18, least=30, fat=13, reach=0), 'crater': dict(zone=lambda x, y, s: 515 < x < 607 and 283 < y < 332 and s[2] > 50, lim=60, least=200, fat=9, reach=8)},
    gus={'wait': dict(zone=lambda x, y, s: True, lim=14, least=900, fat=13, reach=3), 'belly': dict(zone=lambda x, y, s: y < 480 and s[1] < 400, lim=14, blue=64, least=300, fat=17, reach=0, front=1), 'flight': dict(zone=lambda x, y, s: 200 < x < 760, lim=14, blue=70, least=400, fat=17, reach=0, front=1), 'out': dict(like=('flight', 5, 1), zone=0, lim=0, least=0, fat=25, reach=0, front=1),
         'office': dict(like=('flight', 5, .72), zone=0, lim=0, least=0, fat=25, reach=0, front=1), 'wall': dict(zone=lambda x, y, s: 330 < x < 800 and y > 100 and s[4] < 220000 and s[1] > 30, lim=20, blue=46, least=120, fat=21, reach=0, front=1), 'vault': dict(zone=lambda x, y, s: 400 < x < 700 and 215 < y < 400 and s[2] < 260, lim=52, least=10, fat=31, reach=0, bury=(-14, 170, 80))},   # done by hand since (friends-fighter/gus-finisher/hair/sharp/vault.py): do not run gus:vault again
    aram={'sit': dict(zone=lambda x, y, s: x > 700 and s[0] > 690 and s[2] < 260 and (s[4] > 2500 or y > 500), lim=32, least=150, fat=19, reach=0), 'curl': dict(zone=lambda x, y, s: x > 600 and s[0] > 480 and s[1] < 560, lim=9, least=40, fat=11, reach=0, peek=420), 'glow': dict(k=(8, 30), trace=STAND, keys=((8, 471, 310, 638, 630), (12, 471, 308, 640, 630), (24, 469, 300, 667, 630), (30, 468, 297, 676, 630)), zone=0, lim=0, least=0, fat=23, reach=0),
          'grab': dict(k=(0, 6), zone=lambda x, y, s: 470 < x < 720 and y > 200, lim=14, least=60, fat=9, reach=0, peek=300), 'fist': dict(zone=lambda x, y, s: 380 < x < 700 and 200 < y < 560 and s[4] < 60000, lim=12, least=250, fat=9, reach=0, peek=260), 'ashes': dict(trace=KNEEL, keys=((0, 446, 400, 556, 508), (36, 432, 402, 545, 510)), zone=0, lim=0, least=0, fat=23, reach=0, front=1), 'walk': dict(trace=KNEEL, keys=((0, 236, 427, 365, 542), (14, 240, 421, 368, 531), (29, 283, 413, 376, 511)), zone=0, lim=0, least=0, fat=13, reach=0)},
    pun={'walk': dict(k=(13, 50), zone=lambda x, y, s: s[4] > 9000, lim=9, least=4000, boots=26, fat=19, reach=0, plates=((25, 36, 'pun-walk-30.png'), (36, 50, 'pun-walk-49.png')), also=((30, 50, 600, 548, 712, 628),), box=((13, -210, -260, 2100), (16, 95, -250, 1950), (20, 285, -230, 1530), (24, 430, -200, 1110), (28, 490, -190, 720), (36, 510, -100, 607), (50, 506, -100, 607))),
         'legs': dict(k=(0, 14), zone=lambda x, y, s: 470 < x < 650 and s[0] > 470 and s[0] + s[2] < 660, lim=30, least=60, fat=11, reach=0, peek=60, late=7, box=((0, 559, 99, 545), (4, 559, 118, 560), (6, 559, 160, 625), (8, 559, 195, 700), (10, 559, 330, 900), (14, 559, 480, 1100))),
         'rip': dict(zone=lambda x, y, s: x > 700 and s[4] > 9000, lim=9, least=3000, boots=36, fat=25, reach=0, box=((0, 880, -470, 487), (6, 880, -480, 482), (7, 880, -480, 482))), 'heave': dict(zone=lambda x, y, s: x > 560 and s[4] > 3000 and s[1] < 200, lim=9, least=900, boots=26, fat=21, reach=0),
         'tide': dict(k=(0, 6), zone=lambda x, y, s: s[0] < 460 and y < 450 and x > 200, lim=16, least=30, fat=9, reach=0), 'moon': dict(zone=lambda x, y, s: 480 < x < 650 and 100 < y < 420, lim=30, least=60, fat=9, reach=0),
         'sun': dict(zone=lambda x, y, s: y > 300, lim=44, least=200, fat=13, reach=0), 'catch': dict(zone=lambda x, y, s: s[4] > 300, lim=44, least=200, fat=5, reach=0, peek=60, turns=1), 'dive': dict(zone=lambda x, y, s: x > 520, lim=44, least=300, fat=5, reach=0, peek=1200), 'ring': dict(zone=lambda x, y, s: x > 560, lim=36, least=30, fat=5, reach=0, peek=1200),
         'drop': dict(k=(1, 11), zone=lambda x, y, s: 500 < x < 700 and y < 520, lim=24, least=60, fat=5, reach=0, peek=60), 'hole': dict(k=(4, 44), zone=lambda x, y, s: y > 470 and 500 < x < 840 and s[1] < 580, lim=((4, 52), (5, 44), (8, 26)), least=200, fat=13, reach=3, over=16)},
    hass={'crowd': dict(zone=lambda x, y, s: 520 < x < 590, lim=16, least=500, fat=11, reach=0), 'surf': dict(zone=lambda x, y, s: 640 < x < 1060 and y > 450 and s[3] > 40, lim=16, least=60, fat=9, reach=0), 'wash': dict(zone=lambda x, y, s: 560 < x < 700 and y > 380, lim=16, least=300, fat=11, reach=0), 'crash': dict(zone=lambda x, y, s: x > 560 and s[4] > 500, lim=16, least=300, fat=11, reach=0),
          **{f'm{i}': dict(zone=lambda x, y, s: x > 520, lim=16, least=120, fat=17, reach=0, over=0, fist=1) for i in range(1, 10)}, 'bike': dict(zone=lambda x, y, s: 560 < x < 1010 and y > 400, lim=((0, 16), (11, 16), (13, 26), (18, 26)), least=200, fat=15, reach=0, over=12, fist=1),
          'bam': dict(k=(3, 12), zone=lambda x, y, s: 430 < x < 760 and (y > 360 or x > 600 and y > 290), lim=28, least=30, fat=7, reach=0, peek=1200), 'pins': dict(k=(0, 6), zone=lambda x, y, s: 400 < x < 760 and (y > 380 or x > 600 and y > 300), lim=28, least=30, fat=7, reach=0, peek=1200),
          'road': dict(zone=lambda x, y, s: 400 < x < 640 and 505 < y < 597 and s[2] > 24, lim=26, least=120, fat=9, reach=0), 'pillar': dict(trace=LYING, keys=((0, 460, 508, 644, 561), (2.5, 458, 516, 644, 562), (5.5, 455, 521, 646, 568), (10.5, 453, 525, 647, 571)), zone=0, lim=0, least=0, fat=15, reach=0),
          'ruins': dict(trace=LYING, keys=((0, 453, 525, 647, 571), (1.5, 451, 526, 647, 571), (7.5, 445, 530, 654, 580), (12.5, 436, 536, 660, 590), (20, 422, 546, 674, 606), (28, 413, 552, 680, 616)), zone=0, lim=0, least=0, fat=15, reach=0), 'sit': dict(zone=lambda x, y, s: x < 420 and y > 480, lim=26, least=60, fat=15, reach=0, gone=1)},
    mo2={'street': dict(zone=lambda x, y, s: x > 640 and s[3] > 250, lim=16, least=6000, fat=15, reach=0, more=('yank',)), 'yank': dict(k=(0, 4), zone=lambda x, y, s: x > 430 and s[4] > 5000, lim=16, least=2500, fat=15, reach=8), 'kick': dict(zone=lambda x, y, s: 440 < x < 1000 and y < 460 and s[1] > 5, lim=16, least=900, fat=13, reach=0, more=('runway',)), 'land': dict(zone=lambda x, y, s: x > 620 and y > 330, lim=30, least=60, fat=25, reach=30)},
    wishah={'come': dict(zone=lambda x, y, s: 380 < x < 740 and y > 250, lim=16, least=300, fat=11, reach=0), 'blow': dict(zone=lambda x, y, s: 300 < x < 820 and s[4] > 6000, lim=22, least=3000, fat=15, reach=0, more=('after',))},
)
# Mo's special is a film too, so it comes out of mo-b.reel and goes into mo-a.reel, where everybody else keeps what they do to somebody
SRC = {'mo2': ('mo-b', 'mo-a')}; src = lambda i, k: SRC[i][k] if i in SRC else i + ('-f', '-g')[k]
def one(a):
    i, name = a; o = FILM[i][name]; L, F = read(REELS / f'{src(i, 0)}.reel'); s, n = L['shots'][name]; k0, k1 = o.get('k', (0, n)); k1 = min(k1, n)
    A = [np.array(Image.open(io.BytesIO(b)).convert('RGB')) for b in F[s:s + n]]; M = [np.zeros(q.shape[:2], 'uint8') if o.get('like') or o.get('keys') else shadow(q, o['zone'], np.interp(k, *zip(*o['lim'])) if isinstance(o['lim'], tuple) else o['lim'], o['least'], o.get('grey', 0), o.get('blue', 0)) if k0 <= k < k1 else np.zeros(q.shape[:2], 'uint8') for k, q in enumerate(A)]; out, at, tops = {}, [], {}; more = [np.array(Image.open(io.BytesIO(F[sum(L['shots'][q]) - 1])).convert('RGB')) for q in o.get('more', ())]
    if o.get('like'): M = [like(q, L, F, *o['like']) if k0 <= k < k1 else np.zeros(q.shape[:2], 'uint8') for k, q in enumerate(A)]
    if o.get('boots'): M = [boots(q, m, o['boots']) for m, q in zip(M, A)]
    for a, b, x0, y0, x1, y1 in o.get('also', ()):      # a bit of him the light catches, which the darkness misses
        for k in range(a, b): M[k][y0:y1, x0:x1] = 1
    if o.get('keys'): M = [traced(o, k, q.shape[:2]) if k0 <= k < k1 else np.zeros(q.shape[:2], 'uint8') for k, q in enumerate(A)]
    B = [whole(m, q) if m.any() else m for m, q in zip(M, A)] if o.get('front') else M
    for k, m in enumerate(M):
        if not m.any(): at.append(0); continue
        if o.get('gone'): at.append(0); out[k] = webp(clean(A, B, k, o['fat'], o['reach'], more), 66); continue      # only a hand sticks out, and nobody can tell whose
        g, x, y = lean(m); X = np.where(m.any(0))[0]; Y = np.where(m.any(1))[0]; at.append([round(x), round(y), round(g, 3), int(X[0]), int(Y[0]), int(X[-1]), int(Y[-1])]); p = clean(A, B, k, o['fat'], o['reach'], [*(np.array(Image.open(PLATES / f).convert('RGB')) for a, b, f in o.get('plates', ()) if a <= k < b), *more]); out[k] = webp(p, 66)
        if o.get('box'): K = np.array(o['box'], 'float32'); cx, y0, y1 = (float(np.interp(k, K[:, 0], K[:, j])) for j in (1, 2, 3)); at[-1] = [round(cx), round((y0 + y1) / 2), round(g, 3), round(cx) - 9, round(y0), round(cx) + 9, round(y1)]      # he is only partly in the picture: where all of him would be (drawing, middle, head, feet)
        if o.get('turns') and k and at[k - 1]: d = at[-1][2] - at[k - 1][2]; at[-1][2] = round(at[-1][2] - np.pi * round(d / np.pi), 3)      # he goes right round
        if o.get('over') is not None and k >= o['over']:      # whoever walks in front of him: skin, a dog, a white shoe. The street is blue
            x0, y0, x1, y1 = max(0, int(X[0]) - 150), max(0, int(Y[0]) - 110), min(m.shape[1], int(X[-1]) + 190), min(m.shape[0], int(Y[-1]) + 60); q = A[k].astype(int); f = (((q[..., 0] - q[..., 2] > 46) & (q[..., 0] > 90) | (q.min(2) > 206) & (q.max(2) - q.min(2) < 17)) if o.get('fist') else (q[..., 0] - q[..., 2] > 4) & (q.max(2) > 34) | (q.min(2) > 120)).astype('uint8'); n, l, sz, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((3, 3)) if o.get('fist') else np.ones((9, 9))))
            f = sum(((l == i).astype('uint8') for i in range(1, n) if sz[i][4] > (250 if o.get('fist') else 1500)), np.zeros_like(m)); tops[k] = ([x0, y0], webp(np.dstack([A[k], cv2.GaussianBlur(f.astype('float32') * 255, (0, 0), 1).astype('uint8')])[y0:y1, x0:x1], 60))
        if o.get('bury'):      # half sunk in whatever he has landed in: the lower half of the place goes over him again, with a ragged edge
            dy, w, h = o['bury']; x0, y0 = max(0, round(x) - w), round(y) + dy; q = p[y0:y0 + h, x0:x0 + 2 * w]; r = np.random.default_rng(7); e = cv2.resize(r.random((1, 2 * w // 9)).astype('float32'), (q.shape[1], 1), interpolation=cv2.INTER_NEAREST)[0] * 9 + cv2.resize(r.random((1, 9)).astype('float32'), (q.shape[1], 1), interpolation=cv2.INTER_CUBIC)[0] * 22
            tops[k] = ([x0, y0], webp(np.dstack([q, cv2.GaussianBlur((np.arange(q.shape[0])[:, None] > e[None]).astype('float32') * 255, (0, 0), .7).astype('uint8')]), 60))
        if o.get('peek') and k >= o.get('late', 0):      # he is only seen where the black of him was: through the smoke, between the fingers
            j = o['peek']; x0, y0, x1, y1 = max(0, int(X[0]) - j), max(0, int(Y[0]) - j), min(m.shape[1], int(X[-1]) + j), min(m.shape[0], int(Y[-1]) + j); u = 255 - cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), 'uint8')).astype('float32') * 255, (0, 0), 1); tops[k] = ([x0, y0], webp(np.dstack([A[k], u.astype('uint8')])[y0:y1, x0:x1], 60))
        if o.get('front'):
            f = front(A[k], m, p, o['front'] > 1)
            if f: tops[k] = (f[0], webp(f[1], 60))
    return name, out, at, tops
if __name__ == '__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as P:
        if sys.argv[1] == 'cut': list(P.map(poses, sys.argv[2:] or IDS))
        for i, only in [(a.split(':') + [''])[:2] for a in sys.argv[2:]] if sys.argv[1] == 'film' else ():
            L, F = read(REELS / f'{src(i, 1 if only else 0)}.reel'); L.setdefault('at', {})      # <id>:shot,shot does only those again
            for name, out, at, tops in P.map(one, [(i, k) for k in (only.split(',') if only else FILM[i])]):
                L['at'][name] = at
                for k, b in out.items(): F[L['shots'][name][0] + k] = b
                if tops: L.setdefault('top', {})[name] = {k: [len(F) + j, *xy] for j, (k, (xy, b)) in enumerate(tops.items())}; F += [b for _, b in tops.values()]      # which file, and where it goes
            write(REELS / f'{src(i, 1)}.reel', L, F)
