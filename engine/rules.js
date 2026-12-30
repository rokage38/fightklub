/* What whoever opens a Rumble can change about it. base is how it is without touching anything. The host's choice goes to everybody with the line-up (party.js), and rumble.js plays by it */
import { PLACES } from '../world/world.js';
export const RULES = [
  { k: 'mode', name: 'GAME', base: 'rumble', of: [['rumble', 'ROYAL RUMBLE'], ['king', 'KING OF THE STREET'], ['tag', 'TAG TEAMS'], ['cup', 'TOURNAMENT']] },
  { k: 'lives', name: 'LIVES', base: 1, of: [[1, '1'], [2, '2'], [3, '3']], in: ['rumble'] },
  { k: 'teams', name: 'TEAMS', say: 'Two sides: stand left or right in the street before it starts', base: '', of: [['', 'NONE'], ['two', 'TWO SIDES'], ['pairs', 'PAIRS']], in: ['rumble'] },
  { k: 'mins', name: 'TIME LIMIT', say: 'After that, one good hit puts you out', base: 0, of: [[0, 'NONE'], [2, '2 MIN'], [3, '3 MIN'], [5, '5 MIN']], in: ['rumble', 'tag'] },
  { k: 'wins', name: 'WINS NEEDED', base: 3, of: [[2, '2'], [3, '3'], [5, '5']], in: ['king'] },
  { k: 'heal', name: 'HEALTH BACK WHILE WAITING', base: 1, of: [[0, 'NONE'], [1, 'SOME'], [2, 'A LOT']], in: ['tag'] },
  { k: 'place', name: 'STREET', base: 'here', of: [...PLACES.map(p => [p.id, p.name]), ['any', 'SURPRISE US']] },
  { k: 'cpu', name: 'COMPUTER FIGHTERS', base: 8, of: [[8, 'FILL TO 8'], [4, 'FILL TO 4'], [0, 'ONLY US']], in: ['rumble', 'king'] },
  { k: 'lvl', name: 'HOW GOOD THE COMPUTER IS', base: 'normal', of: [['easy', 'EASY'], ['normal', 'NORMAL'], ['hard', 'HARD']] },
  { k: 'boost', name: 'RATINGS MAKE YOU STRONGER', base: 1, of: [[1, 'YES'], [0, 'NO']] },
  { k: 'junk', name: 'THROW THINGS IN WHEN YOU\'RE OUT', base: 1, of: [[1, 'YES'], [0, 'NO']], in: ['rumble', 'king', 'tag'] },
];
/* what there is to choose in this mode. people: how many of you there are */
export const shown = (q, r, people = 1) => (!q.in || q.in.includes(r.mode)) && !(q.k === 'lvl' && people > 1 && !fillTo(r, people));
/* only what is on the list ever gets through, whatever a phone has kept or somebody sends */
export const tidy = (r = {}) => Object.fromEntries(RULES.map(q => [q.k, q.of.some(([v]) => v === r?.[q.k]) ? r[q.k] : q.base]));
/* in one line, for everybody waiting: only what is different */
export function line(r) {
  const word = k => RULES.find(q => q.k === k).of.find(([v]) => v === r[k])?.[1], out = [];
  if (r.mode === 'king') out.push('KING OF THE STREET', `FIRST TO ${r.wins}`, 'WINNER STAYS ON'); else if (r.mode === 'tag') out.push('TAG TEAMS', 'STAND ON THE SIDE YOU WANT'); else if (r.mode === 'cup') out.push('TOURNAMENT', 'LOSE AND YOU\'RE OUT'); else { if (r.lives > 1) out.push(`${r.lives} LIVES`); if (r.teams) out.push(word('teams')); }
  if ((r.mode === 'rumble' || r.mode === 'tag') && r.mins !== fresh(r.mode).mins) out.push(r.mins ? `${r.mins} MINUTES` : 'NO TIME LIMIT'); if (r.mode === 'tag' && r.heal !== 1) out.push(r.heal ? 'LOTS OF HEALTH BACK' : 'NO HEALTH BACK'); if (r.place === 'any') out.push('ANY STREET'); if (r.mode === 'king' || r.mode === 'rumble') { if (r.cpu !== (r.mode === 'king' ? 0 : 8)) out.push(r.cpu ? `FILLED TO ${r.cpu}` : 'NO COMPUTER FIGHTERS'); } if (!r.junk && r.mode !== 'cup') out.push('NOTHING THROWN IN'); if (!r.boost) out.push('RATINGS DON\'T COUNT'); return out.join(' \u00b7 ');
}
/* how many the computer plays, when so many people are in: enough to fill it, and never nobody to fight. Tag teams come out even, and a tournament is always four or eight */
export const fillTo = (r, people) => r.mode === 'tag' ? Math.max(4, people + people % 2) - people : r.mode === 'cup' ? (people > 4 ? 8 : 4) - people : Math.max(0, r.cpu - people, 2 - people);
/* everything as it comes for this mode. A line of eight takes for ever to get through, so King starts with only the people, and with everybody swapping and getting better tag teams need an end to it */
export const fresh = (mode, people = 1) => { const r = tidy({ mode }); if (r.mode === 'king') r.cpu = people > 1 ? 0 : 4; if (r.mode === 'tag') r.mins = 5; return r; };
/* which team each of them is on. xs: where the people stood in the street, left or right of the middle, in the order they are in the line. n: how many there are in all */
export function sides(teams, xs, n) {
  if (teams === 'pairs') return Array.from({ length: n }, (_, i) => i >> 1); if (teams !== 'two') return null; const t = xs.map(x => x < 0 ? 0 : 1), count = k => t.filter(q => q === k).length; while (t.length < n) t.push(count(0) <= count(1) ? 0 : 1);
  /* everybody on the same side and nobody to stand against them: every other one goes over */
  if (!count(0) || !count(1)) return t.map((_, i) => i % 2); return t;
}
/* the same for whichever way it is played. Tag teams come out level, or one apart: whoever got to the full side last goes over */
export const split = (r, xs, n) => { if (r.mode === 'king' || r.mode === 'cup') return null; if (r.mode !== 'tag') return sides(r.teams, xs, n); const t = sides('two', xs, n), count = k => t.filter(q => q === k).length; for (let i = xs.length - 1; i >= 0 && Math.abs(count(0) - count(1)) > 1; i--) if (count(t[i]) > count(1 - t[i])) t[i] = 1 - t[i]; return t; };
/* do they pick a side by where they stand in the street */
export const halves = r => r.mode === 'tag' || r.mode === 'rumble' && r.teams === 'two';
/* what to know before the first one, in three lines, for the screen where you pick your fighter */
export const HOW = {
  rumble: ['Hurt them. You fight whoever you walk towards.', 'Low on health, throw or knock them into the rails and they go over.', 'They hang on. Knock them off before they climb back in.'],
  king: ['One against one. Over the rails and you\'re out.', 'The winner stays on and gets some health back.', 'The loser goes to the back of the line. First to enough wins.'],
  tag: ['One of each side fights. The others wait at their own end.', 'Hurt? Get back to your own end and swap. Whoever waits gets health back.', 'Over the rails is out for good. The last side standing wins.'],
  cup: ['Everybody goes on a bracket. Lose once and you\'re out.', 'The early fights are short, the final is full health.', 'Not fighting? Pick who wins. Right is worth a point.'],
};
export const TEAMS = [['BLUES', '#3b82ff'], ['REDS', '#ff4456'], ['GREENS', '#35d873'], ['GOLDS', '#ffc52e']];
