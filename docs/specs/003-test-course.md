# 003 · Test parkour course with a timer

Status: v1 approved by the user on 2026-12-02. Includes the Reset Record plate the user asked for while reviewing the draft.
Changed in v1.1 (2026-12-02): the clean-run time now matches what was measured. The user played the course, found shortcuts (best 4.77 s) and said shortcuts are what they asked for, so the course stays and only the number changes.
Changed in v2 (2026-12-02, approved by the user): the run time is a description, not a target or a pass/fail check. Shortcuts are intended, including routes that skip the dash gap.
Builds on: [001 · Movement in a Stage](001-stage-movement.md) v7 and [002 · Superhuman jump](002-superhuman-jump.md) v2. Nothing in 001 or 002 changes.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

The user wants a place to test movement: a small parkour course with a timed run. It is a test area for now. A real demo map comes later, so the course sits in one corner of the one **Stage** (framing allows only one **Stage**).

## Behaviour

1. A **Test Course** of about 10 platforms stands in one corner of the **Stage**, away from the start position and the box obstacles.
2. A start **Pressure Plate** sits at the foot of the course. When the **Character** steps onto it, the timer resets to 0 and starts counting.
3. A finish **Pressure Plate** sits on the last platform. Reaching it while the timer runs stops the timer, and the time stays on screen. Reaching it with no timer running does nothing.
4. Falling does not stop the timer. Stepping onto the start plate again restarts it from 0.
5. The course asks for every move from 001 and 002 somewhere: ground jumps, a double jump, a dash across a gap, and a jump from an edge. The layout leaves room for a player who experiments to skip parts. There are no invisible walls. Shortcuts are intended, including routes that skip the double-jump or dash gaps: the gap rules in criterion 9 are about each gap itself, not about every route.
6. A timer at the top of the screen shows the running time. Below it is the best time. A finished run that beats the best time becomes the new best, which is saved in the browser and is still there after a reload.
7. A Reset Record **Pressure Plate** sits near the start plate, far enough apart that you don't step on it by accident. Stepping onto it clears the saved best time, which then shows as empty, also after a reload. It does not change a running timer.
8. The platforms are a list of numbers in the code, so more can be added later without other changes.

## Acceptance criteria

Each one must be checkable and able to fail.

1. The course is visible in one corner of the **Stage**, with at least 10 platforms, a start plate, a finish plate and a Reset Record plate.
2. A scripted run in the simulation, using only the moves from 001 and 002, gets from the start plate to the finish plate.
3. Stepping onto the start plate shows the timer at 0 and counting up.
4. Over 10 s of play, the timer matches real game time within 1%.
5. Reaching the finish plate stops the timer, and the shown time stays the same for 5 s after.
6. Reaching the finish plate without starting does not start or stop anything.
7. Falling off the course leaves the timer running; stepping onto the start plate again resets it to 0.
8. A faster finished run replaces the best time; a slower one does not. The best time shows again after a reload.
9. At least one gap cannot be crossed with a single jump (it needs the double jump), and at least one needs a dash.
10. The course stays inside the **Stage** and does not touch the start position or any box obstacle. All tests from 001 and 002 still pass.
11. Stepping onto the Reset Record plate clears the best time; it stays empty after a reload, and a running timer keeps counting.
12. The plate and timer rules are plain logic with automated tests that run without a browser.

## Numbers

| What | Value |
|---|---|
| Platforms | about 10 |
| Run time (a description, not a pass/fail check) | the full route takes about 13 s; shortcuts are intended and can go under 5 s (the user's best is 4.77 s) |
| Pressure Plates | 3 (start, finish, Reset Record), about 2 x 2 m |
| Timer format | seconds with 2 decimals (for example 34.27) |
| Best time | saved in the browser (local storage) |

## Decisions

Settled with the user on 2026-12-02:

- The course goes in a corner of the **Stage**: a test area the player won't see in the demo; a real demo map comes later.
- About 10 platforms, built so more can be added and an experimenting player can find skips.
- The timer keeps running after a fall, and the best time is saved.
- The finish is a second **Pressure Plate** on the last platform.
- A third **Pressure Plate**, Reset Record, clears the best time.
- The start plate starts the timer the moment the **Character** steps onto it (not when it steps off).

## Out of scope

- The real demo map, and any second **Stage**.
- Checkpoints, respawning, or teleporting back to the start.
- Enemies, sound, leaderboards, more than one course.
