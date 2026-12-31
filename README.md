# Fight Klub

A fighting game about a circle of friends, played in the browser. The name lives in one place: `name` at the top of `world/world.js` (and the `<title>` in `index.html` and `app/app.webmanifest`).

- `world/` is what makes it this game: the name, the fighters, the arenas. Start with `world/world.js`.
- `engine/` is the fight itself: rules, camera, drawing, sound, menus. It names nobody.
- `art/` holds the drawings, `snd/` the sounds, `img/` the arenas: the street behind, the people, the vehicles and a picture for the select screen.
- `app/` makes it installable on a phone, and brings a new version on. Once there is a newer one, UPDATE comes up over every screen: small in a fight, where it takes two presses. UPDATE on the title asks by hand.
- `tools/` holds the tests, the stand-in maker and the publish step.

To play it on a computer: `python3 -m http.server` in this folder, then open http://localhost:8000

## Changing a fighter

Everybody is one entry in `FIGHTERS` in `world/world.js`. Somebody drawn has a file of their own in `world/fighters`, like `ro.js`. Somebody not drawn yet is a **stand-in**: a mannequin that can already fight.

What you can change without a drawing:

| | |
|---|---|
| `name`, `role` | what the select screen says |
| `stats` | speed, power, reach, out of five. Only for show |
| `weight` | how long their blows take. 1 is the middle, higher is slower |
| `mass` | how hard they are to knock about. 1 is the middle |
| `might` | how much their blows take. 1 is the middle. Set it so nobody wins too often in `node tools/rounds.mjs` |
| `power` | what a full meter does (all the kinds are listed above `POWERS` in `engine/sim.js`) |
| `code` | the five buttons that set off their finisher: `L` punch, `H` kick, `G` throw |
| `combos` | the presses they are known for, and what each is called |
| `combos`: `auto`, `rush`, `x`, `same` | a string that goes on by itself once a blow lands, one that closes the last step, how hard that blow is, and an entry that is left off the pause list. `power.roll` starts a string straight away while the power-up is on. The rolling punch in `ro.js` uses them all |
| `special`, `toss`, `ending` | the full meter special, the throw and the finisher |
| `power.shot` | a free kick in place of a power that lasts: the move `shot` in `art/`, and the ball in `engine/shot.js`. See `gus.js` |
| `special.tone`, and `leap` and `smash` on one of its blows | he turns his power's colour for it; he jumps for that blow, this high; the ground cracks under it, 1 is the most. See `pun.js` |
| `power.skin`, `power.grow`, `power.pose` | the colour their skin turns while the power is on, how much bigger they get, and the move they do as it comes on. See `pun.js` |
| `throws` | for somebody who throws things: `things` (the kinds are in `engine/thrown.js`) and `hand`, where the hand is in each picture of the throwing move. That move needs `throws=1` and `out` in `tools/draw/moves.py`. See `ahmz.js` |
| `ending.week` | the frames of the finisher in which the loser flies through days and nights (`engine/week.js`), with a `day` event for each one. See `ahmz.js` |
| `ending.vault` | the frames of the finisher played in the bank (`engine/vault.js`, 40 up): `from`, `to`, `shut` when the loser is gone, and `open`, `spin` and `bolts` for the door by frame. See `gus.js` |
| `ending.cell` | the frames of the finisher played in the padded cell (`engine/cell.js`, 40 up): `from`, `to`, and `lamp` (how bright) and `sway` (how far it swings) by frame. See `yas.js` |
| `ending.props` | things in the finisher (`engine/props.js`): `ball` (`keys` are `[frame, metres ahead, height]`, gone at `to`) and `smoke` (a cigarette from `from`, lit for `flame` frames, `at` says where the mouth is in each picture; `drawn: 1` if the pictures already show one, then `at` is its burning end and only smoke is added). See `gus.js` |
| `ending.cannon` | the van with the cannon in it (`engine/cannon.js`): where the van is, how far its door is open, where the cannon is, and when it is lit and fired, all by frame. See `bk.js` |
| `ending.third` | somebody or something else in the finisher, out of the same drawings: `[{ from, to, behind }]`, with what it does in `c` and where it is in `cx`, like `a` and `ax`. `crew: { c: 1 }` lets its walking go round and round. See `aram.js` and `hass.js` |
| `ending.hack` | the finisher breaks the game itself: the loser is deleted, the bars fall off, the screen sticks, goes black and says who did it (`engine/hack.js`, what each number means is at the top). With a film in front of it the breaking starts when the film ends. See `aliab.js`; `python3 tools/hackfilm.py <folder of clips>` makes his film out of the five shots |
| `ending.motor` | a car that pulls up behind them (`engine/motor.js`). See `aram.js` |
| `call2`, `ending2` | a second finisher and its own six arrows. Both are shown, and the first arrow picks one, so the two must not start the same way. Nobody has two at the moment: Ro's other one is put away in `ro.js` as `spare` |
| `ending.open`, `ending.back`, `ending.front` | from which frame the rail behind the winner is out of the way, and how many metres he needs behind him and in front of him |
| `ending.lift` | how much higher or lower each loser is held between two frames, for pictures that are drawn at different heights |
| `ending.face` | who faces which way by frame, for when they walk round each other: `a` the winner, `v` the loser, `[frame, 1 or -1]` |
| `toss.hoist` | the pictures of a throw in which the other one is held up with their feet off the floor |
| `bent` | `[move, picture]`: the picture to use for being doubled over or turned round by a blow. Pick one with both feet on the ground. Without it the pictures of the fall are used |
| `catch` | what makes a well timed guard take hold of the arm and throw them: `cost`, seconds of power each catch uses up; `hurt`, how much of an ordinary throw it is worth |
| `made.trap`, `made.stick`, `made.reply` | hands like Ro's. `trap` (forward and punch) goes through a guard once in `pry` ticks, for `pried` of its damage. `stick` (back and punch) turns a blow at the head or body away in the ticks between `feel`, and `reply` hits back by itself. Low blows, jumps, specials and grabs beat it, and any hit on him while his hands are out counts as a counter. `AFTER` in `engine/sim.js` keeps down what can follow either of them. See `ro.js` |
| stretching | arms and legs that reach across the ring: `rubber=` the picture where the limb is home again, in `tools/draw/moves.py`. `pack.py` then notes how far each picture reaches (`tips`), the blow lands at whatever length meets the other one, and nothing can follow before it is home. From far out it hurts less (`THIN` in `engine/sim.js`). A move called `snare` is a throw from too far away: the hand goes out and brings them in. See `wishah.js` |
| `stands` | `'left'` or `'right'`, if lettering on their clothes only reads properly on one side |

A stand-in's colours and height (`cm`) are in `world/standins.json`. After changing them: `python3 tools/standins.py <id>` (needs Pillow and numpy).

## Replacing a stand-in with a real drawing

1. Draw them from the side, facing right, head to toe, and film or animate each move: idle, walk, back, block, crouch, jab, cross, low, kick, sweep, air, airkick, hit, down, win, and a throw.
2. Pack the pictures the way `art/ro.json` and `art/ro-*.webp` are: sheets of cut-out pictures, with where the feet are in each.
3. Copy `world/fighters/ro.js` to `world/fighters/<id>.js` and change what is in it.
4. In `world/world.js`, put them in place of their `standin(...)` line, and take them out of `world/standins.json`.
5. `python3 tools/joins.py <id>`: works out how each blow runs into the next, so a chain doesn't jump. Again after every repack.
6. Run the tests below.

Pun, Gus, Yas, Ahmz, BK, Scribz, Aram, Hass and Wishah were cut out of blue screen clips with `tools/draw`: `key.py` takes the blue away, `moves.py` says which pictures of which clip are which move, `swing.py` and `pack.py` write `art/`, and (a new fighter needs a line in `POSE` there; somebody in a long coat also needs one in `TURN` in `swing.py`), and `grips.py` marks where people can hold him.

To make somebody more muscular without new clips, run the cut pictures through `bulk.py` and pack from the folder it writes, `swing.py` first. Look at every picture afterwards: it can swell a face. Ahmz is not done that way any more: `tools/draw/ahmz.py` makes his pictures, with his head set right and level on a neck you can see, over lower shoulders (`where()`, `build()`, and `whole()` where an arm is in the way). Never pack him from the clips again, that brings the wrong head back.
To give somebody more moves later without packing everything again, make an entry with only the new ones (see `ro-low` in `moves.py`), `pack.py` it, then `merge.py <id> <id>-low` and `tools/joins.py <id>`.

## Adding an arena

One file in `world/arenas`, one entry in `PLACES`, and a 960 by 720 picture `img/arena-<id>.webp`. The street behind is one drawing, `img/back-<id>.webp`, stood up with `backdrop()` from `engine/scenery.js`; the bus, the taxi and the cars are drawings too (`vehicle()`, `img/car-*.webp`, with the hub of each wheel written down in `CARS` so it can turn). The people watching are in `img/crowd-<id>.webp`, everybody standing in the top row and cheering underneath, and who stands where is `crowd` in `PLACES`. `tools/draw/place.py` cuts all of them out of a drawing on a plain background. Lamp posts, trees and street signs are in `engine/street.js`.

## Music

`snd/music-menu.mp3` and `snd/music-fight.mp3`, set in `MUSIC` at the bottom of `world/world.js`: which part loops, and how loud. The fights draw from the tunes in `FIGHTS` like a shuffled deck: all of them once before one comes round again, never the same one twice running.

Somebody's own track for their ending: `sh tools/anthem.sh song.mp3 bk 63.5` cuts it, then add it to `ANTHEMS` there. Its drop lands on the big hit (`node tools/hits.mjs`). To put every blow on the beat, give the ending a `song` with `beats`, as in `world/fighters/yas.js`.

When a round ends on an ending, that song goes on under the next round, and the one after, until somebody else does theirs, the match is over or it is a rematch (`LOOPS` in `world/world.js`, `lay`, `carry` and `tense` in `engine/audio.js`). Their track runs into a loop of the same song on the same beat. As somebody gets low on health the bass goes out of it and the air swells on every beat; it stops when the arrows are in, and the ending lands on its own drop. To make a loop: `python3 tools/carry.py bk song.mp3 27.26 34.044`, from and to in the song, a whole number of bars apart. It says how well the end runs into the start; under about .6, look for a better place. `off` is .25 minus where the loop starts in the song, plus where his own track starts in it. A song with no loop goes back to the fight music, as before. A Rumble has no second round, so there it only goes on over the last screen; a tournament starts every fight afresh.

## Sounds

`snd/<name><take>.mp3`; `CLIPS` in `engine/audio.js` says how many takes, `MIX` how loud, how much echo and how far the pitch may wander. One kind of moment, one name: do not reuse a sound for something else. `crunch` a car, `smash` a blow that sends somebody, `quake` hitting the ground, `burst` everything at once, `epic` the one blow of an ending, `iron` a steel door, `snap` a parry, `rush` a special starting, `taken` a round won, `wrong` a wrong arrow, `right`, `ready`, `paid`, `buzz` the next man in the Rumble, `pw-<fighter>` their own power-up. Those are made by `tools/sounds.py` from two CC0 packs; the rest were recorded.

## Voices

`voice` in somebody's file: what they say at the start of a round, when their power comes on, when they grab somebody, on their special and in their finisher. Each is a list of files in `snd/`, taken in turn.

## Tests

    node tools/defence.mjs
    node tools/specials.mjs
    node tools/combos.mjs
    node tools/chains.mjs
    node tools/steal.mjs
    node tools/rounds.mjs
    node tools/smooth.mjs
    node tools/sides.mjs
    node tools/ratings.mjs
    node tools/online.mjs

Each ends with PASS or FAIL, but for `rounds.mjs`, which says how long a round lasts and who wins how often. `LONG` in `engine/sim.js` sets the length.

## Grabs, a full meter and the finisher

All of this is on in the game (`sim.plus` is 1). `tools/next.mjs` tests it. TRAINING on the title has a short lesson for each.

- A full meter has two buttons. POWER (I) powers up, throws harder and breaks out. SPECIAL (O) is only ever the special. In `sim.js` they are `S` and `X`, and neither looks at which way he is pointed.
- `engine/call.js`: the finisher, a code of arrows. Each fighter's is `call` in `world/fighters/`, out of U D L R.
- `engine/grabs.js`: throws by direction. Their names are `grabs` in `world/fighters/`.
- `engine/beam.js`: the light from the sky.
- A Rumble with friends: `engine/party.js` gets everybody together, `engine/many.js` keeps their devices in step. Whoever opened it plays the real one and never waits. `node tools/many.mjs` tests it over bad lines.
- Each device has a name of its own (`fkdev`, kept on it), so whoever loads the page again, or whose phone dies, gets back their own place, points and fight. Somebody silent for 20 seconds in the street is taken out of the list (`DEAD` in `party.js`). Two Rumbles opened at the same moment become one.
- The street everybody waits in before it: `engine/yard.js`. Each device plays its own fighter and says where they are; hits, throws and the ball are sent separately and always arrive. Nothing in it counts, so it never has to match to the centimetre.
- What the host can change (`engine/rules.js`): the list there makes the settings screen, and `engine/rumble.js` plays by it. King of the street is in there too. `node tools/rules.mjs` plays every kind to the end, and `node tools/many.mjs 6 rules` plays them over bad lines.
- The four games: GROUP FIGHT on the title opens the screen to choose on (`engine/modes.js`, used for the settings as well). To add one, give it an entry in `MODES`, a picture in `PICS`, its three lines in `HOW` and a value for `mode` in `rules.js`.
- Tag teams (`engine/tag.js`): one of each side in the street, the others behind the rails at their own end. SPACE swaps, only from your own end; whoever waits gets health back. Every number is in `TAG`.
- The tournament (`engine/cup.js`, drawn by `engine/draw.js`): a bracket of four or eight. `f` is only the two who are fighting, `old` is everybody, and it is an ordinary fight in between. Two computers against each other are never shown. `sim.ended` says whether all of it is over; `phase` alone is only this fight.
- `node tools/many.mjs 4 tag` and `node tools/many.mjs 4 cup` play those two over bad lines, `node tools/rules.mjs 3 tag` and `3 cup` play them right through.
- `node tools/next.mjs` tests its rules. `PLUS=1` in front of `online.mjs`, `rounds.mjs` or `smooth.mjs` runs that one with the new rules on.

## Stealing a chain

`engine/steal.js` has the rules, `engine/faceoff.js` the screen, `node tools/steal.mjs` the test.

- Two blows that land within four steps of each other both land, and nobody steals anything. The stronger one staggers the other for longer, the faster one is up first (`stats` and `weight` in `world/fighters`).
- After three hits STEAL IT comes up over the head of whoever is in the chain. SPACE (ENTER for player two, STEAL on a phone), or a fresh tap away, as a hit lands: the fight stops and both pick in secret. Hit beats throw, throw beats guard, guard beats hit. One go in a chain, and too soon is a go.
- Whoever called it wins: a chain of their own, from one. They lose: the next hit is `HARD`. The same twice: two hits go to the faster one, two throws to the stronger one, two guards push them apart. A guard that wins leaves the other WIDE OPEN for a second and a half (`OPEN`): they can do nothing in it, not even break out.
- In a Rumble only those two stand still (`f.lock`), and a blow from anybody else ends it. One against one the whole fight stops (`s.face`).
- What the other one picked is never drawn before the event `faced`. Online that waits until it is certain.

**The normal face-off has no cards** (`?oldsteal` on the address brings them back): `engine/charge.js` draws the two of them charging at each other in slow motion, and what they pick grows out of that pose. No rule changes and nothing of a pick shows before the reveal is certain. The pictures (`art/charge`) are made by `tools/slowmo.py` out of the ones already there. It is on because of `data-charge` on body in index.html; take that out and everybody has the cards again. Everything in one face-off has to come from ONE drawing of the person (pose, H, G, B and T, the punch landing on them): next to another drawing of the same face it looks like somebody else. One against one it is a split screen: `img/reels/<id>-c.reel` (tools/charge-film.py, from the filmed clips) is the run and the wind-up, and a hit that gets through is the filmed punch. Whoever has no film is the drawn one in front of a painted world. Two who have both been filmed for it (`POSE`, `img/reels/<id>-p.reel`, tools/pose-film.py with the numbers in pose-film.json) hold one pose in slow motion, and both picks carry on from that same shot; the winner's half then takes the whole screen (`act()`, `Reel.add()`), and the film goes the moment the fight has the blow land. Ro and Aram had all four filmed. The other ten are ONE still each, taken apart and moved like a puppet by `tools/pose-puppet.py` (with `tools/fists.py` for the fist that comes right up to the camera): nothing is generated, so it is free. Pun has a second set, green (`pun-x.reel`), shown when his power is on as the screen splits.

## Training

`engine/gym.js` is the screen and `engine/school.js` what happens once something on it is pressed. `STEPS` is the list of basic lessons: what to say, which buttons light up (`on`), how many times, what the other fighter does meanwhile, and how it knows it was done. `PARTS` are the four chapters. What has been done is kept on the device (`fkschool`).

Every named combo of a fighter is a lesson by itself, made out of `combos` in `world/fighters` and `world/skills.js`, so a new one needs nothing here. The first time it is shown (`play`), and SHOW ME does it again. Three times landed and it is learnt. Both endings can be practised the same way. It changes no rule of the fight.

## Ratings and skill sets

`engine/rating.js` has the rules, `engine/locker.js` how it looks, `world/skills.js` everything there is to open, `node tools/ratings.mjs` the test.

- Each fighter goes from 60 to 99 on each device, by fighting (`WORTH`) and by learning in training. At 99 he hits 10% harder (`BOOST`). It is kept in `fkrate`.
- What a fighter could always do is open from the start. A rating opens four new combos, two power-ups and five skill sets. A new combo only works in a fight once it has been learnt in training.
- What somebody goes into a fight with is a kit: rating, power-up, skill set, finisher, combos. `wear()` puts kits on by changing the tables the fight reads, so it has to be called before a round, with the same kits on every device. `tidy()` throws out anything that hasn't been earned.
- Online each side tells the other what it has, and the host's `start` (or line-up, in a Rumble) carries the kits both wear. RATINGS COUNT switches the extra strength off for everybody, and so does RATINGS MAKE YOU STRONGER in the Rumble's settings.
- The computer always comes as he is. Two players at one keyboard get their skill sets and not the extra strength.
- After changing a power-up or a skill set: `node tools/ratings.mjs 5 ro` says what each of them does to how often he wins. Within about 10 either way is fine.

## Cards (being tried out)

Open the game with `?cards` at the end of the address. It takes the place of ratings by fighting, unlocks and learning in training. Without it nothing is different. Win a fight, pick one of three things to learn, and it is up on the screen in the next one. Do it in real fights (a combo 3 times, a power-up 2 times, 2 rounds won with a skill set) and it is his for good. The rating is only how many he has won, 60 to 99.

- `engine/deck.js` has the rules (`node tools/deck.mjs` is the test), `engine/hand.js` everything on the screen, `engine/show.js` a fighter doing a move on a menu, out of his own sheets. `img/street.webp` is Edgware Road behind it, cut from `back-edgware`. `art/cards` are the small stills for the stamp in a fight and the box after it (`python3 tools/cards.py`, after a change to somebody's sheets or moves).
- It is kept in `fkcards`, apart from the ratings in `fkrate`. The first time it is opened, whatever had been unlocked there comes along.
- `Deck` answers to the same names as `Rating`, and `Hand` to the same ones as `Locker`, so the rest of the game doesn't have to know which it is. A kit with `d: 1` in it comes from cards.

## Playing online

The title screen shows everybody who has the game open. Tap a face and it comes up on their screen; if they press FIGHT, you are both picking fighters. Anybody already fighting shows as IN A FIGHT. Tapping your own face says who you are, and until then you show as SOMEONE. INVITE A FRIEND makes a link that puts whoever opens it straight into a fight with you, and calls the phones of friends who aren't there but have allowed it.

Who can see each other: everybody. There is one room for the whole game, `LOBBY` in `engine/online.js`, and its code is in this public repository, so it keeps nobody out. All that is said in it is which face somebody is and whether they are fighting. The relay is ours (`relay/`), with free public servers behind it. A browser driven by a program, and any copy that isn't at the game's own address, gets a lobby of its own (`TEST`), so testing never shows up on anybody's title screen. Two copies on your own computer still find each other there.

- `engine/meet.js`: where the two find each other. Free public message servers, all of them at once, locked with a key made from the room's code. They come with no promises: if one closes, put another in `SERVERS`.
- `engine/link.js`: the line. Straight from one device to the other if the networks allow it. If not, after about seven seconds, everything goes by way of whichever message server answers quickest.
- `engine/net.js`: one fight on two devices. Only button presses travel. Late ones are guessed, and if the guess was wrong the fight goes back a few steps and is put right.
- `engine/here.js`: who is on, and calling them.
- `engine/online.js`: the screens, who picked whom, and starting every round together.

Story mode is `engine/story.js` (one long group chat, the replies, the fights) and `engine/clip.js` (the films between the messages). It is only for whoever has the code, and its words and films are not in this repository: `world/sealed` is encrypted, `engine/lock.js` opens it, and `tools/seal.mjs` makes it from a folder kept elsewhere. Never commit the readable version, and keep the story out of comments and commit messages.

The Royal Rumble is `engine/rumble.js` (the rules, on top of `sim.js`) and `engine/ring.js` (what is on the screen). Up to eight in there at once (`MOST`), and whoever won the last one with friends wears a crown worth two points. Low on health and into the rails puts somebody over them, but they hang on (`HANG`, `PULL`, `CLING`): whoever is quick knocks them off, or they climb back in. You go for whoever you walk towards. `node tools/rumble.mjs` plays a lot of them. `node tools/shot.mjs` tests the free kick.

An ending with `calm` (see `scribz.js`) drifts back and forth through its last move until the next round, never twice the same way, so it doesn't look like a loop.

Rules for `engine/sim.js`, or the two fights drift apart: no sines, cosines or powers without `even()`, no randomness, and everything a fighter carries has to be a plain value. After any change to it run `node tools/online.mjs`, and the same with Bun, which has Safari's kind of engine. The number on the last line must be the same in both. Both players have to be on the same build.

## Publishing

    sh tools/publish.sh /tmp/site

What is in that folder goes on the `gh-pages` branch.

## Where a finisher ends

The fight stays in the place its film ends in, and the next round is there too. `ENDS` in `world/worlds.js` says which picture in `img/ends/`, its colours and what the ground is made of. `place`, `mid`, `lay` and `locked` on the ending say where the loser is in it. `tools/arms.py` takes a figure out of a drawn shot and puts moving arms on one; `tools/fill.py` paints over the hole. Films shot whole, with a black figure for the loser (Mo, Gus, Aram, Pun, Hass), go through `tools/reel.py` and then `python3 tools/stand.py film <id>`, which takes the figure out and notes where the real one stands. What has to stay in front of them, like Gus's burning ball, is cut out as a layer of its own. Where nothing else shows what is behind the figure, `plates` puts in a drawing of the same place without him, and `trace` with `keys` is his outline by hand. The uncleaned source films are not in here: keep them out of `img/reels/` when publishing.

## Full-screen shots
`node tools/films.mjs`: who has been filmed for the specials. FILMED in engine/scenes.js has to match the files in img/reels: put a fighter on it when his parts a and v are in. Against somebody who isn't on it, a special or an ending is cut from the attacker's own shots (alone and instead in scenes.js). Their own special is fought blow by blow. Online, the films are fetched before the bell (up to half a minute) and an ending waits up to eight seconds for its film. A fight that won't load sends both back after 75 seconds (STUCK in engine/online.js).

`engine/reel.js` cuts one fighter's filmed shots together with whoever they are fighting: the stare-down before the first bell, the special, and the winner walking out of the smoke. When a special lands (`scene()` in `engine/sim.js`) the fight stands still, the shots from `engine/scenes.js` play on the fight's own clock, and it goes on where the last shot left them: on the floor in a crater, or falling out of a wrecked car (`Wreck` in `engine/scenery.js`). A blocked special shows nothing, and the finishers are left alone. `img/reels/<id>-n|a|v.reel` holds the drawings (n: stare-down, a: what they do, v: what is done to them). No file, no shot: the fight goes on without it.
For a new fighter: write their lines in `tools/draw/shots.py`, film one 15-second clip, find its cuts with `python3 tools/cuts.py <clip>`, put the times in `tools/reels.sh` and run `sh tools/reels.sh <folder with the clips> <id>`.

## Off the bus (the platform fight, `?brawl`)

A test link, not in the menus: `/?brawl` goes on to `brawl.html`. Use `/?brawl` rather than `brawl.html` itself, because a new build is only taken on by the front page. Knock them off the bus roof, three lives each; the more they are hit, the further they fly. 1 v 1, 3 or 4, the computer or two on one keyboard. No online play yet.

- `engine/brawl/sim.js` is the rules (60 steps a second, no drawing, no clock, seeded), `brain.js` the computer, `draw.js` the picture (flat canvas, the normal sheets in `art/`), `main.js` the screens, keys, thumbs and pads.
- Nobody holds a weapon: everybody fights with their own drawings. What drops in is his own power-up. `EVEN` in `sim.js` evens out who wins.
- A heavy on the ground can be held back (`FULL`): harder the longer. With his power on every heavy is bigger, and one held all the way and let go is his own special from the other game (`SPECIAL`, blow by blow out of `world/world.js`), which uses the power up.
- `node tools/brawl.mjs 40` checks every move of everybody and lets the computer fight itself (all cores, about 15 seconds).
- Only Ro has drawings for running. The others lean into their walk.
