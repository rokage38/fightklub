/* The cards (engine/deck.js): from none to all of them with every fighter, that only what has been done in a fight counts, and that a kit gets through to the other side as it is. node tools/deck.mjs */
import { Deck, cards, NEED } from '../engine/deck.js'; import { CARDS, LEAST, MOST, Rating, skills, tidy, wear } from '../engine/rating.js'; import { FIGHTERS } from '../world/world.js'; import { STYLES } from '../world/skills.js'; import { existsSync } from 'node:fs';
let bad = 0; const no = (ok, t) => { if (!ok) { bad++; console.log('WRONG ' + t); } }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ids = FIGHTERS.filter(f => skills(f.id).combos.length).map(f => f.id); no(ids.length === FIGHTERS.filter(f => !f.hidden).length, ids.length + ' fighters'); no(CARDS === 4 + 2 + STYLES.length - 1, 'CARDS');
for (const id of ids) {
  const box = {}, D = new Deck(box), L = cards(id); no(new Set(L.map(c => c.k)).size === L.length, id + ' two under one name'); no(D.rate(id).r === LEAST, id + ' start'); no(D.due(id), id + ' first pick'); let last = LEAST, n = 0;
  for (const c of L) no(existsSync(new URL(`../art/cards/${id}-${c.mv}.webp`, import.meta.url)), `no picture ${id}-${c.mv}`);
  while (D.due(id) && n++ < 20) {
    const o = D.offer(id); no(same(o, D.offer(id)) && same(o.map(c => c.k), new Deck(box).offer(id).map(c => c.k)), id + ' other three'); no(o.length === Math.min(3, CARDS - D.won(id)), id + ' how many'); no(!D.take(id, 'zz'), 'anything goes'); const c = o[n % o.length]; no(D.take(id, c.k), 'take'); no(!D.due(id), 'twice');
    const k = D.kit(id); no(c.t === 'c' ? k.c & 1 << c.i : k[c.t] === c.i, `${id} ${c.name} not on`); no(same(tidy(JSON.parse(JSON.stringify(k))), k), 'kit'); wear([k]); wear(); D.win(id); no(!D.due(id), 'a new one before this one is his');
    no(D.did(id, c.t === 'c' ? 'p' : 'c', 'NOBODY') === null, 'something else counts'); for (let i = 1; i <= NEED[c.t]; i++) { const g = D.did(id, c.t, c.name); no(g && g.done === (i === NEED[c.t]), 'count'); if (g?.done) { no(g.now > g.was && g.was === last, 'rating'); last = g.now; } } no(!D.due(id), 'without winning'); D.win(id);
  }
  no(D.rate(id).r === MOST && n === CARDS, `${id} ends on ${D.rate(id).r} after ${n}`); no(!D.due(id), 'still owed'); no(same(tidy(D.kit(id)), D.kit(id)), 'full kit');
}
{ const box = {}, R = new Rating(box); R.add('ro', 2600); R.learn('ro', skills('ro').combos[0].name); const D = new Deck(box); no(D.of('ro').own.c0 && D.of('ro').own.p1 && !D.of('ro').own.c1, 'what he had before: ' + JSON.stringify(D.of('ro'))); no(D.won('pun') === 0, 'nobody else'); }
{ const D = new Deck({}); D.take('ro', D.offer('ro')[0].k); const was = D.of('ro').now; D.swap('ro'); no(D.due('ro') && !D.offer('ro').some(c => c.k === was) && D.offer('ro').length === 3, 'swap'); }
{ const k = tidy({ id: 'ro', d: 1, b: 60, p: 2, s: 5, c: 15 }); no(k.p + k.s + k.c === 0, 'cheated ' + JSON.stringify(k)); }
console.log(bad ? bad + ' WRONG' : 'All right'); process.exit(bad ? 1 : 0);
