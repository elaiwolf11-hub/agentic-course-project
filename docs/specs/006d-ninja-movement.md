# 006d · Wall-run and grappling hook

Status: **v1**, approved by the user on 2026-12-04 (`docs/log.md` run 78; its wording answers in run 82 changed no line).
Source: part four of the night draft v1.2 of the Ninja, split into four on 2026-12-04 (see [006a](006a-ninja-body.md)). Verified last, after 006c; then one PR for 006a to 006d. Nothing changed from the night draft, except that the **Pillars** now differ in height (006a): all four are at most 11 m, so all can be climbed.
Builds on: [006a](006a-ninja-body.md), [006b](006b-ninja-hiding.md) and [006c](006c-ninja-shurikens.md).
Design source: the **Enemy** designs the user approved on 2026-12-02 (the Ninja moves like a ninja: it runs up walls and uses a grappling hook).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

A **Ninja** that walks around every box is easy to track. Running up walls and hooking onto tops lets it reach its hiding and stalk spots fast and from unexpected angles.

## Behaviour

1. It runs on the ground in a straight line to where it is going.
2. **Wall-run:** when a box, **Pillar** or platform no taller than about 12 m blocks its way, it runs straight up the face at about its run speed and steps onto the top. The 20 m edge walls are not climbed. To get down, it walks off the edge and falls (no damage).
3. **Grappling hook:** when it has more than about 15 m to go, flat, and a box or **Pillar** top within about 30 m lies at least about 8 m closer to where it is going, and the straight line from it to that top is clear, it fires a hook: a visible line from its hand to the top's near edge. It is pulled along that line at about 30 m/s, the line shown all the way, and lands on the top. Between hooks it waits about 3 s.

## Acceptance criteria

Each one must be checkable and able to fail.

1. **Wall-run:** a **Ninja** blocked by a box or **Pillar** runs up its face (state "wall-running", feet height rising at about the run speed) and ends standing on its top.
2. **Grapple:** when the rule in item 3 holds, a visible line joins the **Ninja**'s hand to a box or **Pillar** top, the **Ninja** moves along it at about 30 m/s (within 20%), state "grappling", and lands on that top. Two hooks start at least about 3 s apart.
3. The wall-run and grapple rules are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers

All in the **Ninja**'s tuning file. The user tunes them after playing.

| What | Value |
|---|---|
| Wall-run | faces no taller than about 12 m, at about its run speed |
| Grappling hook | more than about 15 m to go; a top within about 30 m and at least about 8 m closer; about 30 m/s; about 3 s between hooks |

## Readings (settled now, so the checks and the build agree)

1. **While wall-running or grappling** the **Ninja** can still be seen, and seeing it switches its plan to throwing once it stands again (it does not throw in mid-climb or mid-pull).
2. **"Ends standing on its top" / "steps onto the top"** (criterion 1, item 2): it only has to reach the top and stand on it; it may run on at once toward where it is going.
3. **Flat distances** are between body centres, or from its centre to the nearest point of the top, flat.

## Out of scope

- Climbing the edge walls; hanging, ledge grabs or any other climb.
- The **Character** using a hook or a wall-run (the moveset is 007).
