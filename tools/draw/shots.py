# writes requests.json for generate_video_batch: eight fighters, one 15 second clip of ten shots each
import json
R = {
2: ('550e5ff1-54f0-4252-8814-cfa10add3e56','c10a8233-12ce-467d-a1c6-23e142b4a304','7f1576cf-3423-486d-a3c6-93821a61fed8'),
3: ('e0ac0720-5491-47e4-aa2d-a4e02cfaf4f7','7dc4e837-45a8-4afb-b0b6-1342e629dea5','a2c78238-f6d7-4b4c-be49-1e1a385e0cd0'),
4: ('10cf2032-16bc-4eec-b5d4-1c511e4caa49','b50681b6-0d46-444c-80ed-b013f0e2edc1','781aea70-6cc5-4dd5-91a4-3adfd5928697'),
5: ('166d68f5-f436-466d-a0ca-7515ff0f6eda','fc8832f2-7579-40d7-bc96-8ceda747f3d7','5da151cf-41dd-4a88-827e-14f807dd949d'),
6: ('087acf2c-17c9-4a4e-b63f-e8c9baf797c8','15be6263-6202-46ce-9cbc-70058d24a74c','7bf43cfb-bd51-449d-8bcc-e80e282c9c68'),
7: ('c32169fe-3e03-4909-b378-b5af3de5afed','85091a8f-eeda-4a13-9c71-fc5c8a48a846','50b9508c-fa41-4140-add6-a68aa6a0b75e'),
8: ('ff10697f-38a1-4663-b14f-fcdd6e3035bd','dd18139e-8013-4bb2-9a1b-2bd826d61295','ad614051-b626-45a0-8b1f-d280e653d71d'),
9: ('e609274c-bfb9-4880-807f-5374fc84501f','c1d801c5-fa89-43d6-ab17-10a3f1a82d07','9853e1a5-43bb-4cb4-8601-126b2d026c2e')}
# look; place; stomp; rush; fist; dive; win
F = {
2: ('a very broad, heavy, powerful young man, short dark hair, black sunglasses pushed up on his head, thin moustache, cream striped open shirt over a white T-shirt, mint green shorts, white trainers. In shots 2 to 5 his skin has turned deep green with rage; in every other shot it is his normal colour', 'the cracked green plain under a storm',
 'he towers over the lens, green-skinned and enormous, lifts one knee and slams his foot down beside the camera in 0.4s; the ground splits open and slabs of green earth jump up around him',
 'he charges straight at the lens like a bull, head low, shoulders filling the frame, the ground exploding behind every step, huge green fists pumping, roaring',
 'he twists his whole body and drives one gigantic green fist into the lens; it swells in extreme foreshortening until the knuckles fill the frame, rings of air breaking around it, his roaring face behind it',
 'he comes down on the camera from high above with both fists locked together over his head, already huge in the frame, roaring, green storm clouds ripping open behind him. He fills the frame',
 'he strides out of a wall of rolling smoke towards the lens, cracks his thick neck to one side, pulls his sunglasses down onto his eyes and grins'),
3: ('a lean man with slicked-back black hair, sharp jaw, light stubble, cream short-sleeved open-collar shirt with a pale leaf pattern, dark blue jeans, white trainers', 'the floodlit green football stadium with bank notes in the air',
 'he towers over the lens on the pitch, slams the sole of his foot down on a black and white football beside the camera in 0.4s; a ring of grass and bank notes bursts outwards, shirt whipping up',
 'he sprints straight at the lens with the football at his feet, leaning forward, grass and bank notes ripped up behind him, eyes locked on the camera, the stands smeared by speed',
 'he plants one foot and strikes the football straight into the lens; the spinning ball swells in extreme foreshortening until it fills the frame, rings of air breaking around it, his cold face small behind it',
 'upside down in the air in an overhead kick against the floodlights, his boot whips down at the camera and swells until the sole fills the frame, bank notes spinning around him. He fills the frame',
 'he strides out of a wall of rolling smoke towards the lens, straightens his collar, brushes one shoulder with two fingers and gives a small smirk, bank notes falling'),
4: ('a man with a short black quiff faded at the sides, thin round glasses, short black beard, thin silver chain, black T-shirt, black cargo trousers, white trainers. He has the wide unhinged grin of a maniac in shots 2 to 5', 'the black and white ink mountains under a red sun',
 'he towers over the lens, head tipped far to one side, grinning, lifts one knee and slams his foot down beside the camera in 0.4s; a great splash of black ink bursts outwards around it',
 'he runs straight at the lens bent low like an animal, fingers spread, laughing, glasses flashing white, black ink torn up behind him, perspective bending with the speed',
 'he twists his whole body and drives a straight punch into the lens; the fist swells in extreme foreshortening until the knuckles fill the frame, black ink bursting around it, his laughing face behind it',
 'he falls straight at the camera with arms spread wide, laughing, already huge in the frame, the giant red sun behind him, scraps of black ink trailing off him. He fills the frame',
 'he strides out of a wall of rolling smoke towards the lens, pushes his glasses up with one finger, tips his head to one side and slowly starts to grin'),
5: ('a man with thick messy wavy black hair, full black beard, black bomber jacket with a small white pattern over a white T-shirt, black trousers, black trainers with white soles', 'the purple mountains at sunset',
 'he towers over the lens against the low sun, breathes out a long cloud of white smoke, lifts one knee and slams his foot down beside the camera in 0.4s; a ring of golden dust bursts outwards, jacket whipping up',
 'he sprints straight at the lens leaning far forward, jacket flapping, a wall of purple and gold dust ripped up behind him, his right fist drawn back, eyes blazing',
 'he twists his whole body and drives a straight punch into the lens; the fist swells in extreme foreshortening until the knuckles fill the frame, rings of golden dust breaking around it, his shouting face behind it',
 'he falls straight at the camera fist first from high above, already huge in the frame, shouting, jacket torn back by the wind, the burning sun and purple clouds behind him. He fills the frame',
 'he strides out of a wall of rolling smoke towards the lens, shrugs his jacket straight, runs a hand back through his hair and lifts his chin'),
6: ('a man with a black baseball cap, short black beard, light grey hooded puffer jacket over a black top, black track trousers with a white side stripe, white trainers. Calm, sleepy eyes', 'the moonlit violet city across the water',
 'he towers over the lens against the giant moon, hood up over the cap, lifts one knee and slams his foot down beside the camera in 0.4s; a great ring of violet water bursts outwards, jacket ballooning',
 'he comes straight at the lens spinning like a top just above the water, one leg out, jacket and spray whipped into a spiral round him, his calm face snapping back to the camera on every turn',
 'he twists his whole body and drives an open palm into the lens; the hand swells in extreme foreshortening until the palm fills the frame, rings of air and water breaking around it, his calm sleepy face small behind it',
 'he drops straight at the camera feet away, one heel leading, already huge in the frame, hood and jacket torn upwards by the wind, the giant moon behind him. His body fills the frame',
 'he strolls out of a wall of rolling smoke towards the lens, hands in his jacket pockets, tugs the peak of his cap down over his eyes and shrugs'),
7: ('a man with short black hair, neat short black beard, plain red football shirt with white sleeves and no badge, dark blue jeans, white trainers', 'the red football stadium full of red and white flags',
 'he towers over the lens, a burning red flare held up in one hand, lifts one knee and slams his foot down beside the camera in 0.4s; a ring of red smoke and dust bursts outwards',
 'he sprints straight at the lens leaning far forward, red smoke pouring behind him, flags smeared by speed, his right fist drawn back, shouting',
 'he twists his whole body and drives a straight punch into the lens; the fist swells in extreme foreshortening until the knuckles fill the frame, red smoke blown apart in rings around it, his shouting face behind it',
 'he falls straight at the camera knee first from high above the stadium lights, already huge in the frame, shouting, shirt torn back by the wind, red smoke ripping open behind him. He fills the frame',
 'he strides out of a wall of rolling red smoke towards the lens, wipes his mouth with the back of his hand, thumps his chest twice with a fist and grins'),
8: ('a lean, muscular man with short messy black hair, round glasses with orange lenses, short black beard, olive green T-shirt, black Muay Thai shorts with orange trim, white hand wraps, black ankle supports, bare feet', 'the sea rocks at sunset',
 'he towers over the lens standing in shallow water against the sunset, lifts one knee high to his chest and stamps his bare foot down beside the camera in 0.4s; a great ring of orange water bursts outwards',
 'he sprints straight at the lens across the shallow water, wrapped hands high, leaning far forward, two walls of orange spray ripped up behind him, eyes burning over his glasses',
 'he leaps and drives a flying knee into the lens; the knee swells in extreme foreshortening until it fills the frame, rings of air and spray breaking around it, his snarling face small behind it',
 'he falls straight at the camera elbow first from high above, the point of the elbow already huge in the frame, teeth bared, the orange sun and clouds behind him. He fills the frame',
 'he strides out of a wall of rolling smoke towards the lens, pulls the wrap on one hand tight with his teeth and looks into the camera over his orange glasses'),
9: ('a man with fair skin, short ginger beard, orange knitted beanie, olive green hooded parka over a dark navy zip-up top, black trousers, white trainers. Loose and swaying like a drunken kung fu master, eyes half closed', 'the misty green peaks with pink petals in the air',
 'he sways over the lens on one leg, half asleep, then suddenly slams his other foot down beside the camera in 0.4s; a ring of grass and pink petals bursts outwards, parka ballooning',
 'he comes staggering straight at the lens at terrifying speed, weaving from side to side, body leaning at impossible angles, parka flying, petals ripped up behind him, a lazy grin',
 'he sways back, then whips a loose drunken-boxing fist into the lens, thumb and first finger curled as if holding a cup; the hand swells in extreme foreshortening until it fills the frame, petals blown apart around it, his sleepy grin behind it',
 'he falls backwards out of the sky at the camera, arms folded behind his head as if in bed, then rolls over and brings an elbow down, already huge in the frame, petals and clouds behind him. He fills the frame',
 'he comes swaying out of a wall of rolling smoke towards the lens, wobbles on one foot, catches himself, wipes his mouth with his sleeve and grins'),
}
P = '''SOUND. No music of any kind, no voices. Only wind, blows and breaking metal.

15-second hand-drawn anime film, a fight reel in ten separate shots: one man is shown first as the one who strikes and then as the one who is struck. His opponent is never seen.

CHARACTERS. THE FIGHTER (face <<<image_1>>>, body and clothes <<<image_2>>>): {look}. Same face and clothes in every shot. No blood, no wounds. Nobody else anywhere.

EDITING. 10 shots, hard cuts only, no fades, no black frames. He is always in the middle of the frame and large in it. Shots 1 to 5 have the light and colours of <<<image_3>>>; shots 6 to 10 are at night under a dark blue sky.

LOOK. Hand-drawn 2D anime with the character design of the pictures, sakuga of a modern fight series: confident black ink line that turns rough and loose when he moves fast, smear drawings, extreme foreshortening, hard two-step shading, big solid black shadows, cold rim light. Water, dust and debris are flat hard-edged ink shapes. Rich painted backgrounds. No text, no captions, no flash frames.

SHOTS.
1 (0-1.5s) SIDE-ON EXTREME CLOSE-UP, slow tremble: his face in strict profile facing right, nose at the centre of the frame, eye locked on someone just out of frame, jaw clenching, wind moving his hair or clothes. Behind him {place} of <<<image_3>>>.
2 (1.5-3s) EXTREME LOW ANGLE from the ground of <<<image_3>>>: {stomp}.
3 (3-4.6s) BODY CAMERA racing backwards in front of him, low over the ground of <<<image_3>>>: {rush}. Perspective bending with the speed.
4 (4.6-6s) CLOSE, HANDHELD: {fist}.
5 (6-7.3s) STEEP LOW ANGLE, fast: {dive}.
6 (7.3-8.6s) EXTREME CLOSE-UP, HANDHELD jolt: a fist that is only a solid black silhouette is already buried in his cheek from the right; his head snaps to the left, cheek rippling, eyes screwed shut, teeth gritted, clear drops of sweat flying off him.
7 (8.6-10.2s) TRACKING straight up beside him, close: he is hurled up through torn night clouds, turning over backwards head over heels, arms and legs flailing loose, mouth open, his body filling half the frame, the lights of a night city spinning far below.
8 (10.2-11.8s) LOW ANGLE MEDIUM, square on to the side of a dark parked car on a night street of brick terraced houses: his back slams into its doors in 0.3s, the metal folds in around him, every window bursts, the car lifts and skids; he stays there stuck in the crushed side, facing the camera, head dropped.
9 (11.8-13.3s) TOP-DOWN close above him, PULL-BACK that stops while he is still large: he hits a night street on his back in 0.3s, arms spread, the asphalt caves into a round crater under him, slabs of road jump up at the lens, cracks race outwards, dust rolls away in a ring.
10 (13.3-15s) LOW ANGLE MEDIUM, PUSH-IN: {win}. The smoke never stops moving.

TALK. Nobody speaks.'''
out = []
for i, (look, place, stomp, rush, fist, dive, win) in F.items():
    t = P.format(look=look, place=place, stomp=stomp, rush=rush, fist=fist, dive=dive, win=win); assert len(t) < 5050, (i, len(t))
    out.append({'index': i, 'params': {'model': 'kling_4_5_preview', 'duration': 15, 'resolution': '1080p', 'aspect_ratio': '16:9', 'prompt_mode': 'director', 'prompt': t, 'medias': [{'value': m, 'role': 'image_references'} for m in R[i]]}})
json.dump({'requests': out}, open('requests.json', 'w')); print([(o['index'], len(o['params']['prompt']), len(o['params']['prompt'].split())) for o in out])
