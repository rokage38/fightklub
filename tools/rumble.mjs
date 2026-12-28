/* Plays Royal Rumbles with the computer in every pair of shoes: node tools/rumble.mjs [how many]. Everything in rumble.js has to hold: nobody stuck, nobody lost, one winner. Says how long they last and who wins. */
import { readFileSync } from 'node:fs';
import { Rumble, Rumbler, MOST, BACK, FRONT } from '../engine/rumble.js';
import { EDGE, NAMES } from '../engine/sim.js';
const N = +process.argv[2] || 60, IDS = Object.keys(NAMES).filter(id => id !== 'mo'), art = {}; for (const id of IDS) art[id] = JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)));
let bad = 0, checks = 0; const ok = (v, t) => { checks++; if (!v && bad++ < 20) console.log('FAILED', t); }, wins = {}, first = [0, 0, 0, 0], T = [], how = {}, rest = [];
for (let n = 0; n < N; n++) for (const size of [4, 9, 8]) {
  const line = []; for (let k = 0; k < size; k++) line.push(IDS.filter(q => !line.includes(q))[(n * 7 + k * 5) % (IDS.length - k)]); const s = new Rumble(art, n * 97 + size, line, size === 8 ? { start: 8 } : {}), B = line.map((_, i) => new Rumbler(i, .45)), last = {}; let gone = 0, most = 0, t = 0; const still = {};
  for (; t < 60 * 60 * 8 && s.phase !== 'over'; t++) {
    s.step(s.f.map((f, i) => B[i].think(s))); most = Math.max(most, s.left().length); for (const e of s.ev) { how[e.k] = (how[e.k] || 0) + 1; if (e.k === 'out') gone++; } s.ev = [];
    for (const f of s.men()) { ok(Number.isFinite(f.x + f.up + f.z + f.hp + f.p) && f.hp > 0 && f.hp <= 100, `${f.id} numbers ${f.mv} ${[f.x, f.up, f.z, f.hp, f.p]}`); if (!f.out && !f.enter && !f.grip && !f.hang) ok(Math.abs(f.x) <= EDGE + 1e-9 && f.z >= BACK && f.z <= FRONT, `${f.id} left the floor ${f.x} ${f.z}`); if (!f.out && !f.enter && s.t > 1 && s.phase === 'fight' && last[f.i] !== undefined && !f.grip && !f.hang) ok(Math.abs(f.x - last[f.i]) < .55, `${f.id} jumped ${(f.x - last[f.i]).toFixed(2)} ${f.mv}`); last[f.i] = f.grip || f.hang ? undefined : f.x; const k = f.mv + ':' + (f.p | 0); still[f.i] = still[f.i]?.[0] === k ? [k, still[f.i][1] + 1] : [k, 0]; ok(still[f.i][1] < 900, `${f.id} stuck in ${k}`); }
  }
  ok(s.phase === 'over', `${line} never ended`); ok(gone === size - 1, `${gone} out of ${size}`); ok(most <= MOST, most + ' at once'); if (s.phase === 'over') { wins[s.f[s.win].id] = (wins[s.f[s.win].id] || 0) + 1; if (size === 4) { first[s.win]++; T.push(t / 60); } else rest.push(t / 60); }
}
/* turning to whoever you walk towards, and what happens on the rail */
{
  const none = () => ({ x: 0, y: 0, block: 0, L: 0, H: 0, G: 0, S: 0, X: 0 }), set = (x, seed = 5) => { const s = new Rumble(art, seed, ['ro', 'pun', 'gus', 'yas'], { start: 3, people: [0] }); s.phase = 'fight'; s.t = 200; s.bell = 1e9; s.f.forEach((f, i) => { f.x = x[i]; f.z = 0; }); return s; }, run = (s, n, u) => { const ev = []; for (let t = 0; t < n; t++) { s.step(s.f.map((_, i) => ({ ...none(), ...u(i, t) }))); ev.push(...s.ev.map(e => e.k)); s.ev = []; } return ev; };
  for (const w of [1, -1]) { const s = set([0, -1.6 * w, 1.6 * w]); s.f[0].at = 1; run(s, 40, () => ({})); ok(s.f[0].at === 1, 'changed his mind with nothing pressed'); run(s, 25, i => i ? {} : { x: w }); ok(s.f[0].at === 2 && s.f[0].d === w, `didn't turn to the one he walked towards (${s.f[0].at})`); run(s, 25, i => i ? {} : { x: -w }); ok(s.f[0].at === 1, 'didn\'t turn back'); }
  { const s = set([3.7, 0, -3]); s.f[0].hp = 15; s.f[0].from = 1; s.tips(s.f[0], 1); ok(s.f[0].hang === 1 && !s.f[0].out, 'didn\'t catch hold'); const ev = run(s, 260, (i, t) => i ? { x: -1 } : { L: t % 9 === 0 ? 1 : 0 }); ok(ev.includes('climb') && !s.f[0].out && !s.f[0].hang && s.f[0].x < EDGE + .01 && s.f[0].hp >= 20, 'didn\'t climb back in'); }
  { const s = set([2.9, 3.7, -3]); s.f[0].at = 1; s.f[1].hp = 15; s.f[1].from = 0; s.tips(s.f[1], 1); const ev = run(s, 200, (i, t) => i ? {} : { x: Math.abs(s.f[1].x - s.f[0].x) > 1 ? 1 : 0, H: t % 24 === 23 ? 1 : 0 }); ok(ev.includes('out') && s.f[0].outs === 1, 'couldn\'t knock him off'); }
  { const s = set([3.7, 0, -3]); s.f[0].hp = 15; s.tips(s.f[0], 1); const ev = run(s, 360, () => ({})); ok(ev.includes('out'), 'his arms never went'); }
  { const s = set([3.7, 0, -3]); s.f[0].hp = 60; ok(!s.tips(s.f[0], 1), 'over the rails with plenty left'); }
}
const mid = a => a.sort((x, y) => x - y)[a.length >> 1] | 0; console.log(`four: ${mid(T)} s (${T[0] | 0} to ${T.at(-1) | 0}). nine: ${mid(rest)} s (${rest[0] | 0} to ${rest.at(-1) | 0})\nwins by when they came in: ${first}\nwins:`, wins, '\n', how); console.log(`${checks} checks, ${bad} failed\n${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
