"""Paints somebody out of a picture with bits of the rest of it: PatchMatch, from small to large. fill(a, mask, free): free is where it may take from"""
import cv2, numpy as np
R = 3
def _pad(a): return np.pad(a, ((R, R), (R, R)) + ((0, 0),) * (a.ndim - 2), 'reflect')
def _patches(a): p = _pad(a); return np.lib.stride_tricks.sliding_window_view(p, (2 * R + 1, 2 * R + 1), axis=(0, 1))      # h w c 7 7
def _match(A, m, src, off, it, rng, near):
    """off: for every pixel in need, where its patch comes from"""
    h, w = m.shape; Y, X = np.where(m); P = _patches(A).reshape(h, w, -1); T = P[Y, X]; idx = -np.ones((h, w), int); idx[Y, X] = np.arange(len(Y))
    cost = lambda sy, sx: ((P[sy, sx] - T) ** 2).mean(1) + near * ((sy - Y) ** 2 / h ** 2 * 4 + (sx - X) ** 2 / w ** 2)
    S = off.copy(); best = cost(S[:, 0], S[:, 1])
    def test(sy, sx):
        nonlocal best
        ok = (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w); sy, sx = np.clip(sy, 0, h - 1), np.clip(sx, 0, w - 1); ok &= src[sy, sx]; c = np.where(ok, cost(sy, sx), 1e18); q = c < best; S[q, 0], S[q, 1] = sy[q], sx[q]; best = np.where(q, c, best)
    for _ in range(it):
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (0, 3), (0, -3), (3, 0), (-3, 0)):
            ny, nx = np.clip(Y + dy, 0, h - 1), np.clip(X + dx, 0, w - 1); j = idx[ny, nx]; g = j >= 0; sy, sx = np.where(g, S[j, 0] - dy, Y), np.where(g, S[j, 1] - dx, X); test(np.where(g, sy, -1), sx)
        r = max(h, w)
        while r >= 1: test(S[:, 0] + rng.integers(-r, r + 1, len(Y)), S[:, 1] + rng.integers(-r, r + 1, len(Y))); r //= 2
    return S, best, idx
def _vote(A, m, S, best, idx):
    h, w = m.shape; Y, X = np.where(m); out = np.zeros_like(A); W = np.zeros((h, w)); s = max(1e-6, np.percentile(best, 70)); wt = np.exp(-best / (2 * s))
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            ty, tx, sy, sx = Y + dy, X + dx, S[:, 0] + dy, S[:, 1] + dx; ok = (ty >= 0) & (ty < h) & (tx >= 0) & (tx < w) & (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w); np.add.at(out, (ty[ok], tx[ok]), A[sy[ok], sx[ok]] * wt[ok, None]); np.add.at(W, (ty[ok], tx[ok]), wt[ok])
    q = m & (W > 0); B = A.copy(); B[q] = out[q] / W[q][:, None]; return B
def fill(a, mask, free=None, top=960, small=60, near=1500, seed=3):
    rng = np.random.default_rng(seed); a = a.astype('float32'); H, W0 = mask.shape; k = min(1, top / W0); sizes = []; w = int(W0 * k)
    while w > small * 16 / 9: sizes.insert(0, w); w = int(w / 1.6)
    prev = None
    for n, w in enumerate(sizes):
        h = round(H * w / W0); A = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA); m = cv2.resize(mask.astype('float32'), (w, h), interpolation=cv2.INTER_AREA) > .02; f = ~(cv2.dilate(m.astype('uint8'), np.ones((2 * R + 1,) * 2)) > 0)
        if free is not None: f &= cv2.resize(free.astype('uint8'), (w, h), interpolation=cv2.INTER_NEAREST) > 0
        f[:R] = f[-R:] = 0; f[:, :R] = f[:, -R:] = 0; Y, X = np.where(m); fy, fx = np.where(f)
        if prev is None:
            A = cv2.inpaint(A.clip(0, 255).astype('uint8'), m.astype('uint8'), 3, cv2.INPAINT_TELEA).astype('float32'); r = rng.integers(0, len(fy), len(Y)); S = np.stack([fy[r], fx[r]], 1)
        else:
            pS, pm, pw = prev; ph = pm.shape[0]; O = np.zeros((ph, pw, 2), 'float32'); py, px = np.where(pm); O[py, px] = pS - np.stack([py, px], 1); cy, cx = np.clip((Y * ph / h).astype(int), 0, ph - 1), np.clip((X * pw / w).astype(int), 0, pw - 1); S = (np.stack([Y, X], 1) + O[cy, cx] * (w / pw)).round().astype(int); S[:, 0] = S[:, 0].clip(0, h - 1); S[:, 1] = S[:, 1].clip(0, w - 1); bad = ~f[S[:, 0], S[:, 1]]; r = rng.integers(0, len(fy), bad.sum()); S[bad] = np.stack([fy[r], fx[r]], 1); up = cv2.resize(pA, (w, h), interpolation=cv2.INTER_CUBIC); A[m] = up[m]
        for _ in range(10 if n < 3 else 5 if n < 5 else 3): S, best, idx = _match(A, m, f, S, 2, rng, near); A = _vote(A, m, S, best, idx)
        prev, pA = (S, m, w), A
    # at full size the pieces themselves, not a mean of them
    big = cv2.resize(pA, (W0, H), interpolation=cv2.INTER_CUBIC); s = cv2.GaussianBlur(cv2.dilate(mask.astype('uint8'), np.ones((5, 5))).astype('float32'), (0, 0), 1.6)[..., None]; return (a * (1 - s) + big * s).clip(0, 255).astype('uint8')
