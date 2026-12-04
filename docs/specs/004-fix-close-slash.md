# 004 fix · The slash hits a Brute up close

Status: **withdrawn** 2026-12-04. The miss is not reproduced (see the correction below); by the user's earlier choice ("if it hits, drop the fix") nothing is built. Kept as the record. A bug fix to [004 · Basic combat, health and the Brute](004-combat-brute.md) v1.2, built before the Ninja (006) on the user's word.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

004 item 2 says the slash flies toward the crosshair and stops at the first **Enemy** it hits. Up close it often does not. A night-run tester found it first (a right click at a chasing **Brute** 1 to 3 m away connected about 4 times in 10). A player feels this as "right click on a **Brute** almost on top of me does nothing".

**Correction (2026-12-04, log runs 79 and 81):** an earlier version of this section said the builder had reproduced the miss in the simulation on `main`. That repro was wrong: its stand-in camera stood outside the edge wall. With the game's own camera every slash hit in the simulation (24 of 24), and in a headless browser at commit 52632f7 every slash more than 1.5 s after the last one hit (40 of 40, at 1.6 to 3.3 m, standing and backing away). The miss is not reproduced. A click within the 1.5 s cooldown does nothing, and the cooldown has no sign on screen.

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
