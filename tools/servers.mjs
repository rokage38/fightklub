/* Are the servers two players meet on (engine/meet.js) up, and quick enough to carry a fight? Both sides on each in turn, sending as often as a fight does.
   node tools/servers.mjs   (Node 22 or later) */
import { Meet, SERVERS, code } from '../engine/meet.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), N = 200; let good = 0;
for (const at of SERVERS) {
  globalThis.MEET = [at]; const c = code(), back = []; let there = 0; const A = new Meet(c, true, { up() {}, say() {}, bytes: (b, s) => { there++; A.bytes(b, s); } }), B = new Meet(c, false, { up() {}, say() {}, bytes: b => back.push(performance.now() - new DataView(b).getFloat64(1)) });
  const t0 = performance.now(); while (performance.now() - t0 < 9000 && !(A.up.length && B.up.length)) await wait(50); const up = performance.now() - t0;
  if (!(A.up.length && B.up.length)) console.log(`${at.url}  NOT REACHED`);
  else { for (let i = 0; i < N; i++) { const b = new ArrayBuffer(45); new DataView(b).setFloat64(1, performance.now()); B.bytes(b, B.up[0]); await wait(45); } await wait(1500); back.sort((a, b) => a - b); const at90 = q => Math.round(back[Math.floor((back.length - 1) * q)]); if (back.length > N * .9) good++; console.log(`${at.url}  up in ${Math.round(up)} ms, ${there} of ${N} got there, ${back.length} came back: ${at90(0)} ms at best, ${at90(.5)} usually, ${at90(.95)} at worst`); }
  A.close(); B.close();
}
console.log(good ? `${good} of ${SERVERS.length} can carry a fight` : 'NONE OF THEM CAN'); process.exit(good ? 0 : 1);
