# 008a: one figure interface for Spirit Warrior, with no visible change
Version 1 (2026-12-11): first version. Part 1 of the 6-part model split the user approved on 2026-12-11 through the hub ("Yes, add it"): 1 figure interface, 2 static model behind a switch ([008b](008b-rodin-model.md)), 3 skeleton with idle and walk, 4 flight, 5 punch and wind-up, 6 the rest and the model becomes the default; then the camera. Approved by the user on 2026-12-11 (the 008 plan page: "FIG. A: spec 008a v1 (figure interface) OK.").

Builds on [007d](007d-body-hit-physics.md) (the superman pose) and [004](004-combat-brute.md) items 9 and 21 (the stickman, built so a real model can replace it). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
Today the drawing code guesses which move **Spirit Warrior** is in: it keeps its own timers and picks the stickman's pose with a chain of checks. A real model with bones needs one place to tell it "this move, this far along". This part builds that place and puts the stickman behind it, so the Rodin model can plug into the same place in 008b. The player sees and feels no change.

## Behaviour
1. **Spirit Warrior is drawn through one figure interface.** The drawing code no longer poses the stickman's arms and legs itself. It tells **Spirit Warrior's** figure where the body is, which way it faces, how far it leans, how fast it moves on the ground, and which move is playing. The stickman is the first figure behind this interface. Every pose looks as in 007d: walking, the punch with either arm, the push, the ki blast and wave hands, the superman flight, and the pinned squash under the **Brute**.
2. **The game says which move is playing and how far along it is.** On every step the game reports **Spirit Warrior's** move (none, punch with the left or right arm, push, superman flight or pinned) and, for a punch or a push, its progress from 0 to 1. The figure shows what the game reports, with no timers of its own. With `?debug=1`, the F3 panel shows this as a `move:` line, for example `move: punch-right 40%` or `move: superman`.
3. **Launches leave from the figure's hand.** The slash, the ki blast, the wave and the feet beam's aim start from a hand point that **Spirit Warrior's** figure gives, not from a fixed height inside the combat code. For the stickman, that point is where they start today (0.4 m above the body's centre), so every hit and miss stays the same.

## Acceptance criteria
1. Without `?debug=1`, the game looks and plays as in 007d, and every old check passes.
2. **Spirit Warrior's** poses look as in 007d: the walk swing, the punch on alternating arms, the push, the superman flight, and the pinned squash.
3. With `?debug=1`, the F3 `move:` line names the move that shows on screen while it shows (a punch or push with a percentage from 0 to 100; `superman` and `pinned` with the name alone). Standing or walking, it reads `move: none`.
4. A slash, a ki blast, a wave and the feet beam start from the same height as in 007d, and hit what they hit in 007d.
5. The **Test Character**, the **Brute** and the **Ninja** look and act as in 007d.

## Numbers
| What | Value | Whose |
|---|---|---|
| How long the punch and push poses show | 0.15 s, as in 007d | Tuning |
| The stickman's hand point above the body's centre | 0.4 m, as in 007d | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **"No visible change"** is the whole point: anything that looks or plays different from 007d without `?debug=1` is a fail, except a pose that starts or ends one game step (1/60 s) earlier or later, because the timing now counts game steps instead of drawn frames.
2. **Placing the figure:** the drawing code gives the figure the body's centre, its heading and its lean. Each figure turns that into its own origin. The stickman's origin is already the body's centre; a model's origin is usually its feet (008b).
3. **The `move:` line** shows only with `?debug=1`, just above the three `?debug=1` hook lines, so those stay the last three lines (007a-4 reading 6). The names are `none`, `punch-left`, `punch-right`, `push`, `superman` and `pinned`. The ki blast shows as a punch and the wave as a push, as in 007b.
4. **The hand point** is one value per figure, read by the combat code and by the drawing code, so a model with longer arms can move it later. Where a hand point changes play, that is a later part's spec, not this one.
5. **Only Spirit Warrior goes first.** The **Brute** and the **Ninja** keep their own pose code and timers (including the **Ninja's** own hand height). They move behind the interface in a later part.
6. **Walking is not a move.** Standing and walking read `move: none`; the walk swing follows the ground speed, as in 007d, and stops in the superman flight.
7. **Progress** has a meaning only for the punch and the push, which show for a set time (0.15 s): 0 when the move starts, 1 when its pose ends. A punch lasts only about 3 F3 refreshes, so the rising percentage is checked by a unit test, not by the tester. `superman` and `pinned` last as long as the game holds them and show no percentage.
8. **Which arm:** the punch arm alternates with the combo blow, as in 007a; a ki blast uses the arm of the last punch, as today.
9. **When moves overlap,** the reported move keeps today's order: `pinned` first, then `superman`, then `push`, then the punch.
10. **The game logic stays as it is.** Damage, reach, speeds, hit boxes and **Enemy** behaviour do not change.

## Out of scope
- The Rodin model, the switch, bones and new poses (008b and later).
- The **Brute's** and the **Ninja's** figures.
- The camera.
- Swapping figures while the game runs (the character choice is still read once at load).
