"""Cut a fighter out of a blue or green screen clip.  python3 key.py clip.mp4 outdir [height]
Writes f0000.png ... (RGBA, same canvas as the clip). The screen's colour is read from the edges of each picture."""
import sys, subprocess, os
import numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor

def frames(src, h):
    w0, h0 = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).decode().strip().split(',')[:2])
    w = round(w0 * h / h0 / 2) * 2
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(w * h * 3)
        if len(b) < w * h * 3: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)

def cut(im):
    f = im.astype(np.int16)
    edge = np.concatenate([f[:40].reshape(-1, 3), f[:, :20].reshape(-1, 3), f[:, -20:].reshape(-1, 3)]); bg = np.median(edge, 0)
    s = 1 if bg[1] > bg[2] else 2; o1, o2 = [c for c in range(3) if c != s]       # s: the screen's own channel
    k = f[..., s] - np.maximum(f[..., o1], f[..., o2]); kb = bg[s] - max(bg[o1], bg[o2])      # how blue or green: far under 15 on him
    a = 1 - np.clip((k - 14) / (kb * .86 - 14), 0, 1).astype(np.float32)
    ys, xs = np.where(a > .5)
    out = np.zeros(im.shape[:2] + (4,), np.uint8)
    if len(ys) < 200: return out
    y0, y1, x0, x1 = max(0, ys.min() - 3), ys.max() + 4, max(0, xs.min() - 3), xs.max() + 4
    A = a[y0:y1, x0:x1]; C = f[y0:y1, x0:x1].astype(np.float32)
    C = (C - (1 - A[..., None]) * bg) / np.maximum(A[..., None], .08)               # take the screen's colour back out of soft edges
    C[..., s] = np.minimum(C[..., s], np.maximum(C[..., o1], C[..., o2]) + (6 if s == 2 else 2))
    out[y0:y1, x0:x1, :3] = np.clip(C, 0, 255); out[y0:y1, x0:x1, 3] = (A * 255).astype(np.uint8)
    # something dark blue (or dark green) that he wears is not the screen: much darker than it, and not next to it
    near = cv2.dilate((a[y0:y1, x0:x1] < .12).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; own = (f[y0:y1, x0:x1, s] < bg[s] * .62) & (k[y0:y1, x0:x1] > 6) & ~near
    out[y0:y1, x0:x1][own] = np.concatenate([f[y0:y1, x0:x1], np.full(own.shape + (1,), 255)], 2)[own]
    out[out[..., 3] < 8] = 0
    return out

def one(q):
    i, im, dst = q; Image.fromarray(cut(im)).save(f'{dst}/f{i:04d}.png', compress_level=1)

if __name__ == '__main__':
    src, dst = sys.argv[1:3]; h = int(sys.argv[3]) if len(sys.argv) > 3 else 1080; os.makedirs(dst, exist_ok=True)
    with ProcessPoolExecutor(3) as ex: print(len(list(ex.map(one, ((i, im, dst) for i, im in enumerate(frames(src, h))), chunksize=4))), 'frames')
