"""The other man in a filmed finisher is a black shadow, because a clip is made once and has to fit anybody. This takes him out of the film, so that engine/reel.js can put whoever is really being hit in his place.
python3 tools/stand.py cut            every fighter's own poses for it: img/reels/<id>-s.reel
python3 tools/stand.py film ahmz ...  a finisher without its shadow, and where he was in every drawing: img/reels/<id>-g.reel out of <id>-f.reel"""
import io, json, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; REELS = ROOT / 'img/reels'; IDS = 'pun gus yas aram ro bk hass ahmz scribz mo'.split()
# where in the clip of somebody going down they are off their feet
FLY = dict(pun=[3, 4, 5], gus=[1, 3, 4, 5], yas=[1, 2, 3, 4], aram=[2, 3, 4, 5], ro=[3, 4, 6, 7], bk=[2, 3, 4, 5], hass=[3, 4, 5, 6], ahmz=[2, 3, 4, 5], scribz=[1, 2, 3, 4], mo=[2, 3, 4, 5])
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
    for name, L in dict(fly=[M['down']['f'][k] for k in FLY[i]], fold=fold, hit=[M['hit']['f'][k] for k in (1, 2, 3, 4)], swing=M['cross']['f'][2:5], lie=[lie]).items():
        shots[name] = [len(F), len(L)]
        for n in L:
            a, x, y, w, h, ox, oy = j['spots'][n]; S = sheet.setdefault(a, None)
            if S is None: S = sheet[a] = Image.open(ROOT / f'art/{i}-{a}.webp').convert('RGBA')
            p = np.array(S.crop((x, y, x + w, y + h))); g, cx, cy = lean((p[..., 3] > 90).astype('uint8')); F.append(webp(p, 82)); at.append([round(cx), round(cy), round(g, 3), w, h])
    write(REELS / f'{i}-s.reel', dict(w=0, h=0, fps=15, tall=round(j['tall'] * j['ppm']), shots=shots, at=at), F)
def shadow(a, zone, lim, least, grey=0):
    """the black of him, in as many pieces as the light across him has cut him into"""
    k = a.max(2) < lim
    if grey: k |= (a.max(2).astype(int) - a.min(2) < 18) & (a.max(2) < 205)      # a white ring over the black of him
    m = cv2.morphologyEx(k.astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3))); n, l, s, c = cv2.connectedComponentsWithStats(m); out = np.zeros_like(m)
    for i in range(1, n):
        if s[i][4] > least and zone(c[i][0], c[i][1], s[i]): out |= (l == i).astype('uint8')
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
    soft = cv2.GaussianBlur(hole.astype('float32'), (0, 0), 2)[..., None]; return (A[k] * (1 - soft) + out * soft).astype('uint8')
# shot: (from, to), where he is, how dark, the smallest piece, how much wider than him to clean, how far to look for what is behind him
mid = lambda x, y, s: 200 < x < 980 and 200 < y < 380
FILM = dict(
    ahmz={**{d: dict(zone=mid, lim=lim, least=500, fat=17, reach=0) for d, lim in dict(mon=34, tue=34, wed=30, thu=16, fri=16).items()},
          'sea': dict(k=(5, 11), zone=lambda x, y, s: 300 < x < 1050 and y > 150 and s[2] < 400, lim=40, least=500, fat=13, reach=3), 'sat': dict(zone=lambda x, y, s: s[2] < 700 and s[4] < 60000, lim=44, least=250, fat=11, reach=8), 'sit': dict(zone=lambda x, y, s: x > 760 and 300 < y < 420, lim=70, least=25, fat=9, reach=0)},
    ro={'lift': dict(zone=lambda x, y, s: x > 560 and s[1] > 90 and s[0] > 500, lim=26, least=160, fat=13, reach=12), 'land': dict(k=(0, 24), zone=lambda x, y, s: 540 < x < 990 and 250 < y < 420 and s[2] < 170 and s[3] < 170, lim=26, least=160, fat=11, reach=14)},
    scribz={'push': dict(zone=lambda x, y, s: x > 520 and y > 140, lim=60, least=300, fat=19, reach=0, grey=1, more=('front', 'sip', 'fly')), 'fly': dict(k=(0, 14), zone=lambda x, y, s: x > 480, lim=34, least=160, fat=17, reach=8), 'ring': dict(zone=lambda x, y, s: abs(x - 560) < 110 and 180 < y < 420, lim=30, least=60, fat=9, reach=0), 'whirl': dict(zone=lambda x, y, s: abs(x - 560) < 75 and 110 < y < 400, lim=44, least=14, fat=9, reach=0)},
    mo={'back': dict(zone=lambda x, y, s: 690 < x < 880 and 280 < y < 440, lim=16, least=20, fat=13, reach=0), 'up': dict(zone=lambda x, y, s: 350 < x < 800 and y > 300, lim=18, least=400, fat=17, reach=6), 'ram': dict(zone=lambda x, y, s: 300 < x < 720 and 150 < y < 520, lim=24, least=40, fat=15, reach=0),
        'side': dict(zone=lambda x, y, s: 400 < x < 900 and 140 < y < 520, lim=20, least=60, fat=15, reach=4), 'air': dict(zone=lambda x, y, s: 300 < x < 820 and 100 < y < 480, lim=16, least=500, fat=15, reach=3), 'top': dict(zone=lambda x, y, s: 460 < x < 720 and 100 < y < 330, lim=18, least=30, fat=13, reach=0), 'crater': dict(zone=lambda x, y, s: 515 < x < 607 and 283 < y < 332 and s[2] > 50, lim=60, least=200, fat=9, reach=8)},
    mo2={'street': dict(zone=lambda x, y, s: x > 640 and s[3] > 250, lim=16, least=6000, fat=15, reach=0, more=('yank',)), 'yank': dict(k=(0, 4), zone=lambda x, y, s: x > 430 and s[4] > 5000, lim=16, least=2500, fat=15, reach=8), 'kick': dict(zone=lambda x, y, s: 440 < x < 1000 and y < 460 and s[1] > 5, lim=16, least=900, fat=13, reach=0, more=('runway',)), 'land': dict(zone=lambda x, y, s: x > 620 and y > 330, lim=16, least=500, fat=19, reach=12)},
)
# Mo's special is a film too, so it comes out of mo-b.reel and goes into mo-a.reel, where everybody else keeps what they do to somebody
SRC = {'mo2': ('mo-b', 'mo-a')}; src = lambda i, k: SRC[i][k] if i in SRC else i + ('-f', '-g')[k]
def one(a):
    i, name = a; o = FILM[i][name]; L, F = read(REELS / f'{src(i, 0)}.reel'); s, n = L['shots'][name]; k0, k1 = o.get('k', (0, n)); k1 = min(k1, n)
    A = [np.array(Image.open(io.BytesIO(b)).convert('RGB')) for b in F[s:s + n]]; M = [shadow(q, o['zone'], o['lim'], o['least'], o.get('grey', 0)) if k0 <= k < k1 else np.zeros(q.shape[:2], 'uint8') for k, q in enumerate(A)]; out, at = {}, []; more = [np.array(Image.open(io.BytesIO(F[sum(L['shots'][q]) - 1])).convert('RGB')) for q in o.get('more', ())]
    for k, m in enumerate(M):
        if not m.any(): at.append(0); continue
        g, x, y = lean(m); X = np.where(m.any(0))[0]; Y = np.where(m.any(1))[0]; at.append([round(x), round(y), round(g, 3), int(X[0]), int(Y[0]), int(X[-1]), int(Y[-1])]); out[k] = webp(clean(A, M, k, o['fat'], o['reach'], more), 66)
    return name, out, at
if __name__ == '__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as P:
        if sys.argv[1] == 'cut': list(P.map(poses, sys.argv[2:] or IDS))
        for i, only in [(a.split(':') + [''])[:2] for a in sys.argv[2:]] if sys.argv[1] == 'film' else ():
            L, F = read(REELS / f'{src(i, 1 if only else 0)}.reel'); L.setdefault('at', {})      # <id>:shot,shot does only those again
            for name, out, at in P.map(one, [(i, k) for k in (only.split(',') if only else FILM[i])]):
                L['at'][name] = at
                for k, b in out.items(): F[L['shots'][name][0] + k] = b
            write(REELS / f'{src(i, 1)}.reel', L, F)
