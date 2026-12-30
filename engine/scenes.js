/* What is cut together when a special lands, and how long it takes. The rules need the length (sim.js), the pictures the rest (reel.js), so nothing in here touches the page.
   LEAD: how many ticks they stand frozen with the blow on its way before the first cut. It also gives a friend's line time to say that it really landed */
export const LEAD = 6;
/* he doesn't punch, he shoots: the ball fills the screen and the next thing is the other one flying, with no fist in between */
const BALL = new Set(['gus']);
/* how much closer the crater starts, for those who were drawn small in it */
const PULL = { yas: .9, ahmz: .7 };
/* a few that need their own part of the clip or their own speed: his head out of the picture, or a car standing there with nothing happening to it */
const OWN = { 'yas sky': { from: .2, rate: .8, cx: .38 }, 'yas car': { from: .17 }, 'aram car': { from: .24, rate: 1.1 }, 'scribz car': { from: .12, rate: 1.2 }, 'ahmz sky': { from: .16, rate: 1.5 } };
/* the punch, from where the arm starts to come round to where it is all the way out, and no further: the rest of the clip only hangs there, and Yas throws it twice. In the fight he has already wound up for it, so he doesn't do it again */
const ARM = { ro: [.1, .37], pun: [.25, .55], yas: [.1, .35], aram: [.2, .48], bk: [.11, .45], hass: [.32, .63], ahmz: [.12, .53], scribz: [.38, .85] };
/* w: whoever is doing it, v: whoever it is done to, n: which one of his in this round, so two running never look the same.
   It picks up where the fight left off, with the blow about to land, and ends with the other one on the floor, which is how the fight goes on */
/* Mo's is a film from end to end (tools/stand.py puts the other one into it): the van pulls up, somebody goes in through the side door, and gets out at the airport. The second one in a round starts at the airport */
const RUN = {
  street: [40, { rate: 1.1, push: .02, stand: { from: 't', pose: 'idle', size: 1.02, feet: 1 } }], yank: [22, { rate: 1.05, push: .06, stand: { pose: 'hit', size: 1.1, pick: [.2, 1], turn: [0, -.5] } }], bash: [44, { rate: 1.3, push: .1 }],
  runway: [20, { rate: 1.5, push: .08 }], kick: [28, { rate: .8, push: .04, stand: { pose: 'fold', size: 1.05, pick: [.2, 1], turn: [0, -.7] } }], land: [32, { rate: 1, push: 0, struck: 1, stand: { pose: 'lie', size: .82, turn: [.2, 0], x: -.3, y: -.08 }, look: [[0, 1, .68, .62], [1, 1, .72, .66]] }], win: [40, { rate: 1.45, from: .06, heard: 'time', look: [[0, 1, .5, .72], [1, 1.04, .5, .72]] }],
};
const drive = (v, n) => (n % 2 ? ['street', 'yank', 'bash', 'runway', 'kick', 'land', 'win'] : ['bash', 'runway', 'kick', 'land', 'win']).map(k => ({ id: 'mo', part: 'a', shot: k, for: RUN[k][0], tint: null, by1: 'mo', foe: v, ...RUN[k][1] }));
export const story = (w, v, n, tint) => w === 'mo' ? drive(v, n) : !FILMED.has(v) ? alone(w, n) : (n % 2 ? [
  ['v', 'hit', 26, { rate: 1.6, push: .12 }], ['v', 'sky', 38, { rate: 1.7, spin: .9 }], ['v', 'car', 58, { rate: 1.3 }],
] : [
  ['v', 'hit', 26, { rate: 1.6, push: .12 }], ['v', 'sky', 40, { rate: 1.7, spin: .9 }], ['a', 'dive', 34, { rate: 1.45, push: .2 }], ['v', 'crater', 56, { rate: 1.3, push: 0, pull: PULL[v] ?? .25, spin: .16 }],
]).flatMap(c => !BALL.has(w) ? [c] : c[1] === 'hit' ? [] : c[1] === 'sky' ? [[c[0], c[1], c[2], { ...c[3], struck: 1, from: .16 }]] : [c]).reduce((L, c) => L.concat([c]), [BALL.has(w) ? ['a', 'fist', 40, { rate: 1.75, push: .1, burst: 1.3, heard: 'ball' }] : ['a', 'fist', 20, { from: ARM[w]?.[0] || 0, to: ARM[w]?.[1] || .5, time: [[0, 0], [1, 1]], push: .16, burst: .5 }]]).map(([part, shot, ticks, o]) => ({ id: part === 'a' ? w : v, part, shot, for: ticks, tint: part === 'v' ? tint : null, by1: w, ...o, ...OWN[`${part === 'a' ? w : v} ${shot}`] }));
/* what they were slammed into last, so the fight can go on from there: a car (every other time) or the ground */
export const into = (n, w) => w !== 'mo' && n % 2 ? 'car' : 'ground';
/* against somebody who has never been filmed being hit (no part v) it is all the one who is doing it: he comes at you, hits you and lands on you */
const ALONE = [[['rush', 34, { rate: 1.3 }], ['fist', 26], ['dive', 36, { rate: 1.1, push: .2 }], ['stomp', 46, { rate: 1, struck: 1 }]], [['fist', 22], ['stomp', 40, { rate: 1.1, struck: 1 }], ['rush', 32, { rate: 1.4 }], ['dive', 40, { rate: .95, push: .3, burst: .5 }]]];
const alone = (w, n) => ALONE[n % 2].map(([shot, ticks, o]) => ({ id: w, part: 'a', shot, for: ticks, tint: null, by1: w, ...shot === 'fist' ? swing(w) : null, ...o })), swing = w => BALL.has(w) ? { rate: 1.75, push: .1, burst: 1.3, heard: 'ball' } : { from: ARM[w]?.[0] || 0, to: ARM[w]?.[1] || .5, time: [[0, 0], [1, 1]], push: .16, burst: .5 };
/* the same for an ending: a cut c of the other one that doesn't exist, and what whoever is doing it does in its place, for exactly as long, so it stays on the song. k: which one it is, so two running are not the same */
const PLACE = { hit: ['fist', 'stomp', 'rush'], sky: ['dive'], car: ['stomp'], crater: ['stomp'], rush: ['rush'], fist: ['fist'], nose: ['nose'] }, MOS = { hit: 'bash', sky: 'kick', car: 'bash', crater: 'land', rush: 'runway', fist: 'bash', nose: 'nose' };
export const instead = (c, w, k) => {
  const shot = w === 'mo' ? MOS[c.shot] : PLACE[c.shot]?.[k % PLACE[c.shot].length], { look, from, to, rate, flip, stand, fill, spin, ...o } = c, hard = ['hit', 'car', 'crater'].includes(c.shot); if (!shot || !FILMED.has(w)) return c;
  return { ...o, id: w, by: 0, part: shot === 'nose' ? 'n' : 'a', shot, tint: null, ...hard ? { struck: 1 } : null, ...shot === 'fist' && !BALL.has(w) ? { from: ARM[w]?.[0] || 0, to: ARM[w]?.[1] || .5 } : null, ...w === 'mo' && RUN[shot]?.stand ? { stand: RUN[shot].stand } : null, time: c.shot === 'hit' ? [[0, .15], [.45, 1]] : [[0, 0], [1, 1]] };
};
/* who has been filmed landing a special and being hit by one (parts a and v). It takes only the one who does it: his films do without the other one (above). A special of somebody who isn't on the list stays in the fight, blow by blow, instead of standing still for pictures that don't exist. It is a list, not a look at what has arrived, because two devices in one fight have to agree. tools/films.mjs checks it against the files */
export const FILMED = new Set(['ro', 'pun', 'gus', 'yas', 'aram', 'bk', 'hass', 'ahmz', 'scribz', 'mo']);
export const shot = w => FILMED.has(w);
export const long = (w, v, n) => LEAD + story(w, v, n).reduce((a, c) => a + c.for, 0);
