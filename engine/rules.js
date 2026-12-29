/* What whoever opens a Rumble can change about it. base is how it is without touching anything. The host's choice goes to everybody with the line-up (party.js), and rumble.js plays by it */
import { PLACES } from '../world/world.js';
export const RULES = [
  { k: 'mode', name: 'GAME', base: 'rumble', of: [['rumble', 'ROYAL RUMBLE'], ['king', 'KING OF THE STREET']] },
  { k: 'lives', name: 'LIVES', base: 1, of: [[1, '1'], [2, '2'], [3, '3']], not: 'king' },
  { k: 'teams', name: 'TEAMS', base: '', of: [['', 'NO TEAMS'], ['two', 'TWO SIDES'], ['pairs', 'PAIRS']], not: 'king' },
  { k: 'mins', name: 'TIME LIMIT', base: 0, of: [[0, 'NONE'], [2, '2 MIN'], [3, '3 MIN'], [5, '5 MIN']], not: 'king' },
  { k: 'wins', name: 'WINS NEEDED', base: 3, of: [[2, '2'], [3, '3'], [5, '5']], only: 'king' },
  { k: 'place', name: 'STREET', base: 'here', of: [...PLACES.map(p => [p.id, p.name]), ['any', 'SURPRISE US']] },
  { k: 'cpu', name: 'COMPUTER FIGHTERS', base: 8, of: [[8, 'FILL TO 8'], [4, 'FILL TO 4'], [0, 'ONLY US']] },
  { k: 'lvl', name: 'HOW GOOD THEY ARE', base: 'normal', of: [['easy', 'EASY'], ['normal', 'NORMAL'], ['hard', 'HARD']] },
  { k: 'boost', name: 'RATINGS MAKE YOU STRONGER', base: 1, of: [[1, 'YES'], [0, 'NO']] },
  { k: 'junk', name: 'THROW THINGS IN WHEN YOU\'RE OUT', base: 1, of: [[1, 'YES'], [0, 'NO']] },
];
/* only what is on the list ever gets through, whatever a phone has kept or somebody sends */
export const tidy = (r = {}) => Object.fromEntries(RULES.map(q => [q.k, q.of.some(([v]) => v === r?.[q.k]) ? r[q.k] : q.base]));
/* in one line, for everybody waiting: only what is different */
export function line(r) {
  const word = k => RULES.find(q => q.k === k).of.find(([v]) => v === r[k])?.[1], out = []; if (r.mode === 'king') out.push('KING OF THE STREET', `FIRST TO ${r.wins}`, 'WINNER STAYS ON'); else { if (r.lives > 1) out.push(`${r.lives} LIVES`); if (r.teams) out.push(word('teams')); if (r.mins) out.push(`${r.mins} MINUTES`); } if (r.place === 'any') out.push('ANY STREET'); if (r.cpu !== (r.mode === 'king' ? 0 : 8)) out.push(r.cpu ? `FILLED TO ${r.cpu}` : 'NO COMPUTER FIGHTERS'); if (!r.junk) out.push('NOTHING THROWN IN'); if (!r.boost) out.push('RATINGS DON\'T COUNT'); return out.join(' \u00b7 ');
}
/* how many the computer plays, when so many people are in: enough to fill it, and never nobody to fight */
export const fillTo = (r, people) => Math.max(0, r.cpu - people, 2 - people);
/* which team each of them is on. xs: where the people stood in the street, left or right of the middle, in the order they are in the line. n: how many there are in all */
export function sides(teams, xs, n) {
  if (teams === 'pairs') return Array.from({ length: n }, (_, i) => i >> 1); if (teams !== 'two') return null; const t = xs.map(x => x < 0 ? 0 : 1), count = k => t.filter(q => q === k).length; while (t.length < n) t.push(count(0) <= count(1) ? 0 : 1);
  /* everybody on the same side and nobody to stand against them: every other one goes over */
  if (!count(0) || !count(1)) return t.map((_, i) => i % 2); return t;
}
export const TEAMS = [['BLUES', '#3b82ff'], ['REDS', '#ff4456'], ['GREENS', '#35d873'], ['GOLDS', '#ffc52e']];
