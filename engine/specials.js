/* What a full meter also buys: hold towards him and press power. One run of blows that cannot be dropped once the first has landed, and cannot end the round. The first one can be blocked, jumped or parried, and then the meter is gone.
   by: the blows, [move, what is different about it]. dmg is the health it takes. rate: how fast. hold: how many ticks it stays before the next.
   end: launch, floor, push, pull, as in combos.js. hang: he is stopped where he stands. The first blow runs at him: see special() in sim.js */
import { of } from './cast.js';
export const SPECIAL = of('special');
/* The code that sets off an ending: his own five buttons, one ring at a time. The next ring starts when the last button has been hit, so it goes at the pace of whoever is playing.
   A ring that is missed comes round again; two may go wrong, with the third the chance is gone.
   HOLD: before the first ring starts. LEN: how long each ring takes to close. EARLY, LATE: how far off still counts (a thumb on glass is always a little late), SPOT: how far off is dead on. In 60ths */
export const CODE = of('code');
export const HOLD = 45, LEN = [62, 48, 45, 42, 40], EARLY = 13, LATE = 16, SPOT = 6, AGAIN = 20, MISSES = 2, due = s => s.from + LEN[s.note];
