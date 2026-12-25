"""Puts muscle on somebody whose clips are cut out already: python3 bulk.py <folder of cut clips> <new folder> <px> <clip> [clip...]
Arms, legs and shoulders swell outwards from their middle by <px> a side (on a picture 1080 high), the waist stays, the head, hands and feet stay, and the shading on the skin gets deeper.
The colours that say what is what are Ahmz's: olive shirt, black shorts, white wraps. Somebody dressed differently needs their own in parts()."""
import sys, os, glob, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n * 2 + 1, n * 2 + 1))
def blobs(m, least=60):
    n, lab, st, mid = cv2.connectedComponentsWithStats(m.astype(np.uint8)); return [(st[i, 4], lab == i, mid[i]) for i in range(1, n) if st[i, 4] >= least]
def parts(rgb, a):
    h, s, v = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)); on = a > 90
    skin = on & (h < 17) & (s > 55) & (s < 195) & (v > 85); shirt = on & (h > 18) & (h < 48) & (s > 50) & (v > 35) & (v < 165); black = on & (v < 62)
    clean = lambda m, o, c: cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, el(o)), cv2.MORPH_CLOSE, el(c)) > 0
    return clean(skin, 2, 5), clean(shirt, 3, 7), clean(black, 5, 3)
# clips where he falls over: about where his hair is, by picture. In between it moves in a straight line
FALLS = {'ahmzC': {12: (725, 270), 14: (525, 345), 17: (512, 335), 20: (700, 270), 23: (780, 325), 30: (728, 270), 42: (735, 325), 46: (500, 310), 50: (570, 350), 54: (430, 840), 58: (400, 880), 62: (395, 920), 66: (405, 930), 86: (400, 930), 90: (430, 815), 94: (525, 745), 98: (625, 705), 102: (730, 690), 106: (830, 600), 110: (810, 390), 118: (735, 275)}}
def heads(clip):
    """where his hair is in every picture. It starts at the top. After that every black thing near his shirt could be it, and the way through them that jumps about least is the one"""
    falls = FALLS.get(os.path.basename(os.path.dirname(clip[0]))); seen = []
    if falls: k = sorted(falls); xy = np.stack([np.interp(range(len(clip)), k, [falls[i][n] for i in k]) for n in (0, 1)], 1)
    for f in clip:
        im = cv2.cvtColor(cv2.imread(f, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA); skin, shirt, black = parts(im[..., :3].copy(), im[..., 3]); far = cv2.distanceTransform((~shirt).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float64)
        # a head has a face next to it: skin on one side only. A strap round an ankle has a leg above it and a foot below
        l = []
        for size, m, mid in blobs(black, 500):
            if size > 5500 or far[m].mean() < 18: continue
            ring = (cv2.dilate(m.astype(np.uint8), el(7)) > 0) & ~m & skin; two = len(blobs(ring, 25)); l.append((np.array(mid), 40 * max(two - 1, 0) + max(far[m].min() - 60, 0) * .5))
        if falls: here = xy[len(seen)]; l = [min([(q, np.hypot(*(q - here))) for q, _ in l if np.hypot(*(q - here)) < 75] or [(here, 0)], key=lambda q: q[1])]
        seen.append(l)
    if falls: return [l[0][0] for l in seen]
    best = [(np.array(min((q[0] for q in seen[0]), key=lambda q: q[1])), 0.0, None)]; rows = [best]
    for l in seen[1:]:      # shortest way through. Not seeing it at all costs a little
        row = [(q, *min(((c + why + min(np.hypot(*(q - w)), 400) * 1.2, i) for i, (w, c, _) in enumerate(best)), key=lambda t: t[0])) for q, why in l]
        i = min(range(len(best)), key=lambda i: best[i][1]); row += [(w, c + 45, i) for i, (w, c, _) in enumerate(best)]; row.sort(key=lambda t: t[1]); best = row[:12]; rows.append(best)
    i, out = 0, []
    for r in reversed(rows): out.append(r[i][0]); i = r[i][2] or 0
    return out[::-1]
def swell(mask, weight, k, out):
    """how far each place looks inwards for its picture: most at the edge, nothing in the middle of the limb or `out` px away from it"""
    m = mask.astype(np.uint8); i = cv2.distanceTransform(m, cv2.DIST_L2, 5); o = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); s = cv2.GaussianBlur(i - o, (0, 0), 2.2)
    half = cv2.blur(cv2.dilate(i, el(16)), (15, 15)).clip(6); f = np.where(s > 0, 1 - s / half, 1 + s / out).clip(0, 1) * k * weight * (half / 16).clip(.45, 1)
    return cv2.GaussianBlur(cv2.Sobel(s, cv2.CV_32F, 1, 0, ksize=3) / 8 * f, (0, 0), 1.6), cv2.GaussianBlur(cv2.Sobel(s, cv2.CV_32F, 0, 1, ksize=3) / 8 * f, (0, 0), 1.6)
def one(job):
    src, dst, k, hair = job; im = cv2.cvtColor(cv2.imread(src, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA); a = im[..., 3]
    ys, xs = np.nonzero(a > 40)
    if len(ys) < 500: cv2.imwrite(dst, cv2.cvtColor(im, cv2.COLOR_RGBA2BGRA)); return
    y0, y1, x0, x1 = max(ys.min() - 40, 0), ys.max() + 40, max(xs.min() - 40, 0), xs.max() + 40; c = im[y0:y1, x0:x1]; rgb, a = c[..., :3].copy(), c[..., 3]
    skin, shirt, black = parts(rgb, a); H, W = a.shape; keep = np.ones((H, W), np.float32); yy, xx = np.mgrid[:H, :W].astype(np.float32)
    sh = max(blobs(shirt), key=lambda b: b[0], default=None); bl = sorted(blobs(black, 300), key=lambda b: -b[0])
    if sh and bl:
        shorts = bl[0]
        if hair is not None:
            hair = hair - (x0, y0); t = sh[2] - hair; mid = hair + t / max(np.hypot(*t), 1) * 24; face = min((np.array(q[2]) for q in blobs(skin, 900) if q[0] < 9500), key=lambda q: np.hypot(*(q - hair)), default=mid)
            for q in [hair, mid] + ([face] if np.hypot(*(face - hair)) < 95 else []): keep *= ((np.hypot(xx - q[0], yy - q[1]) - 60) / 24).clip(0, 1)
        waist = cv2.distanceTransform((~shorts[1]).astype(np.uint8), cv2.DIST_L2, 5); taper = ((waist - 35) / 95).clip(0, 1)
    else: taper = np.ones((H, W), np.float32)
    keep = cv2.GaussianBlur(keep, (0, 0), 5); skin &= keep > .25; much = np.zeros((H, W), np.float32); near = cv2.distanceTransform((~shirt).astype(np.uint8), cv2.DIST_L2, 5)
    for size, b, _ in blobs(skin): much[b] = 0 if size < 2300 else 1.25 if near[b].min() < 14 else .62       # hands and feet, arms, legs
    skin &= much > 0; much = cv2.dilate(much, el(20)); much = cv2.GaussianBlur(much, (0, 0), 6); ux, uy = swell(skin, keep * much, k, k * 3.2); vx, vy = swell(shirt | skin & (taper > .4) & (near < 60), keep * taper, k * 1.25, k * 3.2)
    ux, uy = np.where(np.abs(ux) + np.abs(uy) > np.abs(vx) + np.abs(vy), ux, vx), np.where(np.abs(ux) + np.abs(uy) > np.abs(vx) + np.abs(vy), uy, vy); ux, uy = [cv2.GaussianBlur(q.astype(np.float32), (0, 0), 2) for q in (ux, uy)]
    # deeper shading
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32); w = cv2.GaussianBlur((skin & (keep > .5)).astype(np.float32), (0, 0), 1.5); m = cv2.GaussianBlur(w, (0, 0), 11) + 1e-3; L = lab[..., 0]; d = L - cv2.GaussianBlur(L * w, (0, 0), 11) / m
    lab[..., 0] = (L + w * (d * .45).clip(-26, 14)).clip(0, 255); rgb = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2RGB)
    qx, qy = xx, yy
    for _ in range(4): qx, qy = xx + cv2.remap(ux, qx, qy, cv2.INTER_LINEAR), yy + cv2.remap(uy, qx, qy, cv2.INTER_LINEAR)
    f = a[..., None].astype(np.float32) / 255; p = cv2.remap(np.dstack([rgb * f, a]).astype(np.float32), qx, qy, cv2.INTER_CUBIC); al = p[..., 3:].clip(0, 255); o = np.zeros_like(im); o[y0:y1, x0:x1] = np.dstack([(p[..., :3] / np.maximum(al / 255, 1e-3)).clip(0, 255), al]).round().astype(np.uint8)
    cv2.imwrite(dst, cv2.cvtColor(o, cv2.COLOR_RGBA2BGRA))
if __name__ == '__main__':
    cv2.setNumThreads(1); src, dst, k = sys.argv[1], sys.argv[2], float(sys.argv[3]); jobs = []
    for c in sys.argv[4:]:
        os.makedirs(f'{dst}/{c}', exist_ok=True); fs = sorted(glob.glob(f'{src}/{c}/*.png')); jobs += [(f, f'{dst}/{c}/{os.path.basename(f)}', k, h) for f, h in zip(fs, heads(fs))]
    with ProcessPoolExecutor(4) as ex: list(ex.map(one, jobs, chunksize=8))
