/* Everything the engine knows about the fighters it is told by world/. of('power') gives { ro: his power, ... } for everybody who has one. */
import { FIGHTERS } from '../world/world.js';
export const of = key => Object.fromEntries(FIGHTERS.filter(f => f[key] !== undefined).map(f => [f.id, f[key]]));
