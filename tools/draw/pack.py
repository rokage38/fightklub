"""Turn cut frames into atlases the game reads.  python3 pack.py <fighter> <cutroot> [first drawing.png]
moves.py says which frames make each move, how fast, where it lands and how the body travels.
Every frame is stored relative to the point between his hips on the ground, so the game only moves that point."""
import sys, json, os, re
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from moves import MOVES
who, root = sys.argv[1:3]; S = 4096; PAD = 2
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')
G = MOVES[who]
ppm = 360                                   # stored pixels in a metre
imgs, meta, palms = [], {}, []; done, boxes = {}, {}      # done: which pictures are on a sheet already
def body(a):                                # middle of the body: weighted to hips and thighs, so arms and kicks do not pull it
    ys = np.where(a.any(1))[0]; y0, y1 = ys[0], ys[-1]; h = y1 - y0
    b = a[y0 + int(h * .42):y0 + int(h * .72)]; xs = np.where(b)[1]
    return float(np.median(xs))
def tidy(im, key='b', one=0):                               # drop sparks and flecks that are not joined to him
    a = np.asarray(im).copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8), connectivity=8)
    if n > 2:
        big = st[1:, 4].max(); bad = [i for i in range(1, n) if st[i, 4] < big * (1 if one else .012)]
        m = cv2.dilate(np.isin(lab, bad).astype(np.uint8), np.ones((7, 7))) > 0; keep = cv2.dilate(np.isin(lab, [i for i in range(1, n) if i not in bad]).astype(np.uint8), np.ones((3, 3))) > 0; a[m & ~keep] = 0; a[(a[..., 3] <= 40) & ~keep] = 0
    r, g, b = [a[..., i].astype(np.float32) for i in range(3)]
    if key == 'b': a[..., 2] = np.minimum(b, np.maximum(g, r * .55) + 7).astype(np.uint8)      # the last of the screen, caught in fast hands
    else: a[..., 1] = np.minimum(g, np.maximum(b, (r + b) / 2) + 3).astype(np.uint8)
    return Image.fromarray(a)
def hands(im, x, ground, m):                # where his two hands are, back and front, in metres from his feet: bare skin that is not his face
    a = np.asarray(im).astype(int); r, g, b, al = [a[..., i] for i in range(4)]; sk = ((al > 150) & (r > 80) & (r > g * 1.32) & (g > b)).astype(np.uint8); n, lab, st, ce = cv2.connectedComponentsWithStats(cv2.morphologyEx(sk, cv2.MORPH_CLOSE, np.ones((9, 9))))
    L = sorted([(st[i, 4], ce[i]) for i in range(1, n) if st[i, 4] > 260], key=lambda q: -q[0])[:4]; top = np.where((al > 100).any(1))[0][0]; hx = np.median(np.where(al[top:top + 60] > 100)[1])
    L = [c for s, c in L if not (c[1] < top + 175 and abs(c[0] - hx) < 75)][:2]; L.sort(key=lambda c: c[0]); return [[round(float((c[0] - x) * m), 3), round(float((ground - c[1]) * m), 3)] for c in L]
def hair(im):                               # the top of his head, wherever his fists are: the first thick patch of black
    a = np.asarray(im).astype(int); d = ((a[..., 3] > 200) & (a[..., :3].max(-1) < 75)).astype(np.uint8); return int(np.where(cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((13, 13))).any(1))[0][0])
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def between(A, B, lim):                     # one drawing half way between two, or None when they are too far apart to do it cleanly
    a, b = [np.asarray(q).astype(np.float32) for q in (A, B)]; m = (a[..., 3] + b[..., 3]) > 0; ys, xs = np.where(m); y0, y1, x0, x1 = max(0, ys.min() - 20), ys.max() + 20, max(0, xs.min() - 20), xs.max() + 20
    P = [np.dstack([q[y0:y1, x0:x1, :3] * q[y0:y1, x0:x1, 3:] / 255, q[y0:y1, x0:x1, 3]]) for q in (a, b)]; g = [cv2.cvtColor((p[..., :3] + (255 - p[..., 3:]) * np.float32([.35, .6, .9])).clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY) for p in P]
    f, k = dis.calc(g[0], g[1], None), dis.calc(g[1], g[0], None); h, w = g[0].shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    u = cv2.remap(P[0], X - f[..., 0] * .5, Y - f[..., 1] * .5, cv2.INTER_LINEAR); v = cv2.remap(P[1], X - k[..., 0] * .5, Y - k[..., 1] * .5, cv2.INTER_LINEAR)
    err = np.abs(u - v).mean(-1)[np.maximum(u[..., 3], v[..., 3]) > 60].mean()
    if err > lim: return None, err
    q = (u + v) / 2; al = np.clip((q[..., 3] - 40) * 255 / 175, 0, 255); o = np.zeros(a.shape, np.uint8); o[y0:y1, x0:x1] = np.dstack([np.clip(q[..., :3] * 255 / np.maximum(q[..., 3:], 1), 0, 255), al]).astype(np.uint8)[: a.shape[0] - y0, : a.shape[1] - x0]; o[o[..., 3] < 8] = 0
    return Image.fromarray(o), err
def smooth(v, k):
    v = np.array(v, float); p = np.pad(v, k, mode='edge'); w = np.hanning(2 * k + 3)[1:-1]; w /= w.sum(); return np.convolve(p, w, 'valid')
for name, m in G['moves'].items():
    if 'backwards' in m:                    # the same pictures the other way round
        o = meta[m['backwards']]; meta[name] = {**o, 'f': o['f'][::-1], 'fps': m['fps'], 'speed': round(o['speed'] * m['fps'] / o['fps'], 3)}; continue
    c = G['clips'][m['clip']]; H = c.get('h', 1.86); k = ppm * H / c['tall']; idx = src = m['list']
    raw = [tidy(Image.open(f"{root}/{c['dir']}/f{i:04d}.png"), c.get("key", "b"), c.get('one')) for i in idx]; at = list(range(len(raw)))
    under = [tidy(Image.open(f"{root}/{c['like']}/f{i:04d}.png"), c.get("key", "b")) for i in idx] if c.get('like') else None      # the same clip in other clothes: every picture must sit where the first one sits, so all the measuring is done on that
    if m.get('soften'):                     # in-between drawings. at: where the marks given in moves.py end up
        new, er, at, low = [], [], [], []
        for n, q in enumerate(raw):
            at.append(len(new)); new.append(q); nx = raw[n + 1] if n + 1 < len(raw) else (raw[src.index(m['marks']['start']) if 'start' in m.get('marks', {}) else 0] if m.get('root') != 'walk' else Image.fromarray(np.roll(np.asarray(raw[0]), round(m['drift']), 1))) if m.get('loop') else None
            if nx is not None: b, e = between(q, nx, m['soften']); er.append(round(float(e), 1)); new += [b] if b else [q] if m.get('even') else []      # even: where no in-between can be drawn the picture is shown twice, so the pace stays the same
        if under:
            new, at = [], []
            for n, q in enumerate(raw):
                at.append(len(new)); new.append(q); low.append(under[n]); roll = lambda v: v if m.get('root') != 'walk' else Image.fromarray(np.roll(np.asarray(v), round(m['drift']), 1)); last = n + 1 == len(raw)
                if last and not m.get('loop'): continue
                b, e = between(under[n], roll(under[0]) if last else under[n + 1], m['soften'])
                if b: low.append(b); new.append(between(q, roll(raw[0]) if last else raw[n + 1], 1e9)[0])
            under = low
        raw = new; print(' ', name, len(idx), '->', len(raw), er)
    idx = raw; al = [np.asarray(r)[..., 3] > 100 for r in under or raw]
    if m.get('root', 'still') == 'still': r = np.full(len(idx), float(c['x']))
    elif m['root'] == 'walk': t = np.arange(len(idx)); p = np.polyfit(t, [body(a) for a in al], 1); r = np.polyval(p, t)
    else: r = smooth([body(a) for a in al], m.get('soft', 3)); r += (c['x'] - r[0]) * np.clip(1 - np.arange(len(idx)) / 5, 0, 1) if m.get('join', 1) else 0
    marks = {a: ([src.index(j) for j in v] if isinstance(v, list) else src.index(v)) for a, v in m.get('marks', {}).items()}; fr = []
    if 'hit' in marks:                      # how far in front of his feet the fist or boot gets, in metres
        d = c['dir_x']; m['tip'] = round(max((np.where(al[n].any(0))[0][::d][-1] - r[n]) * d for n in range(marks['hit'][0], marks['hit'][1] + 1)) / c['tall'] * H, 3)
    if m.get('rubber'):                     # an arm that stretches: how far it has got in every picture, and where on its way back it is as long as this
        d = c['dir_x']; T = [round(float((np.where(a.any(0))[0][::d][-1] - r[n]) * d / c['tall'] * H), 3) for n, a in enumerate(al)]; h0, h1 = marks['hit']; home = src.index(m['rubber']); m['tips'] = T; m['free'] = home; print(' ', name, 'reaches', T[h0:h1 + 1], 'back', T[h1 + 1:home + 1])
    for im, x, first in zip(raw, r, under or raw):
        if fr and im is prev:                   # the same picture once more: no more room on the sheet, only a place of its own
            j = imgs[-1][3] if len(imgs[-1]) > 3 else len(imgs) - 1; fr.append(len(imgs)); imgs.append((imgs[j][0], round((b[0] - x) * k, 1), imgs[j][2], j)); palms += palms[-1:]; continue
        prev = im; key = None if m.get('soften') else (c['dir'], src[len(fr)], k, m.get('head')); j = done.get(key)
        if key and j is not None:               # packed already, for another move or earlier in this one
            fr.append(len(imgs)); imgs.append((imgs[j][0], round((boxes[key][0] - x) * k, 1), round((boxes[key][1] - c['ground']) * k, 1) if not m.get('head') else imgs[j][2], j)); palms += [palms[j]] if G.get('hands') else []; b = boxes[key]; continue
        if key: done[key] = len(imgs)
        b = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); q = im.crop(b); boxes[key] = b
        pre = Image.merge('RGBA', [*[Image.composite(ch, Image.new('L', q.size), q.getchannel('A')) for ch in q.split()[:3]], q.getchannel('A')])  # shrink with colour already times alpha, or edges go dark
        q = pre.resize((max(1, round(q.width * k)), max(1, round(q.height * k))), Image.LANCZOS)
        A = np.asarray(q).astype(np.float32); a = A[..., 3:]; rgb = np.where(a > 0, A[..., :3] * 255 / np.maximum(a, 1), 0); q = Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), a], -1).astype(np.uint8))
        if G.get('hands'): palms.append(hands(first, x, c['ground'], H / c['tall']))
        fr.append(len(imgs)); imgs.append((q, round((b[0] - x) * k, 1), round((b[1] - c['ground']) * k if not m.get('head') else -H * ppm * .98 + (b[1] - (hair(im) if m['head'] == 1 else np.where((np.asarray(im)[..., 3] > 200).sum(1) > 40)[0][0])) * k, 1)))     # head: 1 in the air, hung from the top of his head, not of his fists; the game lifts him. 2 for somebody with no hair: from the top of the picture
    meta[name] = {'f': fr, 'r': [round((x - r[0]) / c['tall'] * H * c['dir_x'], 4) for x in r], **{a: m[a] for a in m if a not in ('clip', 'from', 'to', 'list', 'root', 'soft', 'join', 'rubber', 'soften', 'even', 'marks', 'drift', 'head')}, **({'speed': round(abs(float(r[-1] - r[0])) / (len(r) - 1) * m['fps'] / c['tall'] * H, 3)} if m.get('root') == 'walk' else {}), **{a: ([at[j] for j in v] if isinstance(v, list) else at[v]) for a, v in marks.items()}}
if palms:                                   # a hand behind his back or face stays where it last was
    last = next(q for q in palms if len(q) == 2)
    for i, q in enumerate(palms):
        if len(q) == 1: q = [last[0], q[0]] if abs(q[0][0] - last[1][0]) <= abs(q[0][0] - last[0][0]) else [q[0], last[1]]
        palms[i] = last = q if len(q) == 2 else last
big = {}                                    # the large still drawing, for close-ups: cut from the first picture everything was drawn from
if len(sys.argv) > 3:
    from key import cut
    q = Image.fromarray(cut(np.asarray(Image.open(sys.argv[3]).convert('RGB')))); q = tidy(q, c.get('key', 'b')); al = np.asarray(q)[..., 3] > 100; ys = np.where(al.any(1))[0]; x = body(al); bx = q.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); m = H / (ys[-1] - ys[0]); q = q.crop(bx); q.save(f'{out}/{who}-big.webp', quality=88, method=5)
    big = {'big': {'x': round((bx[0] - x) * m, 4), 'top': round((ys[-1] - bx[1]) * m, 4), 'w': round(q.width * m, 4), 'h': round(q.height * m, 4)}}
order = sorted((i for i in range(len(imgs)) if len(imgs[i]) == 3), key=lambda i: -imgs[i][0].height); atl, spots = [], [None] * len(imgs)
rows, foot = [], []                          # shelves: every picture goes on the first one it fits on. foot: how far down each sheet is full
for i in order:
    q = imgs[i][0]; r = next((r for r in rows if r[2] + q.width <= S), None)
    if not r:
        n = next((n for n, y in enumerate(foot) if y + q.height <= S), None)
        if n is None: n = len(foot); foot.append(0); atl.append(Image.new('RGBA', (S, S)))
        r = [n, foot[n], 0]; rows.append(r); foot[n] += q.height + PAD
    atl[r[0]].paste(q, (r[2], r[1])); spots[i] = [r[0], r[2], r[1], q.width, q.height, imgs[i][1], imgs[i][2]]; r[2] += q.width + PAD
for f in os.listdir(out):
    if re.fullmatch(who + r'-\d+\.webp', f): os.remove(f'{out}/{f}')
for i, q in enumerate(imgs):
    if len(q) > 3: spots[i] = [*spots[q[3]][:5], q[1], q[2]]
for n, a in enumerate(atl): a.crop((0, 0, S, a.getbbox()[3])).save(f'{out}/{who}-{n}.webp', quality=84, method=4)
json.dump({'ppm': ppm, 'tall': round(H, 3), 'sheets': len(atl), 'spots': spots, 'moves': meta, 'side': G['clips'][next(iter(G['clips']))]['dir_x'], **big, **({'hands': palms} if palms else {})}, open(f'{out}/{who}.json', 'w'), separators=(',', ':'))
# a smaller set for phones: all of it at once has to fit in a phone's memory
os.makedirs(f'{out}/s', exist_ok=True); SM = .5625
for f in os.listdir(f'{out}/s'):
    if re.fullmatch(who + r'-\d+\.webp', f): os.remove(f'{out}/s/{f}')
for n, a in enumerate(atl):
    w, h = S, min(S, -(-a.getbbox()[3] // 16) * 16); P = np.asarray(a.crop((0, 0, w, h))).astype(np.float32); P[..., :3] *= P[..., 3:] / 255; P = Image.fromarray(P.round().astype(np.uint8)).resize((round(w * SM), round(h * SM)), Image.LANCZOS); P = np.asarray(P).astype(np.float32); P[..., :3] = np.where(P[..., 3:] > 0, P[..., :3] * 255 / np.maximum(P[..., 3:], 1), 0); Image.fromarray(P.clip(0, 255).astype(np.uint8)).save(f'{out}/s/{who}-{n}.webp', quality=80, method=4)
print(who, len(imgs), 'frames', len(atl), 'sheets', sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out) if re.fullmatch(who + r'(-\d+)?\.\w+', f)) // 1024, 'KB')
