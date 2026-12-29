/* The tournament: four or eight on a bracket, one fight at a time, each of them an ordinary one with the full-screen shots and the endings (sim.js plays it). Whoever isn't in it watches, and says beforehand who is going to win.
   Two computers against each other are never shown: one of them simply goes through.
   Everybody is in s.old, numbered by their place in the line. s.f is only the two who are fighting. The rules at the top of sim.js go for this too: plain values, and nothing random but rnd(). The bracket on the screen is in draw.js. */
/* SHOW: how long the bracket is up at most. LEAST: and at least, before everybody has pressed READY. HOLD: how long after a fight it waits for everybody to have seen the ending. HP: the health they start with in the final, the semi finals and the first round. With eight there are seven fights and everybody else is watching, so the early ones are shorter */
export const CUP = { SHOW: 600, LEAST: 70, HOLD: 60 * 34, HP: [100, 82, 66] };
const mix = (s, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = s.rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(s) {
  s.duel = 1; s.rumble = 0; s.free = 1; s.cine = 1; s.fin = [true, true]; s.f = []; s.phase = 'draw'; const n = s.all; s.old = s.line.map((id, i) => { s.learn(id); return Object.assign(s.man(id, i), { seat: i, on: 1, outs: 0, wins: 0, lives: 1, team: -1, past: 0, bet: -1, right: 0, place: 0, gone: 0, from: -1, z: 0 }); }); s.line = [];
  /* people first, as far from each other as it goes: they should meet late */
  const P = s.people.length, men = [...mix(s, s.people), ...mix(s, s.old.map(f => f.i).filter(i => !s.people.includes(i)))], far = n > 4 ? [0, 2, 1, 3] : [0, 1], slot = Array(n); men.forEach((i, k) => { slot[k < n / 2 ? far[k] * 2 : far[n - 1 - k] * 2 + 1] = i; });
  s.cup = { r: [], at: null, n: 0, last: 0, done: 0, drawn: 0, after: 0, champ: -1 }; for (let m = n / 2; m >= 1; m /= 2) s.cup.r.push(Array.from({ length: m }, () => ({ a: -1, b: -1, w: -1 }))); s.cup.r[0].forEach((q, k) => { q.a = slot[k * 2]; q.b = slot[k * 2 + 1]; }); next(s);
}
const through = (s, r, m, w) => { const q = s.cup.r[r][m], l = q.a === w ? q.b : q.a; q.w = w; s.old[l].place = r === s.cup.r.length - 1 ? 2 : 1 + 2 ** (s.cup.r.length - 1 - r); s.old[w].wins++; const up = s.cup.r[r + 1]?.[m >> 1]; if (up) up[m % 2 ? 'b' : 'a'] = w; };
/* the next fight anybody has to see, or nothing if it is all decided */
function next(s) {
  const C = s.cup; for (const f of s.old) f.past = 0; for (let r = 0; r < C.r.length; r++) for (let m = 0; m < C.r[r].length; m++) { const q = C.r[r][m]; if (q.w >= 0) continue; if (s.people.length && !s.people.includes(q.a) && !s.people.includes(q.b)) { through(s, r, m, s.rnd() < .5 ? q.a : q.b); continue; } C.at = [r, m]; C.n++; C.last = r === C.r.length - 1 ? 1 : 0; pair(s, q); return true; }
  C.at = null; return false;
}
/* the two of them, as good as new. a is on the left */
function pair(s, q) {
  s.f = [q.a, q.b].map((seat, i) => { const f = s.old[seat], { outs, wins, lives, team, bet, right, place, picks } = f; for (const k of Object.keys(f)) delete f[k]; return Object.assign(f, s.man(s.lineup[seat], i), { seat, on: 1, outs, wins, lives, team, bet, right, place, picks, past: 0, hp: CUP.HP[s.cup.r.length - 1 - s.cup.at[0]], lag: CUP.HP[s.cup.r.length - 1 - s.cup.at[0]], gone: 0, from: -1, z: 0, x: i ? 1.3 : -1.3, at: 1 - i, halt: 0, grip: null, out: 0, outT: 0, weak: 0, hang: 0, enter: 0 }); });
  for (const f of s.old) { f.past = 0; f.bet = -1; } s.cur = s.f[0]; Object.assign(s, { phase: 'draw', grips: [], toss: null, ball: null, face: null, show: null, junk: [], stop: 0, slow: 0, told: 0, win: -1, note: 0, called: 0, bad: 0, tried: 0, alt: 0, pt: 0, shows: [0, 0], away: [0, 0], clock: 99 * 60, hold2: 0 }); s.cup.drawn = s.cup.after = 0;
}
const pressed = u => u && (u.L || u.H || u.G);
/* true while it is not a fight */
export function step(s, inp, STARE) {
  const C = s.cup; if (s.phase === 'draw') {
    s.t++; C.drawn++; for (const i of s.people) { const f = s.old[i], u = inp[i]; if (!u) continue; if (!s.f.includes(f) && Math.abs(u.x) > .3) f.bet = u.x < 0 ? 0 : 1; if (pressed(u) && C.drawn > 20) f.past = 1; }
    if (C.drawn > CUP.SHOW || C.drawn > CUP.LEAST && s.people.every(i => s.old[i].past)) { for (const f of s.old) f.past = 0; s.phase = 'stare'; s.hold2 = STARE; s.emit('duel', { a: s.f[0].seat, b: s.f[1].seat, n: C.n }); } return true;
  }
  if (C.done || !(s.phase === 'over' || s.phase === 'fin')) return false;
  C.after++; for (const i of s.people) if (inp[i]?.C) s.old[i].past = 1; if (C.after < 60 || C.after < CUP.HOLD && !s.people.every(i => s.old[i].past)) return false;
  if (next(s)) s.emit('bracket', { n: C.n }); else { /* everybody who was really here is out: the rest of it was decided in a moment, and there is only the winner left to show */ finish(s, C.r.at(-1)[0].w); s.phase = 'over'; s.end = s.t; s.emit('over', { w: s.win, how: 'cup' }); } return true;
}
/* somebody has won it */
export function told(s) { const w = s.f[s.win]; for (const f of s.old) if (f.bet >= 0 && f.bet === s.win) f.right++; through(s, ...s.cup.at, w.seat); if (s.cup.last) finish(s, w.seat); }
function finish(s, w) { s.cup.champ = w; s.cup.done = 1; s.old[w].place = 1; }
/* the computer has seen it all and is ready */
export const think = (s, u) => { if (s.phase === 'draw') u.L = 1; else u.C = 1; return u; };
/* what the round is called */
export const called = (s, r = s.cup.at?.[0] ?? s.cup.r.length - 1) => { const n = s.cup.r.length - r; return n === 1 ? 'THE FINAL' : n === 2 ? 'SEMI FINAL' : 'FIRST ROUND'; };
