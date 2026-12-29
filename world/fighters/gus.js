/* Gus, the banker. Drawn, see art/gus.json. He should have gone pro: volleys, headers, a slide tackle, and a shot from anywhere. */
export default {
  id: 'gus', name: 'GUS', role: 'THE BANKER', tall: 1.81, stats: [4, 4, 5],
  /* what to know about them, in the moves list */
  good: 'Long legs, and a ball that goes the whole length of the street.', bad: 'Soft punches: it takes more of them.',
  weight: 1, mass: 1, might: .72,
  /* feet apart, a long breath out, a run-up, and the ball goes the whole length of the arena. engine/shot.js */
  power: { name: 'FREE KICK', shot: 1, colour: '#45d69a' },
  /* takes the ball off them, a header, up with the punt, and the volley before they come down */
  special: { name: 'TOP BINS', by: [['lunge', { dmg: 4, hold: 5 }], ['sweep', { dmg: 3, end: 'hit' }], ['hook', { dmg: 3 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 12, end: 'floor' }]] },
  code: 'LHLLH',
  call: 'DRRULU',
  grabs: { f: ['THROUGH BALL', 'teep'], u: ['OVER THE BAR', 'kick'], d: ['TWO FOOTED', 'sweep'] },
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'FRONT POST' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'ROW Z' }], 'L dL': ['low'], 'L dL H': ['kick', { end: 'floor', name: 'SECOND BALL' }],
    'fL L': ['hook'], 'fL L H': ['upper', { end: 'launch', name: 'GOAL KICK' }], 'L L fH': ['teep', { end: 'push', name: 'STUDS UP' }], 'dL H': ['knee', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'FROM DISTANCE' }],
  },
  /* forward and kick: a ball on the floor, and he shoots. hand: where the ball is in each picture until his foot meets it. See engine/thrown.js */
  throws: { things: ['ball'], hand: [[.62, .02], [.62, .02], [.62, .02], [.62, .02], [.62, .02], [.66, .06]] },
  /* held up by the shirt like a ball out of the keeper's hands, let go, and punted */
  toss: {
    start: 10, end: 62, pace: [[10, .8], [24, .6], [34, .8], [43, .8], [50, 1]], ev: [[14, 'grab'], [23, 'swing'], [44, 'kick'], [60, 'slam']], free: [44, 99], hoist: [25, 37],
    keys: [[14, .8, 1.32, 'hang', 'collar', 0], [22, .74, 1.34, 'hang', 'collar', 0], [25, .5, 1.72, 'hang', 'collar', -6], [32, .48, 1.74, 'hang', 'collar', 4], [35, .55, 1.68, 'hang', 'collar', 0], [40, .84, 1.42, 'hang', 'collar', 0], [44, 1.2, 1.3, 'curl', 'waist', 0], [49, 1.65, 1.5, 'curl', 'waist', -25], [55, 2.15, 1.1, 'curl', 'waist', -30], [59, 2.45, .5, 'flat', 'waist', -20], [60, 2.5, .256, 'flat', 'waist', 0], [70, 2.5, .256, 'flat', 'waist', 0]],
    over: [[14, 22, [[.5, 1.3, .74, 1.34, .1]]], [23, 34, [[.16, 1.6, .3, 1.8, .11]]]],
    pics: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
  },
  bent: ['down', 0],
  kneel: 27,
  /* the ball through their legs, round them, and back through the other way. Then he flicks them up like a loose ball, overhead kick, straight into the vault of his bank, and the door shuts. He lights a roll-up. art/gus-fin: bike. The bank is engine/vault.js, 40 up */
  ending: {
    name: 'BANKED', len: 640, art: 'gus-fin', pivot: .85,
    face: { a: [[0, 1], [90, -1], [128, 1]], v: [[0, 1]] },
    props: {
      ball: { to: 128, keys: [[0, .55, 0], [25, .62, 0], [34, 1.1, 0], [50, 1.9, 0], [58, 2.0, 0], [103, 2.0, 0], [112, 1.5, 0], [120, 1.02, 0], [128, .5, 0]] },
      smoke: { from: 506, flame: 34, at: { roar: [[.2, 1.655]], idle: [[0.172, 1.612], [0.169, 1.612], [0.166, 1.612], [0.161, 1.598], [0.155, 1.584], [0.153, 1.568], [0.153, 1.551], [0.153, 1.568], [0.153, 1.581], [0.161, 1.598], [0.166, 1.612], [0.172, 1.606], [0.178, 1.601], [0.183, 1.581], [0.191, 1.559], [0.191, 1.559], [0.191, 1.559], [0.186, 1.579], [0.183, 1.598], [0.18, 1.604]] } },
    },
    vault: { from: 256, to: 374, shut: 312, open: [[128, 1], [286, 1], [304, .12], [310, 0], [558, 0]], spin: [[128, 0], [316, 0], [354, 1.7], [558, 1.7]], bolts: [[128, 0], [328, 0], [350, 1], [558, 1]] },
    vr: [[128, 0], [178, 0], [186, -.5], [231, -1.5], [233, -1.5], [256, -7], [257, -1.2], [286, -6.45], [558, -6.45]],
    a: [[0, 'idle', 0, 1], [10, 'lunge', 2, .5], [46, 'walk', 0, 1.1], [90, 'lunge', 2, .6], [128, 'idle', 0, 1], [158, 'bike', 0, .5], [204, 'bike', 9, .37], [231, 'bike', 13, .12], [240, 'bike', 14, .4], [374, 'bike', 20, .5], [412, 'bike', 28, .5], [428, 'roar', 0, .7], [534, 'idle', 0, .6]],
    v: [[0, 'daze', 0, 1], [36, 'crouch', 0, .3], [64, 'daze', 6, 1], [178, 'down', 1, .2], [231, 'down', 3, .02]],
    ax: [[0, 0, 0], [46, .1, 0], [88, 2.62, 0], [127, 2.62, 0], [127.9, 0, 0], [558, 0, 0]], vx: [[128, 1.05, 0], [178, 1.02, 0], [194, .75, 1.75], [212, .3, 2.35], [231, -.5, 1.45], [234, -.7, 1.5], [256, -6.5, 2.7], [257, 3.4, 41.1], [280, -2.3, 40.65], [286, -2.5, 40.02], [558, -2.5, 40.02]],
    ev: [[25, 'tap', .6], [35, 'nutmeg', 1], [104, 'tap', 2], [119, 'hey', 1], [152, 'breath'], [177, 'whip', .9], [178, 'hit', .95, .7], [179, 'gust', .9, .6], [204, 'swoosh', 0], [231, 'kick', -.5, 2.2], [232, 'gust', -.8, 2.2], [258, 'whip', 0], [281, 'coins', 0], [288, 'chain', 0], [309, 'iron', 0], [312, 'say', 'DEPOSITED'], [318, 'chain', 0], [340, 'chain', 0], [352, 'clap', 0], [390, 'clap', 0], [434, 'cheer', 0], [506, 'flint', .2], [548, 'roar']],
    shots: [
      [0, .8, [.75, 1.0, 4.1, 0], [.85, .85, 3.7, 0], [.75, 1.0], [.85, .85], 38],
      [22, .5, [.95, .3, 2.5, .03], [1.25, .26, 2.4, .02], [.85, .5], [1.2, .42], 42],
      [48, .95, [1.4, 1.1, 4.4, 0], [1.6, 1.0, 4.1, 0], [1.3, 1.0], [1.5, .95], 38],
      [98, .55, [1.7, .3, 2.6, -.03], [.95, .28, 2.5, -.02], [1.7, .5], [1.0, .45], 42],
      [128, .9, [.55, 1.2, 3.8, 0], [.55, 1.15, 3.4, 0], [.5, 1.1], [.5, 1.05], 36],
      [172, .7, [.9, .5, 4.3, -.05], [.4, .7, 4.7, -.03], [.4, 1.5], [.1, 1.8], 42],
      [224, .5, [-.3, 1.3, 3.3, .06], [-.7, 1.5, 4.2, .1], [-.2, 1.9], [-.7, 1.95], 42],
      [256, .7, [.7, 41.3, 5.4, 0], [.2, 41.35, 4.8, .03], [-.5, 41.4], [-.75, 41.4], 42],
      [312, .8, [.3, 41.3, 3.6, .03], [.05, 41.35, 3.0, 0], [-1.1, 41.42], [-1.2, 41.42], 40],
      [374, .8, [.5, .8, 4.2, -.04], [.4, .9, 3.9, 0], [.1, .9], [.1, 1.05], 38],
      [428, .8, [.6, .75, 3.5, -.05], [.3, .95, 3.0, 0], [.3, 1.05], [.12, 1.2], 36],
      [504, .7, [.55, 1.6, 1.7, .03], [.5, 1.6, 1.45, .02], [.2, 1.62], [.2, 1.62], 36],
      [546, .8, [.7, 1.2, 2.6, -.03], [.6, 1.25, 2.3, 0], [.3, 1.36], [.26, 1.42], 38],
    ],
    /* the way it is played when the drawings are here (img/reels/gus-g.reel, out of one film, two and a half ticks to every picture of it, so that his song stays where it was laid on the film: the drop is his foot on the ball).
       One free kick over still water. Whoever it is goes with the ball, through one office, through another, through the front of the bank and into the gold, and he walks out, puts his foot on it and the door shuts behind him */
    drawn: {
      len: 1140, place: 'gus', mid: .5, calm: 0, vr: null,
      part: 'g', holes: {}, stand: {
        wait: { from: 't', pose: 'idle', feet: 1, size: 1, flip: 1, wash: 'rgba(20,34,70,.3)' }, belly: { pose: 'fold', size: 470, turn: [-.15, -.6], flip: 1, wash: 'rgba(20,34,70,.22)' }, office: { pose: 'fold', size: 330, y: .05, turn: [-.6, -.6], flip: 1, wash: 'rgba(20,34,70,.22)' }, flight: { pose: 'fold', size: 470, y: .05, turn: [-.6, -.6], flip: 1, wash: 'rgba(20,34,70,.22)' }, out: { pose: 'fold', size: 470, y: .05, turn: [-.6, -.8], flip: 1, wash: 'rgba(20,34,70,.22)' },
        wall: { pose: 'hit', size: 1, y: .1, wash: 'rgba(20,34,70,.25)' }, vault: { pose: 'fly', pick: [.99, .99], size: 292, y: 0, turn: [-.08, -.08], wash: 'rgba(120,80,10,.22)' } },
      reel: { to: 942, cuts: [
        ['pond', 84, {}], ['face', 58, {}], ['run', 116, { quake: [[0, 0], [.58, 0], [.6, .08], [1, .02]] }], ['eye', 82, { look: [[0, 1, .5, .5], [1, 1.18, .52, .5]] }], ['wait', 10, { time: [[0, 0], [1, 1]] }],
        ['belly', 62, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .1], [.4, .02], [1, .02]], lines: [[0, .8], [.5, .15], [1, .5]] }], ['office', 93, { time: [[0, 0], [1, 1]], quake: [[0, .01], [.09, .07], [.2, .02], [.72, .02], [.76, .08], [1, .02]] }], ['flight', 37, { time: [[0, 0], [1, 1]], quake: [[0, .02], [1, .03]], lines: [[0, .2], [1, .6]] }],
        ['out', 70, { from: .08, time: [[0, 0], [1, 1]], quake: [[0, .08], [.3, .03], [1, .02]] }], ['wall', 60, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .11], [.4, .03], [.65, .09], [1, .02]] }], ['vault', 63, { time: [[0, 0], [1, 1]], quake: [[0, .07], [.4, .01], [1, 0]] }], ['ball', 207, { time: [[0, 0], [1, 1]], quake: [[0, 0], [.73, 0], [.745, .03], [.86, 0]] }],
      ].map(([shot, ticks, o]) => ({ part: 'g', by: 0, shot, for: ticks, push: .02, ...o })) },
      face: { a: [[0, 1]], v: [[0, 1]] },
      a: [[0, 'idle', 0, .8], [1000, 'roar', 0, .7]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, -.1, 0], [1140, -.1, 0]], vx: [[0, 1.5, 40], [1140, 1.5, 40]],
      ev: [[6, 'breath'], [96, 'breath'], [152, 'step', 0], [170, 'step', 0], [190, 'step', 0], [210, 'kick', 0, 1.2], [211, 'gust', 0, 1], [244, 'swoosh', 0], [262, 'deep', 'suck', 1], [340, 'whip', .4], [350, 'crash', 1, 1], [376, 'swoosh', 2], [406, 'swoosh', 3], [420, 'crash', 1, 1], [482, 'crash', 1, 1], [506, 'swoosh', 2], [546, 'crash', 1, 1], [612, 'doom', 1, 1], [614, 'crash', 1, 1], [650, 'crash', 1, 1], [672, 'coins', 0], [676, 'coins', 0], [700, 'tap', 0], [742, 'tap', 0], [772, 'step', 0], [818, 'step', 0], [866, 'step', 0], [888, 'iron', 0], [902, 'tap', .3], [912, 'chain', 0], [930, 'clap', 0], [950, 'cheer', 0], [1006, 'roar']],
      shots: [
        [0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
        [942, .9, [.5, .55, 3.9, .02], [.4, .8, 3.4, 0], [.1, .95], [.05, 1.05], 38],
      ],
      song: { beats: [[0, 0], [1140, 19]] },
    },
  },
};
