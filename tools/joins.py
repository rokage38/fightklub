"""How he gets from one blow into the next when it follows straight on: out of the end of the first and into the wind-up of the second, through pictures that are really there.
python3 joins.py [who...]   after tools/standins.py or tools/draw/pack.py; adds 'join' to art/<who>.json: {the blow he comes from: {the next blow: [last picture of the first, first picture of the second]}}.
Played right to the end and from the very beginning the two always meet in his guard. Where there is no time for that, the cut is made where the two pictures are most alike. main.js shows it; the timing of a blow does not change."""
import json, os, re, sys
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art'); PX, W, H, X0, Y0 = 48, 200, 128, 100, 118      # points to a metre, the canvas, and where his feet are on it
def pictures(who, J):
    S, out, k = {}, {}, PX / J['ppm']
    def get(n):
        if n not in out:
            s, x, y, w, h, ox, oy = J['spots'][n]; S[s] = S.get(s) or Image.open(f'{A}/{who}-{s}.webp').convert('RGBa'); c = Image.new('RGBa', (W, H)); q = S[s].crop((x, y, x + w, y + h)).resize((max(1, round(w * k)), max(1, round(h * k))), Image.BOX); c.paste(q, (round(X0 + ox * k), round(Y0 + oy * k))); out[n] = np.asarray(c).astype(np.int16)
        return out[n]
    return get
TICKS = {k: int(v) for k, v in re.findall(r'(\w+): \[(\d+), \d+\]', re.search(r'const QUICK = \{(.*?)\};', open(os.path.join(A, '..', 'engine', 'sim.js')).read())[1])}      # how long each wind-up lasts
if __name__ == '__main__':
    for who in sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(A)) if f.endswith('.json') and '-' not in f]:
        J = json.load(open(f'{A}/{who}.json')); P = pictures(who, J); M = {k: m for k, m in J['moves'].items() if m.get('hit') and k != 'airkick'}; D = {}; J['join'] = {}; was = now = 0
        def far(a, b):
            if (a, b) not in D: D[a, b] = D[b, a] = float(np.abs(P(a) - P(b)).sum()) / 1e5
            return D[a, b]
        for a, m in M.items():
            J['join'][a] = {}; f, z = m['f'], max(m['hit'][1] + 1, m.get('free', 0))      # one that stretches is brought home first
            for b, n in M.items():
                most = 1.7 * TICKS.get(b, TICKS.get(n.get('kind'), 12)); g, h = n['f'], n['hit'][0]; c = [(far(f[j], g[i]), j, i) for j in range(min(z, len(f) - 1), len(f)) for i in range(max(1, h)) if n['r'][i] < .3 and (j - z + h - i <= most or j == z and i == h - 1)] or [(far(f[min(z, len(f) - 1)], g[0]), min(z, len(f) - 1), 0)]      # not from half way through a run: he would be there without having moved
                d, j, i = min(c); was += far(f[min(z, len(f) - 1)], g[0]); now += d; J['join'][a][b] = [j, i]
        json.dump(J, open(f'{A}/{who}.json', 'w'), separators=(',', ':')); print(who, f'jump {was / len(M) ** 2:.2f} -> {now / len(M) ** 2:.2f}', J['join'].get('jab'))
