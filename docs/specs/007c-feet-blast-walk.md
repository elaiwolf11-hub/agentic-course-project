# 007c: Spirit Warrior's feet blast and faster run

> **Approved by the user on 2026-12-10** (the spec-OK page: 1 A, 2 B, 3 A, 4 A, 5 in the user's own words). Every number is Tuning.

Version 2 (2026-12-10): the user's rulings from the spec-OK page. The feet blast's flash now hurts an **Enemy** right next to the feet a little (reading 5 replaced, behaviour 2, new criterion 8, the tests criterion is now 9, two new numbers). Ctrl + Shift and Shift are the same dash, and the dash look will show on both (reading 9). Readings 2 (aim down on the ground) and 4 (jumps untouched) confirmed. Version 1 (2026-12-09): first version.

Design source: [the 007 moveset design](../superpowers/specs/2026-12-07-007-moveset-design.md), sections 4.2 (walk, dash) and 4.3 (Ctrl+Space). Builds on [007b](007b-ki-and-supers.md): this is the slice 007b left for later (its readings 6 and 15).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
**Spirit Warrior** moves like a fighter, not like the **Test Character**: it runs faster, and Ctrl + Space blasts ki from its feet to launch it toward the aim, from the ground or in mid-air, for a little ki.

## Behaviour
1. **Faster run.** **Spirit Warrior** runs clearly faster than the **Test Character**, and its dash covers more ground to match. **Enemies** keep their speeds, and the **Test Character** keeps its own.
2. **The feet blast (Ctrl + Space).** **Spirit Warrior** holds Ctrl and presses Space, on the ground or in the air: a short flash of ki bursts under its feet, hurting a little any **Enemy** right next to them, and it is launched fast toward the aim. For a moment the move keys do not steer it; then it falls and steers as after a jump. It costs less ki than the energy wave; with too little ki nothing happens.
3. **The super menu's Space row is live.** While Ctrl is held, the feet blast row looks like the energy wave row: no longer greyed, no "soon", and it shows its ki cost.

## Acceptance criteria
1. As **Spirit Warrior**, holding a move key on open ground brings the F3 `speed:` line clearly above the **Test Character**'s top speed (`6.00 body lengths/s`). A dash covers clearly more ground than the **Test Character**'s dash. Opened with `?character=test`, the top speed and the dash are exactly as before 007c.
2. With ki at or above the feet blast's cost, Ctrl + Space launches **Spirit Warrior** toward the aim: aimed level or upward from the ground, the `feet height:` line rises and the `position:` line moves the way the camera looks; in the air it works the same, from any height. Ki drops by the feet blast's cost.
3. The feet blast's cost is clearly lower than the energy wave's: from full ki, one feet blast leaves more ki than one wave does.
4. With less ki than the cost, Ctrl + Space does nothing: no launch, no jump, ki unchanged. Space without Ctrl still jumps and double jumps as before. Holding Space with Ctrl down launches once; the next launch needs a new press, after the cooldown.
5. While `ki charging: yes` shows, or while pinned by the **Brute**, Ctrl + Space does nothing.
6. While Ctrl is held, the super menu's second row (feet blast, the Space badge) shows the name and its ki cost, no "soon" and no grey; the energy wave row and the two Empty rows are as in 007b.
7. Opened with `?character=test`, Ctrl + Space still does nothing (007a-3 reading 8), and nothing else on the **Test Character** changes.
8. A feet blast fired right next to an **Enemy** (Brute or Ninja) takes a little HP from it, clearly less than one energy wave; an **Enemy** a few metres away loses nothing. One feet blast hurts each **Enemy** at most once.
9. The run speed and the feet blast are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| **Spirit Warrior**'s run speed | 1.4 x the regular run (about 8.4 body lengths/s) | Tuning |
| **Spirit Warrior**'s dash | 3 x its own run speed (the same multiplier as today) | Tuning |
| Feet blast cost | 20 ki | Tuning |
| Feet blast launch speed | 22 m/s | Tuning |
| Launch time (the move keys do not steer) | 0.3 s | Tuning |
| Feet blast cooldown | 0.8 s | Tuning |
| Least upward angle of a launch from the ground | 15 degrees | Tuning |
| How long the feet flash stays drawn | 0.25 s | Tuning |
| Feet flash damage | 8 | Tuning |
| Feet flash reach (from the feet, any direction) | 1.5 m | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **"The regular run"** is today's run speed, the one the **Test Character** keeps (6 body lengths/s). Acceleration time and stopping time stay as they are (0.15 s), so **Spirit Warrior** reaches its faster top speed just as quickly. A dash keeps its 0.2 s length and its 2 charges; it is faster because its speed is a multiple of the run speed. After a dash, **Spirit Warrior** goes on at its own run speed, not the regular one.
2. **"Toward the aim"** (aim-down rule confirmed by the user, 2026-12-10) is the same aim as the ki blast and the wave (007b reading 7): from **Spirit Warrior**'s chest toward the point under the screen's centre, up or down included. In the air the launch follows the aim exactly, so aiming down dives. On the ground, a launch aimed flat or downward is lifted to the least upward angle, so it always leaves the ground and never pushes into it.
3. **During the launch time** the move keys, Space and Shift do not steer **Spirit Warrior**; gravity acts from the start. After it, the air control is the same as after a jump. A hit from an **Enemy** during the launch throws **Spirit Warrior** as any hit does and ends the launch.
4. **Jumps are untouched** (confirmed by the user, 2026-12-10): a feet blast neither uses nor gives back a jump. If the double jump was still unused, it can be used after the launch; landing gives the jumps back as usual.
5. **The flash hurts, the launch does not** (the user's ruling, 2026-12-10, replacing "no damage"): at the moment of the blast, every **Enemy** whose body is within the flash's reach of **Spirit Warrior**'s feet takes the flash damage once. It is not pushed or stunned, and the hit gives no ki (ki comes from combo blows and the knock-away, 007b). The launch itself does not push an **Enemy** it flies into (the usual body collision stops it, as when running into one).
6. **A Ctrl + Space press** is read on the key-down, with Ctrl (either Ctrl key, or Cmd) down at that moment (007b readings 9 and 13). Releasing Ctrl a moment later does not turn it into a jump.
7. **Charging and pinned** (007b readings 2 and 5): while charging, the feet blast is ignored, not saved for later; while pinned, it is ignored too. Run over and a new **Run** reset its cooldown, like the other moves.
8. **The feet flash** is a flat ki-blue drawing under the feet (a ring or a disc that fades), like the ki blast's glow. No new art, no sound.
9. **Ctrl with the other inputs** stays as 007b reading 6 rules: only Ctrl + left click and Ctrl + Space have supers; Ctrl + right click, Q, C, W, A, S, D and Shift do what they do without Ctrl. **Ctrl + Shift is the same dash as Shift** (the user's ruling, 2026-12-10: "its not a new mechanic simply 2 Ctrl not getting in the way of activating dash"): Ctrl never gets in the way of the dash, and the dash look (the next slice) will show on both. The feet blast does not get the dash look. **Ctrl + Q** stays free of any super (007b reading 15).
10. **Old checks** run on the **Test Character** (`?character=test`) and are judged by the frozen old-check script, as in 007b.
11. **The super menu row** (replaces the feet blast part of 007b reading 11): the feet blast row has the same look as the energy wave row, the name in white and the cost in ki blue near the bar's right end, with the "space" pill on its badge.

## Out of scope
- **Enemy** speeds: the **Brute** and the **Ninja** keep theirs.
- The dash look (pose, afterimages, speed lines, FOV kick): its own slice (design 4.6 item 4).
- A burst where a ki blast hits a wall or the ground: deferred by the user (007b run 157).
- Supers for the two Empty slots, Ctrl + Q, and the Alt ultimate menu.
- Any change to the **Test Character**.
