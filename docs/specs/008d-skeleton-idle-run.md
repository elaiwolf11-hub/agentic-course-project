# 008d: Spirit Warrior's model gets bones: he stands and runs
Version 1 (2026-12-14): first version, a draft for the user's OK. Two lines marked **[open]** wait for the text of earlier scan notes.

## Why
With `?model=rodin`, **Spirit Warrior** is a still figure that slides over the **Stage**. With bones he breathes while he stands and moves his legs while he runs. The user also wants to swap his model later without redoing the moves: "put the models in the game in a way that is easily replaceable".

## Order of work
1. **The three-move test, first.** The user's OK (2026-12-13): "yes, write the three-move test on the board". Their worry: "the future animations will make the flaws more obvious". It is a trial on its own local branch. It is not merged and the blind tester does not check it.
   - **What it shows:** the model with bones, soft light, the thin line and his ground shadow, playing three moves from the model file: sprint (067), boxing (004) and high kick (084).
   - **How the user watches:** in their own Chrome, with buttons for the move, for play distance or close up, for the side to look from, and for slow motion. The sprint also has a button for the speed it would have in the game.
   - **What to look at:** joints that stretch or pinch (shoulders, elbows, hips, trousers), the right fist against the jaw in boxing, the line breaking or getting thicker at bends, flickering specks.
   - **The user then rules:** go on, fix the skeleton, or get a better model.
2. **The behaviours below are built only after "go on".** The tester's checks are also written only then. With another ruling this spec gets a new version and a new OK.

## Behaviour
1. **He stands and he runs.** The player opens the game with `?model=rodin`. **Spirit Warrior** stands on the **Stage** with closed fists and breathes quietly. The player presses W: he goes smoothly into a run, with his legs and arms swinging. The player lets go: he goes smoothly back to standing. His legs move faster when he moves faster.
2. **His look bends with him.** The soft light, the thin black line and the ground shadow follow his arms and legs in every pose. The line stays closed at his elbows, knees, shoulders and hips, and no line stays behind in the air.
3. **His model can be swapped.** The developer puts another model with the same skeleton in place of this one, and the new body stands and runs with no change to the moves or to the game's code. The player sees the new body at the same height, with the feet on the ground. Without the switch nothing changes, and with it the game plays exactly as before.

## Acceptance criteria
1. With `?model=rodin`, standing still, his chest and arms move slightly and his feet stay in place on the ground.
2. With `?model=rodin`, running in any direction, his legs swing in turn, his arms swing against them, and he faces the way he runs.
3. Starting and stopping show no jump: he passes smoothly between standing and running.
4. Standing or running for a long time shows no jerk where the move starts over.
5. His legs move faster at full speed than while he speeds up.
6. He moves only where the game moves him: while he stands or runs, his body stays over the same spot as the stickman's would, and does not drift or jump back.
7. His hands stay closed fists all the time.
8. In every pose of criteria 1-5, the line surrounds him with no gap a player would notice at the normal camera distance, and the light and the ground shadow show the same pose as his body.
9. Replacing the model file with a second body on the same skeleton (the builder supplies one for the test) shows that body standing and running, 1.8 m tall, with the feet on the ground. Only model files change.
10. Replacing the model file with a body that lacks a bone the moves need counts as a failed load: the "The game didn't load" screen of 008b, never a broken figure.
11. With `?model=rodin`, the same inputs give the same hits, damage and positions as in 008c, and the loading rules of 008b hold.
12. Without the switch, every old check passes and nothing looks different.

## Numbers
| What | Value | Whose |
|---|---|---|
| Height | 1.8 m, as in 008b | User |
| Hands | closed fists | User (2026-12-13) |
| Standing move | clip 093, 8.3 s long, at its own speed | Tuning |
| Running move | clip 067 (sprint) | Tuning |
| How fast the legs go | follows his speed, up to 2 times the clip's own speed | Tuning |
| Time to pass between standing and running | 0.15 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **There is no walk in this game.** One key press takes him to his full speed, 15.1 m/s, in a moment. The file's walk (089) fits about 1.6 m/s and its sprint (067) about 5.6 m/s. So he sprints, and the walk clip is not used.
2. **His feet may slide a little.** To match 15.1 m/s exactly, the sprint would have to play 2.7 times as fast, about 10 steps a second. The limit of 2 times keeps the legs readable. Sliding feet at full speed are not a fail.
3. **Running backwards or sideways:** right after a blow he faces the aim for a moment while he moves another way (007a). His legs then run forwards. That is not a fail in this part. **[open: scan notes R6 and R7, what the figure is told]**
4. **In the air** (jump, fall, dash in the air) he keeps the standing pose. While the feet beam flies him he also keeps it, lying along the flight as today. Parts 5 and 7 add the real poses.
5. **The other moves still have no limbs of their own.** During a punch, a wave, a wind-up or a flinch he goes on standing or running. Pinned under the **Brute** he is squashed as in 008b. Parts 5-7 add them.
6. **The game owns his position.** A move's own travel over the ground is taken out; its up-and-down bob stays. **[open: scan note 4, root motion]**
7. **"The same skeleton"** means the same bone names and the same resting pose. This one has 59 bones with plain names (`Hips`, `LeftUpperArm`, `RightHand` and so on). The moves are kept in a file of their own, apart from the body, so a new body does not touch them. A model with another skeleton first needs its bones renamed or new moves; that is not part of this spec.
8. **Four bones for each spot.** The game's 3D engine lets at most 4 bones pull on one spot of the body. The model file has up to 12, so the weakest are dropped and the rest are scaled to add up to the whole. This touches about 13% of the body, mostly by a small amount. The three-move test already shows him this way.
9. **The model files change in this part.** The body is the one from 008b: the same 16,000 triangles, the same size and the same colours, now with bones. The rule of 008c that the file stays the same byte for byte ends here. The files are public, like the one before.
10. **The fists, the jaw and the eyes** keep the pose the moves give them. Fingers and face get no moves of their own.
11. **Another start of the random numbers is allowed,** as ruled for 008c: an **Enemy's** arms and legs may be at any point of their walking swing.

## Out of scope
- Flight, punch, wind-up, flinch, jump and pressed poses (parts 5-7).
- Making the model the default (part 7).
- A walk, turning on the spot, leaning into a turn, feet that fit a slope.
- The new model of about 20,000 triangles. It comes after the cleanup update.
- Bones for the **Brute**, the **Ninja** or the **Test Character**.
