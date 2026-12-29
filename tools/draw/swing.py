"""Two extra pictures of a man being swung by the wrists: his folded picture (clip C) with the legs turned back at the hip, so he trails out behind his hands.
python3 swing.py <cutroot>   writes f9050 and f9095 next to the others, with 600 px added on the left and 300 on top. moves.py packs them as 'swing'."""
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter, ImageChops
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from moves import MOVES
from grips import POSE
root = sys.argv[1]
OTHER = {'yas': 2}      # where another picture turns at the hip better than the curled one
TURN = {'bk': (4, 25, 62), 'scribz': (3, 30, 66), 'hass': (3, 30, 66), 'mo': (4, 25, 62), 'aliab': (4, 25, 62), 'guard': (4, 25, 62)}      # in a long or thick coat there is no line at the hip to cut on, so the whole of him is turned: which picture, and how far for each
def pic(who): return MOVES[who]['moves']['down']['list'][OTHER.get(who, POSE[who]['curl'])]
def of(who): return MOVES[who]['clips'][MOVES[who]['moves']['down']['clip']]['dir']
def load(who): im = Image.open(f"{root}/{of(who)}/f{pic(who):04d}.png").convert('RGBA'); return im
box = lambda im: im.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
# measured once, on a man in this box: the line between shirt and legs, and the hip
F = (322, 158, 940, 842); CUT = [(-400, 590), (360, 560), (440, 450), (470, 425), (515, 408), (560, 408), (760, 512), (1000, 640), (2400, 1400), (-400, 1400)]; HIP = (490, 428)
for who in sys.argv[2:] or MOVES:
    if '-' in who or who not in POSE: continue
    if who in TURN:
        k, *by = TURN[who]; im = Image.open(f"{root}/{of(who)}/f{MOVES[who]['moves']['down']['list'][k]:04d}.png").convert('RGBA'); b = box(im); im = im.convert('RGBa'); c = ((b[0] + b[2]) / 2 + 600, (b[1] + b[3]) / 2 + 300); big = Image.new('RGBa', (im.width + 600, im.height + 500)); big.paste(im, (600, 300))
        for a, t in zip((50, 95), by): big.rotate(-t, Image.BICUBIC, center=c).convert('RGBA').save(f'{root}/{of(who)}/f{9000 + a}.png', compress_level=1)
        continue
    im = load(who); b = box(im); to = lambda p: (b[0] + (p[0] - F[0]) * (b[2] - b[0]) / (F[2] - F[0]), b[1] + (p[1] - F[1]) * (b[3] - b[1]) / (F[3] - F[1])); im = im.convert('RGBa'); W, H = im.width + 600, im.height + 500
    def pad(i): c = Image.new('RGBa', (W, H)); c.paste(i, (600, 300)); return c
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([to(p) for p in CUT], fill=255); m = m.filter(ImageFilter.GaussianBlur(1)); z = Image.new('RGBa', im.size)
    legs, top = pad(Image.composite(im, z, m)), pad(Image.composite(z, im, m)); inv = top.split()[3].point(lambda v: 255 - v); h = to(HIP)
    for a in (50, 95):
        r = Image.composite(legs.rotate(-a, Image.BICUBIC, center=(h[0] + 600, h[1] + 300)), Image.new('RGBa', (W, H)), inv)
        o = Image.merge('RGBa', [ImageChops.add(p, q) for p, q in zip(r.split(), top.split())]).convert('RGBA'); q = np.asarray(o).copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 40).astype(np.uint8)); q[cv2.dilate((lab == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((5, 5))) == 0] = 0; o = Image.fromarray(q)
        o.save(f'{root}/{of(who)}/f{9000 + a}.png', compress_level=1)
