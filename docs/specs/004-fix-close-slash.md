# 004 fix · The slash hits a Brute up close

Status: **v1 draft**, written 2026-12-04 for the user's OK. A bug fix to [004 · Basic combat, health and the Brute](004-combat-brute.md) v1.2, built before the Ninja (006) on the user's word.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

004 item 2 says the slash flies toward the crosshair and stops at the first **Enemy** it hits. Up close it often does not. A night-run tester found it first (a right click at a chasing **Brute** 1 to 3 m away connected about 4 times in 10). The builder reproduced it in the simulation on `main`: with the **Character** backing away from a chasing **Brute** and the crosshair on the **Brute**, 5 slashes of 5 at 1.4 to 3.4 m did no damage. With the **Character** standing still, every one hit. A player feels this as "right click on a **Brute** almost on top of me does nothing".

## Behaviour

1. A slash fired while the crosshair is on a **Brute** hits that **Brute** whenever nothing (box, **Pillar**, platform, wall) is between the **Character** and it, at every distance from touching up to the slash's range, and whatever the **Character** is doing: standing, walking, running, backing away, dashing or in the air.
2. Nothing else about the slash changes: 15 damage, about 20 m range, 1.5 s cooldown, the visible crescent, stopping at the first **Enemy** or obstacle (004 items 2 and 3).

## Acceptance criteria

1. With the **Character** backing away (S held) from a chasing **Brute** and the crosshair on the **Brute**'s body, a right click at 1.5, 2, 2.5, 3 and 3.5 m (flat, centre to centre) takes 15 HP every time.
2. The same holds with the **Character** standing still, walking toward the **Brute**, and strafing (A or D held).
3. A slash at a **Brute** behind a box still stops at the box and does no damage.
4. The case is covered by an automated test that runs without a browser and failed before the fix. All earlier tests still pass.

## Readings

1. **"The crosshair is on the Brute"** means the camera's line through the centre of the screen meets the **Brute**'s body.
2. **Distances** are flat, between body centres, as in 004.

## Out of scope

- The punch, slash numbers and anything about the Ninja.
- The known step-off issue in [docs/unfinished.md](../unfinished.md).
