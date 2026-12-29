"""Where somebody can be held. Which of their own pictures serves for each way of being held, where their collar, ankle, waist and hands are in it, and its outline.
python3 grips.py [who...]   after pack.py; adds 'grip' to art/<who>.json. In metres from the point the picture hangs on, as if they faced right."""
import json, os, sys
import numpy as np
from PIL import Image
# number in the move: reel, hang and pull are in 'hit', the rest in 'down'
POSE = {'pun': dict(reel=0, hang=1, pull=5, drag=3, curl=5, bounce=9, settle=10), 'ahmz': dict(reel=0, hang=1, pull=5, drag=1, curl=5, bounce=8, settle=11), 'gus': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=9, settle=12), 'yas': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=9, settle=12), 'bk': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=9, settle=12), 'scribz': dict(reel=0, hang=1, pull=5, drag=1, curl=4, bounce=7, settle=10),
        'aram': dict(reel=1, hang=2, pull=5, drag=2, curl=5, bounce=8, settle=10), 'hass': dict(reel=0, hang=1, pull=5, drag=3, curl=6, bounce=9, settle=11),
        'mo': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=7, settle=10),
        'wishah': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=7, settle=10),
        'aliab': dict(reel=0, hang=1, pull=5, drag=2, curl=5, bounce=7, settle=11),
        'guard': dict(reel=0, hang=1, pull=5, drag=2, curl=7, bounce=8, settle=11),
        'ro': dict(reel=0, hang=1, pull=5, drag=3, curl=6, bounce=8, settle=11)}
# each point by its place in the picture: how far across and how far down, 0 to 1. PIN is where it usually is, FIX has the ones that needed moving
PIN = {'reel': dict(collar=(.453, .146), ankle=(.779, .846), waist=(.579, .468)), 'hang': dict(chest=(.47, .194), collar=(.4, .148), hand=(.54, .182), belly=(.611, .376)), 'pull': dict(chest=(.677, .266)), 'drag': dict(hand=(.882, .198), waist=(.233, .438), neck=(.39, .205)),
       'curl': dict(collar=(.361, .12), waist=(.207, .456), hand=(.887, .222), belly=(.385, .383)), 'bounce': dict(collar=(.168, .848), ankle=(.983, .436), waist=(.496, .799)), 'settle': dict(ankle=(.875, .528)),
       'flat': dict(under=(.538, .684), collar=(.187, .368), ankle=(.89, .425), waist=(.538, .397)), 'sw50': dict(hand=(.93, .167), waist=(.43, .393)), 'sw95': dict(hand=(.93, .216), waist=(.532, .509))}
FIX = {'aliab': {'reel': dict(collar=(.335, .185), waist=(.46, .43)), 'hang': dict(chest=(.36, .19), collar=(.28, .1), hand=(.9, .165), belly=(.43, .375)), 'pull': dict(chest=(.38, .285)), 'drag': dict(hand=(.61, .04), waist=(.51, .3), neck=(.17, .2)), 'curl': dict(collar=(.17, .74), waist=(.46, .75), hand=(.39, .25), belly=(.395, .575)),
               'bounce': dict(collar=(.26, .8), ankle=(.92, .25), waist=(.59, .77)), 'sw50': dict(hand=(.555, .065)), 'sw95': dict(hand=(.845, .32), waist=(.51, .42))},
       'mo': {'reel': dict(collar=(.37, .15), waist=(.45, .47)), 'hang': dict(chest=(.37, .22), collar=(.36, .14), hand=(.95, .31), belly=(.42, .42)), 'pull': dict(chest=(.48, .26)), 'drag': dict(hand=(.7, .08), waist=(.5, .3), neck=(.16, .12)), 'curl': dict(collar=(.18, .62), waist=(.42, .84), hand=(.46, .06), belly=(.36, .64)),
              'bounce': dict(ankle=(.95, .33), waist=(.46, .8)), 'settle': dict(ankle=(.93, .35)), 'flat': dict(waist=(.46, .45), under=(.46, .72)), 'sw50': dict(hand=(.66, .14), waist=(.36, .42)), 'sw95': dict(hand=(.95, .41), waist=(.35, .43))},
       'hass': {'sw50': dict(hand=(.93, .36), waist=(.42, .42)), 'sw95': dict(hand=(.96, .53), waist=(.55, .43)), 'drag': dict(hand=(.66, .12), waist=(.42, .4), neck=(.2, .1)), 'curl': dict(collar=(.16, .42), waist=(.4, .85), hand=(.52, .1), belly=(.38, .62)), 'bounce': dict(collar=(.18, .32), waist=(.45, .4), ankle=(.92, .62)), 'flat': dict(waist=(.42, .4), under=(.42, .68))},
       'yas': {'sw50': dict(hand=(.95, .2), waist=(.35, .5)), 'sw95': dict(hand=(.96, .2), waist=(.42, .47))}, 'bk': {'sw50': dict(hand=(.53, .15), waist=(.42, .46)), 'sw95': dict(hand=(.82, .34), waist=(.4, .41))},
       'scribz': {'curl': dict(collar=(.13, .38), waist=(.45, .62), belly=(.42, .45), hand=(.42, .15)), 'sw50': dict(hand=(.6, .24), waist=(.42, .5)), 'sw95': dict(hand=(.83, .385), waist=(.41, .49))}}
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')
def hull(a):                                # sixteen points are enough to know where the floor is
    ys, xs = np.where(a); o = []
    for t in np.arange(16) * np.pi / 8: i = np.argmax(xs * np.cos(t) + ys * np.sin(t)); o.append((float(xs[i]), float(ys[i])))
    return o
if __name__ == '__main__':
    for who in sys.argv[1:] or POSE:
        J = json.load(open(f'{A}/{who}.json')); S = {}; side = J['side']; p = J['ppm']; G = {}; M = J['moves']
        for k in PIN:
            f = M['down']['f'][M['down']['lie']] if k == 'flat' else M['swing']['f'][0 if k == 'sw50' else 1] if k[:2] == 'sw' else M['hit' if k in ('reel', 'hang', 'pull') else 'down']['f'][POSE[who][k]]
            n, x, y, w, h, ox, oy = J['spots'][f]; S[n] = S.get(n) or Image.open(f'{A}/{who}-{n}.webp').convert('RGBA'); a = np.asarray(S[n].crop((x, y, x + w, y + h)))[..., 3] > 100; X = lambda v: round((ox + v) / p * side, 3); Y = lambda v: round(-(oy + v) / p, 3)
            pins = {**PIN[k], **FIX.get(who, {}).get(k, {})}; G[k] = {'f': f, 'pins': {q: [X(u * w if side > 0 else (1 - u) * w), Y(v * h)] for q, (u, v) in pins.items()}, 'hull': [[X(u), Y(v)] for u, v in hull(a)]}
        J['grip'] = G; json.dump(J, open(f'{A}/{who}.json', 'w'), separators=(',', ':')); print(who, 'grips')
