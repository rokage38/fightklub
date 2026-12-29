"""The little pictures on the cards: one still of each move that is on one, cut out of the fighters' own sheets. python3 tools/cards.py [ro,pun]
Run it again after a fighter's sheets or his moves in world/ have changed."""
import json, subprocess, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[1]; out = R / 'art/cards'; out.mkdir(exist_ok=True)
W = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"const D=await import('{(R / 'engine/deck.js').as_uri()}'),C=await import('{(R / 'engine/combos.js').as_uri()}'),S=await import('{(R / 'world/skills.js').as_uri()}');console.log(JSON.stringify({{like:C.LIKE,want:Object.fromEntries(Object.keys(S.SKILLS).map(id=>[id,[...new Set(D.cards(id,['a','b']).map(c=>c.mv))]]))}}))"]))
only = sys.argv[1].split(',') if len(sys.argv) > 1 else list(W['want']); n = 0
for who in only:
    d = json.loads((R / f'art/{who}.json').read_text()); sheets = {}
    for mv in W['want'][who]:
        m = d['moves'].get(mv) or d['moves'][W['like'].get(mv, 'kick')]; f = m['f']; i = 0 if mv == 'roar' else min(m['hit'][0], len(f) - 1) if 'hit' in m else min(len(f) - 1, len(f) // 2)
        s, x, y, w, h = d['spots'][f[i]][:5]; sheets.setdefault(s, None) or sheets.__setitem__(s, Image.open(R / f'art/{who}-{s}.webp').convert('RGBA')); im = sheets[s].crop((x, y, x + w, y + h)); im = im.crop(im.getbbox())
        k = min(1, 340 / im.height, 340 / im.width); im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(out / f'{who}-{mv}.webp', quality=82, method=6); n += 1
print(n, 'pictures', round(sum(p.stat().st_size for p in out.iterdir()) / 1e6, 2), 'MB')
