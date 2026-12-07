# 006a · Pillars, shadows and the Ninja's body

Status: **v1.1**, approved by the user on 2026-12-05 (v1.1: criterion 2 and Reading 3 judge only the **Ninja**'s ordinary run; its movement while it assassinates is judged in 006b, the user's call after verify run 2: "the faster closing run is fine for 006a"). v1 written 2026-12-04 and approved with the other 006 specs.
Source: the night run of 2026-12-03 built the Ninja on a throwaway copy of this repo as one spec (night draft v1.2, 16 criteria; its calls are in that copy's `docs/night-decisions.md`). On 2026-12-04 the user played that build, chose to bring its code here, and split the spec into four: **006a** (this one), [006b · Seen, hiding and the assassination](006b-ninja-hiding.md), [006c · Shurikens](006c-ninja-shurikens.md) and [006d · Wall-run and grappling hook](006d-ninja-movement.md). They go in one PR. 006a is verified first; 006b, 006c and 006d are verified together in one parallel round (the user, 2026-12-05: "Yes, parallel round"; their code is already in the build). This changes no behaviour or criterion.
Changed from the night draft: the four **Pillars** now differ in footprint and height (the user: every shadow had the same shape).
Builds on: [004 · Basic combat, health and the Brute](004-combat-brute.md) v1.2, [005 · Brute feel](005-brute-feel.md) and [004 fix · The slash hits a Brute up close](004-fix-close-slash.md). Nothing in 001 to 005 changes, except the rows under "What changes in 004".
Design source: the **Enemy** designs the user approved on 2026-12-02 (the Ninja: low HP, about the **Character**'s run speed, near-black, hides in natural shadow only, behind tall pillars; shadow check: a ray from the spot to the sun).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

The **Brute** is head-on and always in view. The second **Enemy** is its opposite: it uses the **Stage**'s shadows and the player's camera. This spec puts it on the **Stage** and gives the **Stage** the shadows it needs. How it hides, attacks and moves is judged in 006b to 006d; all of it is in the build from the start.

## Behaviour

### The Ninja's body

1. The **Ninja** is a placeholder stickman built from separate parts (head, body, arms, legs), near-black, about as tall as the **Character**, with a health bar over its head. It has 60 HP (low: 6 punches or 4 slashes). Its numbers are fixed and live in one tuning file.
2. It runs at about the **Character**'s run speed.

### Pillars and shadow

3. The test **Stage** gets four tall **Pillars**: solid boxes standing on open ground, away from the start, the **Test Course** corner and the other boxes. Each has its own footprint and height (see Numbers), so each casts a differently shaped shadow. They are solid like the boxes: for the **Character**, every **Enemy**, the camera and the slash.
4. Shadows are drawn: the sun's light casts shadows of the boxes, **Pillars**, **Test Course** platforms, walls and figures on the ground.
5. **In shadow:** a spot is in shadow when the straight line from it toward the sun hits a box, a **Pillar**, a platform or a wall. Only the **Stage** casts this shadow; bodies (the **Character**, **Enemies**) do not. The **Ninja** is in shadow when the spot at the top of its head is.

### Spawning, test keys and the debug panel

6. One **Ninja** at a time, independent of the **Brute**: both can be on the **Stage** together. It spawns when the page loads, 5 s after it is defeated or erased, and after "Run over" (unless paused), each time at a random spot on open ground at least 15 m from the **Character**, outside the **Test Course** corner, the boxes and the **Pillars**.
7. **Insert** erases the **Ninja** at once (not a defeat). **Home** pauses or resumes **Ninja** spawns, with a "Ninja spawns: paused" label on screen while paused; the rules are those of End for the **Brute** (004 item 19). **Del** and **End** keep working exactly as in 004, for the **Brute** only.
8. The **Character**'s punch hits every **Enemy** in its reach; the slash stops at the first **Enemy** it touches (004 items 1 and 2, now with two **Enemies**). At 0 HP the **Ninja** is defeated and disappears.
9. The F3 panel also shows, for the **Ninja**: HP, position, feet height, state (hiding, stalking, assassinating, throwing, wall-running, grappling), "seen: yes/no", "in shadow: yes/no", and "Ninja spawns: on/paused" (or "Ninja: none" when there is none). The **Brute** lines stay exactly as they are.
10. The **Enemy** base's shadow reaction is filled for the **Ninja** (item 5); its view reaction is filled in 006b. The **Brute** still has none. Scaled numbers and **Run Points** stay empty.

## What changes in 004

| 004 | Now |
|---|---|
| Item 17: one **Brute** at a time is the only **Enemy** | A **Ninja** can be on the **Stage** at the same time (item 6). |
| Item 18: Del erases the current **Brute** | Unchanged; Insert does the same for the **Ninja**. |
| Item 11 / criterion 14: the view and shadow reactions are empty | Filled for the **Ninja** (here and in 006b); still empty for the **Brute**. |
| Spawn spots avoid the boxes | They also avoid the **Pillars** (for both **Enemies**). |

## Acceptance criteria

Each one must be checkable and able to fail.

1. The **Ninja** is a near-black stickman of separate parts, within 10% of the **Character**'s height, with a health bar over its head. It starts at 60 HP; a punch takes 10, a slash 15. At 0 HP it disappears and a new one appears about 5 s later.
2. On open ground its ordinary run is about the **Character**'s run speed (within 10%). Its movement while it assassinates (state "assassinating") is not judged here (v1.1).
3. Four **Pillars** stand on open ground with the footprints and heights in Numbers, no two the same. The **Character** cannot walk through them, and shadows of the **Pillars** and boxes are drawn on the ground.
4. A **Ninja** whose head is inside a **Pillar**'s shadow (the line toward the sun crosses the **Pillar**) shows "in shadow: yes"; on open sunny ground, "in shadow: no".
5. Insert removes the **Ninja** at once and a new one comes about 5 s later. Home then Insert: no new **Ninja** for at least 10 s, the "Ninja spawns: paused" label shows, and Home again brings one at once. Del and End still erase and pause only the **Brute**.
6. Over 20 spawns, every **Ninja** spawn spot is at least 15 m from the **Character** and outside the **Test Course** corner, every box and every **Pillar**, and the spots are not all the same. No **Brute** spawn spot is inside a **Pillar**.
7. The F3 panel shows the **Ninja**'s HP, position, feet height, state, "seen", "in shadow" and its spawn state; the **Brute**'s lines are unchanged.
8. The shadow test and the spawns are plain logic with automated tests that run without a browser. All tests from 001 to 005 still pass, except where "What changes in 004" replaces them. The frame-rate target of 001 still holds with shadows drawn.

## Numbers

All **Ninja** numbers are fixed and live in one tuning file. The user tunes them after playing.

| What | Value |
|---|---|
| HP | 60 |
| Height | about the **Character**'s (1.8 m) |
| Run speed | about the **Character**'s run speed |
| **Pillar** at (10, 8) | 1.5 × 1.5 m, 10 m tall |
| **Pillar** at (-12, -25) | 3 × 3 m, 7 m tall |
| **Pillar** at (35, -5) | 1 × 1 m, 11 m tall |
| **Pillar** at (10, 38) | 4 × 2 m (4 m along x), 6 m tall |
| Spawn | at least 15 m from the **Character**; 5 s after a defeat or erase |
| Test keys | Insert erases the **Ninja**; Home pauses or resumes its spawns |

**Pillar** positions are the centres of their footprints, on the ground plane (x, z).

## Readings (settled now, so the checks and the build agree)

1. **"In shadow" for a figure** uses the top of its head only. A **Ninja** with its head in shadow and its feet in sun is in shadow.
2. **"Within 10% of the Character's height"** (criterion 1) is the body only, feet to the top of the head; the health bar does not count.
3. **"About the Character's run speed"** is its normal run (W held), not a dash. For the **Ninja** it is its ordinary run; its closing run and lunge while it assassinates count like a dash and are judged with the assassination in 006b (v1.1, the user's call).
4. **"Home again brings one at once"** (criterion 5): a **Ninja** appears within a step or two of the key, as End does for the **Brute** when no **Brute** is up.
5. **"The spots are not all the same"** (criterion 6): spawn spots are random over the open ground; over 20 spawns at least several differ and no single spot repeats most of the time.
6. **After Run over** (item 6), a **Ninja** appears as soon as the new run starts (unless paused), as the **Brute** does.
7. **The frame-rate target with shadows** (criterion 8) is measured with shadows on and both **Enemies** on the **Stage** at once.
8. **Both Enemies at once:** each keeps its own rules; neither reacts to the other, and their bodies are solid for each other.
9. **The Ninja's state and behaviour** (hiding, attacking, climbing) are not judged here; they are judged in 006b to 006d. Here only the F3 line has to show one of the listed states.

## Out of scope

- How the Ninja hides, attacks and moves (006b to 006d).
- The Rival, the **Boss**, the moveset and the reward choice.
- Real 3D models, sound, animations beyond placeholder poses.
- **Summon**, **Run Points**, more than one **Ninja** at a time.
- Changing any **Brute** number or behaviour.
