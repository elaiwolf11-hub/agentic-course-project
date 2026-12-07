# 006b · Seen, hiding and the assassination

Status: **v1.9**, approved by the user on 2026-12-07 (v1.9 in run 93; v1.8 in run 92; v1 in `docs/log.md` run 78, v1.1 wording answers in run 82, v1.2 rulings in run 86, v1.3 answers in run 87, v1.4 wording answers in run 88, v1.5 in run 89, v1.6 in run 90, v1.7 in run 91). v1.9 (2026-12-07, the user: "don't be strict" on 006's result): Reading 26 settles W18-1 and W18-2 the lenient way. v1.8 (2026-12-06, the user's ruling: a number the user did not set is not held to a band): Reading 26, and the Numbers table marks whose each number is. v1.7 (2026-12-06, the user's approval of the builder's proposals on the v1.6 re-judge): Readings 21 and 23 made precise, Reading 25 added. v1.6 (2026-12-06, the user's rulings on verify round 2): Readings 21 to 24. v1.5 (2026-12-06, the user's wording answer on v1.4): "about 5 cm" in Reading 20 allows drift up to about 5.75 cm. v1.4 (2026-12-06, the user's wording answers on v1.3): Readings 18 to 20. v1.3 (2026-12-05, the user's answers after the round 1 fixes): Enemies stand frozen during "Run over" and no criterion is judged then (Reading 13); Readings 14 to 17 settle the tester's v1.2 wording questions. v1.2 (2026-12-05, the user's rulings after verify round 1): only a lunge shows "assassinating" (Reading 12). The rulings that a hiding **Ninja** stands in shadow, hides until its cooldown is over and stands fully still while it waits confirm items 5 and 9 as written; they change no line. v1.1 (2026-12-04, the user's answers to the testers' wording questions): a new **Ninja** is ready at once (Reading 11); exactly 35 HP left also ends the **Run** (item 10, criterion 4); a **Character** within about 10 m of a hiding **Ninja** makes it pick a new spot (item 5).
Source: part two of the night draft v1.2 of the Ninja, split into four on 2026-12-04 (see [006a](006a-ninja-body.md)). Verified after 006a.
Changed from the night draft: a stalk spot that falls on a box or **Pillar** is moved to open ground (items 7 and 8). The night tester's round 3 found a ready **Ninja** that climbed a **Pillar** to its stalk spot and sat on the top edge for good.
The user's call on 2026-12-04: the assassination can end the **Run** of a **Character** with less than 35 HP, like any other hit (item 10).
Builds on: [006a · Pillars, shadows and the Ninja's body](006a-ninja-body.md).
Design source: the **Enemy** designs the user approved on 2026-12-02 (the Ninja wants to kill without being seen; it hides in natural shadow only; it assassinates from outside the camera view for a big chunk of health, never an instant kill).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

The **Ninja** teaches the player to watch the camera's edges and the dark spots. This spec is its patience: it waits in shadow, comes from behind the camera, and strikes once.

## Behaviour

### Personality

1. **Patience:** it never fights in the open if it can wait in shadow. It strikes only from where it is not seen. (When it is seen, it throws: see [006c](006c-ninja-shurikens.md).)

### Seen by the camera

2. **Seen:** the **Ninja** is seen when all three hold: its centre is inside the camera's picture (the real screen shape), the straight line from the camera to its centre does not hit a box, **Pillar**, platform or wall, and it is not in shadow (006a item 5). In shadow it is never seen by the game, even on screen: only a sharp-eyed player can spot it there and attack it.
3. Being hit by the **Character** (punch or slash) counts as being seen at that moment, for its behaviour only (Reading 9).
4. The **Enemy** base's view reaction is filled for the **Ninja** (items 2 and 3). The **Brute** still has none.

### Hiding

5. **Hiding:** while its assassination is not ready, or the **Character** is more than about 25 m away, flat, it goes to a hiding spot and waits there. A hiding spot is a spot on open ground that is in shadow, at least about 10 m from the **Character**, and not seen at the moment it is chosen; it takes the one nearest the **Character**. Any shadow it can stand in counts, also the thin strip beside a box. With no such spot, it waits where it is. When the **Character** comes within about 10 m, flat, of the spot it waits at, it picks a new hiding spot by the same rule.

### Stalking and the assassination

6. **Stalking:** when its assassination is ready and the **Character** is within about 25 m, flat, it moves to a stalk spot behind the camera (about 8 m behind the **Character**, on the camera's side), so it comes from outside the picture.
7. **A stalk spot inside a solid:** when that spot falls inside or on top of a box, **Pillar** or platform, the stalk spot is the nearest open ground around that obstacle where the **Ninja**'s body fits.
8. A stalking **Ninja** standing on a box, **Pillar** or platform top from which the straight line to the **Character** is blocked does not wait there: it steps off and goes on to its stalk spot.
9. **Assassination:** when its assassination is ready, it is not seen, the **Character** is within about 9 m, flat, and nothing (box, **Pillar**, platform, wall) is on the straight line between them, it lunges: a straight, fast flying dash at the **Character** (about 25 m/s, no gravity, up to about 0.6 s, steering after the **Character**). From a box or **Pillar** top, or a wall it runs up, this is its leap off the wall at the target. Once started, the lunge is not cancelled by being seen.
10. If the lunge touches the **Character**, the **Character** takes 35 HP (about a third of its health; never more in one hit, so it never kills a **Character** at full health) and a small push away from the **Ninja**. With 35 HP or less left, the lunge ends the **Run** like any other hit. A lunge that does not touch the **Character** in time misses. Either way the assassination is ready again about 8 s after the lunge started, and the **Ninja** goes back to hiding.

## Acceptance criteria

Each one must be checkable and able to fail.

1. "seen" is "yes" only when the **Ninja** is on screen, in sun and with a clear line from the camera; it is "no" when the camera faces away from it, when a box or **Pillar** is between the camera and it, and when it is in shadow.
2. With its assassination not ready, the **Ninja** goes to a shadow spot at least about 10 m from the **Character** and waits there: state "hiding", "in shadow: yes" (when such a spot exists). It takes the nearest such spot to the **Character**, flat.
3. With the **Character** standing still and the camera not turned toward the **Ninja**, a ready **Ninja** within 25 m comes in from outside the picture and lunges. State "assassinating" shows during the lunge. A lunge that touches takes exactly 35 HP; from 100 HP the **Character** is left at 65. Two lunges start at least about 8 s apart.
4. A **Character** with 35 HP or less that is touched by a lunge goes to "Run over".
5. With the **Character** standing still about 8 m from the **Pillar** at (10, 8), the camera behind the **Character** facing away from that **Pillar** (so the stalk spot falls on it), a ready **Ninja** does not stay on the **Pillar** top: within about 10 s it is back on open ground or has lunged.
6. The seen test, the hiding spot choice, the stalk spot (with the solid case) and the assassination rules are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers

All in the **Ninja**'s tuning file. The user tunes them after playing. **User** = a number the user set, checked exactly. **Tuning** = the builder's starting value, checked only as behaviour (Reading 26).

| What | Value | Whose |
|---|---|---|
| Assassination damage | 35 HP per touching lunge; never more in one hit; 35 HP or less left ends the **Run** | **User** |
| Assassination push | small, away from the **Ninja** | Tuning |
| Lunge | about 25 m/s for up to about 0.6 s, starts within about 9 m | Tuning |
| Assassination cooldown | about 8 s from lunge start | Tuning |
| Stalk range | about 25 m, flat; stalk spot about 8 m behind the **Character** on the camera's side | Tuning |
| Hiding spot | in shadow, at least about 10 m from the **Character** | Tuning (in shadow is a rule, not a number) |

## Readings (settled now, so the checks and the build agree)

1. **"Within about 9 m" / "25 m"** are flat distances between body centres.
2. **"Touches" (lunge):** the two bodies' shapes meet.
3. **"Not seen" for the lunge** is checked on the step the lunge starts; being seen later does not stop it (item 9).
4. **"Camera turned away"** means the **Ninja**'s centre is outside the picture; a **Ninja** just off the edge of the screen is not seen.
5. **The assassination push** is small: about 6 m/s along the ground and about 3 m/s up (much less than the **Brute**'s strike); only "small, away from the **Ninja**" is part of the check.
6. **Hiding spot "not seen when chosen"** is the moment the **Ninja** picks it; the player turning to look at it later does not move the spot (the spot is in shadow, so the **Ninja** there is still not seen by the game).
7. **"The one nearest the Character"** (item 5) is nearest in a straight flat line, not along a walking path.
8. **"Comes in from outside the picture and lunges"** (criterion 3): only the lunge has to start from outside the picture. On its way to the stalk spot it may cross the picture; if it is seen there in sun, it throws instead (006c).
9. **"Counts as being seen"** (item 3) is for the **Ninja**'s behaviour only. The F3 "seen" line keeps the meaning of criterion 1: on screen, in sun and with a clear line from the camera. So a **Ninja** hit while in shadow reacts as seen while its "seen" line still reads "no".
10. **"Nearest open ground where its body fits"** (item 7) is measured flat from the first stalk spot; it lies outside every box, **Pillar** and platform by at least the **Ninja**'s body radius.
11. **A new Ninja** has its assassination ready at once.
12. **"Assassinating" shows during the lunge** (criterion 3) only for the lunge itself. Other fast moves (the hook's pull and the wall-run, 006d) show their own states, "grappling" and "wall-running", and are not lunges (the user, 2026-12-05).
13. **During "Run over"** (the 2 s before the next **Run**) every **Enemy**, the **Ninja** included, stands frozen where it is and keeps its last state, even "hiding" in sun. No criterion of 006b-d is judged during those 2 s (the user, 2026-12-05).
14. **Reading 12 names only two moves:** the hook's pull and the wall-run. Any other quick motion (a fall off a top, the push back after a hit, a step-off) may show any state except "assassinating".
15. **"Assassinating"** may also cover the moments that belong to the attack: setting off just before the flight, and the hit and push just after it. No other move shows it.
16. **"Hides until its cooldown is over"** (v1.2 ruling): the end of the cooldown is the earliest moment it may leave hiding, not the latest. Once ready it may keep hiding until the **Character** comes within stalk range or it is seen.
17. **"Stands fully still while it waits"** (v1.2 ruling): no change of position. Turning on the spot or an idle animation is fine.
18. **"Frozen" during "Run over"** (Reading 13) means everything about the **Enemy** is paused, its timers too (the assassination cooldown, 006c's 2 s unseen); they resume where they stopped (the user, 2026-12-06).
19. **"About 8 s after the lunge started"** counts from the first moment "assassinating" shows, the set-off included (Reading 15).
20. **"Fully still"** (Reading 17) means no movement a player can see: settling or rounding drift under about 5 cm is fine; "about" allows up to about 5.75 cm (v1.5).
21. **Lunge speed "about 25 m/s"** is judged over the lunge's flight only: from its first "assassinating" moment to the moment it stops flying, not from one panel row. A stop, push or slow-down after the flight that still shows "assassinating" (Reading 15) is left out (v1.6, made precise in v1.7).
22. **A state's speed or label** is not judged from a single panel row at a change of state: the row that straddles the change belongs to neither state (v1.6).
25. **"Fast"** (a speed check on any state, criterion 3) is judged over at least about 0.3 s of motion, not from one pair of panel rows (v1.7).
23. **"Seen" at a shadow edge:** up to about 0.2 s of disagreement between "seen" and whether the **Ninja** is in sun is fine at the edge of a shadow. An edge is any moment the game's own "in shadow" line changes; platforms and walls cast shadows too, not only **Pillars** and boxes (v1.6, edge defined in v1.7).
24. **Moving at most 0.5 m in a hiding spot** does not count the first about 1 s after it arrives (its arrival steps) (v1.6).

26. **Numbers the user did not set are not held to a band** (the user, 2026-12-06, v1.8). Only the **User** numbers in the Numbers table are checked exactly: a touching lunge takes exactly 35 HP (100 to 65), never more in one hit, and with 35 HP or less left it ends the **Run**. Every other number in this spec, in the items, the criteria and the Readings, is a tuning starting value. It is a guide, and a check fails it only when the behaviour a player would notice is clearly off:
    - **Lunge:** a short, straight dash at the **Character**, clearly faster than the **Ninja**'s own running, well under a second long, started from close by (clearly closer than the stalk range). Its exact speed, length and start distance are not judged (Reading 21 only says how speed is measured if it is reported).
    - **Cooldown:** lunges do not chain: after a lunge there are several seconds without another. The exact gap is not judged (Reading 19 only says where the gap is counted from).
    - **Hiding spot:** in shadow and clearly away from the **Character**, not beside it. "Nearest the **Character**" (item 5) is still a rule. A new spot is picked when the **Character** comes close. The exact distances are not judged.
    - **Waiting still:** no wandering a player would see while it hides (Readings 17 and 20); the 0.5 m of Reading 24 is a guide, not a limit.
    - **Stalking:** it starts stalking when the **Character** is at mid range, and it comes from behind the camera's side. The exact range and the 8 m are not judged.
    - **Criterion 5's "within about 10 s":** it leaves the **Pillar** top on its own, or lunges, instead of staying there; about 10 s is a guide, and a wait up to about 23 s is fine (v1.9).
    - **The allowances in earlier Readings are guides too** (v1.9): Reading 20's about 5 cm, Reading 23's about 0.2 s at a shadow edge and Reading 24's about 1 s of arrival steps. Only the **User** numbers are limits.
    - Numbers used to stage a scene (where the **Character** stands, how long a check runs) are set-up, not things to judge.

## Out of scope

- Shurikens and what it does when seen (006c); wall-run and the hook (006d).
- The **Ninja** learning or adapting; any player tool to reveal it.
