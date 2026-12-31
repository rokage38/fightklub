/* Plays the recorded sounds in snd/, from the right place in the arena, with a room around them. The music is in world/world.js. */
import { LIST, SR, make } from './foley.js';
import { LOOPS, MUSIC as TUNES } from '../world/world.js';
import { of } from './cast.js';
/* the recorded sounds: snd/<name><take>.mp3, and how many takes of each */
const CLIPS = { alarm: 1, beat: 1, bed: 1, bell: 1, bigswing: 6, burst: 2, buzz: 1, block: 4, boom: 2, chain: 2, cheer: 3, clatter: 2, crunch: 3, draw: 1, drone: 1, epic: 3, grab: 3, heavy: 6, hey: 4, iron: 2, ko: 3, lamp: 1, light: 5, lock: 1, ooh: 4, paid: 1, parry: 2, plate: 3, quake: 4, rail: 2, ready: 1, right: 1, rush: 2, scratch: 2, slam: 4, smash: 3, snap: 3, step: 6, swing: 7, taken: 1, thud: 4, tick: 1, ui: 1, wrong: 1, 'pw-pun': 1, 'pw-gus': 1, 'pw-yas': 1, 'pw-aram': 1, 'pw-ro': 1, 'pw-bk': 1, 'pw-hass': 1, 'pw-ahmz': 1, 'pw-scribz': 1, 'pw-mo': 1 };
/* what somebody says, and when: voice in world/fighters, { start, power, grab, special, end }, each a list of files in snd/ */
const LINES = of('voice'), said = {}, talk = new Set(Object.values(LINES).filter(Boolean).flatMap(v => Object.values(v).flat())); let quiet = 0;
let dead = false, ac, crowd2, hits, mouth, under, sfx, room, tune, dip, crowd, on = true, main; const raw = {}, clip = {}, bank = {}, lastTake = {}, lastAt = {}; let crowdAt = -9;
const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });   // timers crawl in a background tab, this does not
/* loads the recorded sounds and builds the echo while the game loads. A sound that will not load stays silent. */
export async function prepare() {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, jobs = [], dec = C && new C(1, 1, 48000); if (!dec) { dead = true; return; }
  for (const [k, n] of Object.entries(CLIPS)) { clip[k] = []; for (let i = 0; i < n; i++) jobs.push(async () => { try { const d = await get(k + i), b = await new Promise((ok, no) => { const p = dec.decodeAudioData(d, ok, no); p?.then?.(ok, no); }); clip[k].push(k === 'bed' ? loop(dec, b) : tight(dec, b)); if (k === 'bed') murmur(); } catch (e) { console.warn('No sound', k, i, e); } }); }
  for (const k of talk) jobs.push(async () => { try { const d = await get(k); said[k] = tight(dec, await new Promise((ok, no) => { const p = dec.decodeAudioData(d, ok, no); p?.then?.(ok, no); })); } catch (e) { console.warn('No voice', k, e); } });
  const all = Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) await jobs.shift()(); }));
  let t = performance.now(); for (const [k, n] of Object.entries(LIST)) { raw[k] = []; for (let i = 0; i < n; i++) { raw[k].push(make(k, i)); if (performance.now() - t > 40) { await breathe(); t = performance.now(); } } }
  await Promise.race([all, new Promise(ok => setTimeout(ok, 2500))]);   // on a slow line the rest arrive behind the menu, punches first
}
/* the music. from and to: the loop inside the file, in seconds. The file runs on a little at both ends, so it is never trimmed. first: where it comes in the first time, if that is not the top */
const song = {}; let want = null, now = null;
/* fetch a tune before it is needed, so it is there for the bell */
export function ahead(name) { if (!ac || song[name] || !TUNES[name]) return Promise.resolve(); song[name] = 1; /* unpacked, a song is twenty megabytes, so the ones that are over are let go */ for (const k in song) if (k !== name && k !== 'menu' && k !== want && k !== now?.name && song[k] !== 1) delete song[k]; return get(TUNES[name].file).then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no))).then(b => { song[name] = b; if (want === name) score(name); }).catch(e => { song[name] = 0; console.warn('No music', name, e); }); }
/* which tune should be on: a name from TUNES, or anything else for none. It fades over, and starts from the top each time. A: whose song goes on instead, if somebody's does */
export function score(name, A = null) {
  owing = null; if (A && carry(A)) return; owing = A; const quiet = !ac || bed || hero || stay.gain.value < .5; lift();
  want = TUNES[name] ? name : null; if (!ac || now?.name === want) return; const old = now, T = TUNES[want];
  if (want && song[want] !== undefined && song[want] !== 1 && song[want] && old?.T.beats && T.beats && !quiet) { mix(old, T, song[want]); return; }
  if (old) { old.m.gain.setTargetAtTime(0, ac.currentTime, .22); old.s.stop(ac.currentTime + 1.6); now = null; } if (!want) return;
  if (!song[want]) { ahead(want); return; } if (song[want] === 1) return; now = deck(T, song[want], ac.currentTime); now.m.gain.setTargetAtTime(1, ac.currentTime, .12);
}
/* one turntable. t: when it starts, from the first beat of a bar. rate: how fast it turns. m: the fader, thin: takes the bass out, r: the air that swells on every beat */
function deck(T, b, t, rate = 1) {
  const s = ac.createBufferSource(), v = gain(T.g), m = gain(0, tune), thin = ac.createBiquadFilter(), d = { name: want, T, s, v, m, thin, g: T.g, k: 0, b, t, rate }; s.buffer = b; s.loop = true; s.loopStart = T.from; s.loopEnd = T.to; s.playbackRate.value = rate; thin.type = 'highpass'; thin.frequency.value = 12; thin.Q.value = .8; s.connect(v); v.connect(thin); thin.connect(m); s.start(t, T.from + (T.bar ? T.bar * (T.to - T.from) / T.beats : 0));
  if (T.beats) { const a = swell((T.to - T.from) / T.beats / rate, m); a.n.start(t); Object.assign(d, a); s.onended = () => { try { a.n.stop(); } catch { /* it never began */ } }; } return d;
}
/* THE GAME IS THE DJ. From one fight song to the next: two of about the same speed are laid over each other, beat on beat, and the bass changes hands on the first beat of a bar. Two that are not: the old one is spun back on the beat, and the new one drops where the next beat would have been. how: what the last one was, for tests */
let how = null; export const mixed = () => how;
function mix(old, T, b, hard = false) {
  const t = ac.currentTime + .06, beat = d => (d.T.to - d.T.from) / d.T.beats / d.rate, one = beat(old), own = (T.to - T.from) / T.beats, rate = own / one, next = n => old.t + Math.ceil((t - old.t) / (one * n)) * one * n;
  if (!hard && Math.abs(rate - 1) < .04) {
    const a = next(4), z = a + one * 8, d = now = deck(T, b, a, rate); d.busy = z + one; how = { way: 'blend', from: old.name, to: want, at: a, over: z, one, rate };
    d.m.gain.setValueAtTime(0, a); d.m.gain.linearRampToValueAtTime(.85, a + one * 4); d.m.gain.setValueAtTime(1, z); d.thin.frequency.setValueAtTime(420, a); d.thin.frequency.setValueAtTime(12, z);
    old.thin.frequency.cancelScheduledValues(t); old.thin.frequency.setTargetAtTime(12, t, .02); old.thin.frequency.setValueAtTime(420, z); old.r?.gain.setTargetAtTime(0, t, .05); old.m.gain.setValueAtTime(1, z); old.m.gain.linearRampToValueAtTime(0, z + one * 4); old.s.stop(z + one * 4 + .1);
  } else {
    const a = next(1), z = a + Math.max(one, .5), d = now = deck(T, b, z); d.busy = z; how = { way: 'spin', from: old.name, to: want, at: a, over: z, one, rate: 1 }; d.m.gain.setValueAtTime(1, Math.max(0, z - .003));
    old.m.gain.cancelScheduledValues(t); old.m.gain.setValueAtTime(1, t); old.m.gain.setValueAtTime(1, a - .006); old.m.gain.linearRampToValueAtTime(0, a); old.s.stop(a + .02); back(old, a, z - a);
  }
}
/* somebody has tapped the DJ: whatever is on is spun back at once, a finisher's song too, and this one drops */
export async function spin(name) {
  if (!ac || !TUNES[name]?.beats || hero || now?.busy > ac.currentTime) return false; if (!song[name] || song[name] === 1) await ahead(name); for (let i = 0; i < 60 && song[name] === 1; i++) await new Promise(ok => setTimeout(ok, 50)); const b = song[name]; if (!b || b === 1 || hero) return false; const T = TUNES[name], e = bed; owing = null; want = name;
  if (e && e.t <= ac.currentTime) { const was = now, v = gain(1); mix({ name: e.T.file, T: { from: IN, to: e.T.to, beats: e.T.beats, g: e.v.gain.value }, b: e.b, t: e.t - e.p, rate: 1, m: v, thin: e.thin, s: { stop() {} } }, T, b, true); const a = how.at; bed = null; e.v.gain.cancelScheduledValues(0); e.v.gain.setValueAtTime(e.v.gain.value, ac.currentTime); e.v.gain.setValueAtTime(0, a); e.r.gain.setTargetAtTime(0, ac.currentTime, .03); for (const s of [e.s, e.n]) s.stop(a + .1); if (was) { was.m.gain.setTargetAtTime(0, ac.currentTime, .01); was.s.stop(ac.currentTime + .1); } stay.gain.cancelScheduledValues(0); stay.gain.setValueAtTime(0, ac.currentTime); stay.gain.setValueAtTime(1, a); return true; }
  if (!now?.T.beats || now.name === name) return false; mix(now, T, b, true); return true;
}
/* for the DJ (monkey.js): where in the song it is, in beats, how far out the bass is, and whether a record is being pulled back this very moment */
export function jam() {
  if (!ac || !on) return null; const t = ac.currentTime, back = how?.way === 'spin' && t >= how.at && t < how.over; if (hero) return { song: 'own', beat: (t - hero.from) * 2, k: 0, back };
  if (bed && t >= bed.t) return { song: 'own', beat: (t - bed.t + bed.p + IN - bed.T.on) / ((bed.T.to - IN) / bed.T.beats), k: bed.k, back, full: t < full };
  if (!now?.T.beats) return null; return { song: now.name, beat: Math.max(0, t - now.t) / ((now.T.to - now.T.from) / now.T.beats / now.rate), k: now.k, back, full: t < full, mixing: how?.way === 'blend' && t >= how.at && t < how.over };
}
/* the record pulled back by hand: the last bit of it backwards, fast and then slower */
function back(d, a, secs) {
  const { b, T } = d, L = T.to - T.from, end = T.from + ((((a - d.t) * d.rate + (T.bar || 0) * L / T.beats) % L) + L) % L, n = Math.round(b.sampleRate * 1.6), x = ac.createBuffer(b.numberOfChannels, n, b.sampleRate), e = Math.round(end * b.sampleRate), from = Math.round(T.from * b.sampleRate), len = Math.round(L * b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) { const i = b.getChannelData(c), o = x.getChannelData(c); for (let k = 0; k < n; k++) o[k] = i[from + (((e - from - k) % len) + len) % len] || 0; }
  const s = ac.createBufferSource(), v = gain(0, tune); s.buffer = x; s.connect(v); s.playbackRate.setValueAtTime(3.4, a); s.playbackRate.exponentialRampToValueAtTime(.5, a + secs); v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(d.T.g * 1.1, a + .008); v.gain.setValueAtTime(d.T.g * 1.1, a + secs * .75); v.gain.linearRampToValueAtTime(0, a + secs); s.start(a); s.stop(a + secs + .02);
}
/* somebody's own track (anthems.js). It has a line of its own, so nothing else turns it down, and the arena's music makes way for it. lead: seconds from now until its drop should come. Without one that has arrived, nothing changes */
const own = {}; let hero = null, lines, stay;
export function bring(A) { if (A.film) bring({ file: A.film }); if (!ac || own[A.file]) return; own[A.file] = 1; get(A.file).then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no))).then(b => { own[A.file] = b; }).catch(e => { own[A.file] = 0; console.warn('No track', A.file, e); }); }
export function anthem(A, lead = 0) {
  if (!A) film(null);
  if (hero) { const h = hero; hero = null; h.v.gain.cancelScheduledValues(ac.currentTime); h.v.gain.setTargetAtTime(0, ac.currentTime, .5); try { h.s.stop(ac.currentTime + 3); } catch { /* it had finished */ } if (!bed) stay.gain.setTargetAtTime(1, ac.currentTime + .6, .5); }
  const b = A && own[A.file]; if (!ac || !b || b === 1) return false; lift(.08); const s = ac.createBufferSource(), v = gain(0, lines), late = Math.max(0, lead - A.drop), t = ac.currentTime + late; s.buffer = b; s.connect(v); s.start(t, Math.max(0, A.drop - lead)); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(A.g ?? .8, t + .25);
  stay.gain.cancelScheduledValues(ac.currentTime); stay.gain.setTargetAtTime(0, ac.currentTime, .12); s.onended = () => { if (hero?.s === s) anthem(null); }; hero = { s, v, g: A.g ?? .8, from: t - Math.max(0, A.drop - lead) }; past = { A, from: hero.from, end: hero.from + b.duration }; owing = null; if (looped(A)) hand(); return true;
}
/* THE SONG GOES ON. A round that ends on somebody's ending leaves their song playing: it runs into a loop of itself (LOOPS in world/world.js), on the same beat, turned down for the next round. The loop is only fetched once the ending has begun.
   past: the last song there was, and when it began. bed: the loop that is on. owing: whose should be on as soon as it arrives */
const rounds = {}, IN = .25, LOUD = .55; let bed = null, past = null, owing = null;
function looped(A) {
  const T = LOOPS[A.file]; if (!T || rounds[T.file] === 1) return false; if (rounds[T.file]) return true; for (const k in rounds) if (rounds[k] !== 1) delete rounds[k]; rounds[T.file] = 1;
  get(T.file).then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no))).then(b => { rounds[T.file] = b; if (hero && past?.A === A) hand(); else if (owing === A) carry(A); }).catch(e => { delete rounds[T.file]; console.warn('No loop', T.file, e); }); return false;
}
/* over into the loop while his own track fades out, which it does in its last three seconds */
function hand() { lay(Math.max(ac.currentTime + .05, past.end - 3), 1.1); }
/* a breath of noise that swells on every beat, silent until an ending is near. one: a beat, in seconds */
let air = null; function swell(one, to) {
  if (!air) { air = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(), f = ac.createBiquadFilter(), r = gain(0, to), w = ac.createBuffer(1, Math.round(one * ac.sampleRate), ac.sampleRate), y = w.getChannelData(0), x = air.getChannelData(0); for (let i = 0; i < y.length; i++) { const u = i / y.length; y[i] = x[i % x.length] * u * u * Math.min(1, (1 - u) * 40); }
  n.buffer = w; n.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .9; n.connect(f); f.connect(r); return { n, f, r };
}
function lay(t, secs) {
  const T = LOOPS[past.A.file], b = rounds[T?.file]; if (!b || b === 1) return false; lift(); const L = T.to - IN, one = L / T.beats, p = (((t - past.from + T.off - IN) % L) + L) % L, s = ac.createBufferSource(), v = gain(0), thin = ac.createBiquadFilter(), bus = gain(1, under);
  s.buffer = b; s.loop = true; s.loopStart = IN; s.loopEnd = T.to; thin.type = 'highpass'; thin.frequency.value = 12; thin.Q.value = .8; s.connect(v); v.connect(thin); thin.connect(bus); s.start(t, IN + p); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(LOUD, t + secs);
  const { n, f, r } = swell(one, bus); n.start(t, (((p + IN - T.on) % one) + one) % one);
  stay.gain.cancelScheduledValues(ac.currentTime); stay.gain.setTargetAtTime(0, ac.currentTime, .12); bed = { A: past.A, T, b, p, s, n, v, thin, f, r, bus, t, k: 0, g: LOUD }; return true;
}
function lift(tc = .3) { if (!bed) return; const b = bed, t = ac.currentTime; bed = null; b.v.gain.cancelScheduledValues(t); b.v.gain.setTargetAtTime(0, t, tc); b.r.gain.setTargetAtTime(0, t, tc); for (const s of [b.s, b.n]) s.stop(Math.max(b.t, t) + tc * 6); if (!hero) { stay.gain.cancelScheduledValues(t); stay.gain.setTargetAtTime(1, t, .4); } }
/* the next round: down to where a fight's music is. False if there is nothing to carry on with yet */
function carry(A) {
  if (!ac || past?.A !== A) return false; if (bed?.A !== A || bed.t > ac.currentTime) { if (!lay(ac.currentTime + .02, .25)) return false; bed.v.gain.cancelScheduledValues(0); bed.v.gain.setValueAtTime(0, ac.currentTime); }
  bed.g = bed.T.g; if (bed.v.gain.cancelAndHoldAtTime) bed.v.gain.cancelAndHoldAtTime(ac.currentTime); else { const g = bed.v.gain.value; bed.v.gain.cancelScheduledValues(ac.currentTime); bed.v.gain.setValueAtTime(g, ac.currentTime); } bed.v.gain.setTargetAtTime(bed.g, ac.currentTime + .02, .5); return true;
}
/* k: how near another ending is, 0 to 1. The bass goes out of the song little by little and the air swells on every beat, so that something is missing until it lands. Back to 0 and all of it is there again at once */
export function tense(k) {
  const d = bed || now; if (!d?.r || d === bed && d.g === LOUD) return; const t = ac.currentTime; if (t < (d.busy || 0)) return; if (t < full) k = 0; if (k !== 0 && k !== 1 && Math.abs(k - d.k) < .04 || k === d.k) return; const tc = k < d.k ? .05 : .5; d.k = k;
  d.thin.frequency.setTargetAtTime(12 * Math.pow(45, k), t, tc); d.v.gain.setTargetAtTime(d.g * (1 + .9 * k), t, tc); d.r.gain.setTargetAtTime(.16 * k * k * (d === bed ? 1 : .8), t, tc); d.f.frequency.setTargetAtTime(900 + 3600 * k, t, tc);
}
/* a big blow while the bass is out: all of it slams back in, for two bars */
let full = 0; export function slam() { const d = bed || now; if (!d?.r || d === bed && d.g === LOUD || d.k < .25) return false; full = 0; const one = d === bed ? (d.T.to - IN) / d.T.beats : (d.T.to - d.T.from) / d.T.beats / d.rate; full = ac.currentTime + one * 8; tense(0); play('boom', .8); return true; }
/* for tests */
export const carrying = () => bed && { file: bed.T.file, k: bed.k, g: bed.v.gain.value, hz: bed.thin.frequency.value, on: ac.currentTime >= bed.t };
/* that track, turned down for a moment and up again */
/* made here and not recorded, for the one blow that everything stops for. suck: the air going out of the place. ring: what is left in the ears. drop: the ground */
export function deep(k, p = 1) {
  if (!ac || !on) return; const t = ac.currentTime, tone = (type, f0, f1, secs, g, at = t) => { const o = ac.createOscillator(), v = gain(0); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + secs); v.gain.setValueAtTime(g, at); v.gain.exponentialRampToValueAtTime(.0008, at + secs); o.connect(v); v.connect(sfx); o.start(at); o.stop(at + secs); return v; }, hiss = (secs, from, to, g, up) => { const b = ac.createBuffer(1, ac.sampleRate * secs | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = gain(0); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + secs); v.gain.setValueAtTime(up ? .001 : g, t); v.gain.exponentialRampToValueAtTime(up ? g : .001, t + secs * (up ? .97 : 1)); s.connect(f); f.connect(v); v.connect(sfx); s.start(t); };
  if (k === 'suck') hiss(.55, 300, 5200, .32 * p, 1);
  else if (k === 'ring') tone('sine', 4100, 4050, 2.4, .035 * p);
  else { tone('sine', 118, 27, 1.9, .95 * p); tone('triangle', 62, 24, 1.1, .5 * p); hiss(1.5, 2600, 60, .75 * p); }
}
/* a whole ending made as one piece of sound, wide and with its own room in it, in place of the small sounds one by one: snd/<file>, laid against the film from its first frame. Null: off */
let whole = null; export function film(file) { if (whole) { const w = whole; whole = null; w.v.gain.setTargetAtTime(0, ac.currentTime, .12); try { w.s.stop(ac.currentTime + 1); } catch { /* it had finished */ } } const b = file && own[file]; if (!ac || !b || b === 1) return false; const s = ac.createBufferSource(), v = gain(.8, lines); s.buffer = b; s.connect(v); s.start(); whole = { s, v }; return true; }
export function lull(q) { if (hero) hero.v.gain.setTargetAtTime(hero.g * q, ac.currentTime, q < 1 ? .06 : .01); }
/* how many seconds into its file somebody's track is, as it is heard. Before it has begun that is less than nothing */
export const heard = () => hero && ac.state === 'running' ? ac.currentTime - (ac.outputLatency || 0) - hero.from : null;
export const playing = () => now?.name || null, decked = () => now && { name: now.name, k: now.k, hz: now.thin.frequency.value, g: now.v.gain.value, m: now.m.gain.value, at: now.t, rate: now.rate };
/* the crowd's murmur, from whenever both it and the speakers are ready */
let humming = false;
function murmur() { if (humming || !ac || !crowd || !clip.bed?.[0]) return; humming = true; const s = ac.createBufferSource(); s.buffer = clip.bed[0]; s.loop = true; s.connect(crowd); s.start(); }
/* an mp3 starts with a sliver of silence: cut it, so a punch sounds when it lands */
function tight(ac, b) { const x = b.getChannelData(0); let s = 0; while (s < x.length && Math.abs(x[s]) < .004) s++; s = Math.max(0, s - 24); const o = ac.createBuffer(1, Math.max(1, x.length - s), b.sampleRate); o.getChannelData(0).set(x.subarray(s)); return o; }
/* the crowd runs round and round, so its end is blended into its start */
function loop(ac, b) { const x = b.getChannelData(0), r = b.sampleRate, s = r * .1 | 0, f = r * 1.2 | 0, n = x.length - s * 2 - f, o = ac.createBuffer(1, n, r), y = o.getChannelData(0); for (let i = 0; i < n; i++) { const u = i / f; y[i] = u < 1 ? x[s + i] * Math.sqrt(u) + x[s + n + i] * Math.sqrt(1 - u) : x[s + i]; } return o; }
export const muted = () => !on;
/* another tab, or the phone put away: no music from nowhere */
let away = false; export function sleep(z) { away = z; if (ac) { if (z) ac.suspend().catch(() => {}); else wake(); } }
/* a browser may keep the sound off after another tab, a call or a locked screen until somebody touches the page (Safari does): so every touch and key asks again */
function wake() { if (ac && !away && ac.state !== 'running') ac.resume()?.catch?.(() => {}); }
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'focus', 'pageshow']) globalThis.addEventListener?.(e, wake, true);
/* one file of sound, asked for again if the line drops */
async function get(f) { for (let n = 0; ; n++) try { const r = await fetch(new URL(`../snd/${f}.mp3`, import.meta.url)); if (!r.ok) throw Error(r.status); return await r.arrayBuffer(); } catch (e) { if (n > 2) throw e; await new Promise(r => setTimeout(r, 900 * 3 ** n)); } }
/* everything off at once, and back. For an ending that switches the game off */
export function cut(v) { if (main) main.gain.setTargetAtTime(v && on ? .8 : 0, ac.currentTime, .004); }
/* the last scrap of a sound over and over, the way a machine sounds when it hangs */
export function stuck(sec) { if (!ac || !on || !clip.heavy?.[0]) return; const s = ac.createBufferSource(), v = gain(.5, main); s.buffer = clip.heavy[0]; s.loop = true; s.loopStart = .012; s.loopEnd = .074; s.connect(v); s.start(0, .012); s.stop(ac.currentTime + sec); }
export function setMute(m) { on = !m; if (main) main.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .02); }
const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
/* the echo has to match the speaker's own rate (often 48k), unlike ordinary sounds, so it is stretched to fit */
function echo(ch) { const k = SR / ac.sampleRate, n = Math.floor((ch[0].length - 1) / k), b = ac.createBuffer(ch.length, n, ac.sampleRate); ch.forEach((c, j) => { const o = b.getChannelData(j); for (let i = 0; i < n; i++) { const u = i * k, a = u | 0; o[i] = c[a] + ((c[a + 1] ?? 0) - c[a]) * (u - a); } }); return b; }
/* a sound problem must never stop the fight */
export function start() { try { open(); } catch (e) { console.warn('No sound:', e); try { ac?.close?.(); } catch { } ac = null; dead = true; } }
function open() {
  if (dead) return; if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
  const lim = ac.createDynamicsCompressor(); Object.assign(lim.threshold, { value: -4 }); lim.ratio.value = 8; lim.knee.value = 6; lim.attack.value = .002; lim.release.value = .12; main = gain(on ? .8 : 0, ac.destination); lim.connect(main);
  Object.assign(bank, clip); for (const k in raw) bank[k] = raw[k].map(ch => { const b = ac.createBuffer(ch.length, ch[0].length, SR); ch.forEach((c, i) => b.copyToChannel(c, i)); return b; });
  hits = gain(1, lim); sfx = gain(1, hits); mouth = gain(1, lim); const cv = ac.createConvolver(); cv.buffer = echo(raw.street[0]); cv.connect(gain(.55, lim)); room = gain(1, cv);
  lines = gain(1, lim); dip = gain(1, lim); under = gain(1, dip); stay = gain(1, under); tune = gain(1, stay); crowd2 = gain(1, lim); crowd = gain(.0, crowd2); murmur(); crowd.connect(gain(.35, room));
 
}
export function hype(h) { if (ac) crowd.gain.setTargetAtTime(.07 + h * .16, ac.currentTime, .4); }
/* everything goes quiet but the hits: just before an ending lands */
export function hush(on) { if (!ac || !dip || !!on === hushed) return; hushed = !!on; dip.gain.cancelScheduledValues(ac.currentTime); dip.gain.setTargetAtTime(on ? .02 : 1, ac.currentTime, on ? .05 : .02); crowd2.gain.setTargetAtTime(on ? .02 : 1, ac.currentTime, on ? .05 : .02); } let hushed = false;
export function duck(v) { if (ac) { bed?.bus.gain.setTargetAtTime(v < .5 ? .5 : 1, ac.currentTime, .15); tune.gain.setTargetAtTime(v < .5 ? .33 : 1, ac.currentTime, .15); } }

/* how loud, how much of the street you hear, how much the pitch can wander */
const MIX = { alarm: [.34, .3, 0], tick: [.5, .15, .03], inhale: [.7, .1, 0], exhale: [1, .12, 0], lamp: [.9, .3, .05], drone: [.8, 0, 0], beat: [.9, 0, 0], draw: [.6, .3, 0], light: [1.2, .12, .07], heavy: [1.15, .2, .06], block: [1, .1, .08], parry: [1.1, .22, .04], grab: [.85, .08, .08], thud: [.8, .12, .07], slam: [1.3, .25, .05], rail: [1.1, .28, .05], clatter: [1, .3, .06], ko: [1.1, .4, 0], boom: [.7, .35, .04], step: [.16, .05, .15], swing: [.45, .06, .1], bigswing: [.6, .1, .08], bell: [.5, .3, 0], ui: [.4, 0, .02], ooh: [.4, .3, .05], cheer: [.36, .3, .05], hey: [.3, .3, .05], plate: [1.1, .2, .05], chain: [.9, .15, .06], scratch: [.8, 0, .04], lock: [.7, 0, .02], crunch: [.95, .3, .06], smash: [.75, .25, .05], quake: [.75, .3, .06], burst: [.8, .35, .05], epic: [1.1, .35, 0], iron: [1, .3, .04], snap: [1.1, .2, .05], rush: [.9, .2, .03], taken: [.9, .3, 0], wrong: [.9, 0, .02], right: [.8, 0, 0], ready: [.7, 0, 0], paid: [.9, 0, 0], buzz: [.8, .3, 0], pw: [.9, .25, 0] };
const PEOPLE = { ooh: 1, cheer: 1, hey: 1 }, BIG = { light: .75, heavy: .5, slam: .35, rail: .35, clatter: .3, ko: .1, boom: .4, plate: .35, crunch: .35, smash: .4, quake: .35, burst: .35, epic: .1, iron: .4, taken: .4, pw: .45 };
/* k: which sound, p: how hard, x: where along the street, wait: seconds from now */
export function play(k, p = 1, x = 0, wait = 0) {
  if (!ac || !on || !bank[k]?.length) return; const now = ac.currentTime, t = now + wait, own = k.slice(0, 3) === 'pw-' ? 'pw' : k, [g, wet, wob] = MIX[own];
  if (t - (lastAt[k] ?? -9) < .035) return; if (PEOPLE[k]) { if (t - crowdAt < .7) return; crowdAt = t; } lastAt[k] = t;
  const n = bank[k].length; let i = Math.random() * n | 0; if (n > 1 && i === lastTake[k]) i = (i + 1) % n; lastTake[k] = i;   // never the same take twice running
  const s = ac.createBufferSource(), v = gain(g * p); s.buffer = bank[k][i]; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * wob; let end = v;
  if (ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = Math.max(-.6, Math.min(.6, (x || 0) / 6)); v.connect(end); } s.connect(v); end.connect(sfx); if (wet) { const w = gain(wet, room); end.connect(w); } s.start(t);
  if (k === 'drone') { v.gain.setValueAtTime(g * p, t + 1); v.gain.setTargetAtTime(0, t + 1, .35); s.stop(t + 3.2); }   // eight seconds of hum as recorded: only ever a short swell, never left on over what comes after
  if (BIG[own] && !hushed) { dip.gain.cancelScheduledValues(t); dip.gain.setTargetAtTime(BIG[own], t, .008); dip.gain.setTargetAtTime(1, t + .12, .16); }   // the beat steps back so the hit lands
}
/* a full bar going on: everybody has their own */
export const surge = (id, x) => play(bank['pw-' + id]?.length ? 'pw-' + id : 'burst', 1, x);
/* one of his lines, unless somebody is still talking. The music steps back while he says it */
export const speaks = (id, when) => LINES[id]?.[when]?.length || 0;
export function voice(id, when, x = 0, wait = .14) {
  const L = LINES[id]?.[when]; if (!ac || !on || !L) return; const t = ac.currentTime, turn = L.turn = ((L.turn ?? -1) + 1) % L.length, b = said[L[turn]]; if (!b || t < quiet) return; 
  /* he starts just after the bang that goes with it, and stands in the street like every other sound: about as loud as a punch, from his own side, with the street's echo on him. While he talks the music gives a little and the hits hardly, each on a tap of its own, so a punch in the middle of it doesn't bring them up again */
  const s = ac.createBufferSource(), at = t + wait, end = at + b.duration, v = gain(1.4), w = gain(.3, room); let from = v; s.buffer = b; s.connect(v); if (ac.createStereoPanner) { from = ac.createStereoPanner(); from.pan.value = Math.max(-.4, Math.min(.4, (x || 0) / 8)); v.connect(from); } from.connect(mouth); from.connect(w); s.start(at); quiet = end + .15;
  for (const [g, to] of [[under, .75], [hits, .92], [crowd2, .85]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(to, at - .02, .035); g.gain.setTargetAtTime(1, end - .08, .16); }
}
/* for tests: listen to what is really coming out */
export const tap = () => { const a = ac.createAnalyser(); a.fftSize = 2048; main.connect(a); return [a, ac]; };
