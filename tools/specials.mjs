/* Every special against everybody, and the code that sets off the ending. node tools/specials.mjs */
import { readFileSync } from 'node:fs'; import { Sim, Brain, NONE, NAMES, LONG, MIGHT } from '../engine/sim.js'; import { CODE, SPECIAL, due } from '../engine/specials.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = []; let n = 0; const must = (ok, what) => { n++; if (!ok) bad.push(what); };
const start = (a, b, gap, side) => { const s = new Sim(art, 1, side ? [b, a] : [a, b]), f = s.f[side ? 1 : 0]; s.t = 131; s.phase = 'fight'; s.f[0].x = -gap / 2; s.f[1].x = gap / 2; f.pw = 100; return { s, f, g: s.foe(f) }; };
const play = ({ s, f, g }, T, one, two) => { const heard = []; for (let t = 0; t < T; t++) { const u = [NONE(), NONE()]; Object.assign(u[f.i], one?.(t)); Object.assign(u[g.i], two?.(t)); s.step(u); heard.push(...s.ev.map(e => ({ ...e, t }))); s.ev = []; } return heard; };
const hurts = {};
for (const a of ids) for (const b of ids) {
  if (a === b) continue; const full = SPECIAL[a].by.length;
  for (const side of [0, 1]) for (const gap of [1, 1.9]) {
    const who = `${a} on ${b}, ${gap} apart, side ${side}: `, G = start(a, b, gap, side), go = t => t === 3 ? { S: 1, x: G.f.d } : {}, H = play(G, 420, go), hits = H.filter(e => e.k === 'hit' || e.k === 'slam').length, hurt = (100 - G.g.hp) / LONG.HURT / (MIGHT[a] || 1);     // as the moves say it, whatever LONG and might make of it
    must(H.some(e => e.k === 'special'), who + 'it must start'); must(hits >= full, who + `all of it must land (${hits} of ${full})`); must(G.f.mv === 'idle' && !G.f.sp, who + 'and be over: ' + G.f.mv); must(hurt > 17 && hurt < 34, who + 'hurt ' + hurt.toFixed(1)); must(G.f.pw < 45, who + 'the meter is spent ' + G.f.pw); (hurts[a] ||= []).push([hurt, H.findLast(e => e.k === 'hit' || e.k === 'slam')?.t]);
    const L = start(a, b, gap, side); L.g.hp = 8; play(L, 420, go); must(L.g.hp >= 1 && L.s.phase === 'fight', who + 'it must not end the round');
    const B = start(a, b, gap, side), I = play(B, 420, go, () => ({ block: 1 })); must(B.g.hp > 80, who + `a guard must stop it (${B.g.hp.toFixed(1)})`); must(B.f.mv === 'idle', who + 'blocked, and back on his feet');
  }
  for (const [what, errs, how, off = 0] of [['clean', 0, 'fin'], ['pressed early', 0, 'fin', -12], ['pressed late', 0, 'fin', 15], ['two wrong', 2, 'fin'], ['three wrong', 3, 'fumbled'], ['hammered', 8, 'fumbled'], ['nothing', 9, 'missed']]) {
    const G = start(a, b, 1, 0); G.s.fin = [true, true]; G.g.hp = 1; G.s.phase = 'fight'; G.s.almost(G.f, G.g); G.s.ev = []; const C = CODE[a], H = play(G, 900, () => { const s = G.s; if (s.phase !== 'finish' || s.called || errs === 9) return {}; if (errs === 8) return { [C[s.note]]: 1 }; if (s.pt + 1 !== due(s) + off) return {}; const k = C[s.note]; return { [s.bad < errs ? (k === 'L' ? 'H' : 'L') : k]: 1 }; });
    must(how === 'fin' ? H.some(e => e.k === 'fin') : H.some(e => e.k === 'over' && e.how === how), `${a}, code ${what}: ${H.map(e => e.k + (e.how || e.why || '')).join(' ')}`);
  }
}
if (process.argv[2]) for (const a in hurts) console.log(a.padEnd(9), 'takes', (hurts[a].reduce((x, y) => x + y[0], 0) / hurts[a].length).toFixed(1), ' last blow at', (hurts[a].reduce((x, y) => x + y[1], 0) / hurts[a].length / 60).toFixed(2), 's');
console.log(`${n} checks, ${bad.length} failed`); for (const b of bad.slice(0, +process.argv[2] || 30)) console.log('  ' + b); console.log(bad.length ? 'FAIL' : 'PASS'); process.exit(bad.length ? 1 : 0);
