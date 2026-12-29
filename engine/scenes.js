/* What is cut together when a special lands, and how long it takes. The rules need the length (sim.js), the pictures the rest (reel.js), so nothing in here touches the page.
   LEAD: how many ticks they stand frozen with the blow on its way before the first cut. It also gives a friend's line time to say that it really landed */
export const LEAD = 6;
/* he doesn't punch, he shoots: the ball fills the screen and the next thing is the other one flying, with no fist in between */
const BALL = new Set(['gus']);
/* how much closer the crater starts, for those who were drawn small in it */
const PULL = { yas: .9, ahmz: .7 };
/* a few that need their own part of the clip or their own speed: his head out of the picture, or the same punch thrown twice */
const OWN = { 'yas sky': { from: .2, rate: .8, cx: .38 }, 'yas car': { from: .17 }, 'yas fist': { rate: 1.15 }, 'ahmz sky': { from: .16, rate: 1.5 } };
/* w: whoever is doing it, v: whoever it is done to, n: which one of his in this round, so two running never look the same.
   It picks up where the fight left off, with the blow about to land, and ends with the other one on the floor, which is how the fight goes on */
export const story = (w, v, n, tint) => (n % 2 ? [
  ['a', 'fist', 30, { rate: 1.8, push: .3 }], ['v', 'hit', 28, { rate: 1.6, push: .12 }], ['v', 'sky', 38, { rate: 1.7, spin: .9 }], ['v', 'car', 58, { rate: 1.3 }],
] : [
  ['a', 'fist', 30, { rate: 1.8, push: .3 }], ['v', 'hit', 28, { rate: 1.6, push: .12 }], ['v', 'sky', 40, { rate: 1.7, spin: .9 }], ['a', 'dive', 34, { rate: 1.45, push: .2 }], ['v', 'crater', 60, { rate: 1.3, push: 0, pull: PULL[v] ?? .25, spin: .16 }],
]).flatMap((c, i, L) => !BALL.has(w) ? [c] : c[1] === 'hit' ? [] : c[1] === 'fist' ? [[c[0], c[1], 40, { ...c[3], rate: 1.75, push: .1, burst: 1.3 }]] : L[i - 1]?.[1] === 'hit' ? [[c[0], c[1], c[2], { ...c[3], struck: 1, from: .16 }]] : [c]).map(([part, shot, ticks, o]) => ({ id: part === 'a' ? w : v, part, shot, for: ticks, tint: part === 'v' ? tint : null, by1: w, ...o, ...OWN[`${part === 'a' ? w : v} ${shot}`] }));
/* what they were slammed into last, so the fight can go on from there: a car (every other time) or the ground */
export const into = n => n % 2 ? 'car' : 'ground';
export const long = (w, v, n) => LEAD + story(w, v, n).reduce((a, c) => a + c.for, 0);
