"""The drawn people and vehicles of the arenas, cut out of flat blue or green pictures.
python3 place.py crowd <id> <standing.png> <cheering.png> [numbers to leave out]   the same people in both pictures, in the same order: writes img/crowd-<id>.webp
python3 place.py car <name> <picture.png> <first row> <last row> <width> [flip]   writes img/car-<name>.webp"""
import os, sys
import numpy as np, cv2
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img'); CELL = (288, 576)

def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); bg = np.median(np.concatenate([a[:40].reshape(-1, 3), a[-40:].reshape(-1, 3)]), 0)
    s = 1 if bg[1] > bg[2] else 2; o1, o2 = [c for c in range(3) if c != s]; k = a[..., s] - np.maximum(a[..., o1], a[..., o2]); kb = bg[s] - max(bg[o1], bg[o2])
    al = 1 - np.clip((k - 14) / (kb * .8 - 14), 0, 1); c = (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .08); c[..., s] = np.minimum(c[..., s], np.maximum(c[..., o1], c[..., o2]) + 4)
    # what is dark or far from the screen's own colour, and not next to it, is his own: a navy suit, a green dress
    near = cv2.dilate((np.abs(a - bg).sum(-1) < 70).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; own = (k > 6) & ~near & (np.abs(a - bg).sum(-1) > 110); c[own] = a[own]; al[own] = 1
    return np.dstack([np.clip(c, 0, 255), al * 255]).round().astype(np.uint8)

def people(im, n):
    """one mask for each, by what hangs together; loose bits go to whoever is nearest"""
    m = (im[..., 3] > 110).astype(np.uint8); num, lab, st, cen = cv2.connectedComponentsWithStats(m); big = sorted([i for i in range(1, num) if st[i, 4] > 40000], key=lambda i: cen[i][0]); 
    while len(big) < n:      # two of them touch: the widest is cut where there is least of it
        x, y, w, h = st[max(big, key=lambda i: st[i, 2])][:4]; mid = slice(x + w // 4, x + w * 3 // 4); c = mid.start + int(m[y:y + h, mid].sum(0).argmin()); im[:, c:c + 2, 3] = 0; return people(im, n)
    to = np.zeros(num, int); to[0] = -1
    for i in range(1, num): to[i] = big.index(i) if i in big else int(np.argmin([max(st[b, 0] - cen[i][0], cen[i][0] - st[b, 0] - st[b, 2], 0) for b in big])) if st[i, 4] > 120 else -1
    who = to[lab]; soft = [cv2.dilate((who == j).astype(np.uint8), np.ones((5, 5), np.uint8)) for j in range(n)]; return [(np.dstack([im[..., :3], im[..., 3] * soft[j]]), st[big[j]]) for j in range(n)]

def crowd(id, a, b, *out):
    out = [int(v) for v in out]; A, B = people(key(a), 7), people(key(b), 7); keep = [i for i in range(7) if i not in out]; foot = lambda q: q[1][1] + q[1][3]
    k = (CELL[1] - 6) / max(q[1][3] for q in A + B); S = Image.new('RGBA', (CELL[0] * len(keep), CELL[1] * 2))
    for row, P in enumerate((A, B)):
        for col, i in enumerate(keep):
            im, st = P[i]; m = im[st[1]:foot(P[i]), max(0, st[0] - 30):st[0] + st[2] + 30]; ys, xs = np.where(m[..., 3] > 110); feet = xs[ys > m.shape[0] - 60].mean()
            p = Image.fromarray(m); p = p.convert('RGBa').resize((round(p.width * k), round(p.height * k)), Image.LANCZOS).convert('RGBA'); q = Image.new('RGBA', CELL); q.paste(p, (round(CELL[0] / 2 - feet * k), CELL[1] - p.height)); S.paste(q, (col * CELL[0], row * CELL[1]))
    S.save(f'{OUT}/crowd-{id}.webp', quality=86, method=5); print(id, S.size, 'tallest', round(max(q[1][3] for q in A) * k), 'px')

def car(name, path, y0, y1, w, flip=''):
    im = key(path)[int(y0):int(y1)]; m = (im[..., 3] > 110).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(m); j = 1 + int(st[1:, 4].argmax()); im[cv2.dilate((lab == j).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0] = 0
    x, y, W, H = st[j, :4]; p = Image.fromarray(im[y:y + H, x:x + W]); p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; w = int(w); p = p.convert('RGBa').resize((w, round(H * w / W)), Image.LANCZOS).convert('RGBA'); p.save(f'{OUT}/car-{name}.webp', quality=88, method=5); print(name, p.size)

if __name__ == '__main__': {'crowd': crowd, 'car': car}[sys.argv[1]](*sys.argv[2:])
