"""Which pictures of each clip make each move. list: picture numbers in the clip (repeats left out: the clips are drawn on twos).
fps: how fast they play in the game. soften: draw in-betweens, up to this much disagreement. marks: picture numbers the game needs.
x, ground, tall: where he stands in picture 0 of the clip and how tall that picture is, in clip pixels (measure.py works them out). h: how tall he is in the game, in metres"""
# How tall everyone really is, in cm (Ro)
CM = dict(pun=181, gus=183, yas=165, aram=178, ro=175, hass=183, ahmz=175, bk=185, scribz=183, mo=175, aliab=177, wishah=182, guard=193)
def guard(who): return round(1.86 * CM[who] / 188, 3)
def two(a, b): return list(range(a, b + 1, 2))
# rubber: an arm or a leg that stretches. The picture where it is home again. The hit pictures have to go from short to long, and the ones after them from long to short
# hit: [first, last] picture that lands. back: the picture from which he can do the next thing. kind: light, mid or heavy, which is how long it takes
def blow(clip, l, hit, back, y, dmg, step=1.6, **k): return dict(clip=clip, list=l, fps=k.pop('fps', 26), marks=dict(hit=hit, chain=back, **k.pop('also', {})), y=y, dmg=dmg, step=step, **k)
def reacts(*l): return {k: dict(clip='h', list=q, fps=24) for k, q in zip(('bent', 'spin', 'chin', 'leg'), l)}
WALK = dict(root='walk', loop=1, soften=27)
SWING = dict(clip='s', list=[9050, 9095], fps=24)      # made by swing.py
PUN = dict(ground=1004, tall=755, h=guard('pun'), x=711, dir_x=1); PUNS = dict(ground=1004, tall=647, h=guard('pun'), x=675, dir_x=1)      # clips F, G, T and D were drawn from a smaller picture, so nothing leaves the frame
AHM = dict(ground=1004, tall=751, h=guard('ahmz'), x=702, dir_x=1); AHMS = dict(ground=1004, tall=645, h=guard('ahmz'), x=663, dir_x=1)
GUS = dict(ground=1003, tall=755, h=guard('gus'), x=705, dir_x=1); GUSS = dict(ground=1003, tall=649, h=guard('gus'), x=665, dir_x=1)
YAS = dict(ground=1003, tall=755, h=guard('yas'), x=705, dir_x=1); YASS = dict(ground=1003, tall=649, h=guard('yas'), x=665, dir_x=1)
BK = dict(ground=1003, tall=755, h=guard('bk'), x=711, dir_x=1); BKS = dict(ground=1003, tall=649, h=guard('bk'), x=712, dir_x=1)
SCR = dict(ground=1003, tall=755, h=guard('scribz'), x=735, dir_x=1); SCRS = dict(ground=1003, tall=649, h=guard('scribz'), x=735, dir_x=1)
ARM = dict(ground=1003, tall=755, h=guard('aram'), x=712, dir_x=1); ARMS = dict(ground=1001, tall=649, h=guard('aram'), x=715, dir_x=1)
MO = dict(ground=1003, tall=755, h=guard('mo'), x=712, dir_x=1); MOS = dict(ground=1003, tall=649, h=guard('mo'), x=712, dir_x=1)
WSH = dict(ground=1003, tall=649, h=guard('wishah'), x=600, dir_x=1)      # stands well to the left in all seven clips: his arms and legs need the room
ALB = dict(ground=1003, tall=755, h=guard('aliab'), x=712, dir_x=1); ALBS = dict(ground=1003, tall=649, h=guard('aliab'), x=712, dir_x=1)
GRD = dict(ground=1025, tall=913, h=guard('guard'), x=834, dir_x=1)      # four clips, so some pictures work twice
HAS = dict(ground=1003, tall=755, h=guard('hass'), x=706, dir_x=1); HASS = dict(ground=1000, tall=649, h=guard('hass'), x=715, dir_x=1)
# Ro (175 cm) was packed a shade under that before this game had its own tools, and his first ending still is, so he stays it
ROI = dict(ground=1003, tall=649, h=round(guard('ro') * .99, 3), x=703, dir_x=1)
WALKED = {'guard': (220, -217)}      # how far he gets in one round of the walk, and of the walk back
MOVES = {
 'ro': {'clips': {**{k: dict(dir='ip' + k.upper(), one=1, **ROI) for k in 'abcfghptxy'}, 's': dict(dir='ipC', **{**ROI, 'x': ROI['x'] + 600, 'ground': 1003 + 300})}, 'moves': {      # wing chun: open hands, a narrow stance, and he hardly moves his feet
  'idle': dict(clip='a', list=two(4, 34), loop=1, fps=18, soften=22),
  'walk': dict(clip='b', list=two(8, 30), drift=434, fps=26, **WALK),
  'back': dict(clip='b', list=two(44, 54), drift=-236, fps=26, **WALK),
  'block': dict(clip='b', list=[70, 71, 72, 88, 90, 92, 94], fps=30, marks=dict(hold=72)),                                # the elbow up in front of his face
  'jolt': dict(clip='b', list=[75, 78, 82, 86], fps=22),
  'crouch': dict(clip='g', list=[26, 28, 30, 32], fps=26, marks=dict(hold=32)),
  'jab': blow('a', [40, 42, 44, 46, 48, 52, 54, 56], [46, 48], 54, 1.42, 5, 1.6, fps=30),
  'cross': blow('a', [56, 57, 58, 60, 62, 66, 68, 70], [58, 60], 66, 1.42, 7, 1.8, fps=28),                               # a flat palm
  'kick': blow('f', [74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96], [80, 82], 86, 1.45, 13, 1.8),
  'hook': blow('f', [18, 20, 22, 24, 26, 28, 30, 32], [24, 26], 30, 1.45, 7.5, 1.8, kind='mid', far=.12),                  # an elbow
  'knee': blow('f', [56, 58, 60, 62, 64, 66, 68, 70, 72], [64, 66], 68, .48, 8, 1.8, kind='mid', leg=1),                   # the sole of his foot into theirs, just over the knee
  'teep': blow('a', [70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90], [76, 78], 82, 1.2, 8, 1.6, kind='mid'),
  'upper': blow('f', [34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54], [44, 46], 50, 1.65, 11, 2.2, kind='heavy', far=.3),
  # the rolling punch: one arm, then the other, for as long as he is tapped. combos in world/fighters/ro.js. The smears in between are what makes it roll
  'rollA': blow('x', [54, 55, 56, 58], [55, 55], 56, 1.42, 3.6, 1.8, kind='roll', far=-.14),
  'rollB': blow('x', [56, 57, 58, 60], [57, 57], 58, 1.42, 3.6, 1.8, kind='roll', far=-.14),
  'rollC': blow('x', [63, 64, 65, 67], [64, 64], 65, 1.42, 3.6, 1.8, kind='roll', far=-.14),
  'rollD': blow('x', [65, 66, 67, 69], [66, 66], 67, 1.42, 3.6, 1.8, kind='roll', far=-.14),
  'lunge': blow('y', [44, 48, 49, 50, 51, 52, 54, 58, 64, 78, 80, 82, 112, 114], [52, 54], 78, 1.4, 13, 2.6, far=.05),      # one long step and the whole of him behind it
  'low': blow('g', [32, 34, 36, 38, 40, 42, 44, 46], [36, 38], 42, .95, 4.5, .8, fps=26, far=.25),
  'sweep': blow('g', [46, 48, 50, 52, 54, 56, 58, 60], [52, 54], 56, .2, 9, 1.2, fps=22),
  'air': dict(clip='g', list=[66, 68, 70, 72, 80, 82], fps=20, head=1),
  'airkick': dict(clip='g', list=[70, 72, 73, 74, 76, 78, 80, 82], fps=20, head=1, marks=dict(hit=[74, 76], chain=80), y=1.1, dmg=10),
  'land': dict(clip='g', list=[86, 88, 90, 92, 94, 96], fps=22),
  'roar': dict(clip='t', list=two(60, 116), fps=28),                                                                      # stands up straight and lets both hands down, slowly
  'hit': dict(clip='c', list=[18, 20, 22, 23, 24, 25, 26, 28], fps=26),
  'down': dict(clip='c', list=[*range(36, 45), 46, 48, 50, 52, 54, 56, 60, *two(78, 108)], fps=26, root='move', soft=3, marks=dict(land=44, lie=60)),
  'toss': dict(clip='t', list=two(14, 58), fps=24),      # takes the arm 20 to 28, turns under it 30 to 36, down 38
  'swing': SWING,
  **reacts([20, 22, 24, 26, 28, 30, 32, 34, 36], [46, 48, 50, 52, 54, 56, 58], [60, 62, 64, 66, 68, 70, 72, 74], [80, 82, 84, 88, 92, 96, 98, 100, 102, 104, 106]),
 }},
 'ro-inch': {'clips': {k: dict(dir='ip' + k.upper(), one=1, **ROI) for k in 'xy'}, 'moves': {      # goes on top of ro-fin
  'fists': dict(clip='x', list=[0, 10, 12, 14, 18, 24, 28], fps=24),
  'storm': dict(clip='x', list=[*range(30, 82), 88, 94, 100, 110], fps=24),      # the first 2, both arms flying from 23, stops dead 48
  'reach': dict(clip='y', list=[8, 14, 20, 24, 28, 32, 36, 40, 46], fps=24),     # an open hand becomes a fist
  'inch': dict(clip='y', list=[46, 48, 49, 50, 51, 52, 53, 54, 56, 58, 60, 64, 70, 76, 78, 80, 82], fps=24),      # lands 5
  'close': dict(clip='y', list=two(82, 120), fps=24),                             # one fist in the other hand, and a bow
 }},
 'pun': {'clips': {'a': dict(dir='punA', **PUN), 'b': dict(dir='punB', **PUN), 'c': dict(dir='punC', **PUN), 'f': dict(dir='punF', **PUNS), 'g': dict(dir='punG', **PUNS), 't': dict(dir='punT', **PUNS), 's': dict(dir='punC', **{**PUN, 'x': 711 + 600, 'ground': 1004 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(0, 28), loop=1, fps=20, soften=22),
  'walk': dict(clip='b', list=two(18, 30), drift=191, fps=30, **WALK),
  'back': dict(clip='b', list=two(72, 86), drift=-204, fps=30, **WALK),
  'block': dict(clip='b', list=[110, 112, 114, 128, 130, 132, 134], fps=30, marks=dict(hold=114)),
  'jolt': dict(clip='b', list=[116, 118, 120, 122], fps=22),
  'crouch': dict(clip='g', list=[48, 46, 44], fps=26, marks=dict(hold=44)),
  'jab': blow('a', [34, 36, 38, 40, 42, 44], [36, 38], 42, 1.42, 5.5, 1.3, fps=28),
  'cross': blow('a', [46, 48, 50, 52, 54, 56, 58, 60, 62, 64], [52, 54], 60, 1.42, 7.5, 1.4),
  'kick': blow('a', [66, 68, 70, 74, 76, 80, 82, 84, 88, 92, 94, 96, 98], [80, 82], 88, 1.15, 14, 3.2, far=.25),      # both fists, from over his head
  'hook': blow('f', [22, 24, 26, 28, 30, 32, 34], [26, 28], 32, 1.35, 8, kind='mid'),
  'butt': blow('f', [38, 40, 42, 44, 46, 48, 50, 52, 54], [44, 46], 50, 1.5, 9, 2.6, kind='mid', far=.2),
  'upper': blow('f', [56, 58, 60, 62, 64, 66, 68, 70, 72, 76, 78], [64, 66], 70, 1.55, 12, 3.2, kind='heavy', far=.35),
  'lunge': blow('f', [80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104], [88, 92], 100, 1.25, 13, 2.2, root='move', soft=3, fps=28, far=.05),
  'low': blow('g', [6, 7, 8, 9, 10, 20, 21, 22], [8, 10], 20, .95, 5.5, 6, far=.25),
  'sweep': blow('g', [6, 10, 12, 14, 16, 18, 20, 22], [12, 14], 18, .2, 9, 1.2, fps=22),
  'air': dict(clip='g', list=[23, 24, 26, 28, 30, 40], fps=20, head=1),
  'airkick': dict(clip='g', list=[30, 31, 32, 35, 36, 38, 40], fps=20, head=1, marks=dict(hit=[32, 36], chain=40), y=1.1, dmg=10, far=.3),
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
 'ahmz': {'clips': {'a': dict(dir='ahmzA', **AHM), 'b': dict(dir='ahmzB', **AHM), 'c': dict(dir='ahmzC', **AHM), 'f': dict(dir='ahmzF', **AHMS), 'g': dict(dir='ahmzG', **AHMS), 't': dict(dir='ahmzT', **AHMS), 's': dict(dir='ahmzC', **{**AHM, 'x': 702 + 600, 'ground': 1004 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(4, 22), loop=1, fps=20, soften=22),
  'walk': dict(clip='b', list=two(14, 24), drift=203, fps=24, **WALK),
  'back': dict(clip='b', list=two(62, 72), drift=-202, fps=24, **WALK),
  'block': dict(clip='b', list=[100, 102, 105, 114, 117, 120], fps=30, marks=dict(hold=105)),
  'jolt': dict(clip='b', list=[108, 111, 114, 117], fps=22),
  'crouch': dict(clip='g', list=[8, 10, 28], fps=26, marks=dict(hold=28)),
  'jab': blow('a', [30, 32, 34, 36, 38, 40, 42], [36, 38], 42, 1.45, 5, 1.6, fps=28),
  'cross': blow('a', [42, 44, 46, 48, 50, 52, 54], [46, 48], 52, 1.45, 7, 1.7),
  'kick': blow('a', [80, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108], [90, 92], 98, 1.45, 13, 1.8),              # the roundhouse
  'hook': blow('f', [22, 24, 26, 28, 30, 32, 34, 36], [26, 28], 34, 1.4, 7.5, 1.8, kind='light', far=.12),                 # an elbow
  'knee': blow('f', [38, 40, 42, 44, 46, 48, 50, 52, 54], [44, 46], 50, 1.1, 9, 2.2, kind='mid', far=.12),
  'teep': blow('f', [62, 64, 66, 68, 70, 72, 74, 76, 78, 82], [68, 70], 74, 1.15, 8, 1.6, kind='mid'),                     # the push kick
  'upper': blow('f', [84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104], [90, 92], 98, 1.6, 11, 2.0, kind='heavy', far=.3),   # the elbow from underneath
  'lunge': blow('g', [62, 64, 66, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88], [84, 86], 86, 1.35, 9, .2, fps=26, far=1.9, throws=1, at='hi', also=dict(out=76)),    # throws something at him
  'low': blow('g', [12, 16, 18, 20, 22, 24, 26], [18, 20], 24, .3, 4.5, .8, fps=26),
  'sweep': blow('g', [10, 12, 14, 16, 18, 20, 22, 24, 26], [18, 20], 22, .2, 9, 1.2, fps=22),
  'air': dict(clip='g', list=[34, 36, 38, 40, 42, 44], fps=20, head=1),
  'airkick': dict(clip='g', list=[42, 44, 46, 48, 50, 52, 54], fps=20, head=1, marks=dict(hit=[46, 50], chain=54), y=1.1, dmg=10, far=.3),
  'land': dict(clip='g', list=[54, 56, 58, 60], fps=22),
  'roar': dict(clip='g', list=two(88, 134), fps=24),
  'hit': dict(clip='c', list=[12, 14, 16, 18, 20, 22, 24, 26], fps=24),
  'down': dict(clip='c', list=[*two(40, 66), *two(84, 116)], fps=24, root='move', soft=3, marks=dict(land=54, lie=66)),
  'toss': dict(clip='t', list=[6, 8, 10, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 46, 50, 52, 54, 56, 58, 60, 62, 64, 66], fps=24),      # the clinch: his hands behind a neck 8 to 40, a knee at 20 and at 34, away at 52
  'swing': SWING,
 }},
 'ahmz-fin': {'clips': {'d': dict(dir='ahmzD', **AHMS)}, 'moves': {      # his arms change 0 to 15, wind up 16 to 22, the punch 23, back to arms from 27
  'arms': dict(clip='d', list=[*two(4, 46), 50, 54, 60, 66, *two(70, 90)], fps=24),
 }},
 'gus': {'clips': {'a': dict(dir='gusA', **GUS), 'b': dict(dir='gusB', **GUS), 'c': dict(dir='gusC', **GUS), 'f': dict(dir='gusF', **GUSS), 'g': dict(dir='gusG', **GUSS), 't': dict(dir='gusT', **GUSS), 's': dict(dir='gusC', **{**GUS, 'x': 705 + 600, 'ground': 1003 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(4, 22), loop=1, fps=20, soften=22),
  'walk': dict(clip='b', list=two(20, 32), drift=272, fps=30, **WALK),
  'back': dict(clip='b', list=two(76, 88), drift=-272, fps=30, **WALK),
  'block': dict(clip='b', list=[106, 108, 110, 120, 122, 124, 128], fps=30, marks=dict(hold=110)),
  'jolt': dict(clip='b', list=[118, 120, 122, 124], fps=22),
  'crouch': dict(clip='g', list=[6, 8, 24], fps=26, marks=dict(hold=24)),
  'jab': blow('a', [34, 36, 38, 40, 42, 44, 46, 48], [40, 42], 46, 1.5, 5, 1.5, fps=28),
  'cross': blow('a', [50, 52, 54, 56, 58, 60, 62, 64, 66], [56, 58], 62, 1.5, 7, 1.6),
  'kick': blow('a', [70, 74, 76, 78, 80, 82, 84, 88, 92, 94, 96, 98, 100, 102, 104, 108], [82, 84], 94, 1.4, 13, 1.8),      # the volley
  'hook': blow('f', [10, 12, 14, 16, 18, 20, 22, 24, 26], [18, 20], 24, 1.55, 8, 2.2, kind='mid', far=.12),                # a header
  'knee': blow('f', [30, 32, 34, 36, 38, 40, 42, 44, 46], [36, 38], 42, 1.15, 9, 2.0, kind='mid', far=.12),
  'teep': blow('f', [52, 54, 56, 58, 60, 62, 64, 66, 68, 70], [60, 62], 66, 1.15, 8, 1.6, kind='mid'),                    # studs first
  'upper': blow('f', [80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106], [88, 90], 96, 1.7, 11, 1.8, kind='heavy', far=.1),      # the goalkeeper's punt
  'lunge': blow('g', [52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76], [68, 70], 72, 1.4, 9, .4, fps=26, far=1.9, throws=1, at='hi', also=dict(out=62)),      # a shot: the ball does the hitting
  'low': blow('g', [10, 12, 14, 16, 18, 20, 22, 24], [14, 16], 20, .3, 4.5, .8, fps=28),
  'sweep': blow('g', [8, 10, 12, 14, 16, 18, 20, 22, 24], [14, 18], 22, .2, 9, 2.4, fps=22),                              # the slide tackle
  'air': dict(clip='g', list=[26, 28, 30, 32, 42, 46], fps=20, head=1),
  'airkick': dict(clip='g', list=[30, 32, 34, 36, 38, 40, 42], fps=20, head=1, marks=dict(hit=[34, 38], chain=42), y=1.1, dmg=10),
  'land': dict(clip='g', list=[46, 48, 50, 52], fps=22),
  'roar': dict(clip='g', list=two(80, 122), fps=24),
  'hit': dict(clip='c', list=[12, 14, 16, 18, 20, 22, 24, 26], fps=24),
  'down': dict(clip='c', list=[*two(32, 64), *two(76, 116)], fps=24, root='move', soft=3, marks=dict(land=48, lie=62)),
  'toss': dict(clip='t', list=[*two(10, 34), 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62], fps=24),
  'swing': SWING,
 }},
 'gus-shot': {'clips': {'k': dict(dir='gusK', **GUSS)}, 'moves': {      # feet apart from 16, breathes in to 42, out to 60, runs from 62, foot through the ball at 87
  'shot': dict(clip='k', list=[3, 6, 8, 10, 12, 15, 18, 24, 30, 36, 40, 43, 46, 49, 52, 55, 58, 61, 63, 65, 67, 69, 71, 73, 75, 77, 79, 81, 83, 85, 86, 87, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108], fps=24, root='move', soft=3),
 }},
 'gus-fin': {'clips': {'d': dict(dir='gusD', **GUSS)}, 'moves': {      # flicks them up 0 to 6, takes off 9, strikes 14, lands 19, back on his feet 27
  'bike': dict(clip='d', list=two(16, 76), fps=24),
 }},
 'yas': {'clips': {'a': dict(dir='yasA', **YAS), 'b': dict(dir='yasB', **YAS), 'c': dict(dir='yasC', **YAS), 'f': dict(dir='yasF', **YASS), 'g': dict(dir='yasG', **YASS), 't': dict(dir='yasT', **YASS), 's': dict(dir='yasC', **{**YAS, 'x': 705 + 600, 'ground': 1003 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(4, 22), loop=1, fps=22, soften=22),
  'walk': dict(clip='b', list=two(24, 34), drift=226, fps=26, **WALK),
  'back': dict(clip='b', list=two(56, 70), drift=-283, fps=30, **WALK),
  'block': dict(clip='b', list=[100, 102, 104, 130, 132, 134, 136], fps=30, marks=dict(hold=104)),
  'jolt': dict(clip='b', list=[112, 116, 120, 124], fps=22),
  'crouch': dict(clip='g', list=[6, 8, 20], fps=26, marks=dict(hold=20)),
  'jab': blow('a', [42, 44, 46, 48, 50, 52, 54, 56], [46, 48], 52, 1.35, 5, 1.7, fps=30),
  'cross': blow('a', [58, 60, 62, 64, 66, 68, 70, 72, 74, 76], [64, 66], 70, 1.35, 7, 1.8),                               # swung from behind his back
  'kick': blow('a', [78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106], [84, 86], 94, 1.2, 13, 2.0),
  'hook': blow('f', [14, 16, 18, 20, 22, 24, 26, 28, 30], [20, 22], 26, 1.4, 8, 2.4, kind='mid', far=.12),                 # a headbutt
  'knee': blow('f', [34, 36, 38, 42, 44, 46, 48, 50], [42, 44], 46, 1.05, 9, 2.4, kind='mid', far=.12),
  'upper': blow('f', [54, 56, 58, 60, 62, 64, 66, 68, 70], [58, 60], 64, 1.5, 11, 2.0, kind='heavy', far=.2),
  'lunge': blow('f', two(76, 104), [80, 84], 94, 1.35, 13, 1.6, root='move', soft=3, fps=26, far=.05),                     # the same headbutt, from a long way off
  'low': blow('g', [8, 10, 12, 14, 16, 18, 20], [12, 12], 16, .3, 4.5, .9, fps=28),
  'sweep': blow('g', [6, 8, 10, 12, 14, 16, 18, 20], [12, 14], 18, .2, 9, 2.2, fps=22),
  'air': dict(clip='g', list=[24, 26, 32, 34, 36, 38], fps=20, head=1),
  'airkick': dict(clip='g', list=[26, 28, 30, 32, 36, 38, 40], fps=20, head=1, marks=dict(hit=[28, 32], chain=40), y=1.05, dmg=10, far=.3),
  'land': dict(clip='g', list=[42, 44, 46, 48], fps=22),
  'roar': dict(clip='g', list=two(50, 114), fps=26),                                                                      # laughs his head off
  'hit': dict(clip='c', list=[18, 20, 22, 24, 26, 28, 30, 32], fps=26),
  'down': dict(clip='c', list=[42, *two(46, 72), *two(86, 108)], fps=24, root='move', soft=3, marks=dict(land=58, lie=70)),
  'toss': dict(clip='t', list=two(10, 84), fps=24),      # leaps 12 to 26, on his knees 28, fists down at 40, 48 and 58, off again at 70
  'swing': SWING,
 }},
 'yas-fin': {'clips': {'d': dict(dir='yasD', **YASS)}, 'moves': {      # giggles 0, laughs 12, headbutt 26, strains 28 to 38, bursts out 39, sleeves land 44, 48, 50 and 54, stands from 62
  'jacket': dict(clip='d', list=[*two(0, 54), *two(58, 78), *two(82, 144)], fps=24),
 }},
 'bk': {'clips': {'a': dict(dir='bkA', **BK), 'b': dict(dir='bkB', **BK), 'c': dict(dir='bkC', **BK), 'f': dict(dir='bkF', **BKS), 'g': dict(dir='bkG', **BKS), 't': dict(dir='bkT', **BKS), 's': dict(dir='bkC', **{**BK, 'x': 711 + 600, 'ground': 1003 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(0, 34), loop=1, fps=22, soften=22),
  'walk': dict(clip='b', list=two(16, 38), drift=520, fps=26, **WALK),
  'back': dict(clip='b', list=two(58, 80), drift=-518, fps=28, **WALK),
  'block': dict(clip='b', list=[88, 92, 96, 128, 132, 136], fps=28, marks=dict(hold=96)),
  'jolt': dict(clip='b', list=[106, 112, 116, 120], fps=22),
  'crouch': dict(clip='g', list=[4, 8, 20], fps=26, marks=dict(hold=20)),
  'jab': blow('a', [38, 40, 42, 44, 46, 48, 50, 52], [44, 46], 50, 1.5, 5, 1.6, fps=30),                                  # a flat palm
  'cross': blow('a', [56, 58, 60, 62, 64, 66, 70], [62, 64], 70, 1.5, 7, 1.8, fps=26),                                    # right round, and the back of the fist
  'kick': blow('a', [70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92], [76, 78], 84, 1.45, 13, 2.0),                       # turns his back and kicks
  'hook': blow('f', [14, 16, 18, 20, 22, 24, 26, 28, 30], [22, 24], 28, 1.4, 8, 2.2, kind='mid', far=.12),                 # a chop from over his head
  'knee': blow('f', [32, 34, 36, 38, 40, 42, 44, 46, 48], [34, 36], 42, 1.1, 9, 2.2, kind='mid', far=.12),
  'upper': blow('f', [50, 52, 54, 56, 58, 60, 62, 64, 66, 70, 72], [56, 60], 66, 1.5, 11, 2.0, kind='heavy', far=.15),     # goes up like a helicopter
  'lunge': blow('f', two(74, 108), [82, 86], 96, 1.3, 13, 1.6, root='move', soft=3, fps=26, far=.05),                      # both feet, off the ground
  'low': blow('g', [8, 10, 12, 14, 16, 18, 20], [12, 12], 16, .3, 4.5, .9, fps=28),
  'sweep': blow('g', [6, 8, 10, 12, 14, 16, 18, 20], [12, 14], 18, .2, 9, 2.2, fps=22),
  'air': dict(clip='g', list=[22, 24, 34, 36, 38], fps=20, head=1),
  'airkick': dict(clip='g', list=[24, 26, 28, 30, 32, 34, 36], fps=20, head=1, marks=dict(hit=[28, 30], chain=36), y=1.05, dmg=10),
  'land': dict(clip='g', list=[40, 42, 44], fps=20),
  'roar': dict(clip='g', list=two(46, 108), fps=26),                                                                      # sits down cross-legged in the middle of it
  'hit': dict(clip='c', list=[12, 14, 16, 18, 20, 22, 24, 26], fps=26),
  'down': dict(clip='c', list=[*two(42, 68), *two(84, 108)], fps=24, root='move', soft=3, marks=dict(land=58, lie=68)),
  'toss': dict(clip='t', list=[10, 12, 20, 28, *two(30, 70)], fps=24),      # takes hold 12, spins 30 to 50, lets go 52
  'swing': SWING,
 }},
 'bk-fin': {'clips': {'d': dict(dir='bkD', **BKS), 'e': dict(dir='bkE', **BKS)}, 'moves': {
  'wait': dict(clip='d', list=two(0, 70), fps=24),      # one finger 5 to 14, stay there 16 to 22, off he goes from 27
  'light': dict(clip='e', list=[20, 24, 26, 28, 42, 44, 64, 66, 68, 70, 72, 74, 76, 78, 80, 84, 88, 92, 96, 100, 102, 104, 106, 108, 110, 112, 114, 116, 118, 120], fps=24),      # smokes 1, hand on the fuse 6 to 9, fingers in his ears 12 to 19, smokes 21 on
 }},
 'scribz-fin': {'clips': {'d': dict(dir='scribzD', **SCRS), 'e': dict(dir='scribzE', **SCRS), 'l': dict(dir='scribzS', **{**SCR, 'x': 568})}, 'moves': {
  'loll': dict(clip='l', list=two(0, 58), fps=24, loop=1),      # right round on one leg, once: 60 is 0 again
  'sway': dict(clip='d', list=[4, 8, 12, 16, *two(20, 52), 56, 64, 72, 80], fps=24),      # leans back 6 to 8, ducks 10 to 14, right back 18, stops dead from 20
  'mad': dict(clip='d', list=[84, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 97, 98, 99, 100, 102, 103, 104, 105, 107, 108, 109, 110, 111, 112, 114, 116, 118], fps=24),      # elbow 3, palm 7, elbow 12, elbow 17, palm 21
  'cup': dict(clip='e', list=[3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 38, 42, 44, 46], fps=24),      # drinks 5 to 9, flicks it away 11
  'butt': dict(clip='e', list=[48, 50, 51, 52, 53, 55, 56, 57, 58, 60, 62, 64, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93, 96], fps=24),      # rears back 0 to 3, head in from 5, puts his hat straight 15 to 19
 }},
 'scribz': {'clips': {'a': dict(dir='scribzA', **SCR), 'b': dict(dir='scribzB', **SCR), 'c': dict(dir='scribzC', **SCR), 'f': dict(dir='scribzF', **SCRS), 'g': dict(dir='scribzG', **SCRS), 't': dict(dir='scribzT', **SCRS), 's': dict(dir='scribzC', **{**SCR, 'x': SCR['x'] + 600, 'ground': 1003 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(0, 32), loop=1, fps=20, soften=22),                                                     # never quite still
  'walk': dict(clip='b', list=two(16, 38), drift=364, fps=26, **WALK),
  'back': dict(clip='b', list=two(52, 74), drift=-372, fps=28, **WALK),
  'block': dict(clip='b', list=[88, 92, 96, 100, 132, 136], fps=28, marks=dict(hold=96)),
  'jolt': dict(clip='b', list=[118, 120, 124, 128], fps=22),
  'crouch': dict(clip='g', list=[4, 8, 6], fps=26, marks=dict(hold=6)),
  'jab': blow('a', [35, 36, 37, 38, 40, 41, 42, 44], [37, 38], 42, 1.5, 5, 1.6, fps=30),
  'cross': blow('a', [48, 50, 52, 54, 56, 58, 60, 62, 63, 65, 67, 70, 72], [63, 65], 72, 1.45, 8, 2.2, fps=34),            # staggers right round, and the fist comes with him
  'kick': blow('a', [78, 80, 82, 85, 88, 89, 91, 93, 95, 96, 97, 99, 101, 103], [95, 96], 101, 1.7, 13, 2.0, fps=30, far=.38),       # straight up past the ear, and it lands on the way down
  'hook': blow('f', [14, 16, 18, 19, 20, 22, 24, 26, 28], [19, 20], 26, 1.4, 8, 2.4, kind='mid', far=.12),                 # the elbow, thrown like he is falling over
  'knee': blow('f', [32, 34, 36, 37, 39, 41, 42, 44], [36, 37], 42, 1.1, 9, 2.2, kind='mid', far=.12),
  'upper': blow('f', [50, 52, 54, 56, 58, 60, 61, 63, 65, 67, 69, 70], [61, 63], 67, 1.6, 11, 2.4, kind='heavy', far=.3),  # ducks as if he has dropped something
  'lunge': blow('f', two(74, 108), [78, 82], 98, 1.2, 13, 1.6, root='move', soft=3, fps=26, far=.05),                      # dives, rolls through and stumbles up
  'low': blow('g', [8, 10, 12, 14, 16], [10, 12], 14, .3, 4.5, .9, fps=24),
  'sweep': blow('g', [6, 8, 9, 10, 12, 13, 14, 16], [10, 12], 14, .2, 9, 2.2, fps=20),
  'air': dict(clip='g', list=[18, 20, 22, 28, 30], fps=20, head=1),
  'airkick': dict(clip='g', list=[20, 22, 26, 27, 28, 30], fps=18, head=1, marks=dict(hit=[26, 27], chain=30), y=1.05, dmg=10),
  'land': dict(clip='g', list=[32, 34, 36], fps=20),
  'roar': dict(clip='g', list=two(36, 104), fps=28),                                                                      # a long drink, wipes his mouth and waves you on
  'hit': dict(clip='c', list=[20, 22, 24, 26, 28, 30, 32], fps=26),
  'down': dict(clip='c', list=[*two(48, 72), *two(84, 108)], fps=24, root='move', soft=3, marks=dict(land=60, lie=72)),
  'toss': dict(clip='t', list=[6, 8, 10, 12, 14, *two(16, 92)], fps=24),      # takes hold 10, sways with them 16 to 44, winds up 48, lets go 52, up 60 to 72, cup 76 to 84
  'swing': SWING,
 }},
 'aram': {'clips': {'a': dict(dir='aramA', **ARM), 'b': dict(dir='aramB', **ARM), 'c': dict(dir='aramC', **ARM), 'f': dict(dir='aramF', **ARMS), 'g': dict(dir='aramG', **ARMS), 't': dict(dir='aramT', **ARMS), 's': dict(dir='aramC', **{**ARM, 'x': ARM['x'] + 600, 'ground': 1003 + 300})}, 'moves': {
  'idle': dict(clip='a', list=two(0, 22), loop=1, fps=16, soften=22),                                                     # hardly moves
  'walk': dict(clip='b', list=two(10, 36), drift=450, fps=22, **WALK),
  'back': dict(clip='b', list=two(48, 74), drift=-452, fps=22, **WALK),
  'block': dict(clip='b', list=[86, 88, 92, 128, 131, 134], fps=30, marks=dict(hold=92)),
  'jolt': dict(clip='b', list=[108, 111, 114, 118], fps=22),
  'crouch': dict(clip='g', list=[2, 3, 13], fps=26, marks=dict(hold=13)),
  'jab': blow('a', [27, 28, 30, 32, 34, 36, 38], [30, 32], 36, 1.45, 5, 1.5, fps=28),
  'cross': blow('a', [42, 44, 46, 48, 50, 52, 54, 56, 58, 61, 64, 67], [52, 54], 61, 1.45, 8, 1.7),                        # an open hand, right across the face
  'kick': blow('a', [70, 73, 76, 78, 80, 81, 83, 85, 87, 89, 91, 94, 96, 98], [81, 83], 89, 1.3, 13, 1.7, far=.05),       # flat of the shoe in the chest
  'hook': blow('f', [20, 21, 23, 25, 27, 28, 30], [23, 25], 28, 1.4, 7.5, 1.6, kind='mid'),                               # the back of the hand
  'knee': blow('f', [33, 35, 37, 38, 39, 41, 43, 45, 47, 49], [39, 41], 45, 1.05, 9, 1.4, kind='mid', far=.12),
  'upper': blow('f', [49, 51, 53, 54, 55, 56, 58, 60, 62, 64, 66], [55, 56], 62, 1.65, 11, 2.2, kind='heavy', far=.35),
  'lunge': blow('f', [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 88, 90, 92, 94, 96, 98, 100, 102, 104], [82, 88], 96, 1.2, 13, 1.4, root='move', soft=3, fps=34, far=.1),
  'low': blow('g', [3, 5, 6, 7, 12, 13], [6, 7], 12, 1.0, 4.5, .9, fps=24, far=.25),
  'sweep': blow('g', [3, 5, 7, 8, 9, 10, 11, 12, 13], [8, 9], 11, .2, 9, 1.2, fps=22),
  'air': dict(clip='g', list=[14, 16, 18, 24, 26, 27], fps=20, head=1),
  'airkick': dict(clip='g', list=[16, 18, 19, 21, 22, 23, 24], fps=20, head=1, marks=dict(hit=[19, 21], chain=23), y=1.1, dmg=10),
  'land': dict(clip='g', list=[27, 28, 30, 32], fps=22),
  'roar': dict(clip='g', list=[34, 36, 39, 42, 44, 46, 48, 51, 54, 57, 60, 64, 68, 71, 73, 76, 80, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 105, 108, 111, 114, 117], fps=24),      # a long pull on the shisha, then come here
  'hit': dict(clip='c', list=[20, 22, 24, 26, 28, 30, 32, 34], fps=26),
  'down': dict(clip='c', list=[*two(40, 58), 62, 66, 74, *range(78, 115, 3)], fps=24, root='move', soft=3, marks=dict(land=56, lie=74)),
  'toss': dict(clip='t', list=[4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 35, 38, 42, 46, 48, 50, 52, 54, 57, 60, 62, 64, 66, 67, 69, 72, 75, 78, 81, 84], fps=24),      # takes hold 12, up 24, over his head 28 to 48, down 52, dusts his hands off
  'swing': SWING,
 }},
 'hass': {'clips': {'a': dict(dir='hassA', **HAS), 'b': dict(dir='hassB', **HAS), 'c': dict(dir='hassC', **HAS), 'f': dict(dir='hassF', **HASS), 'g': dict(dir='hassG', **HASS), 't': dict(dir='hassT', **HASS), 's': dict(dir='hassC', **{**HAS, 'x': HAS['x'] + 600, 'ground': 1003 + 300})}, 'moves': {      # a boxer: there is not a kick in him, the kick button is his big punches
  'idle': dict(clip='a', list=two(0, 26), loop=1, fps=22, soften=22),
  'walk': dict(clip='b', list=two(12, 36), drift=460, fps=26, **WALK),
  'back': dict(clip='b', list=two(54, 78), drift=-452, fps=26, **WALK),
  'block': dict(clip='b', list=[84, 86, 88, 124, 126, 128], fps=30, marks=dict(hold=88)),
  'jolt': dict(clip='b', list=[106, 108, 110, 114], fps=22),
  'crouch': dict(clip='g', list=[4, 5, 6, 10], fps=26, marks=dict(hold=10)),
  'jab': blow('a', [28, 30, 32, 34, 36, 38, 40], [32, 34], 38, 1.5, 5, 1.6, fps=30),
  'cross': blow('a', [46, 48, 49, 50, 52, 54, 56, 58, 60, 62], [50, 52], 58, 1.5, 8, 1.7),
  'kick': blow('a', [66, 68, 70, 72, 74, 75, 76, 78, 80, 83, 86, 90, 93, 94, 96, 98], [76, 78], 93, 1.35, 13, 1.7, far=.05),      # winds his whole arm up and corkscrews it into the chest
  'hook': blow('f', [20, 21, 22, 23, 24, 25, 26, 28, 30, 32], [24, 25], 28, 1.5, 7.5, 1.6, kind='mid'),
  'knee': blow('f', [34, 35, 36, 37, 38, 39, 40, 42, 44, 45], [39, 40], 44, 1.1, 9, 1.4, kind='mid', far=.12),              # the one under the ribs
  'upper': blow('f', [44, 46, 47, 48, 49, 50, 51, 52, 54, 56, 58, 60], [50, 51], 56, 1.65, 11, 2.2, kind='heavy', far=.3),
  'lunge': blow('f', [62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98], [76, 77], 84, 1.5, 13, 1.4, root='move', soft=3, fps=34, far=.1),      # ducks under it, weaves in and swings
  'low': blow('g', [8, 10, 11, 12, 13, 14, 16], [11, 12], 14, 1.0, 4.5, .9, fps=24, far=.25),
  'sweep': blow('g', [16, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28], [21, 22], 26, .4, 9, 1.2, fps=24),
  'air': dict(clip='g', list=[30, 31, 32, 34, 44, 46], fps=20, head=1),
  'airkick': dict(clip='g', list=[31, 32, 34, 36, 38, 40, 42, 44], fps=22, head=1, marks=dict(hit=[38, 40], chain=42), y=1.1, dmg=10),
  'land': dict(clip='g', list=[48, 50, 52, 53], fps=22),
  'roar': dict(clip='g', list=two(54, 118), fps=26),                                                                      # thumps the badge, arms out to the crowd, then come here
  'hit': dict(clip='c', list=[4, 6, 7, 8, 10, 12, 14, 16], fps=26),
  'down': dict(clip='c', list=[*two(20, 46), 50, 70, 74, *two(76, 108)], fps=24, root='move', soft=3, marks=dict(land=40, lie=50)),
  'toss': dict(clip='t', list=two(8, 86), fps=24),      # takes the collar 12, body 22, 30 and 38, winds up 46 to 50, hook 54, tucks his fists away 66 on
  'swing': SWING,
 }},
 'wishah': {'clips': {**{k: dict(dir='wish' + k.upper(), one=1, **WSH) for k in 'abcfght'}, 'k': dict(dir='wishF', one=1, **{**WSH, 'x': 690}), 'u': dict(dir='wishF', one=1, **{**WSH, 'x': 800}), 's': dict(dir='wishC', **{**WSH, 'x': 1200, 'ground': 1303})}, 'moves': {      # made of rubber: the hands go out to wherever the other one is and come back like a tape measure
  'idle': dict(clip='a', list=two(0, 26), loop=1, fps=16, soften=22),
  'walk': dict(clip='b', list=two(2, 22), drift=581, fps=24, **WALK),
  'back': dict(clip='b', list=two(30, 50), drift=-576, fps=19, **WALK),
  'block': dict(clip='b', list=[58, 60, 63, 66, 69, 72, 103, 105, 107, 109, 111], fps=30, marks=dict(hold=72)),                # bends right over backwards out of the way
  'jolt': dict(clip='b', list=[66, 69, 90, 93], fps=22),
  'jab': blow('a', [30, 32, 33, 34, 35, 36, 45, 46, 47, 49], [34, 36], 47, 1.5, 4.5, .8, fps=27, rubber=47),
  'cross': blow('a', [50, 53, 54, 55, 56, 57, 58, 64, 65, 66, 67, 69], [54, 58], 67, 1.45, 8, 1, fps=27, rubber=67),
  'kick': blow('a', [70, 72, 74, 87, 86, 76, 77, 78, 84, 85, 86, 88, 90, 92, 94, 96, 98], [87, 78], 90, 1.15, 12, 1, fps=27, rubber=90),
  'hook': blow('f', [10, 12, 14, 16, 18, 27, 26, 25, 19, 25, 26, 27, 28, 30], [27, 19], 28, 1.5, 8, .8, kind='mid', fps=26, rubber=28),      # the arm goes round behind first
  'knee': blow('k', [36, 38, 40, 42, 44, 46, 48, 50], [42, 46], 48, 1.1, 9, 1.8, kind='mid', fps=24, far=.1),
  'upper': blow('u', [52, 54, 56, 69, 67, 58, 62, 66, 68, 70, 72, 74], [69, 58], 70, 1.75, 11, 1.6, kind='heavy', fps=25, rubber=70),
  'lunge': blow('f', [74, 76, 78, 80, 97, 82, 83, 94, 95, 96, 98, 100], [97, 83], 98, 1.35, 13, 1, root='move', soft=3, fps=25, rubber=98),      # both palms at once
  'snare': blow('t', [14, 16, 17, 18, 19, 20, 21, 34, 36, 37, 38, 40], [17, 21], 38, 1.4, 5, 0, kind='heavy', fps=24, rubber=38),      # an open hand, for somebody too far away to grab
  'crouch': dict(clip='g', list=[6, 8, 10], fps=26, marks=dict(hold=10)),
  'low': blow('g', [8, 10, 12, 13, 14, 22, 23, 24, 26], [12, 14], 24, .8, 4.5, .6, fps=26, rubber=24),
  'sweep': blow('g', [26, 28, 30, 43, 32, 33, 41, 42, 44, 46], [43, 33], 44, .2, 9, .8, fps=22, rubber=44),
  'air': dict(clip='g', list=[52, 54, 56, 58, 72, 74], fps=20, head=1),
  'airkick': dict(clip='g', list=[56, 58, 60, 61, 67, 68, 69, 70, 72], fps=20, head=1, marks=dict(hit=[60, 61], chain=70), y=1.1, dmg=9, rubber=70),
  'land': dict(clip='g', list=[76, 78, 80, 82, 114], fps=22),
  'roar': dict(clip='g', list=[78, 80, 82, 84, 86, 87, 108, 108, 87, 86, 86, 108, 87, 86, 86, 108, 109, 110, 112, 114, 116], fps=20),      # both arms out as far as they were still in the picture, humming like a plucked ruler
  'hit': dict(clip='c', list=[10, 12, 14, 16, 18, 20, 22, 24], fps=26),
  'down': dict(clip='c', list=[40, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 70, *two(82, 118)], fps=24, root='move', soft=3, marks=dict(land=58, lie=70)),
  'toss': dict(clip='t', list=[14, 16, 17, 38, 40, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 75, 78, 81, 84, 87, 90, 93, 96, 105, 111, 114, 117], fps=24),      # has hold of them 17, in close 38, right behind 48, down 54, straightens the glasses 72 to 87, frames the shot 90 to 105
  **reacts([8, 9, 10, 12, 15, 18, 21, 24], [36, 38, 40, 42, 44, 46, 48, 50], [59, 60, 62, 64, 66, 69, 72, 75], [86, 88, 90, 93, 96, 100, 104, 107, 109, 111, 113]),
  'swing': SWING,
 }},
 'mo': {'clips': {'a': dict(dir='moA', **MO), 'b': dict(dir='moB', **MO), 'c': dict(dir='moC', **MO), 'f': dict(dir='moF', one=1, **MOS), 'g': dict(dir='moG', **MOS), 'h': dict(dir='moH', one=1, **MOS), 't': dict(dir='moT', **MOS), 's': dict(dir='moC', **{**MO, 'x': MO['x'] + 600, 'ground': 1003 + 300})}, 'moves': {      # judo: open hands, a wide stance and no hurry at all
  'idle': dict(clip='a', list=two(0, 22), loop=1, fps=14, soften=22),
  'walk': dict(clip='b', list=two(16, 32), drift=306, fps=24, **WALK),
  'back': dict(clip='b', list=two(47, 65), drift=-332, fps=17, **WALK),
  'block': dict(clip='b', list=[90, 93, 96, 126, 129, 132], fps=30, marks=dict(hold=96)),
  'jolt': dict(clip='b', list=[105, 108, 111, 116], fps=22),
  'crouch': dict(clip='g', list=[4, 5, 6], fps=26, marks=dict(hold=6)),
  'jab': blow('a', [27, 29, 30, 32, 34, 37, 42, 44, 46], [32, 34], 42, 1.5, 5.5, 1.4, fps=27),                                # a slap, not a punch
  'cross': blow('a', [48, 50, 53, 55, 57, 60, 63, 66, 52, 49, 47], [55, 57], 63, 1.45, 9, 1.8, fps=25),                     # the whole palm
  'kick': blow('a', [88, 86, 72, 74, 76, 78, 79, 81, 83, 85, 87, 89, 91, 94], [74, 76], 83, 1.3, 14, 1.7, fps=25, far=.05),
  'hook': blow('f', [16, 18, 20, 22, 24, 28, 30, 32, 34, 36, 38], [28, 30], 34, 1.45, 9, 1.7, kind='mid', fps=25),        # winds it right up behind him
  'knee': blow('f', [46, 48, 50, 52, 54, 56, 58, 60], [50, 52], 56, 1.1, 10, 1.4, kind='mid', fps=24, far=.12),
  'upper': blow('f', [64, 66, 68, 71, 73, 75, 76, 78, 80], [71, 73], 76, 1.7, 12, 2.0, kind='heavy', fps=24, far=.3),      # the heel of his hand under the chin
  'lunge': blow('f', [82, 84, 86, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112], [90, 92], 100, 1.35, 14, 1.4, root='move', soft=3, fps=26, far=.1),      # goes through them like a door
  'low': blow('g', [6, 8, 10, 11, 13, 15, 16], [10, 11], 15, .3, 5, .9, fps=22),
  'sweep': blow('g', [6, 8, 9, 10, 11, 12, 13, 15, 16], [10, 12], 15, .2, 10, 1.4, fps=20),
  'air': dict(clip='g', list=[29, 28, 22, 28, 29, 30], fps=20, head=1),
  'airkick': dict(clip='g', list=[28, 22, 23, 24, 25, 26, 27, 28], fps=20, head=1, marks=dict(hit=[23, 25], chain=27), y=1.1, dmg=11),
  'land': dict(clip='g', list=[31, 33, 36, 38], fps=22),
  'roar': dict(clip='g', list=[40, 42, 46, 50, 52, 54, 57, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 105, 108, 111, 114], fps=24),      # collar straight 54, neck 68 to 78, and his eyes go red 86 to 100
  'hit': dict(clip='c', list=[9, 11, 13, 15, 17, 19, 21, 23], fps=26),
  'down': dict(clip='c', list=[*two(28, 42), 43, 45, 47, 50, 70, 74, *two(76, 112)], fps=24, root='move', soft=3, marks=dict(land=42, lie=50)),
  'toss': dict(clip='t', list=[20, 22, 24, 26, 28, 30, 32, 38, 44, 51, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 82, 86, 90, 94, 98, 101, 103, 105, 107, 109], fps=24),      # has hold of them 26, in close 38, on his back 44, over 51, down 58, checks the time 78 to 98. 38, 44 and 51 are mended by hand: the clip had left bits of him out where the other one would be
  **reacts([24, 26, 28, 30, 32, 34, 36, 38], [51, 53, 55, 57, 59, 61, 63], [71, 73, 75, 77, 79, 81, 83], [95, 97, 99, 101, 104, 107, 110, 112]),
  'swing': SWING,
 }},
 'aliab': {'clips': {'a': dict(dir='aliabA', **ALB), 'b': dict(dir='aliabB', one=1, **ALB), 'c': dict(dir='aliabC', **ALB), 'f': dict(dir='aliabF', one=1, **ALBS), 'g': dict(dir='aliabG', one=1, **ALBS), 'h': dict(dir='aliabH', one=1, **ALBS), 't': dict(dir='aliabT', **ALBS), 's': dict(dir='aliabC', **{**ALB, 'x': ALB['x'] + 600, 'ground': 1003 + 300})}, 'moves': {      # has already worked out how this ends: upright, exact, nothing wasted
  'idle': dict(clip='a', list=two(0, 34), loop=1, fps=18, soften=22),
  'walk': dict(clip='b', list=list(range(24, 34)), drift=264, fps=24, **WALK),
  'back': dict(clip='b', list=list(range(57, 66)), drift=-259, fps=20, **WALK),
  'block': dict(clip='b', list=[90, 92, 94, 126, 128, 130, 132], fps=30, marks=dict(hold=94)),
  'jolt': dict(clip='b', list=[111, 112, 114, 117], fps=22),
  'crouch': dict(clip='g', list=[12, 13, 14], fps=26, marks=dict(hold=14)),
  'jab': blow('a', [39, 41, 42, 44, 45, 47, 48, 50, 52, 54], [44, 45], 48, 1.55, 5, 1.6, fps=30),                              # straight off the pointing hand
  'cross': blow('a', [58, 60, 62, 63, 65, 67, 69, 71, 73, 75, 77], [65, 69], 71, 1.5, 8, 1.8, fps=27),                       # straight from the temple
  'kick': blow('a', [83, 84, 86, 87, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106], [90, 92], 96, 1.5, 13, 1.7, fps=26),
  'hook': blow('f', [17, 18, 19, 20, 21, 22, 24, 26, 28, 30, 32], [22, 24], 28, 1.5, 8, 1.7, kind='mid', fps=26),            # the back of the fist
  'knee': blow('f', [32, 34, 36, 37, 38, 40, 42, 44, 46, 48], [38, 40], 44, 1.1, 9, 1.5, kind='mid', fps=25, far=.12),
  'upper': blow('f', [50, 51, 52, 54, 56, 57, 58, 60, 62, 66, 68], [57, 58], 62, 1.75, 12, 2.0, kind='heavy', fps=25, far=.3),
  'lunge': blow('f', [68, 70, 71, 72, 76, 78, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100], [76, 78], 84, 1.35, 13, 1.6, root='move', soft=3, fps=26, far=.08),      # a fencer's
  'low': blow('g', [14, 15, 16, 17, 15, 14], [16, 17], 15, .8, 4.5, 1.0, fps=22, far=.2),
  'sweep': blow('g', [14, 16, 17, 19, 20, 21, 22, 24, 26], [19, 21], 22, .2, 9, 1.4, fps=22),
  'air': dict(clip='g', list=[28, 30, 32, 40, 42, 44], fps=20, head=1),
  'airkick': dict(clip='g', list=[32, 34, 35, 36, 37, 39, 41, 43], fps=20, head=1, marks=dict(hit=[35, 37], chain=41), y=1.1, dmg=10),
  'land': dict(clip='g', list=[46, 48, 50, 52], fps=22),
  'roar': dict(clip='g', list=[52, 54, 56, 58, 60, 64, 68, 72, 76, 80, 82, 83, 84, 85, 86, 88, 90, 92, 94, 96, 98, 102, 106, 108, 110, 112], fps=24),      # two fingers to the head, thinks it over, and his eyes light up 83 to 97
  'hit': dict(clip='c', list=[9, 11, 13, 15, 17, 19, 21, 23], fps=26),
  'down': dict(clip='c', list=[*two(28, 46), 48, 50, 54, 58, 78, *two(80, 114)], fps=24, root='move', soft=3, marks=dict(land=42, lie=58)),
  'toss': dict(clip='t', list=[22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 57, 60, 62, 64, 66, 69, 72, 76, 80, 84, 88, 92, 96, 99, 102, 105, 108], fps=24),      # has the wrist 30, draws them in 36 to 40, turns under 42 to 46, down 50 to 54, and sees to the bow tie 72 to 99
  **reacts([12, 15, 18, 21, 24, 27, 30, 33], [42, 45, 48, 51, 54, 57, 60], [66, 69, 72, 75, 78, 81, 84], [93, 96, 99, 102, 105, 108, 111, 114]),
  'swing': SWING,
 }},
 'guard': {'clips': {'a': dict(dir='guardA', **GRD), 'b': dict(dir='guardB', one=1, **GRD), 'c': dict(dir='guardC', **GRD), 'f': dict(dir='guardF', one=1, **GRD), 's': dict(dir='guardC', **{**GRD, 'x': GRD['x'] + 600, 'ground': 1025 + 300})}, 'moves': {      # big, slow, and the torch comes first
  'idle': dict(clip='a', list=two(2, 38), loop=1, fps=14, soften=22),
  'walk': dict(clip='b', list=two(10, 20), drift=WALKED['guard'][0], fps=15, **WALK),
  'back': dict(clip='b', list=two(46, 56), drift=WALKED['guard'][1], fps=14, **WALK),
  'block': dict(clip='b', list=[82, 84, 86, 104, 106, 108, 110], fps=30, marks=dict(hold=86)),
  'jolt': dict(clip='b', list=[92, 94, 98, 102], fps=22),
  'crouch': dict(clip='f', list=[4, 5, 6], fps=26, marks=dict(hold=6)),
  'jab': blow('a', [44, 46, 48, 50, 52, 54, 42], [48, 50], 52, 1.5, 6, 1.4, fps=24),                                         # the end of the torch
  'cross': blow('a', [60, 62, 64, 66, 68, 70, 72, 74, 76], [64, 66], 72, 1.5, 9, 1.8, fps=24),
  'kick': blow('a', [78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100], [86, 88], 92, 1.2, 13, 1.7, fps=24),                 # his boot, flat, like a door
  'hook': blow('f', [20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40], [28, 30], 34, 1.55, 9, 1.7, kind='mid', fps=25),            # the torch, backhand
  'knee': blow('a', [78, 80, 82, 84, 96, 98, 100], [82, 84], 96, .95, 8, 1.6, kind='mid', fps=22, far=.12),
  'upper': blow('f', [92, 94, 96, 98, 100, 104, 106, 108, 110, 112], [98, 100], 106, 1.2, 12, 2.1, kind='heavy', fps=25, far=.25),      # his whole arm, down from over his head
  'lunge': blow('f', [44, 46, 48, 50, 52, 54, 58, 60, 62, 64, 66, 68], [50, 52], 60, 1.35, 13, 1.6, root='move', soft=3, fps=24, far=.3),      # the shoulder
  'low': blow('f', [18, 8, 10, 12, 14, 16, 18], [10, 12], 16, .3, 5, .9, fps=22),
  'sweep': blow('f', [6, 8, 10, 12, 14, 16, 18], [10, 14], 18, .2, 10, 1.4, fps=18),
  'air': dict(clip='f', list=[5, 6, 8, 16, 18], fps=18, head=2),
  'airkick': dict(clip='f', list=[6, 8, 10, 12, 14, 16, 18], fps=20, head=2, marks=dict(hit=[10, 12], chain=16), y=1.0, dmg=11),
  'land': dict(clip='f', list=[18, 6, 5, 4], fps=22),
  'roar': dict(clip='f', list=[70, 72, 74, 88, 90, 92, 90, 88, 90, 92, 90, 88, 74, 72, 70], fps=11),                           # arms out: is that it?
  'hit': dict(clip='c', list=[7, 8, 10, 12, 14, 15, 16, 18], fps=26),
  'down': dict(clip='c', list=[*two(24, 50), 58, 68, *two(70, 110)], fps=24, root='move', soft=3, marks=dict(land=42, lie=50)),
  'toss': dict(clip='f', list=two(72, 118), fps=24),      # has hold of them 78, winds up 88 to 94, over 96, down 98
  'swing': SWING,
 }},
 'aram-fin': {'clips': {'d': dict(dir='aramD', **ARMS), 'w': dict(dir='crewW', ground=996, tall=640, h=guard('aram'), x=895, dir_x=1), 'k': dict(dir='crewK', ground=996, tall=640, h=guard('aram'), x=1140, dir_x=1)}, 'moves': {      # w and k: all five of the cousins in one picture. x in k is the gap between them
  'call': dict(clip='d', list=[0, 4, 8, 12, 14, 17, 20, 24, 26, 28, 30, 32, 38, 44, 50, 56, 60, 62, 64, 66], fps=12),      # wait 14 to 22, phone out 28, talks 32 to 56, puts it away 62
  'leave': dict(clip='d', list=[68, 72, 74, 78, *two(80, 112)], fps=12),                                                  # shakes his jacket straight 72, turns 84, and strolls off to the left
  'crew': dict(clip='w', list=two(24, 46), fps=12, loop=1),
  'round': dict(clip='k', list=[20, 26, 30, 36, 42, 44], fps=12),                                                          # they lean in
  'boot': dict(clip='k', list=two(46, 86), fps=12, loop=1),
  'done': dict(clip='k', list=[88, 90, 92, 96, 100, 104, 108, 112, 116, 120], fps=12),
 }},
 'hass-fin': {'clips': {'d': dict(dir='hassD', **HASS), 'r': dict(dir='hassR', ground=972, tall=835, h=guard('hass'), x=900, dir_x=1), 's': dict(dir='hassS', **HASS), 'm': dict(dir='hassM', **HASS), 'b': dict(dir='hassB', **HASS)}, 'moves': {      # m and b: clip S from where he lets go of the bike, him and the bike apart
  'rock': dict(clip='d', list=[0, 2, 4, 6, 8, 10, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 32], fps=24),                # the hook lands 15
  'off': dict(clip='d', list=[34, 40, *two(42, 86)], fps=12),                                                             # shrugs 42 to 52, turns 56, and strolls off to the left
  'pedal': dict(clip='r', list=two(6, 40), fps=12, loop=1),
  'wheelie': dict(clip='r', list=two(42, 88), fps=12),                                                                    # up from 44, highest 56 to 70, down 80
  'stop': dict(clip='r', list=[90, 92, 94, 96, 98, 100, 102, 105, 108, 112, 116, 120], fps=12),
  'lift': dict(clip='s', list=[0, 4, 8, 10, 12, 14, 16, 18, 20, 22, 24, 25], fps=24),
  'let': dict(clip='m', list=[27, 29, 31, 33, 35, 37, 39, 41], fps=12),
  'dust': dict(clip='m', list=[43, 46, 50, 56, 60, *two(62, 110)], fps=12),                                                # dusts his hands off 64 to 80, turns 84, strolls off 92
  'drop': dict(clip='b', list=[27, 29, 31, 33, 35, 37, 39, 41], fps=12),                                                   # the bike on its own: hits the ground 29 and lies there from 41
 }},
 # running, and rolling away backwards (clip V, on the spot: the game moves him). merge.py puts them in with the rest
 'ro-run': {'clips': {'v': dict(dir='ipV', one=1, **ROI)}, 'moves': {
  'run': dict(clip='v', list=list(range(26, 37)), fps=22, loop=1),                                                        # left and right: 37 is 26 again
  'tuck': dict(clip='v', list=list(range(77, 97)), fps=38),                                                               # sits back 78, over his shoulders 82 to 88, feet down 90, up 95
 }},
 # the four ways he takes a blow (clip H, the same words for everybody): to the belly, to the jaw, from underneath, to the leg. Pictures with streaks of light in them are left out. merge.py puts them in with the rest
 'pun-hits': {'clips': {'h': dict(dir='punH', one=1, **PUNS)}, 'moves': reacts([10, 14, 18, 20, 24, 26, 28, 30, 32], [44, 46, 48, 50, 52, 54, 56, 58], [70, 72, 74, 76, 78, 80, 82, 84], [96, 98, 100, 102, 104, 106, 108, 110, 112])},
 'gus-hits': {'clips': {'h': dict(dir='gusH', one=1, **GUSS)}, 'moves': reacts([10, 14, 16, 18, 20, 24, 26, 28, 30, 32], [46, 48, 50, 52, 54, 56, 58, 60, 62], [70, 72, 74, 76, 78, 80, 82, 84], [96, 98, 100, 104, 106, 108, 110, 112])},
 'hass-hits': {'clips': {'h': dict(dir='hassH', one=1, **HASS)}, 'moves': reacts([16, 20, 21, 22, 24, 27, 30, 31, 33, 35], [46, 47, 48, 50, 52, 54, 55, 57, 59], [64, 66, 68, 70, 72, 74, 76, 78, 80, 82], [88, 91, 95, 96, 99, 102, 105, 107, 109])},
 'bk-hits': {'clips': {'h': dict(dir='bkH', one=1, **BKS)}, 'moves': reacts([6, 10, 12, 14, 17, 20, 22, 24, 26, 28], [40, 42, 44, 46, 48, 50, 52, 54, 56], [62, 64, 66, 68, 70, 72, 74, 76, 78], [90, 92, 94, 97, 100, 102, 104, 106, 108, 110])},
 'aram-hits': {'clips': {'h': dict(dir='aramH', one=1, **ARMS)}, 'moves': reacts([14, 16, 18, 20, 22, 26, 28, 30, 32], [44, 46, 48, 50, 52, 54, 56, 58], [66, 68, 70, 72, 74, 76, 78, 80], [86, 88, 90, 92, 94, 97, 100, 103, 105, 107, 109])},
 'ahmz-hits': {'clips': {'h': dict(dir='ahmzH', one=1, **AHMS)}, 'moves': reacts([10, 12, 14, 16, 18, 22, 24, 26, 28], [40, 42, 44, 46, 48, 50, 52, 54, 56], [66, 68, 70, 72, 74, 76, 78], [88, 92, 94, 96, 98, 102, 106, 108, 110, 112])},
 'yas-hits': {'clips': {'h': dict(dir='yasH', one=1, **YASS)}, 'moves': reacts([10, 16, 18, 20, 22, 25, 27, 29, 31], [40, 42, 44, 46, 48, 50, 52, 54], [60, 62, 64, 66, 68, 70, 72, 74, 76], [86, 88, 91, 94, 98, 102, 104, 106, 108, 110])},
 'scribz-hits': {'clips': {'h': dict(dir='scribzH', one=1, **SCRS)}, 'moves': reacts([10, 12, 14, 16, 18, 21, 23, 25, 27], [40, 42, 44, 46, 48, 50, 52, 54, 56], [68, 70, 72, 74, 76, 78, 80, 82, 84], [96, 98, 100, 102, 105, 108, 110, 112])},
}
