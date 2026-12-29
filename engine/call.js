/* The ending, called in like something from a long way up: a row of arrows, his own, typed against the clock. One wrong one and it starts again from the first.
   Get it right and everything goes quiet for a moment, and then it lands. Run out of time and they come round and get away, with next to nothing left, once in a round.
   A full meter that was kept for it forgives the first mistake, and whoever it lands on starts the next round hurt.
   call in world/fighters: U up, D down, L left, R right, as they are on the screen whichever way he faces */
import { of } from './cast.js';
export const CALL = { any: 'UDLRUD', ...Object.fromEntries(Object.entries(of('call')).filter(([, v]) => v)) }, ARROWS = 'UDLR';
/* a second ending of his own (ending2), for whoever has one: it has to start with another arrow, and the first arrow pressed picks it */
export const CALL2 = of('call2');
/* somebody who has only brought his second one, by name (rating.js): then CALL has its arrows */
export const ALT = {};
/* in 60ths. OPEN_AT: when the clock starts. TIME: how long he has. SILENCE: between the last arrow and the ending. WEAK: the health of somebody who got away. HURT: what the next round starts without */
export const OPEN_AT = 26, TIME = 330, SILENCE = 74, WEAK = 14, HURT = 15;
