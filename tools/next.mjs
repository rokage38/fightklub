/* The upgrade (sim.plus): grabs that go where he points, what a full meter can be spent on, and the ending called in with arrows. node tools/next.mjs */
import fs from 'node:fs';
import { Sim, NAMES, NONE, EDGE } from '../engine/sim.js';
import { CALL, OPEN_AT, TIME, WEAK } from '../engine/call.js';
const dir = new URL('../art/', import.meta.url), IDS = Object.keys(NAMES), art = Object.fromEntries(IDS.map(id => [id, JSON.parse(fs.readFileSync(new URL(id + '.json', dir)))]));
let n = 0, bad = 0; const ok = (v, ...w) => { n++; if (!v && bad++ < 25) console.log('FAILED', ...w); };
const start = (a, b, side, x = 0) => { const s = new Sim(art, 5, side ? [b, a] : [a, b]), f = s.f[side ? 1 : 0], g = s.foe(f); s.free = s.plus = 1; s.fin = [true, true]; s.t = 200; s.phase = 'fight'; f.x = x - f.d * .5; g.x = x + f.d * .5; return [s, f, g]; };
/* one tick: what each of them presses. Nobody may jump, leave the street or turn into nothing */
const go = (s, f, a = {}, b = {}) => { const u = [NONE(), NONE()], held = s.toss, was = s.f.map(q => q.x); Object.assign(u[f.i], a); Object.assign(u[1 - f.i], b); s.step(u); const ev = s.ev; s.ev = []; s.f.forEach((q, i) => { if (!Number.isFinite(q.x) || Math.abs(q.x) > EDGE + 1.6 || !held && !s.toss && Math.abs(q.x - was[i]) > .42) ok(false, 'jump', f.id, s.foe(f).id, s.toss?.k, q.mv, was[i], q.x); }); return ev; };
const aim = (f, k) => ({ G: 1, x: k === 'f' ? f.d : k === 'b' ? -f.d : 0, y: k === 'u' ? 1 : k === 'd' ? -1 : 0 });
for (const a of IDS) for (const b of IDS) if (a !== b) for (const side of [0, 1]) for (const k of ['', 'f', 'b', 'u', 'd']) {
  const [s, f, g] = start(a, b, side), d = f.d, seen = []; let up = 0; for (const e of go(s, f, aim(f, k))) seen.push(e); const T = s.toss; ok(T && T.k === 'toss' + k, 'no hold', a, b, k, T?.k);
  for (let i = 0; i < 260 && (s.toss || i < 4); i++) seen.push(...go(s, f)); ok(!s.toss, 'never ends', a, b, k); up = g.air; ok(g.hp < 99, 'no harm done', a, b, k, g.hp); if (k === 'u') ok(up, 'not in the air', a, b); if (k === 'd' || !k || k === 'b') ok(g.mv === 'down' && !g.air, 'not on the floor', a, b, k, g.mv);
  if (k === 'b') ok((g.x - f.x) * d < 0, 'not the other side', a, b); for (let i = 0; i < 200; i++) go(s, f); ok(['idle', 'crouch'].includes(g.mv) && f.mv === 'idle', 'stuck', a, b, k, f.mv, g.mv);
  /* read right and read wrong */
  for (const right of [1, 0]) { if (!right && !k) continue; const [s, f, g] = start(a, b, side); go(s, f, aim(f, k)); for (let i = 0; i < 12; i++) go(s, f); const D = f.d, u = { G: 1, x: k === 'f' || k === 'b' ? (right ? D : -D) : 0, y: k === 'u' ? (right ? 1 : -1) : k === 'd' ? (right ? -1 : 1) : 0 }; const ev = []; for (let i = 0; i < 3; i++) ev.push(...go(s, f, {}, i ? {} : u)); ok(ev.some(e => e.k === (right ? 'escape' : 'misread')) && !!s.toss === !right, right ? 'not let out' : 'let out', a, b, k); }
  /* a full meter: harder, and out */
  { const [s, f, g] = start(a, b, side); f.pw = 100; const ev = go(s, f, aim(f, k)); for (let i = 0; i < 8; i++) go(s, f); ev.push(...go(s, f, { S: 1 })); for (let i = 0; i < 280 && s.toss; i++) ev.push(...go(s, f, {}, { G: 1, ...aim(f, k) })); ok(ev.some(e => e.k === 'harder') && f.pw < 40 && g.hp < 100 - 4.2, 'not harder', a, b, k, g.hp, f.pw); }
  { const [s, f, g] = start(a, b, side); g.pw = 100; go(s, f, aim(f, k)); for (let i = 0; i < 8; i++) go(s, f); const ev = go(s, f, {}, { S: 1 }); ok(ev.some(e => e.k === 'burst') && !s.toss && g.pw === 0 && g.hp === 100 && f.mv === 'hit', 'not out', a, b, k); }
}
/* into the rails, from near them; and out of a string with a full meter */
for (const a of IDS) for (const b of IDS) if (a !== b) for (const side of [0, 1]) {
  { const [s, f, g] = start(a, b, side, side ? -2.4 : 2.4), ev = go(s, f, aim(f, 'f')); for (let i = 0; i < 150; i++) ev.push(...go(s, f)); ok(ev.some(e => e.k === 'rail'), 'no rails', a, b, side); }
  { const [s, f, g] = start(a, b, side), ev = []; g.pw = 100; for (let i = 0; i < 60 && g.mv !== 'hit'; i++) go(s, f, { L: i % 9 === 0 ? 1 : 0 }); for (let i = 0; i < 9; i++) go(s, f); if (s.held(g)) { ev.push(...go(s, f, {}, { S: 1 })); ok(ev.some(e => e.k === 'burst') && g.mv === 'idle' && f.mv === 'hit', 'still held', a, b); } else ok(false, 'was not held', a, b, g.mv); }
}
/* the two buttons for a full meter never do each other's job, whichever way he is pointed, and SPECIAL is neither a way out nor a harder throw */
for (const a of IDS) for (const b of IDS) if (a !== b) for (const side of [0, 1]) for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) {
  for (const [key, want, not] of [['S', 'power', 'special'], ['X', 'special', 'power']]) { const [s, f, g] = start(a, b, side), ev = []; g.x = f.x + f.d * 2.2; f.pw = 100; for (let i = 0; i < 5; i++) go(s, f, { x: x * f.d, y }); f.pw = 100; ev.push(...go(s, f, { [key]: 1, x: x * f.d, y })); for (let i = 0; i < 60; i++) ev.push(...go(s, f, { x: x * f.d, y })); ok(ev.some(e => e.k === want && e.i === f.i) && !ev.some(e => e.k === not), key, 'gave the wrong one', a, b, side, x, y); }
  if (!y) { const [s, f, g] = start(a, b, side); f.pw = g.pw = 100; go(s, f, aim(f, 'f')); for (let i = 0; i < 6; i++) go(s, f); const ev = []; for (let i = 0; i < 12; i++) ev.push(...go(s, f, { X: i === 0 ? 1 : 0 }, { X: i === 0 ? 1 : 0 })); ok(s.toss && !ev.some(e => e.k === 'burst' || e.k === 'harder'), 'SPECIAL did something in a hold', a, b); }
}
/* the arrows */
const W = { U: { y: 1 }, D: { y: -1 }, L: { x: -1 }, R: { x: 1 } }, other = c => 'UDLR'.split('').find(q => q !== c);
for (const a of IDS) for (const side of [0, 1]) for (const how of ['right', 'slip', 'late', 'saved', 'held']) {
  const b = IDS[(IDS.indexOf(a) + 1) % IDS.length], [s, f, g] = start(a, b, side), C = CALL[a] || CALL.any, ev = []; if (how === 'saved') f.pw = 100; g.hp = 0; s.almost(f, g); ok(s.phase === 'finish', 'no chance', a);
  const type = c => { ev.push(...go(s, f, W[c])); for (let i = 0; i < 3; i++) ev.push(...go(s, f)); };
  const wait = m => { for (let i = 0; i < m && s.phase === 'finish'; i++) ev.push(...go(s, f)); }; wait(OPEN_AT + 1);
  if (how === 'held') { for (let i = 0; i < 40; i++) ev.push(...go(s, f, W[C[0]])); ok(s.note === 1 && !s.bad, 'a held arrow counts twice', a, s.note); }
  if (how === 'slip') { type(C[0]); type(C[1]); type(other(C[2])); ok(s.note === 0 && s.bad === 1, 'does not start again', a, s.note, s.bad); wait(14); } if (how === 'saved') { type(C[0]); type(other(C[1])); ok(s.note === 1 && !s.bad, 'not forgiven', a, s.note); for (const c of C.slice(1)) type(c); }
  if (how === 'right' || how === 'slip') for (const c of C) type(c);
  if (how === 'late' || how === 'held') { wait(TIME + 20); ok(s.phase === 'fight' && g.hp === WEAK && ev.some(e => e.k === 'away'), 'did not get away', a, s.phase, g.hp); for (let i = 0; i < 80; i++) go(s, f); ok(g.mv === 'idle' && f.mv === 'idle', 'stuck after', a, f.mv, g.mv); s.almost(f, g); ev.length = 0; wait(OPEN_AT + TIME + 20); ok(s.phase === 'over', 'got away twice', a, s.phase); }
  else { ok(ev.some(e => e.k === 'coded'), 'not in', a, how); for (let i = 0; i < 260 && s.phase !== 'fin'; i++) ev.push(...go(s, f)); ok(s.phase === 'fin', 'does not land', a, how, s.phase, f.mv, s.gap()); if (how === 'saved') ok(f.pw === 0 && s.saved, 'the meter is still there', a); }
}
const codes = IDS.map(id => CALL[id]).filter(Boolean); ok(new Set(codes).size === codes.length, 'two with the same arrows');
console.log(`${n} checks, ${bad} failed`); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
