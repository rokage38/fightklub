"""A fighter's full-screen shots, out of one filmed clip with several shots in it: img/reels/<id>-<part>.reel (see engine/reel.js).
python3 tools/reel.py <clip> <id> <part> <name>=<from>-<to> ...    times in seconds, in the clip. Drawn at 15 a second, like the fighters.
A shot too dark to read on a phone is lifted by itself."""
import json, math, os, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
clip, who, part, *cuts = sys.argv[1:]; W, H, FPS, Q = 1120, 630, int(os.environ.get('FPS', 15)), 60
out = Path(__file__).resolve().parents[1] / 'img/reels'; out.mkdir(exist_ok=True); shots, files = {}, []
with tempfile.TemporaryDirectory() as t:
    def cut(c):
        name, span = c.split('='); a, b = map(float, span.split('-'))
        grey = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', clip, '-t', str(b - a), '-vf', 'fps=4,scale=64:36', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
        light = max(.02, sum(grey) / len(grey) / 255); lift = min(1.9, math.log(light) / math.log(.26)) if light < .26 else 1; look = f',eq=gamma={lift:.2f}:saturation={1.05 + (lift - 1) * .5:.2f}:contrast={1 + (lift - 1) * .1:.2f},curves=all=0/0 0.1/0.055 0.3/0.29 0.6/0.68 1/1' if lift > 1.05 else ''
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', clip, '-t', str(b - a), '-vf', f'fps={FPS},scale={W}:{H}:flags=lanczos{look}', '-c:v', 'libwebp', '-quality', str(Q), '-compression_level', '5', '-f', 'image2', f'{t}/{name}-%03d.webp'], check=True)
        return name, sorted(Path(t).glob(f'{name}-*.webp'))
    with ThreadPoolExecutor(4) as pool: done = list(pool.map(cut, cuts))
    for name, L in done: shots[name] = [len(files), len(L)]; files += [p.read_bytes() for p in L]
head = json.dumps({'w': W, 'h': H, 'fps': FPS, 'shots': shots, 'sizes': [len(b) for b in files]}, separators=(',', ':')).encode()
f = out / f'{who}-{part}.reel'; f.write_bytes(struct.pack('<I', len(head)) + head + b''.join(files)); print(f.name, len(files), 'drawings', f.stat().st_size // 1024, 'KB', shots)
