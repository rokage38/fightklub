"""Give somebody more moves without packing everything again.  python3 merge.py <fighter> <more>
<more> is packed like a fighter (pack.py) and holds only the new moves. They go in, the pictures nothing uses any more are left where they are, and <more> is taken away again."""
import sys, json, os, shutil
who, more = sys.argv[1:3]; art = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art'); A, B = [json.load(open(f'{art}/{q}.json')) for q in (who, more)]
assert A['ppm'] == B['ppm'] and abs(A['tall'] - B['tall']) < .01 and A['side'] == B['side'], 'not the same man'
n, at = len(A['spots']), A['sheets']; A['spots'] += [[q[0] + at, *q[1:]] for q in B['spots']]; A['sheets'] += B['sheets']
for k, m in B['moves'].items(): A['moves'][k] = {**m, 'f': [i + n for i in m['f']]}
for i in range(B['sheets']):
    for d in ('', 's/'): shutil.move(f'{art}/{d}{more}-{i}.webp', f'{art}/{d}{who}-{at + i}.webp')
os.remove(f'{art}/{more}.json'); json.dump(A, open(f'{art}/{who}.json', 'w'), separators=(',', ':')); print(who, len(A['spots']), 'pictures', A['sheets'], 'sheets', ', '.join(B['moves']))
