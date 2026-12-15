# 008d: Spirit Warrior's model gets bones: he stands and runs
Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).
Version 10 (2026-12-15): the user's rulings on verify round 2, through the hub, after the user played the builder's replay of both places in their own browser, also in slow motion: "I literally couldn't find it in slow Allow both". Gap A (the inner elbow) and gap B (the wrist in the flight) are allowed (reading 20, places 2 and 5). G2 is explained (reading 23). No game code changes. Changed: reading 20. New: reading 23.
Version 9 (2026-12-15): the user's rulings on verify round 1, through the hub, after the hub showed them the second body running and the feet-beam flight in the game. The chin: "keep the chin as approved" (CHIN2 A). The flight and the one pixel: both fine (STRICT2 A), "התעופה נראית בסדר" (the flight looks fine). The second body: fix the test body (BODY2 A), and find out why its feet sank: "the sinking feet probably don't matter right now but they point to a problem, I would like them to look at why this happens". The 52 open lines: not passed on the builder's reading (REST52 B); the tester judges them itself. No game code changes. Changed: reading 7. New: reading 22.
Version 8 (2026-12-15, wording only): the tester's items V7-1 to V7-11 are settled (reading 21). The user, through the hub: "READ11. A: OK all 11 readings, as the game does today." No behaviour and no code changes. Changed: criteria 6, 8, 9 and 13, readings 16, 17 and 20, out of scope. New: reading 21.
Version 7 (2026-12-14, built, approved by the user through the hub): "I am fine with your plan", in answer to "Do you OK the final plan (v7), including the two new tiny gaps?". The user's rulings in it:
- **How he stands:** "When he stands its with the B pose , if 2-3 seconds pass he starts the A fighting stance animation loop". After seeing it: "The stance looks a bit weird from behind but I can put my finger on why / the standing animation is good I like it", and of two corrected poses they picked "Fix 2, bigger": he no longer leans back, and his fists show from behind. New: criteria 18 and 19, reading 16. Changed: behaviour 1, criteria 1 and 6, the numbers.
- **The tester's wording questions:** accepted (reading 19), except the one about gaps in the black line, which gets a rule of its own: criterion 8 and reading 20.
- **The stickman:** "Don't bother fixing visual bugs for stickman, the stickman version is only for pure game logic, the model versions is the main one". So the beam of criterion 15 changes only with the model; the open question of version 6 is closed (reading 14). The general rule is in reading 18 and in the glossary.
- **The plain link:** "in general I want to change the direct local link sending you to the stickman instead of the model one", and on when: "I want to fix the link earlier so other people can playtest as soon as possible". New: behaviour 4, criterion 20, reading 17. Changed: criterion 12, out of scope. It replaces reading 4 of 008b.
- **From the second code review** (wording only, no new behaviour): reading 4 says what comes after a beam that went up, and reading 15 what a jump during a blow does. Reading 12: the figure is also told of every hit.
Version 6 (2026-12-14): the jump, the double jump and the flip are approved on the test page (through the hub): "Flips and jump I like it", "I like the running animations and the jumps as well as the double jumps". They named no direction for the flip, so it goes forward, as the page showed it first. The beam: "Feet beam is almost complete would prefer if the hand I pointed to paralleled the other hand during the animation"; with that change it goes in. STILL OPEN: whether the stickman's beam changes too (criterion 15, reading 14), and the standing pose, which stays as it is until the user rules. How it came to this: the user played the build: "The freezing mid jump doesn't look good we need an inbetween animation". In the air he now passes into a pose of his own instead of holding still. After watching a first try, the user asked for three changes (translated): the left leg leans too far to the side and looks slightly broken; each jump from the other leg; a flip on the double jump. Changed: behaviour 1, criteria 3, 5 and 8, readings 4 and 12, the numbers, out of scope. New: criteria 14, 16 and 17, reading 15. The user also found a gap between his feet and the feet beam in flight, and ruled "Now, in 008d": criterion 15 and reading 14 are new, and criterion 12 names the one exception. After a first try they asked that his feet fit the beam and that it looks like it comes from both, so he also gets a still flight pose.
Version 5 (2026-12-14): the user approved the chin fix of reading 13. No criterion changes.
Version 4 (2026-12-14): the user watched the three-move test and has no problem with the skeleton. One fault found, the chin in the run: criterion 13 and reading 13 are new. The rest is unchanged.
Version 3 (2026-12-14): approved by the user, through the hub, with no change of behaviour. "RUN. A: use the sprint, up to 2 times its own speed." "AIR. A: his legs hold still mid-step and go on when he lands." "SWAP. A: a new model comes with the same skeleton and bone names." "SPEC. A: spec 008d v2 OK. Start with the three-move test."
Version 2 (2026-12-14): the two open lines are filled in from an earlier code review (readings 3, 4, 6 and 12), and his legs now hold still in a jump. A draft for the user's OK.

## Why
With `?model=rodin`, **Spirit Warrior** is a still figure that slides over the **Stage**. With bones he breathes while he stands and moves his legs while he runs. The user also wants to swap his model later without redoing the moves: "put the models in the game in a way that is easily replaceable".

## Order of work
1. **The three-move test, first.** The user's OK (2026-12-13): "yes, write the three-move test on the board". Their worry: "the future animations will make the flaws more obvious". It is a trial on its own local branch. It is not merged and the blind tester does not check it.
   - **What it shows:** the model with bones, soft light, the thin line and his ground shadow, playing three moves from the model file: sprint (067), boxing (004) and high kick (084).
   - **How the user watches:** in their own Chrome, with buttons for the move, for play distance or close up, for the side to look from, and for slow motion. The sprint also has a button for the speed it would have in the game.
   - **What to look at:** joints that stretch or pinch (shoulders, elbows, hips, trousers), the right fist against the jaw in boxing, the line breaking or getting thicker at bends, flickering specks.
   - **The user then rules:** go on, fix the skeleton, or get a better model.
   - **The user's ruling (2026-12-14, through the hub):** "Only issue I found was the chin flapping too much during the running animation but I don't see a problem with the skeleton". So the build goes on with this skeleton and this model, and the chin gets fixed (reading 13).
2. **The behaviours below are built only after "go on".** The tester's checks are also written only then. With another ruling this spec gets a new version and a new OK.

## Behaviour
1. **He stands and he runs.** The player opens the game with `?model=rodin`. **Spirit Warrior** stands on the **Stage** with closed fists and breathes quietly. The player presses W: he goes smoothly into a run, with his legs and arms swinging. The player lets go: he goes smoothly back to standing. His legs move faster when he moves faster. He jumps: he goes smoothly into a jump pose with one knee up, opens his arms as he starts to fall, and lands back in his run or in his standing pose. The next jump raises the other knee. A second jump in the air is a flip. He stands with his chest out, his arms ready and his feet apart; when the player leaves him standing for 2 to 3 seconds, he passes into his fighting stance and keeps moving in it until the player does something.
2. **His look bends with him.** The soft light, the thin black line and the ground shadow follow his arms and legs in every pose. The line stays closed at his elbows, knees, shoulders and hips, and no line stays behind in the air.
3. **His model can be swapped.** The developer puts another model with the same skeleton in place of this one, and the new body stands and runs with no change to the moves or to the game's code. The player sees the new body at the same height, with the feet on the ground. The game plays exactly as it does with the **Stickman**.
4. **The plain link opens the model.** The player opens the game with no switch in the address. They get **Spirit Warrior's** model, with the loading sign first. The **Stickman** is still there for whoever asks for him with `?model=stickman`.

## Acceptance criteria
1. With `?model=rodin`, standing still, his chest and arms move slightly and his feet stay in place on the ground, until the fighting stance of criterion 19 starts.
2. With `?model=rodin`, running in any direction, his legs swing in turn, his arms swing against them, and he faces the way he runs.
3. Starting and stopping show no jump: he passes smoothly between standing and running. Leaving the ground and landing show no jump either.
4. Standing or running for a long time shows no jerk where the move starts over.
5. His legs move faster at full speed than while he speeds up. In the air they do not run; they run again when he lands.
6. He moves only where the game moves him: while he stands or runs, his body stays over the same spot as the stickman's would, and does not drift or jump back. In the fighting stance his hips sway from foot to foot (up to about 25 cm away from his spot, to either side) and his feet take small steps, but he stays around that spot for as long as he stands.
7. His hands stay closed fists all the time.
8. In every pose of criteria 1-5, 14, 15, 16, 17, 18 and 19, the line surrounds him with no gap that a person who searches for one would see, except the gaps the user has allowed (reading 20), and the light and the ground shadow show the same pose as his body.
9. Replacing the model file with a second body on the same skeleton (the builder supplies one for the test) shows that body standing and running, in its fighting stance, jumping, flipping and flying, 1.8 m tall, with the feet on the ground. Only model files change.
10. Replacing the model file with a body that lacks a bone the moves need counts as a failed load: the "The game didn't load" screen of 008b, never a broken figure.
11. With `?model=rodin`, the same inputs give the same hits, damage and positions as in 008c, and the loading rules of 008b hold.
12. With `?model=stickman`, every old check passes and nothing looks different from 008c.
13. While he runs, and in every other move, his chin does not flap: a player who looks at his face sees no chin or mouth that slides or stretches with the steps (the user's finding, 2026-12-14).
14. In a jump he never looks frozen mid-step: on the way up one knee is raised, around the top he passes smoothly into a falling pose with his arms opened to the sides, and he keeps that until he lands. Stepping off an edge shows the falling pose only.
15. While the feet beam flies him, level, steep or straight up, the beam starts at both of his feet with no gap a player would notice, from the first moment until it stops. With the model, his legs are straight and together, with the feet side by side in the middle of the beam. His arms lie along his body, the right one as the mirror image of the left one. Seen from behind, the beam does not hide his body. This is for the model only: the **Stickman's** beam stays as it was (the user, 2026-12-14).
16. Every jump raises the other knee than the jump before it. In the air neither leg leans out to the side: seen from the front or from behind, the raised knee, shin and foot point the way he faces.
17. A second jump in the air is one whole forward flip: he rolls up, turns over once, and opens upright into the rising or the falling pose. The flip is only how he is drawn: his position, his hits, his **Health** and the camera are the same as without it.
18. With the model, he stands straight, with his chest out and his chin level and without leaning back, both feet apart and turned out about alike, both soles flat on the ground, and his fists away from his body with bent elbows, so that both show from behind. He breathes in this pose.
19. When he has stood still for 2 to 3 seconds, he passes smoothly into his fighting stance: he shifts his weight, takes small steps, lifts a foot, and looks around, over and over, with no jerk where it starts again. While he passes into it his feet do not slide. A move, a jump, an attack or a hit ends it at once: he runs or jumps straight from it, without standing in the first pose in between. After that he has to stand still for 2 to 3 seconds again. The **Stickman** has no fighting stance.
20. The plain link, with no switch, shows **Spirit Warrior's** model, just as `?model=rodin` does, with the same loading rules. `?model=stickman` shows the **Stickman** and downloads no model file. `?character=test` shows the **Test Character** as before, with any `model=` or none.

## Numbers
| What | Value | Whose |
|---|---|---|
| Height | 1.8 m, as in 008b | User |
| Hands | closed fists | User (2026-12-13) |
| Standing move | the pose "B" with "Fix 2", as the user picked them: clip 093, 8.3 s long, at its own speed, with the chest out, the arms ready and the feet apart | the pose: User (2026-12-14); its angles: Tuning |
| Fighting stance | clip 040, 10.6 s long, at its own speed, as it is in the user's file | User (2026-12-14) |
| Standing still before the stance starts | 2 to 3 s | User (2026-12-14); the exact 2.5 s is Tuning |
| Time to pass into the stance, and out of it when he strikes | 0.5 s and 0.2 s | Tuning |
| Running move | clip 067 (sprint) | User (2026-12-14); its look is checked, not a number |
| How fast the legs go | follows his speed, up to 2 times the clip's own speed | User (2026-12-14) |
| Time to pass between standing and running | 0.15 s | Tuning |
| Time to pass into the pose in the air, and out of it on landing | 0.2 s and 0.15 s | Tuning |
| The change from the rising to the falling pose | from 8 m/s up to 8 m/s down | Tuning |
| The flip | one turn forward in 0.55 s; ended early within 0.12 s | Tuning |
| Width of the feet beam at his feet, and at its end | 0.3 m, about as wide as his two feet, growing to 0.8 m as before | Tuning |
| Time to close his legs when the feet beam starts | 0.1 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **There is no walk in this game.** One key press takes him to his full speed, 15.1 m/s, in a moment. The file's walk (089) fits about 1.6 m/s and its sprint (067) about 5.6 m/s. So he sprints, and the walk clip is not used.
2. **His feet may slide a little.** To match 15.1 m/s exactly, the sprint would have to play 2.7 times as fast, about 10 steps a second. The limit of 2 times keeps the legs readable. Sliding feet at full speed are not a fail.
3. **Running backwards or sideways:** right after a blow he faces the aim for a moment while he moves another way (007a). His legs then run forwards. That is not a fail in this part.
4. **In the air** he has two still poses, one for rising and one for falling, and his speed up or down decides how much of each he shows. He never runs in the air. This holds for everything that takes him off the ground:
   - a jump; the second jump in the air is the flip (reading 15), and then he rises or falls as before;
   - stepping off an edge: the falling pose;
   - a dash in the air: the pose that fits his speed up or down, with no pose of its own;
   - thrown or knocked up by an **Enemy**: the same two poses, until part 7;
   - the feet beam: while it flies him he holds a flight pose without breathing, lying along the flight: legs straight and together, toes pointed back, back straight, both arms along his body in the same way. Part 5 adds the real flight. When it ends in the air he passes into the falling pose and keeps it until he lands or jumps, also while he still rises.
   - From one of the two poses to the other he always passes smoothly, also when a jump turns a fall into a rise at once.
   - A hop so short that he lands before the pose is full shows only a part of it. The poses are made by the packing script and stay in the moves file, so a new body gets them too. Their legs start from the model's resting pose, which is even. The first try started from the standing move, where his left leg leans 19 degrees out and its toes point 52 degrees out (the right: 2 and 30), so the lean went along into the jump. A jump with a take-off and a landing of its own stays in part 7. The stickman keeps swinging its legs in the air, as before.
5. **The other moves still have no limbs of their own.** During a punch, a wave, a wind-up or a flinch he goes on standing or running. Pinned under the **Brute** he is squashed as in 008b. Parts 5-7 add them.
6. **The game owns his position.** A move's own travel over the ground is taken out; its up-and-down bob stays. Without this he would move twice: once by the game and once by the move.
7. **"The same skeleton"** means the same bone names and the same resting pose. This one has 59 bones with plain names (`Hips`, `LeftUpperArm`, `RightHand` and so on). The moves are kept in a file of their own, apart from the body, so a new body does not touch them. A model with another skeleton first needs its bones renamed or new moves; that is not part of this spec.
   - **Its feet bend at the toes (2026-12-15).** The moves stand him on the tips of his toes and bend the toes up, so the front of each foot has to hang mostly on the toe bone (`LeftToes`, `RightToes`), as on Spirit Warrior's body, where it carries 0.75 to 0.94 of the weight. A foot that hangs on the foot bone alone stays stiff, and its front goes through the floor while he runs: Spirit Warrior's own body, made stiff that way, sinks 4.5 cm. The builder's first test body did this and sank 8 cm (its block foot also reached 3 cm further forward than his). A test checks the rule for every body the tests know, and another looks at every point of the body in every picture of the run.
8. **Four bones for each spot.** The game's 3D engine lets at most 4 bones pull on one spot of the body. The model file has up to 12, so the weakest are dropped and the rest are scaled to add up to the whole. This touches about 13% of the body, mostly by a small amount. The three-move test already shows him this way.
9. **The model files change in this part.** The body is the one from 008b: the same 16,000 triangles, the same size and the same colours, now with bones. The rule of 008c that the file stays the same byte for byte ends here. The files are public, like the one before.
10. **The fists, the jaw and the eyes** keep the pose the moves give them. Fingers and face get no moves of their own.
11. **Another start of the random numbers is allowed,** as ruled for 008c: an **Enemy's** arms and legs may be at any point of their walking swing.
12. **What the figure is told** (the builder's side; a player sees only reading 4):
   - the figure is also told whether he stands on the ground, how fast he goes up or down, how many jumps he made, on the ground and in the air, and how many hits he took;
   - which move he plays is worked out inside the game's simulation, not in the page's start-up code, and a test plays a real fight to check it: five combo blows read right, left, right, left, right, the feet beam reads `superman` from its first step, and a pin reads `pinned`;
   - a figure that forgets a move name does not compile.
   - Left for the part that needs it: one shared clock for all moves with a length of their own (the punch, part 6).
13. **Why the chin flapped, and the fix.** The model file ties the chin about half to the head and half to the neck. In the sprint the head turns up to 42 degrees against the neck, so the chin slid up to 5 cm against the face. In the packed model the head alone carries the chin and the jaw, and the throat still bends with the neck. His head still moves with the run. The user watched Before and After and approved it (2026-12-14, through the hub): "Yes, use it".
14. **Why the beam stood apart from his feet, and the fix.** The beam starts straight below his middle, where his feet are when he stands. In flight he lies along his way, so in level flight his feet were about 1.3 m away from it.
   - Only the drawing changes: the beam is drawn from the feet the player sees to the same end point as before. It starts narrow, because at its full width it would hide him from behind.
   - The beam's hits keep their own line, start and width, so criterion 11 holds. In level flight an **Enemy** right below his body can still be hurt where no beam is drawn, as that line passes there.
   - The **Stickman** has the same gap, and had it before 008d. It stays (the user, 2026-12-14; reading 18).
   - In the first try he still held the standing move in flight, whose left leg leans out, so one foot was outside the beam. The flight pose is made from the even resting pose, like the jump.
   - The stickman keeps his own flight pose in any case.
   - The real flight, with arms and movement, stays in part 5.
15. **The legs and the flip.**
   - Only a jump changes the leg. Stepping off an edge or being thrown keeps the leg of the last jump. The second jump in the air counts as a jump too.
   - A jump in the air after stepping off an edge is also a flip, as it uses up the same jump.
   - Landing, a blow, a wave, being pinned, or the feet beam ends the flip early: he turns upright at once by the shorter way. A dash, or being thrown by an **Enemy**, does not end it.
   - The second jump during a blow, a ki blast or a wave: the flip starts as soon as that is over, if he is still in the air. If he lands, is pinned or starts the feet beam first, there is no flip.
   - The flip never moves the body the game counts with, so walls, hits and the camera do not know of it.
   - The stickman does not flip and does not change legs (criterion 12).
16. **Standing and the fighting stance.** The user picked the two poses and their order. The rest of this reading is the builder's and the hub's:
   - The time counts only while he stands still on the ground. Moving, jumping, a punch, a push, a ki blast, a wave, the feet beam, being thrown, being pinned, or any hit that takes **Health**, also a shuriken that does not move him, set it back to zero.
   - Turning the camera does not count as moving. An attack that does not move him, for example a punch that meets nobody, does count.
   - Charging ki on the spot is standing still: after 2 to 3 s of it he goes into the stance, as with any standing. Charging gets a move of its own later (out of scope).
   - Holding a move key against a wall that stops him is standing too: the time counts, and he goes into the stance with the key held.
   - From the stance he goes straight into the run, the jump or the flight. After a blow on the spot he goes back to the first pose within 0.2 s; a foot that was in the air may slide a little then. That is not a fail.
   - Both poses are only how he is drawn. His position, his hits and the box the game counts with do not move when he sways or steps.
   - His feet stand in the first pose exactly where the fighting stance begins. Because of that no foot slides when he passes from one to the other.
   - The angles are the hub's tries that the user picked, with one change: his feet were set flat on the ground.
17. **The address.** The model is what the player gets for any address, also with a `model=` value the game does not know. Only `model=stickman` gives the **Stickman**, and only `character=test` gives the **Test Character**.
   - Only `stickman` in small letters counts, as the browser reads the address: with the option given twice, the first one counts, and a letter written as a code (`stick%6Dan`) is that letter. Other capitals, an added space, or the option after a `#` give the model.
   - This replaces reading 4 and W15 of 008b, and criterion 4 of 008b now holds for `?model=stickman`.
   - If the model cannot load, the plain link ends on "The game didn't load" with the button, as 008b rules. It does not fall back to the **Stickman**.
   - **What the player will see until parts 5 to 7:** a punch, a wave, a wind-up and a flinch hit and hurt as always, but the model's arms do not move with them yet (reading 5). On the plain link that is now the normal view.
   - Checks and scripts that were written for the **Stickman** on the plain link have to open `?model=stickman`.
18. **The Stickman's looks are not fixed any more.** He stays in the game to try out the game's logic, and he must keep working: moving, hitting, being hit. A fault that only changes how he looks is not a fail, in this spec and in later ones (the user, 2026-12-14).
19. **The tester's wording questions U1 to U20,** accepted by the user on 2026-12-14, except the one about gaps in the line (reading 20):
   - **Standing (U1, U2):** it is enough that his breathing can be seen close up. His feet may shift or roll a few millimetres with it, but he takes no step. This holds until the fighting stance starts.
   - **Passing smoothly (U3)** in criterion 3 is about standing and running, leaving the ground and landing. The other changes have their own criteria (14, 15, 17, 19).
   - **How fast his legs go (U4, U5):** slower at any lower speed, not only in the first moment. His speed is how fast he really moves: against a wall that stops him, he stands.
   - **A dash from standing (U6)** shows the run.
   - **Over his spot (U7):** his hips may sway a little with the steps, as long as he does not drift.
   - **In the air (U8 to U12):** settled by version 6, reading 4.
   - **The chin (U14)** is checked close up: if an eye sees it slide or stretch, it fails.
   - **The fists (U15):** the fingers may move a little, as long as each hand always looks like a closed fist.
   - **His height (U16)** is 1.8 m in the resting pose of the model file. In the game he is lower, because his knees bend and his feet are apart: about 4 to 5 cm in the standing pose of criterion 18, and 2 to 9 cm in the fighting stance, where he moves up and down. The card the user saw said about 3 cm, for the old standing pose.
   - **The same skeleton (U17)** also means bones of the same length.
   - **A missing bone (U18, U19):** any bone the moves file gives a pose to, also a finger. It is a failed load like every other: 4 tries, then the message.
   - **The moves file (U20)** is part of the load: if it is missing or damaged, that is a failed load. The game has one body file and one moves file; the second body stays in the tests folder.
20. **Gaps in the black line (U13).** The user, 2026-12-14: "only issue I see is the gap in outline only being a problem if I can notice it while playing, I expect geometrical analysis that alerts me to a problem you find if its realistic to notice while directly searching which I then say if I allow or ont". For this spec it replaces "a player would notice" and T14 of 008c.
   - **How it is looked for:** by measuring, not only by watching. He is drawn in every move, from all sides, from below his shoulders up to steep above, at the camera's normal 6 m and at 3 m, where a wall pushes the camera. Every edge of him is checked for the line beside it: the outer edge, and an inner edge where one part of him stands clearly in front of another.
   - **A gap worth asking about (the builder's proposal, Tuning, the user can correct it):** on a screen of 1920 x 1080, at its real size, at least 3 points long, with no line there at all, for at least 0.1 s in a row. The line itself is about 1 point thick.
   - **What happens with it:** it is not a pass and not a fail. It goes to the user with a picture, the place, the size and the time, and the user says: allowed or not. Until then it is open (INCOMPLETE).
   - **Smaller or shorter gaps** are listed in one line, with no question.
   - **Not a gap:** a thinner or fainter line; a place beside black hair or black clothes, where a missing black line does not show (008c T6); the rim of a part in front of the same part in nearly the same colour, such as the edge of the white sole in front of the rest of that sole.
   - 008c stays as it is. A gap that was there before 008d is shown to the user in the same way.
   - **Measured on 2026-12-14** (builder, on the final code, about 15,000 pictures). The outer line has no gap worth asking about in any move, and the standing pose has none at all. The inner places:
     1. **ALLOWED by the user (2026-12-14, through the hub: "I barely found Allow both"): the jaw in front of the neck and the collar,** seen from the front: up to 12 points long, for the whole run, and for part of the stance, the jump and the flip.
     2. **ALLOWED by the user (the same answer): the elbow and forearm in front of the wrist and its wraps,** seen from above or behind: up to 10 points long and up to 0.8 s at a time, in the stance, in the passing into it and in the jump. **Also ALLOWED in the flight (2026-12-15, verify round 2, gap B):** up to 5 points and 0.12 s, seen from below him.
     3. **ALLOWED by the user (2026-12-14, with the OK on version 7): the white sole against the brown boot it belongs to:** up to 6 points and 0.4 s from 6 m, and up to 16 points and 0.4 s from 3 m, in the flight, the jump, the flip and the stance.
     4. **ALLOWED by the user (the same answer): a spot on the upper arm, at the sleeve or just below it:** up to 6 points and 0.3 s, in the stance and the jump.
     5. **ALLOWED by the user (2026-12-15, verify round 2, gap A: "I literally couldn't find it in slow Allow both"): the inside of the elbow,** where the forearm and its white wrap stand in front of the upper arm, with no line where the wrap meets the skin: up to 7 points and 0.18 s from 3 m, and up to 5 points and 0.25 s from 6 m, in the stance seen from the front and in the jump seen from his side.
   - An allowed gap is allowed at about the size written here: up to a third longer, in points or in time, is still the same gap. One that gets longer than that, or one in a new place, goes to the user again.
   - This rule also holds for the start of the feet beam at his feet (criterion 15), and for the flight. It is about Spirit Warrior's own body, not the second body.
   - Shorter than 0.1 s, so only listed: the same places in the run and in other moves, and a boot in front of the shin in the flip.
   - In the pose of 008c, without bones, the longest gap is 2 points. So these came with the moves, not with the model.
21. **The tester's wording items V7-1 to V7-11,** settled with the user's OK (2026-12-15): V7-1 reading 17; V7-2 criterion 6; V7-3 and V7-4 reading 16; V7-5, V7-6 and V7-7 reading 20 and criterion 8; V7-8 criterion 13: the chin is carried by the head alone in every move; V7-9 criterion 9: the second body plays every move; V7-10: a difference in the **Stickman's** looks is listed, not a fail (reading 18), as long as he still moves, hits and is hit as before; V7-11 criterion 14: only his arms are named for the falling pose: the raised knee comes partly down and the other leg moves too, as on the test page the user approved ("Flips and jump I like it").
22. **The user's rulings on verify round 1 (2026-12-15):**
   - **The chin:** the points that move 2 to 3 cm at the height of his chin hang on the neck and the shoulders: the collar right under his chin, which bends with the neck. The points of his face hang on the head and do not move against it. This is the fix the user approved in version 5, and it stays.
   - **The flight pose:** after its first 0.15 s it does not move at all against his body. What changes during a flight is his forward lean, which eases in as in 007d. That is allowed.
   - **One pixel with the Test Character:** 008d draws 4 more random numbers at the start than 008c, so an **Enemy's** walking swing starts elsewhere. Reading 11 allows it.
   - **The second body:** its feet are now made as reading 7 asks. The game's code did not change for it.
   - **The 52 lines the tester could not judge,** among them the 11 that need an eye and the search for gaps in the line, are judged by the tester, not passed on the builder's reading.
23. **G2, two tests of 008b with new names (2026-12-15).** Reading 17 changed the address that shows the model, so two tests of 008b that checked the old address were changed to the new one, under new names. Nothing else in them changed:
   - The loading sign: "shows it with the switch" (`?model=rodin` shows it) is now "shows it on the plain link, and not for the Stickman (spec 008d criterion 20)": the plain link shows it, `?model=stickman` does not. The list of addresses next to it also gained three with `stickman`.
   - The model: the group "spec 008b reading 4: the switch" (only `?model=rodin` shows the model, never for the **Test Character**) is now "spec 008d criterion 20: the plain link opens the model": the plain link, `?debug=1`, `?model=rodin`, `?model=other` and an empty `?model=` show it; `?model=stickman` shows the **Stickman**; the **Test Character** never gets the model.
   - The tester judges G2 in the re-check; this reading is the builder's account of the change, not a ruling.

## Out of scope
- Flight, punch, wind-up, flinch and pressed poses, and a jump with its own take-off and landing (parts 5-7). The melee animations (part 6) are first planned together with the user, before any trial or building: "for the melee animations I want us to plan before we add" (2026-12-14).
- Any fix of how the **Stickman** looks (reading 18).
- A move of its own for charging ki (C). The user, 2026-12-15: "later I plan that C will have an animation". Until then he goes into his fighting stance while he charges (reading 16).
- A walk, turning on the spot, leaning into a turn, feet that fit a slope.
- The new model of about 20,000 triangles. It comes after the cleanup update.
- Bones for the **Brute**, the **Ninja** or the **Test Character**.
