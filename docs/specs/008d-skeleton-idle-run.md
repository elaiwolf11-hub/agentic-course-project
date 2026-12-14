# 008d: Spirit Warrior's model gets bones: he stands and runs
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
1. **He stands and he runs.** The player opens the game with `?model=rodin`. **Spirit Warrior** stands on the **Stage** with closed fists and breathes quietly. The player presses W: he goes smoothly into a run, with his legs and arms swinging. The player lets go: he goes smoothly back to standing. His legs move faster when he moves faster. He jumps: he goes smoothly into a jump pose with one knee up, opens his arms as he starts to fall, and lands back in his run or in his standing pose. The next jump raises the other knee. A second jump in the air is a flip.
2. **His look bends with him.** The soft light, the thin black line and the ground shadow follow his arms and legs in every pose. The line stays closed at his elbows, knees, shoulders and hips, and no line stays behind in the air.
3. **His model can be swapped.** The developer puts another model with the same skeleton in place of this one, and the new body stands and runs with no change to the moves or to the game's code. The player sees the new body at the same height, with the feet on the ground. Without the switch nothing changes, and with it the game plays exactly as before.

## Acceptance criteria
1. With `?model=rodin`, standing still, his chest and arms move slightly and his feet stay in place on the ground.
2. With `?model=rodin`, running in any direction, his legs swing in turn, his arms swing against them, and he faces the way he runs.
3. Starting and stopping show no jump: he passes smoothly between standing and running. Leaving the ground and landing show no jump either.
4. Standing or running for a long time shows no jerk where the move starts over.
5. His legs move faster at full speed than while he speeds up. In the air they do not run; they run again when he lands.
6. He moves only where the game moves him: while he stands or runs, his body stays over the same spot as the stickman's would, and does not drift or jump back.
7. His hands stay closed fists all the time.
8. In every pose of criteria 1-5, 14, 16 and 17, the line surrounds him with no gap a player would notice at the normal camera distance, and the light and the ground shadow show the same pose as his body.
9. Replacing the model file with a second body on the same skeleton (the builder supplies one for the test) shows that body standing and running, 1.8 m tall, with the feet on the ground. Only model files change.
10. Replacing the model file with a body that lacks a bone the moves need counts as a failed load: the "The game didn't load" screen of 008b, never a broken figure.
11. With `?model=rodin`, the same inputs give the same hits, damage and positions as in 008c, and the loading rules of 008b hold.
12. Without the switch, every old check passes and nothing looks different, except the feet beam of criterion 15.
13. While he runs, his chin does not flap: a player who looks at his face sees no chin or mouth that slides or stretches with the steps (the user's finding, 2026-12-14).
14. In a jump he never looks frozen mid-step: on the way up one knee is raised, around the top he passes smoothly into a falling pose with his arms opened to the sides, and he keeps that until he lands. Stepping off an edge shows the falling pose only.
15. While the feet beam flies him, level, steep or straight up, the beam starts at both of his feet with no gap a player would notice, from the first moment until it stops. With the model, his legs are straight and together, with the feet side by side in the middle of the beam. His arms lie along his body, the right one as the mirror image of the left one. Seen from behind, the beam does not hide his body. OPEN: whether this also holds for the stickman; until the user rules, the stickman's beam stays as it is today.
16. Every jump raises the other knee than the jump before it. In the air neither leg leans out to the side: seen from the front or from behind, the raised knee, shin and foot point the way he faces.
17. A second jump in the air is one whole forward flip: he rolls up, turns over once, and opens upright into the rising or the falling pose. The flip is only how he is drawn: his position, his hits, his **Health** and the camera are the same as without it.

## Numbers
| What | Value | Whose |
|---|---|---|
| Height | 1.8 m, as in 008b | User |
| Hands | closed fists | User (2026-12-13) |
| Standing move | clip 093, 8.3 s long, at its own speed | Tuning |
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
   - the feet beam: while it flies him he holds a flight pose without breathing, lying along the flight: legs straight and together, toes pointed back, back straight, both arms along his body in the same way. Part 5 adds the real flight. When it ends in the air he passes into the falling pose.
   - A hop so short that he lands before the pose is full shows only a part of it. The poses are made by the packing script and stay in the moves file, so a new body gets them too. Their legs start from the model's resting pose, which is even. The first try started from the standing move, where his left leg leans 19 degrees out and its toes point 52 degrees out (the right: 2 and 30), so the lean went along into the jump. A jump with a take-off and a landing of its own stays in part 7. The stickman keeps swinging its legs in the air, as before.
5. **The other moves still have no limbs of their own.** During a punch, a wave, a wind-up or a flinch he goes on standing or running. Pinned under the **Brute** he is squashed as in 008b. Parts 5-7 add them.
6. **The game owns his position.** A move's own travel over the ground is taken out; its up-and-down bob stays. Without this he would move twice: once by the game and once by the move.
7. **"The same skeleton"** means the same bone names and the same resting pose. This one has 59 bones with plain names (`Hips`, `LeftUpperArm`, `RightHand` and so on). The moves are kept in a file of their own, apart from the body, so a new body does not touch them. A model with another skeleton first needs its bones renamed or new moves; that is not part of this spec.
8. **Four bones for each spot.** The game's 3D engine lets at most 4 bones pull on one spot of the body. The model file has up to 12, so the weakest are dropped and the rest are scaled to add up to the whole. This touches about 13% of the body, mostly by a small amount. The three-move test already shows him this way.
9. **The model files change in this part.** The body is the one from 008b: the same 16,000 triangles, the same size and the same colours, now with bones. The rule of 008c that the file stays the same byte for byte ends here. The files are public, like the one before.
10. **The fists, the jaw and the eyes** keep the pose the moves give them. Fingers and face get no moves of their own.
11. **Another start of the random numbers is allowed,** as ruled for 008c: an **Enemy's** arms and legs may be at any point of their walking swing.
12. **What the figure is told** (the builder's side; a player sees only reading 4):
   - the figure is also told whether he stands on the ground, how fast he goes up or down, and how many jumps he made, on the ground and in the air;
   - which move he plays is worked out inside the game's simulation, not in the page's start-up code, and a test plays a real fight to check it: five combo blows read right, left, right, left, right, the feet beam reads `superman` from its first step, and a pin reads `pinned`;
   - a figure that forgets a move name does not compile.
   - Left for the part that needs it: one shared clock for all moves with a length of their own (the punch, part 6).
13. **Why the chin flapped, and the fix.** The model file ties the chin about half to the head and half to the neck. In the sprint the head turns up to 42 degrees against the neck, so the chin slid up to 5 cm against the face. In the packed model the head alone carries the chin and the jaw, and the throat still bends with the neck. His head still moves with the run. The user watched Before and After and approved it (2026-12-14, through the hub): "Yes, use it".
14. **Why the beam stood apart from his feet, and the fix.** The beam starts straight below his middle, where his feet are when he stands. In flight he lies along his way, so in level flight his feet were about 1.3 m away from it.
   - Only the drawing changes: the beam is drawn from the feet the player sees to the same end point as before. It starts narrow, because at its full width it would hide him from behind.
   - The beam's hits keep their own line, start and width, so criterion 11 holds. In level flight an **Enemy** right below his body can still be hurt where no beam is drawn, as that line passes there.
   - OPEN, waits for the user: the stickman has the same gap, and had it before 008d. Until the ruling only the model's beam changes.
   - In the first try he still held the standing move in flight, whose left leg leans out, so one foot was outside the beam. The flight pose is made from the even resting pose, like the jump.
   - The stickman keeps his own flight pose in any case.
   - The real flight, with arms and movement, stays in part 5.
15. **The legs and the flip.**
   - Only a jump changes the leg. Stepping off an edge or being thrown keeps the leg of the last jump. The second jump in the air counts as a jump too.
   - A jump in the air after stepping off an edge is also a flip, as it uses up the same jump.
   - Landing, a blow, a wave, being pinned, or the feet beam ends the flip early: he turns upright at once by the shorter way. A dash, or being thrown by an **Enemy**, does not end it.
   - The flip never moves the body the game counts with, so walls, hits and the camera do not know of it.
   - The stickman does not flip and does not change legs (criterion 12).

## Out of scope
- Flight, punch, wind-up, flinch and pressed poses, and a jump with its own take-off and landing (parts 5-7).
- Making the model the default (part 7).
- A walk, turning on the spot, leaning into a turn, feet that fit a slope.
- The new model of about 20,000 triangles. It comes after the cleanup update.
- Bones for the **Brute**, the **Ninja** or the **Test Character**.
