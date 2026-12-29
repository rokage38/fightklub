/* What somebody's rating opens, for every fighter. Everybody starts on 60 and it goes up to 99 (engine/rating.js).
   Everything a fighter could do before there were ratings is open from the start. Only what is in here has to be earned.
   powers: other things a full meter can do, chosen in place of his own. The kinds are listed above POWERS in engine/sim.js.
   combos: [rating, presses, move, name, how it ends]. Once the rating is there he can learn it in training, and only then does it work in a fight. The steps on the way that nobody has yet are filled in by STEPS */
const A = 66, B = 78, C = [62, 70, 76, 84];
const S1 = 'H L H', S2 = 'L L dL H', S3 = 'fL L L H', S4 = 'L H L L H';
const own = (powers, ...combos) => ({ powers: powers.map((p, i) => ({ at: [A, B][i], secs: 7, pose: 'roar', ...p })), combos: combos.map(([str, mv, name, mod], i) => ({ at: C[i], str, mv, name, mod })) });
export const SKILLS = {
  pun: own([{ name: 'NO BRAKES', through: 1, dmg: 1.5, colour: '#ffb347' }, { name: 'LIGHT ON HIS FEET', speed: 1.35, dmg: 1.7, colour: '#6fd6ff' }],
    [S1, 'butt', 'SIT DOWN', { end: 'stun' }], [S2, 'upper', 'RIB CAGE', { end: 'launch' }], [S3, 'kick', 'NO NECK', { end: 'floor' }], ['L L L L H', 'lunge', 'DEADLIFT', { end: 'floor', smash: .45 }]),
  gus: own([{ name: 'COMPOUND INTEREST', twice: .65, colour: '#ffd23c' }, { name: 'CLEAN SHEET', soft: .75, heal: .8, colour: '#8fd0ff' }],
    [S1, 'upper', 'GIVE AND GO', { end: 'launch' }], [S2, 'teep', 'UNDER THE WALL', { end: 'push' }], [S3, 'kick', 'EARLY KICK OFF', { end: 'floor' }], [S4, 'kick', 'HAT TRICK', { end: 'floor', smash: .45 }]),
  yas: own([{ name: 'RED HOT', kick: 1.5, dmg: 1.5, colour: '#ff6a3c' }, { name: 'NO SLEEP', heal: 2.2, speed: 1.2, colour: '#9dff6a' }],
    [S1, 'knee', 'WHO SAID THAT', { end: 'launch' }], [S2, 'kick', 'HOT FLOOR', { end: 'floor' }], [S3, 'lunge', 'DON\'T LOOK', { end: 'push' }], [S4, 'upper', 'FULL MOON', { end: 'launch', smash: .45 }]),
  mo: own([{ name: 'NIGHT SHIFT', speed: 1.3, dmg: 1.35, colour: '#7f9bff' }, { name: 'FULL TANK', armour: 1, soft: .7, dmg: 1.1, colour: '#ffc04a' }],
    [S1, 'upper', 'RED LIGHT', { end: 'launch' }], [S2, 'kick', 'SPEED BUMP', { end: 'floor' }], [S3, 'lunge', 'TERMINAL FIVE', { end: 'push' }], [S4, 'kick', 'LONG HAUL', { end: 'floor', smash: .45 }]),
  aliab: own([{ name: 'SECOND OPINION', twice: .7, speed: 1.1, colour: '#9fd8ff' }, { name: 'DO NOT DISTURB', soft: .7, heal: .8, colour: '#e9d3ff' }],
    [S1, 'upper', 'PLOT TWIST', { end: 'launch' }], [S2, 'kick', 'FOOTNOTE', { end: 'floor' }], [S3, 'lunge', 'BLACK TIE', { end: 'push' }], [S4, 'kick', 'AS I SAID', { end: 'floor', smash: .45 }]),
  aram: own([{ name: 'DOUBLE APPLE', secs: 6, heal: 1.8, colour: '#7dff9a' }, { name: 'COUSINS ON THE WAY', secs: 6, twice: .5, colour: '#ffcf5a' }],
    ['dL dL H', 'upper', 'MINT LEAF', { end: 'launch' }], [S2, 'kick', 'CHECK THE BILL', { end: 'floor' }], [S3, 'lunge', 'VALET', { end: 'push' }], [S4, 'kick', 'HOUSE RULES', { end: 'floor', smash: .45 }]),
  ro: own([{ name: 'STILL WATER', soft: .65, heal: .9, colour: '#8fffe1' }, { name: 'STRAIGHT THROUGH', through: 1, dmg: 1.25, colour: '#ff8f6a' }],
    [S1, 'teep', 'STICKY HANDS', { end: 'push' }], [S2, 'upper', 'LOW GATE', { end: 'launch' }], [S3, 'kick', 'NO SHADOW', { end: 'floor' }], [S4, 'lunge', 'WHITE TRAINERS', { end: 'floor', smash: .45 }]),
  bk: own([{ name: 'SLOW BURN', secs: 8, heal: 1.1, soft: .9, colour: '#a6ff7a' }, { name: 'SPIN CYCLE', kick: 1.5, dmg: 1.2, speed: 1.12, colour: '#ff8ad8' }],
    [S1, 'kick', 'REVOLVING DOOR', { end: 'floor' }], [S2, 'upper', 'ASHTRAY', { end: 'launch' }], [S3, 'lunge', 'NO REPLY', { end: 'push' }], [S4, 'kick', 'LEFT ON READ', { end: 'floor', smash: .45 }]),
  hass: own([{ name: 'PARK THE BUS', secs: 8, soft: .5, armour: 1, colour: '#8fb4ff' }, { name: 'LATE WINNER', twice: .9, dmg: 1.2, colour: '#ffd23c' }],
    [S1, 'upper', 'THROUGH ON GOAL', { end: 'launch' }], [S2, 'knee', 'NUTMEG', { end: 'push' }], [S3, 'kick', 'CORNER FLAG', { end: 'floor' }], [S4, 'upper', 'EXTRA TIME', { end: 'launch', smash: .45 }]),
  ahmz: own([{ name: 'NO GUARD', through: 1, dmg: 1.55, colour: '#ff5f5f' }, { name: 'FIFTH ROUND', heal: 2.2, speed: 1.15, colour: '#7dffcf' }],
    [S1, 'knee', 'STEP IN KNEE', { end: 'launch' }], [S2, 'kick', 'CUT THE ROPE', { end: 'floor' }], [S3, 'teep', 'PAD WORK', { end: 'push' }], [S4, 'kick', 'MAIN EVENT', { end: 'floor', smash: .45 }]),
  scribz: own([{ name: 'SPINNING ROOM', twice: .95, speed: 1.12, colour: '#c79bff' }, { name: 'ONE MORE', speed: 1.3, dmg: 1.55, soft: .85, colour: '#ffe05a' }],
    [S1, 'upper', 'TWO FOR ONE', { end: 'launch' }], [S2, 'kick', 'WET FLOOR', { end: 'floor' }], [S3, 'lunge', 'TAXI', { end: 'push' }], [S4, 'kick', 'LOCK IN', { end: 'floor', smash: .45 }]),
  wishah: own([{ name: 'OPEN PLAN', speed: 1.3, soft: .8, colour: '#8dffd0' }, { name: 'OVER BUDGET', through: 1, dmg: 1.3, colour: '#ffb84a' }],
    [S1, 'upper', 'ROOF TERRACE', { end: 'launch' }], [S2, 'kick', 'BLUEPRINT', { end: 'floor' }], [S3, 'lunge', 'SITE CLEARANCE', { end: 'push' }], [S4, 'kick', 'FINAL DRAFT', { end: 'floor', smash: .45 }]),
};
/* the blows on the way to those, for whoever has nothing there yet */
export const STEPS = { 'H L': ['hook', { far: 1 }], 'L L dL': ['low'], 'fL L': ['hook'], 'fL L L': ['cross'], 'L H': ['knee'], 'L H L': ['hook'], 'L H L L': ['cross'], 'L L L': ['hook'], 'L L L L': ['cross'] };
/* The skill sets, the same for everybody. One at a time, and each of them gives something up for what it adds, so none is simply better.
   give: how much his blows take. take: how much he is hurt. fill: how fast his meter fills. hold: how much his throws take. reach: how much further away he can grab from, in metres. sharp: how many more 60ths a guard counts as just in time. pace: how fast he walks */
export const STYLES = [
  { at: 60, name: 'ALL ROUND', plus: 'As he comes.', minus: '' },
  { at: 63, name: 'PRESSURE', plus: 'The power bar fills 30% faster', minus: 'you take 6% more', fill: 1.3, take: 1.06 },
  { at: 68, name: 'GRAPPLER', plus: 'Grabs from further, throws hurt 30% more', minus: 'punches and kicks take 5% less', hold: 1.3, reach: .16, give: .95 },
  { at: 74, name: 'COUNTER', plus: 'Half as long again to block just in time', minus: 'walks 10% slower', sharp: 4, pace: .9 },
  { at: 81, name: 'BRICK WALL', plus: 'You take 6% less', minus: 'walks 12% slower, the bar fills 10% slower', take: .94, pace: .88, fill: .9 },
  { at: 87, name: 'ALL IN', plus: 'Hits 12% harder', minus: 'you take 12% more', give: 1.12, take: 1.12 },
];
