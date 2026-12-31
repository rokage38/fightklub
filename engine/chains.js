/* Free chains: what comes next depends on where the last blow left him, not on a list. Only when sim.free is set, see sim.js.
   A blow leaves him: stand (on his heels), bent (doubled over), turn (his back to you), air, floor. Each press does one thing in each of those places.
   mv: L0 to L2 are his own light blows and H0 to H2 his heavy ones, counted round, so everybody has all of them; low, sweep and lunge if he has them.
   to: where it leaves him. end: as in combos.js. bounce: slammed down so hard he comes back up. scoop: picks him up off the floor, once a chain */
const DO = {
  stand: { L: ['L0', { rate: 1.1 }], fL: ['L1', { to: 'turn' }], dL: ['low', { to: 'bent' }], H: ['H0', { to: 'bent' }], fH: ['lunge', { end: 'push' }], dH: ['sweep'] },
  bent: { L: ['L1', { to: 'stand' }], fL: ['L2', { to: 'turn' }], dL: ['low', { to: 'bent' }], H: ['H1', { end: 'launch' }], fH: ['H0', { end: 'push' }], dH: ['sweep'] },
  turn: { L: ['L2', { to: 'stand' }], fL: ['L0', { to: 'turn' }], dL: ['low', { to: 'bent' }], H: ['H2', { to: 'bent' }], fH: ['H0', { end: 'push', shove: 1.5 }], dH: ['sweep'] },
  air: { L: ['L0', { rate: 1.15 }], fL: ['L1', { rate: 1.1 }], dL: ['L2'], H: ['H1', { end: 'floor' }], fH: ['H0'], dH: ['H2', { bounce: 1 }] },
  floor: { L: ['low', { end: 'launch', scoop: 1, far: 1 }], H: ['sweep', { end: 'launch', scoop: 1, far: 1 }] },
};
DO.floor.dL = DO.floor.fL = DO.floor.L; DO.floor.dH = DO.floor.fH = DO.floor.H;
const kits = {}, HAND = new Set(['trap', 'reply', 'snare', 'low', 'sweep', 'lunge', 'airkick']);
const kit = (id, M) => kits[id] ||= (o => { for (const [k, m] of Object.entries(M)) if (m.hit && !HAND.has(k)) o[m.big ? 'H' : 'L'].push(k); if (!o.H.length) o.H.push('kick'); return o; })({ L: [], H: [] });
export function doing(id, sit, pre, b, M) {
  const [k, mod = {}] = DO[sit][pre + b], K = kit(id, M), mv = M[k] ? k : k === 'low' ? K.L[1 % K.L.length] : k === 'sweep' || k === 'lunge' ? 'kick' : K[k[0]][k[1] % K[k[0]].length];
  return { mv, mod: { ...mod, ...(k === 'low' && mv !== 'low' ? { at: 'mid' } : {}), ...(k === 'sweep' && mv !== 'sweep' && !mod.end ? { end: 'floor' } : {}) }, str: pre + b };
}
/* where he is now */
export const sitting = g => g.mv === 'down' ? g.air ? 'air' : 'floor' : g.mv === 'hit' && g.pose || 'stand';
/* the presses he has not used on him yet there, for the computer */
export const left = (f, sit) => Object.keys(DO[sit]).filter(k => !f.ch.includes(` ${sit}|${k} `));
