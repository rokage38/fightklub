"""The strip of a fighter's eyes that cuts across the screen before a special: img/eyes-<id>.webp, cut from the large drawing he was made from.
python3 tools/draw/eyes.py <drawing> <id> <x> <y> <wide>    x, y: between his eyes in the drawing. wide: how much of the drawing goes across the strip
The background goes see-through. Made larger in steps, and each step cleaned up, so the lines stay lines."""
import sys
from pathlib import Path
import cv2, numpy as np
src, who, x, y, w = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); W, H = 1080, 330; h = w * H / W
im = cv2.imread(src).astype(np.uint8); bg = im[6:30, 6:30].reshape(-1, 3).mean(0); x0, y0 = int(x - w * .47), int(y - h * .5); c = im[max(0, y0):int(y0 + h) + 1, x0:x0 + w]
while c.shape[1] < W: c = cv2.resize(c, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4); c = cv2.bilateralFilter(c, 7, 26, 5); b = cv2.GaussianBlur(c, (0, 0), 2.2); c = cv2.addWeighted(c, 1.42, b, -.42, 0)
c = cv2.resize(c, (W, H), interpolation=cv2.INTER_AREA); f = c.astype(float); d = bg - bg.mean(); near = ((f - f.mean(2, keepdims=True)) @ d) / (d @ d)      # how much of the background's colour there is in it
a = np.clip((.5 - near) / .3, 0, 1); a = cv2.GaussianBlur(a, (0, 0), .8); k = np.argmax(np.abs(d)); others = [i for i in range(3) if i != k]; f[..., k] = np.where(a < .999, np.minimum(f[..., k], f[..., others].max(2)), f[..., k])
out = Path(__file__).resolve().parents[2] / 'img' / f'eyes-{who}.webp'; cv2.imwrite(str(out), np.dstack([f, a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(out.name, out.stat().st_size)
