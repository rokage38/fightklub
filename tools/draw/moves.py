"""Which pictures of each clip make each move. list: picture numbers in the clip (repeats left out: the clips are drawn on twos).
fps: how fast they play in the game. soften: draw in-betweens, up to this much disagreement. marks: picture numbers the game needs.
x, ground, tall: where he stands in picture 0 of the clip and how tall that picture is, in clip pixels (measure.py works them out). h: how tall he is in the game, in metres"""
# How tall everyone really is, in cm (Ro)
CM = dict(pun=181, gus=183, yas=165, aram=178, ro=175, hass=183, ahmz=175)
def guard(who): return round(1.86 * CM[who] / 188, 3)
def two(a, b): return list(range(a, b + 1, 2))
# hit: [first, last] picture that lands. back: the picture from which he can do the next thing. kind: light, mid or heavy, which is how long it takes
def blow(clip, l, hit, back, y, dmg, step=1.6, **k): return dict(clip=clip, list=l, fps=k.pop('fps', 26), marks=dict(hit=hit, chain=back), y=y, dmg=dmg, step=step, **k)
WALK = dict(root='walk', loop=1, soften=27)
SWING = dict(clip='s', list=[9050, 9095], fps=24)      # made by swing.py
PUN = dict(ground=1004, tall=755, h=guard('pun'), x=711, dir_x=1); PUNS = dict(ground=1004, tall=647, h=guard('pun'), x=675, dir_x=1)      # clips F, G, T and D were drawn from a smaller picture, so nothing leaves the frame
MOVES = {
 'pun': {'clips': {'a': dict(dir='punA', **PUN), 'b': dict(dir='punB', **PUN), 'c': dict(dir='punC', **PUN), 'f': dict(dir='punF', **PUNS), 'g': dict(dir='punG', **PUNS), 't': dict(dir='punT', **PUNS), 's': dict(dir='punC', **{**PUN, 'x': 711 + 600, 'ground': 1004 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(0, 28), loop=1, fps=20, soften=22),
  'walk': dict(clip='b', list=two(18, 30), drift=191, fps=30, **WALK),
  'back': dict(clip='b', list=two(72, 86), drift=-204, fps=30, **WALK),
  'block': dict(clip='b', list=[110, 112, 114, 128, 130, 132, 134], fps=30, marks=dict(hold=114)),
  'jolt': dict(clip='b', list=[116, 118, 120, 122], fps=22),
  'crouch': dict(clip='g', list=[48, 46, 44], fps=26, marks=dict(hold=44)),
  'jab': blow('a', [34, 36, 38, 40, 42, 44], [36, 38], 42, 1.42, 5.5, 1.3, fps=28),
  'cross': blow('a', [46, 48, 50, 52, 54, 56, 58, 60, 62, 64], [52, 54], 60, 1.42, 7.5, 1.4),
  'kick': blow('a', [66, 68, 70, 74, 76, 80, 82, 84, 88, 92, 94, 96, 98], [80, 82], 88, 1.15, 14, 2.0, far=.1),      # both fists, from over his head
  'hook': blow('f', [22, 24, 26, 28, 30, 32, 34], [26, 28], 32, 1.35, 8, kind='mid'),
  'butt': blow('f', [38, 40, 42, 44, 46, 48, 50, 52, 54], [44, 46], 50, 1.5, 9, 2.0, kind='mid', far=.12),
  'upper': blow('f', [56, 58, 60, 62, 64, 66, 68, 70, 72, 76, 78], [64, 66], 70, 1.55, 12, 2.0, kind='heavy', far=.25),
  'lunge': blow('f', [80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104], [88, 92], 100, 1.25, 13, 2.2, root='move', soft=3, fps=28, far=.05),
  'low': blow('g', [6, 8, 20, 22], [8, 8], 20, .95, 4.5, .8, far=.1),
  'sweep': blow('g', [6, 10, 12, 14, 16, 18, 20, 22], [12, 14], 18, .2, 9, 1.2, fps=22),
  'air': dict(clip='g', list=[23, 24, 26, 28, 30, 40], fps=20, head=1),
  'airkick': dict(clip='g', list=[30, 31, 32, 35, 36, 38, 40], fps=20, head=1, marks=dict(hit=[32, 36], chain=40), y=1.1, dmg=10),
  'land': dict(clip='g', list=[42, 44, 46, 48], fps=22),
  'roar': dict(clip='g', list=[50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92], fps=22),
  'hit': dict(clip='c', list=[14, 16, 18, 20, 22, 24, 26, 28], fps=24),
  'down': dict(clip='c', list=[36, 38, 42, 44, 46, 48, 50, 52, 54, 60, 62, 64, 68, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112, 114], fps=24, root='move', soft=3, marks=dict(land=52, lie=68)),
  'toss': dict(clip='t', list=[4, 6, 8, 10, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 47, 50, 52, 54, 56, 58, 60, 62, 64, 68], fps=24),
  'swing': SWING,
 }},
 'pun-fin': {'clips': {'d': dict(dir='punD', **PUNS)}, 'moves': {      # hands under him 8 to 14, over his head 20 to 36, into the floor 40. 38 and 39 are smears
  'lift': dict(clip='d', list=[4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 68], fps=24),
 }},
}
