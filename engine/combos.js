/* What leads to what. A string is written as it is pressed: L punch, H kick, with f (towards him) or d (down) in front of it.
   Each line: the string so far, then the move its last press gives, and what is different about it here:
   end   what it does to him: launch (up in the air, where he can be hit again), floor, push, pull, stun
   at    where it lands: hi, mid, low or over      x  how much of its usual damage      rate  how fast
   from  which picture it starts from, when there is no need to wind up      name  the last blow of a named combo
   far   he travels with it      auto  if it lands the next punch comes by itself      same  the same as one that is on the list already */
import { of } from './cast.js';
const BASE = {
  'L L': ['cross'], 'L L L': ['jab', { rate: 1.1, x: .8 }], 'L H': ['kick'], 'L L H': ['kick'], 'L dH': ['sweep'], 'L L dH': ['sweep'], 'L fH': ['lunge'], 'L L fH': ['lunge'],
  'L dL': ['low'], 'dL L': ['cross'], 'dL dL': ['low', { x: .7 }], 'dL H': ['kick'], 'dL dH': ['sweep'], 'fL H': ['kick'], 'fL dH': ['sweep'],
};
/* everybody's own strings, on top of those: combos in world/fighters */
const OWN = of('combos'), BORN = { ...OWN };
/* a move nobody has drawn for him yet: the nearest he has */
export const LIKE = { sweep: 'kick', low: 'cross', lunge: 'kick', hook: 'cross', over: 'kick', spin: 'kick', elbow: 'cross', knee: 'kick', palm: 'cross', shove: 'kick', rise: 'kick', scoop: 'cross', push: 'kick', whip: 'kick', long: 'cross', teep: 'kick', round: 'kick', mid: 'kick', high: 'kick', axe: 'kick', charge: 'kick', upper: 'kick', hammer: 'kick', spear: 'cross', slash: 'cross', flash: 'kick', slam: 'kick', burst: 'kick', heel: 'kick', heli: 'kick', heli2: 'kick', flick: 'jab', snap: 'cross', rip: 'jab' };
const all = Object.fromEntries(Object.keys(OWN).map(id => [id, { ...BASE, ...OWN[id] }])), plain = s => s.replace(/f/g, '');
/* str: the string so far. pre: which way he is pressing. b: the button. Returns the next blow, or nothing.
   Holding towards him all the way through is forgiven: if there is nothing with the direction in it, the same string without it will do */
export function route(id, str, pre, b, M) {
  const T = all[id] || BASE, ks = [str + ' ' + pre + b, str + ' ' + b, plain(str) + ' ' + pre + b, plain(str) + ' ' + b].filter(k => T[k]); if (!ks.length) return null;
  /* the stick may be held towards him all along, so one press can mean two things: the one with a name first, then one that leads to a name */
  const str1 = ks.find(k => T[k][1]?.name) || pre === 'f' && ks.find(k => ways(id, k).some(w => T[k + ' ' + w][1]?.name)) || ks[0]; let [mv, mod] = T[str1]; if (!M[mv]) mv = LIKE[mv]; return { mv, mod, str: str1 };
}
/* what could come next, for the computer */
let next = {}; export const ways = (id, str) => next[id + str] ||= Object.keys(all[id] || BASE).filter(k => k.startsWith(str + ' ') && k.lastIndexOf(' ') === str.length).map(k => k.slice(str.length + 1));
/* which blow a string ends on, for whoever wants to show it */
export const blow = (id, str) => { const T = all[id] || BASE; return (T[str] || T[plain(str)])?.[0]; };
/* the ones he has learnt on top of his own, all of them at once, or null for none (rating.js). steps: the blows on the way there, where he has nothing yet */
export function learnt(id, extra, steps = {}) {
  OWN[id] = { ...BORN[id] }; if (extra) for (const k of Object.keys(extra)) { const p = k.split(' '); for (let n = 2; n < p.length; n++) { const q = p.slice(0, n).join(' '); if (!OWN[id][q] && !BASE[q] && steps[q]) OWN[id][q] = steps[q]; } OWN[id][k] = extra[k]; }
  all[id] = { ...BASE, ...OWN[id] }; next = {};
}
/* the named ones, for the list on the pause screen */
/* born: only the ones he always had. [name, presses, the last move, what it does to them] */
export const named = (id, born) => Object.entries((born ? BORN : OWN)[id] || {}).filter(([, v]) => v[1]?.name && !v[1].same).map(([k, v]) => [v[1].name, k.split(' '), v[0], v[1].end]);
/* is this string on its way to a name */
export const leads = (id, str) => Object.entries(OWN[id] || {}).some(([k, v]) => v[1]?.name && k.startsWith(str + ' '));
