"""Ali AB's finisher, out of his five clips: img/reels/aliab-g.reel. python3 tools/hackfilm.py <folder with eyes, out, bar, frozen, blocks .mp4> [shot ...]
The black figure comes out the same way as in tools/stand.py, but in two of these the light is green, and in the last one he goes to pieces, and whoever it is has to go to pieces with him: from line() down he is only seen where the black of him still is, so every block has a bit of him on it."""
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from stand import REELS, lean, warp, webp, write
W, H, Q = 1120, 630, 62; D = Path(sys.argv[1]) if len(sys.argv) > 1 else None
# name: (clip, first picture, last + 1)
SHOTS = dict(code=('eyes', 0, 73), glass=('out', 4, 73), wind=('bar', 2, 12), ribs=('bar', 12, 31), jaw=('bar', 31, 58), drive=('bar', 59, 76), still=('frozen', 0, 20), ten=('frozen', 20, 42), gone=('frozen', 42, 57), cubes=('blocks', 0, 67))
def clip(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / f'{n}.mp4'), '-vf', f'scale={W}:{H}:flags=lanczos', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout, 'u1').reshape(-1, H, W, 3)
keys = lambda K, k: [float(np.interp(k, [q[0] for q in K], [q[j] for q in K])) for j in range(1, len(K[0]))]
# where he is (left, top, right, bottom), so that nothing else that is black is taken for him
ZONE = dict(bar=((2, 590, 110, 960, 625), (11, 600, 110, 960, 625), (12, 560, 110, 960, 630), (30, 560, 110, 990, 630), (31, 560, 110, 1040, 630), (57, 580, 180, 1110, 630)), frozen=((0, 640, 160, 960, 580), (42, 600, 100, 1000, 600), (57, 640, 330, 860, 500)), blocks=((0, 560, 40, 960, 630), (67, 560, 0, 960, 630)))
GREEN = (18, 19, 20, 34, 35, 36, 37, 38, 57)      # he is dark green here, not black
LIM = dict(bar=17, frozen=17, blocks=22)
def him(a, c, k):
    x0, y0, x1, y1 = map(int, keys(ZONE[c], k)); m = np.zeros((H, W), 'uint8'); m[y0:y1, x0:x1] = (a[y0:y1, x0:x1].max(2) < LIM[c]) | ((c == 'bar' and k in GREEN) & (a[y0:y1, x0:x1, ::2].max(2) < 20) & (a[y0:y1, x0:x1, 1] < 50)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3))); n, l, s, _ = cv2.connectedComponentsWithStats(m); out = np.zeros_like(m)
    for i in range(1, n):
        if s[i][4] > (120 if c == 'bar' else 60): out |= (l == i).astype('uint8')
    return out
# under the light of a blow, and in the hole at the end, he isn't black: his outline by hand. picture: (points, how far it has gone sideways)
FOLD = [(155, 95), (190, 78), (220, 88), (262, 102), (308, 150), (322, 200), (316, 270), (294, 300), (279, 330), (290, 375), (314, 430), (258, 448), (250, 400), (232, 350), (215, 322), (190, 362), (140, 430), (70, 405), (90, 383), (148, 353), (168, 310), (178, 260), (85, 172), (88, 155), (160, 142)]
JAW = [(375, 110), (360, 240), (338, 292), (272, 362), (290, 400), (314, 475), (240, 475), (212, 402), (208, 364), (152, 475), (60, 475), (128, 420), (163, 350), (232, 290), (200, 252), (130, 294), (122, 240), (200, 185), (255, 150)]
HAND = {12: (FOLD, 0), 13: (FOLD, -6), 14: (FOLD, -12), 15: (FOLD, -16), 16: (FOLD, -20), 17: (FOLD, -14), 31: (JAW, 0), 32: (JAW, -10), 33: (JAW, -20), 34: (JAW, -18), 35: (JAW, -14),
        66: ([(30, 440), (110, 425), (168, 366), (232, 325), (255, 295), (276, 310), (262, 375), (185, 460), (30, 468)], 0), 69: ([(0, 438), (138, 370), (196, 300), (292, 294), (310, 340), (264, 404), (142, 450), (0, 456)], 0), 72: ([(24, 416), (146, 346), (196, 300), (252, 294), (306, 338), (274, 400), (102, 420), (30, 450)], 0), 75: ([(114, 362), (156, 316), (218, 294), (296, 342), (244, 400), (148, 396)], 0)}
HAND.update({67: HAND[66], 68: HAND[69], 70: HAND[69], 71: HAND[72], 73: HAND[72], 74: HAND[75]})
ball = lambda x, y, q=38: [(x + q * np.cos(t), y + q * np.sin(t)) for t in np.linspace(0, 6.28, 16)]
ARMS = [(48, 105), (105, 118), (125, 112), (175, 125), (190, 175), (130, 195), (60, 220), (28, 205), (45, 180), (115, 165), (110, 142), (60, 135)]      # both arms thrown forward
MORE = {12: [ball(178, 106)], 13: [ball(176, 106), [(80, 130), (175, 130), (190, 172), (85, 158)]], 14: [ball(166, 108), [(80, 135), (165, 130), (180, 172), (80, 168)]], 15: [ball(155, 104), [(38, 140), (100, 128), (180, 125), (180, 168), (100, 162), (40, 162)]], 16: [ball(150, 98), [(30, 130), (90, 122), (180, 125), (180, 162), (90, 155), (32, 158)]], 17: [ball(150, 98), [(30, 128), (90, 118), (180, 125), (180, 160), (90, 152), (32, 156)]],
        18: [ARMS], 19: [ARMS], 34: [ball(335, 95, 42)], 35: [ball(320, 95, 42)]}      # heads and arms the light has eaten into
def drawn(k):
    P, dx = HAND.get(k, ([], 0)); m = np.zeros((H, W), 'uint8')
    for p in [[(x + dx, y) for x, y in P]] * bool(P) + MORE.get(k, []): cv2.fillPoly(m, [np.int32([(x * 1.2 + 520, y * 1.2 + 60) for x, y in p])], 1)
    return m
def solid(m, q=15):      # and the cracks of light in him are him too
    m = close(m, q); o = np.zeros_like(m); cv2.drawContours(o, cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0], -1, 1, -1); return o
close = lambda m, q: cv2.morphologyEx(cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, np.ones((q, q), 'uint8'))[40:-40, 40:-40]
grow = lambda m, q: cv2.dilate(m, np.ones((q, q), 'uint8'))
soft = lambda x, s: cv2.GaussianBlur(x.astype('float32'), (0, 0), s)
def patch(a, hole, behind):
    """behind: pictures of the place without him, already lined up, each with where it can be trusted"""
    out = a.copy(); left = hole.astype(bool)
    for q, ok in behind:
        f = left & ok.astype(bool)
        if f.sum() < 30: continue
        ring = grow(hole, 25).astype(bool) & ~hole.astype(bool) & ok.astype(bool)      # as light as it is round him just now
        g = np.clip(np.median(a[ring].astype('float32') + 4, 0) / np.median(q[ring].astype('float32') + 4, 0), .5, 2) if ring.sum() > 200 else 1
        out[f] = np.clip(q[f] * g, 0, 255); left &= ~f
    if left.any(): out = cv2.inpaint(out, left.astype('uint8'), 5, cv2.INPAINT_TELEA)
    s = soft(hole, 2)[..., None]; return (a * (1 - s) + out * s).astype('uint8')
# his arm sticking out of the light: the stones of a moment later fly there instead
ARM = {59: (195, 180, 300, 475), 60: (180, 160, 300, 440), 61: (215, 205, 330, 420), 62: (215, 205, 330, 420)}
def lift(a, later, k):
    x0, y0, x1, y1 = [round(v * 1.2) + o for v, o in zip(ARM[k], (520, 60, 520, 60))]; m = np.zeros((H, W), 'uint8'); m[y0:y1, x0:x1] = 1; X = warp(later, a, m * 0, m); q = later if X is None else cv2.warpPerspective(later, X, (W, H)); s = soft(m, 7)[..., None]; return (a * (1 - s) + q * s).astype('uint8')
def shot(name):
    c, a0, a1 = SHOTS[name]; A = clip(c); n = a1 - a0; at = [0] * n; tops = {}; F = [A[k] for k in range(a0, a1)]
    if c in ('eyes', 'out'): return name, [webp(q, Q) for q in F], at, tops
    M = [him(q, c, k) for k, q in enumerate(A)]
    if c == 'bar': M = [drawn(k) if k >= 58 and k in HAND else grow(m | drawn(k), 5) if k in HAND or k in MORE else m for k, m in enumerate(M)]
    if c == 'frozen':      # the camera stands still, and when he is gone it is still there: he is whatever is much darker than that
        P0 = cv2.GaussianBlur(np.median(A[60:73], 0), (0, 0), 1.5).max(2)
        for k in range(20, 57):      # a flash lights him up as well, so the place is lit the same way first
            q = cv2.GaussianBlur(A[k].astype('float32'), (0, 0), 1).max(2); z = him(np.zeros_like(A[k]), c, k); ring = (z == 0) & (P0 > 40); ring[:, :560] = False; g = max(1, float(np.median(q[ring] / P0[ring]))); lit = np.minimum(P0 * g, 235)
            m = ((q < lit * .6) & (q < 150) & (P0 > 22)).astype('uint8') & z; N, l, s, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5)))); M[k] = M[k] | sum(((l == i).astype('uint8') for i in range(1, N) if s[i][4] > 200), np.zeros_like(m))
    for i in range(n):
        k = a0 + i; a = A[k]; m = M[k]
        if c == 'bar':
            fat = grow(solid(m, 31), 13); if_down = k >= 58; behind = []
            for d in (6, 10, 15, 21, 28, 36):
                for j in (k + d, k - d):
                    if 0 <= j < len(A) and len(behind) < 5 and j not in HAND and j not in GREEN and not 58 <= j < 66 and (j < 58) == (k < 58):
                        X = warp(A[j], a, grow(solid(M[j], 31), 15), fat)
                        if X is not None: behind.append((cv2.warpPerspective(A[j], X, (W, H)), cv2.warpPerspective(1 - grow(solid(M[j], 31), 21), X, (W, H), flags=cv2.INTER_NEAREST)))
            f = a.astype('float32'); hot = np.clip((f[..., 1] - np.maximum(f[..., 0], f[..., 2]) * .9 - 30) / 50, 0, 1) * np.clip((f[..., 1] - 110) / 60, 0, 1); hot = np.maximum(hot, np.clip((f.min(2) - 150) / 60, 0, 1))
            if if_down and k < 66: at[i] = 0; F[i] = lift(a, A[63], k) if k in ARM else a; continue      # the light comes down on him and there is nobody to be seen for a moment
            if if_down: behind = [(np.roll(a, 112, 0), np.ones((H, W), 'uint8'))]      # he never moves again, so what is above him goes behind him
            p = patch(a, fat, behind); F[i] = p; near = grow(solid(m, 31), 61).astype('float32'); new = np.clip((np.abs(f - p).max(2) - 22) / 30, 0, 1); light = hot * near * np.maximum(new, 0)
            if if_down: light = near * np.clip((f[..., 1] - 175) / 40, 0, 1)
        elif c == 'frozen':
            P = np.median(A[60:73], 0).astype('uint8'); fat = grow(solid(m, 41), 19) if m.any() else m; f = a.astype('float32')
            o = (1 - grow(fat, 9)).astype('float32')[..., None]; b = lambda x: cv2.GaussianBlur(x, (0, 0), 45); P = np.clip(P * np.clip((b(f * o) + 2) / (b(P * o) + 2), .5, 6), 0, 255).astype('uint8')      # lit like the picture round him
            if not m.any() and name != 'ten': at[i] = 0; continue
            p = patch(a, fat, [(P, np.ones((H, W), 'uint8'))]) if m.any() else a; F[i] = p; near = grow(solid(m, 41), 71).astype('float32'); far = np.zeros((H, W), bool); far[60:, 560:] = 1; far &= (grow(fat, 61) == 0) & (P0 > 40); flat = np.median(A[60:73], 0) * max(1, float(np.median(f.max(2)[far] / P0[far])))
            light = near * np.clip(((f - np.minimum(flat, 250)).mean(2) - 28) / 40, 0, 1) * np.clip((f[..., 0] - 90) / 70, 0, 1); light = np.maximum(light, near * np.clip((f[..., 2] - 190) / 40, 0, 1))      # only what is brighter than the lit street goes in front of him, or the street would show through him
        else:
            if k >= 43: at[i] = 0; continue
            P = A[60]; y = keys(LINE, k)[0]; body = grow(solid(m, 25), 11); up = np.clip((y - np.arange(H)[:, None] + 14) / 28, 0, 1) * np.ones((1, W)); p = patch(a, body, [(P, np.ones((H, W), 'uint8'))]); F[i] = (p * up[..., None] + a * (1 - up[..., None])).astype('uint8'); f = a.astype('float32')
            gold = np.clip((f[..., 0] - f[..., 2] - 25) / 45, 0, 1) * np.clip((f[..., 0] - 60) / 60, 0, 1); hold = grow(solid(m, 25), 9).astype('float32'); skin = np.zeros((H, W), 'float32'); hx, hy = 668, 95; skin[max(0, hy - 60):hy + 62, hx - 110:hx + 52] = 1; skin *= np.clip((f[..., 0] - 70) / 30, 0, 1)      # the hand on his face
            light = np.maximum(gold * grow(solid(m, 25), 31), skin) * up + np.clip((f.max(2) - 20) / 22, 0, 1) * (1 - up)
        ys, xs = np.where(m); X = keys(BOX[name], k) if name in BOX else None
        if not len(xs) and not X: at[i] = 0; continue
        g, x, y = lean(solid(m, 31)) if len(xs) else (0, 0, 0); b = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None
        if X: b = [round(X[0]) - 9, round(X[1]), round(X[0]) + 9, round(X[2])]; x, y = X[0], (X[1] + X[2]) / 2
        at[i] = [round(x), round(y), round(g, 3), *b]; light = soft(light, .8)
        if c == 'blocks': x0, y0, x1, y1 = 520, 0, 980, H
        else:
            Y = np.where((light > .06).any(1))[0]; Z = np.where((light > .06).any(0))[0]
            if not len(Y): continue
            x0, y0, x1, y1 = int(Z[0]), int(Y[0]), int(Z[-1]) + 1, int(Y[-1]) + 1
        tops[i] = ([x0, y0], webp(np.dstack([a, np.clip(light * 255, 0, 255).astype('uint8')])[y0:y1, x0:x1], 60))
    return name, [webp(q, Q) for q in F], at, tops
# in the last shot: above it he is whole, below it he is in blocks
LINE = ((0, 400), (12, 385), (20, 320), (26, 200), (32, 150), (42, 140))
# where all of him would be when part of him is outside the picture or in pieces: (picture, middle, head, feet)
BOX = dict(ribs=((12, 790, 160, 592), (18, 765, 180, 596), (24, 790, 215, 640), (30, 790, 215, 668)), drive=((66, 770, 470, 540), (75, 770, 470, 540)), ten=((20, 815, 180, 550), (28, 795, 165, 545), (36, 800, 165, 545), (42, 800, 180, 540)), jaw=((31, 800, 165, 640), (38, 815, 150, 680), (45, 815, 165, 690), (52, 830, 225, 750), (57, 850, 240, 790)), cubes=((0, 715, 62, 588), (10, 715, 62, 580), (43, 715, 60, 580)))
if __name__ == '__main__':
    cv2.setNumThreads(1); only = sys.argv[2:] or list(SHOTS)
    with ProcessPoolExecutor(4) as P: R = {r[0]: r[1:] for r in P.map(shot, only)}
    L = dict(w=W, h=H, fps=24, shots={}, at={}, top={}); F = []
    for n in only: L['shots'][n] = [len(F), len(R[n][0])]; F += R[n][0]
    for n in only:
        if any(R[n][1]): L['at'][n] = R[n][1]
        if R[n][2]: L['top'][n] = {k: [len(F) + j, *xy] for j, (k, (xy, b)) in enumerate(R[n][2].items())}; F += [b for _, b in R[n][2].values()]
    write(REELS / 'aliab-g.reel', L, F)
