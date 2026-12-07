# 006c · Shurikens

Status: **v1.4**, approved by the user on 2026-12-06 (v1 in `docs/log.md` run 78, v1.1 wording answers in run 82, v1.2 ruling in run 86, v1.3 answers in run 87, v1.4 wording answer in run 88). v1.4 (2026-12-06, the user's wording answer on v1.3): Reading 14. v1.3 (2026-12-05, the user's answers after the round 1 fixes): while it moves to a spot with a clear line its state is "moving to throw" (item 1, criterion 1); Readings 9 to 13 settle the tester's v1.2 wording questions. v1.2 (2026-12-05, the user's ruling after verify round 1): it never throws into a blocked line (item 1, criterion 1). v1.1 (2026-12-04, the user's answer to a tester's wording question): a shuriken also stops at the ground (item 2).
Source: part three of the night draft v1.2 of the Ninja, split into four on 2026-12-04 (see [006a](006a-ninja-body.md)). Verified after 006b. Nothing changed from the night draft.
Builds on: [006a](006a-ninja-body.md) and [006b · Seen, hiding and the assassination](006b-ninja-hiding.md).
Design source: the **Enemy** designs the user approved on 2026-12-02 (when seen, the Ninja keeps its distance and throws shurikens).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

A **Ninja** the player has found must still be a threat, and must not walk up to be punched. When seen, it keeps its distance and throws.

## Behaviour

1. **Throwing:** whenever it is seen (006b items 2 and 3) and not lunging, it stops hiding or stalking and throws shurikens. It keeps about 8 to 25 m from the **Character**, flat: closer than 8 m it moves away, farther than 25 m it moves closer, in between it stands still. It throws only when the straight line from it to the **Character**'s centre is clear of boxes, **Pillars**, platforms and walls. When that line is blocked (for example from a **Pillar** top, by the top's own edge) it does not throw: its state is "moving to throw" while it moves (stepping off a top if needed) to a spot about 8 to 25 m from the **Character** with a clear line, and it throws from there (state "throwing" again).
2. A shuriken is a small visible spinning star. It is thrown about once per second, flies straight at where the **Character**'s centre was at the throw, at about 25 m/s (slower than the 40 m/s slash, still fast), and does not steer. It takes 8 HP from the **Character** if it touches it, and stops at the first box, **Pillar**, platform, wall, the ground or the **Character**, or after about 40 m. It passes through **Enemies**.
3. After about 2 s in a row of not being seen, it stops throwing and goes back to hiding (or stalking, if its assassination is ready).
4. Shurikens in flight disappear with the **Ninja**: on its defeat, on Insert and on "Run over".

## Acceptance criteria

Each one must be checkable and able to fail.

1. With the camera keeping the **Ninja** in view (in sun, clear line), it never lunges. Its state is "throwing", and it throws a visible shuriken about once per second. A shuriken flies at about 25 m/s (within 20%), takes 8 HP on a hit, stops at a box or **Pillar** in its way, and misses a **Character** that runs sideways after the throw. Standing on a **Pillar** top whose own edge blocks the line to a **Character** on the ground, it does not throw: its state reads "moving to throw", and within about 5 s it has moved to a spot with a clear line and thrown from there.
2. While throwing, the **Ninja** stays about 8 to 25 m from the **Character**, flat: it backs off from a **Character** that comes within 8 m.
3. After about 2 s with the camera turned away from it, a throwing **Ninja** stops throwing (state "hiding" or "stalking").
4. A hiding **Ninja** that is punched or slashed switches to "throwing" at once.
5. The shuriken rules are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers

All in the **Ninja**'s tuning file. The user tunes them after playing.

| What | Value |
|---|---|
| Shuriken | 8 damage, about 25 m/s, about 1 per second, up to about 40 m |
| Throwing distance | about 8 to 25 m from the **Character**, flat |
| Back to hiding | after about 2 s unseen |

## Readings (settled now, so the checks and the build agree)

1. **"Switches to throwing at once"** (criterion 4) is the same fixed step as the hit, not after any reaction.
2. **"About once per second"** (item 2) holds the whole time it is throwing, also while it moves to keep 8 to 25 m (as long as it stands on something; 006d Reading 1).
3. **"Where the Character's centre was"** (item 2) is that 3D point, so a shuriken flies up or down toward a **Character** in the air.
4. **The 2 s of not being seen** (item 3): a hit counts as being seen (006b item 3) and restarts the 2 s.
5. **During the 2 s unseen** (items 1 and 3) it stays in "throwing" and keeps throwing about once per second at where the **Character** is.
6. **A hit while in shadow:** a hit switches it to throwing (criterion 4) and restarts the 2 s, while its F3 "seen" line still reads "no" (006b Reading 9).
7. **A lunge during the 2 s unseen:** when every condition of the assassination (006b item 9) holds during those 2 s (assassination ready, not seen, the **Character** within about 9 m, flat, and a clear line), it lunges; the lunge ends the throwing. Reading 5 holds only while that rule does not.
8. **Flat distances** are between body centres, as in 006b.
9. **"Moving to throw"** (item 1) is part of throwing for items 3 and 4 and for being seen: the 2 s unseen rule and the shurikens' disappearing apply the same way. Reading 2's "about once per second" holds only while the state reads "throwing" (the user, 2026-12-05).
10. **"The straight line from it"** (item 1) starts at the **Ninja**'s body centre.
11. **"A spot with a clear line"** (item 1) is any spot with a clear line, also another spot on the same top (for example its near edge).
12. **"About 8 to 25 m"** (item 1, blocked line) holds for the spot it throws from; on the way there it may pass closer or farther.
13. **"Within about 5 s"** (criterion 1) counts from the moment the line becomes blocked while the **Ninja** is seen, and covers both the move and the first throw from the new spot.
14. **A Ninja first seen with its line already blocked** (for example it climbed onto a top out of view) gets the same about 5 s, counted from the moment it is first seen with the line blocked (the user, 2026-12-06).

## Out of scope

- Wall-run and the hook (006d).
- Blocking or reflecting shurikens; any other **Ninja** weapon.
