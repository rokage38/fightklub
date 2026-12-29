/* Every way of setting up a Rumble (engine/rules.js), played by the computer: node tools/rules.mjs [rounds of each]. Each has to end, with the right winner, and nobody hits their own side */
import { readFileSync } from 'node:fs';
import { Rumble, Rumbler } from '../engine/rumble.js';
import { EDGE, NAMES } from '../engine/sim.js';
import { RULES, sides, fillTo } from '../engine/rules.js';
/* everybody there ever was, now that the last two are a fight of their own, and whether it is over: the ending has been set off, or it has ended without one */
const all8 = s => s.old || s.f, done = s => s.phase === 'over' || s.phase === 'fin';
const N = +process.argv[2] || 3, IDS = Object.keys(NAMES).filter(id => id !== 'mo'), art = {}; for (const id of IDS) art[id] = JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)));
const base = Object.fromEntries(RULES.map(q => [q.k, q.base])); let bad = 0, checks = 0; const ok = (v, t) => { checks++; if (!v && bad++ < 20) console.log('FAILED', t); };
const SETS = [['plain', {}, 8], ['two lives', { lives: 2 }, 8], ['three lives', { lives: 3 }, 4], ['two sides', { teams: 'two' }, 8], ['two sides, five', { teams: 'two' }, 5], ['pairs', { teams: 'pairs' }, 8], ['pairs, seven', { teams: 'pairs' }, 7], ['sides and lives', { teams: 'two', lives: 2 }, 6], ['two minutes', { mins: 2, lives: 3 }, 8], ['king, two', { mode: 'king' }, 2], ['king, four', { mode: 'king' }, 4], ['king, eight', { mode: 'king', wins: 5 }, 8], ['king, to two', { mode: 'king', wins: 2, junk: 0 }, 3]];
const only = process.argv[3]; for (const [name, set, size] of SETS) {
  if (only && !name.startsWith(only)) continue; const T = []; for (let n = 0; n < N; n++) {
    const rules = { ...base, ...set }, line = []; for (let k = 0; k < size; k++) line.push(IDS.filter(q => !line.includes(q))[(n * 7 + k * 5) % (IDS.length - k)]); const S = sides(rules.teams, [-3, 2, 1], size), s = new Rumble(art, n * 97 + size, line, { start: size, people: [], rules, sides: S }), B = line.map((_, i) => new Rumbler(i, .5)), outs = {}; let t = 0, most = 0, sudden = 0;
    for (; t < 60 * 60 * 15 && !done(s); t++) {
      s.step(all8(s).map((f, i) => B[i].think(s))); most = Math.max(most, s.left().length); for (const e of s.ev) { if (e.k === 'out') outs[e.i] = (outs[e.i] || 0) + 1; if (e.k === 'sudden') sudden++; if (e.k === 'hit' && e.by !== undefined && e.by !== e.i) ok(!s.mates(s.f[e.by], s.f[e.i]), `${name}: ${s.f[e.by].id} hit their own side`); } s.ev = [];
      for (const f of s.men()) { ok(Number.isFinite(f.x + f.up + f.z + f.hp + f.p) && (s.duel || f.hp > 0) && f.hp <= 100, `${name}: ${f.id} numbers ${f.mv}`); if (!f.out && !f.enter && !f.grip && !f.hang) ok(Math.abs(f.x) < EDGE + .9, `${name}: ${f.id} at ${f.x}`); }
    }
    ok(done(s), `${name}: never ended, ${s.left().map(f => f.id + ' ' + f.hp + ' ' + f.mv)}`); T.push(t / 60); if (!done(s)) continue; if (s.duel) outs[s.f[1 - s.win].seat] = (outs[s.f[1 - s.win].seat] || 0) + 1; const W = s.f[s.win];
    if (rules.mode === 'king') { ok(most <= 2, `${name}: ${most} at once`); ok(W.wins === rules.wins, `${name}: ${W.wins} wins`); ok(W.place === 1, 'place ' + W.place); ok(s.f.length === size || s.f.reduce((a, f) => a + f.wins, 0) < size, name + ': somebody never got a turn'); }
    else { const seat = f => f.seat ?? f.i; for (const f of all8(s)) ok((outs[seat(f)] || 0) <= rules.lives, `${name}: ${f.id} went out ${outs[seat(f)]} times`); if (!sudden) for (const f of all8(s)) if (S ? f.team !== W.team : f !== W) ok(outs[seat(f)] === rules.lives, `${name}: ${f.id} still had a life`); if (rules.mins) ok(t < (rules.mins * 60 + 260) * 60, `${name}: went on for ${t / 60}`); if (!S) ok(s.left().length <= (s.duel ? 2 : 1), name + ' left over'); }
  } T.sort((a, b) => a - b); console.log(name.padEnd(18), T.map(q => q | 0).join(' '), 's');
}
for (let p = 1; p <= 8; p++) for (const c of [0, 4, 8]) ok(p + fillTo({ cpu: c }, p) >= Math.max(2, c) && p + fillTo({ cpu: c }, p) <= 8, 'fill'); for (const xs of [[1, 1, 1], [-1, -1], [1], [-1, 1, 1, 1]]) { const t = sides('two', xs, Math.max(2, xs.length)); ok(t.includes(0) && t.includes(1), 'one side empty ' + xs); }
console.log(bad ? `${bad} FAILED` : 'PASS', checks, 'checks'); process.exit(bad ? 1 : 0);
