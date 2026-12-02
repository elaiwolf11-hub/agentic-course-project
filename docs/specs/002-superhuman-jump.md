# 002 · Superhuman jump and double jump

Status: v1 approved by the user on 2026-12-02.
Builds on: [001 · Movement in a Stage](001-stage-movement.md) v7. This spec replaces 001's jump height and its "no double jump" rule; everything else in 001 stays.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

The user played 001 and found the 1.6 m jump too low. The starting **Character** should feel like the hero at the start of a shonen series: already superhuman, before any growth. A higher jump and a double jump give that feel and let the player get on top of obstacles.

## Behaviour

1. Pressing jump on the ground lifts the **Character** about 2.5 m (about 1.4 body heights), while standing or running.
2. In the air, the **Character** can jump once more (a double jump). It gives a fresh upward kick of the same strength as a ground jump, from wherever the **Character** is, whether it is still rising or already falling.
3. A third press in the air does nothing. Landing on the ground or on top of an obstacle gives the double jump back.
4. Leaving a surface without jumping (walking off the top of an obstacle) still allows exactly one jump in the air.
5. The **Character** can land and stand on top of obstacles. It still cannot pass through them or leave the **Stage** edges (001 item 10).
6. Dash works as in 001, in the air too, and does not use up the double jump.

## Acceptance criteria

Each one must be checkable and able to fail.

1. Standing still, one jump reaches a feet height of about 2.5 m (within 10%), shown in the F3 panel as about 1.4 body lengths.
2. A jump while running at full speed reaches the same height (within 10%).
3. Pressing jump again at the top of the first jump rises about another 2.5 m, so the feet peak at about 5 m (within 10%).
4. Pressing jump a third time in the air changes nothing: the peak is the same as with two presses.
5. After landing, the next ground jump and double jump work again.
6. With a 3 m obstacle ahead, a double jump while moving toward it lands the **Character** on top, and it can stand there. A single 2.5 m jump does not.
7. Walking off the top of an obstacle and pressing jump once in the air gives one jump; a second press in that same fall does nothing.
8. Jumping and double jumping into an edge or an obstacle leaves the **Character** inside the **Stage** and outside the obstacle.
9. The jump rules (height, one air jump, refresh on landing) are plain logic with automated tests that run without a browser.

## Numbers

| What | Value |
|---|---|
| Ground jump height | about 2.5 m (about 1.4 body heights) |
| Double jump | 1, the same strength as a ground jump |
| Air jumps refresh | on landing, on the ground or on top of an obstacle |

## Open questions

None. Settled with the user on 2026-12-02: first jump 2.5 m (chosen over 2 m and 3.5 m), double jump the same strength as the first (chosen over about 60%).

## Out of scope

- Wall jumps, gliding, ledge grabs.
- Fall damage.
- Any on-screen display of jumps left.
- Getting stronger over a run (later specs).
