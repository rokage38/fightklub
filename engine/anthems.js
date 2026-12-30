/* Whoever wins has their own track on their ending (ANTHEMS in world/world.js), started so that its drop lands on the big hit. In a Rumble the last one standing gets it, straight from the drop. */
import { ANTHEMS } from '../world/world.js';
/* seconds from the start of each ending to its big hit, as it plays with the slow motion in it: node tools/hits.mjs */
export const HITS = { ro: 11.42, 'ro+1': 11.05, pun: 5.75, gus: 7.62, yas: 6.92, aram: 9.93, bk: 10.08, hass: 8.88, ahmz: 4.57, scribz: 9.48, wishah: 3.08 };
export const keyOf = (id, alt) => alt && HITS[id + '+1'] ? id + '+1' : id;
export const anthemOf = (id, alt = 0) => ANTHEMS[keyOf(id, alt)] || ANTHEMS[id];
export const all = ids => ids.flatMap(id => [ANTHEMS[id], ANTHEMS[id + '+1']]).filter(Boolean);
