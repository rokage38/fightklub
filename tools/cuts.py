"""Where a filmed clip cuts from one shot to the next: python3 tools/cuts.py <clip>    prints the times, for tools/reel.py"""
import subprocess, sys
import numpy as np
W, H = 64, 36; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'fps=24,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16); d = np.abs(f[1:] - f[:-1]).mean((1, 2, 3)); m = np.array([np.median(d[max(0, i - 6):i + 7]) for i in range(len(d))])
print(len(f) / 24, [(round((i + 1) / 24, 2), int(d[i])) for i in range(len(d)) if d[i] > 13 and d[i] > 3 * m[i] and d[i] == d[max(0, i - 4):i + 5].max()])
