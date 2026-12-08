# 007a: Spirit Warrior's combo, knock-away and higher jump
Version 5 (2026-12-08): the user's ruling on the INCOMPLETE unit-test count lines from verify round 2 (section "Rulings after verify round 2"). v4 (2026-12-08): the user delayed the checks the tester could not set up (section "Delayed checks"), until the tester has cheats to set those scenes. v3 (2026-12-07): the user's rulings on the tester's 13 two-way lines (section "Wording rulings"); reading 12 now says how the build keeps every jump inside the Stage (an edge limit on the Character, not a taller wall). v2: approved by the user, with rulings on the finisher (twice as far, 20 damage) and the Brute push (the same as the Ninja). v1: first version.

Design source: [the 007 moveset design](../superpowers/specs/2026-12-07-007-moveset-design.md), sections 4.2 (jump), 4.3 (left click, right click, no slashes) and 4.6 item 2. Builds on [007a-0](007a-0-spirit-warrior.md).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
**Spirit Warrior** stops being a copy of the **Test Character** and starts to fight like a martial artist: a fast chain of blows on left click, a strike that sends an **Enemy** flying on right click, and a jump that clearly outdoes the regular one. The **Test Character** keeps today's punch, slash and jump, so the old checks keep a fixed target.

## Behaviour
1. **The combo (left click).** **Spirit Warrior** faces a **Brute** at arm's length and clicks the left button again and again. Each click throws the next blow of a chain of up to 5; the 5th blow is the strongest. When the player stops clicking for a moment, the chain resets and the next click is blow 1 again. After blow 5 the chain also starts over at blow 1. The F3 panel shows which blow was last thrown.
2. **The knock-away (right click).** **Spirit Warrior** right-clicks next to a **Ninja**: the **Ninja** takes damage and flies away from **Spirit Warrior**, lands some metres off, and only then goes back to what it was doing. A right click straight after one or more combo blows is the combo's finisher: it ends the chain. **Spirit Warrior** has no ranged slash: right click never launches a crescent.
3. **The higher jump.** **Spirit Warrior** jumps clearly higher than the **Test Character**, on the ground jump and on the double jump. The double jump stays (one jump in the air). The **Test Character**'s jump does not change.

## Acceptance criteria
1. As **Spirit Warrior**, each left click with a **Brute** or **Ninja** in front within punch reach damages it. Clicks in a quick series count up the F3 line `combo: 1` to `combo: 5`; blow 5 takes more HP off than blows 1-4.
2. After a pause in clicking (see Numbers), the F3 line reads `combo: 0` and the next click shows `combo: 1`. The click after blow 5 also shows `combo: 1`.
3. As **Spirit Warrior**, a right click with an **Enemy** in front within punch reach damages it and pushes it away from **Spirit Warrior**: its position moves clearly away (several metres), and its F3 line `Brute knocked: yes` or `Ninja knocked: yes` shows while it flies and turns `no` once it has landed.
4. A pushed **Enemy** stops at the Stage wall, a box or a **Pillar**; it never passes through one and never leaves the **Stage**.
5. A right click straight after combo blows (before the chain resets) ends the chain: the F3 line reads `combo: 0`, and the next left click is blow 1.
6. As **Spirit Warrior**, right click never launches a crescent, at any distance or aim.
7. As **Spirit Warrior**, the ground jump's peak (F3 `feet height` from flat ground) is clearly higher than the **Test Character**'s, and the double jump still works once in the air. **Spirit Warrior** cannot jump out of the **Stage**, even from the highest box or platform.
8. Opened with `?character=test`, the **Test Character** still punches on left click, slashes on right click and jumps exactly as before 007; its F3 line reads `combo: 0` at all times and no **Enemy** is ever knocked.
9. The combo, the knock-away and the per-**Character** jump are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| Blows in a combo | 5 | Tuning |
| Shortest time between two blows | 0.25 s | Tuning |
| Pause in clicking that resets the chain | 0.8 s | Tuning |
| Damage of blows 1-4 | 8 | Tuning |
| Damage of blow 5 | 16 | Tuning |
| Wait after blow 5 before blow 1 can be thrown | 0.5 s | Tuning |
| Reach and cone of combo blows and knock-away | same as the punch (1.5 m, 60 degrees each side) | Tuning |
| Knock-away damage | 12 | Tuning |
| Knock-away cooldown | 1 s | Tuning |
| Knock-away push distance | about 6 m | Tuning |
| Finisher push distance and damage | about 12 m (twice the knock-away alone), 20 damage | Tuning |
| Push on the **Brute** | the same as on the **Ninja** | Tuning |
| **Spirit Warrior**'s jump peak (each jump) | 4 m (the **Test Character**'s: 2.5 m) | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **A blow that hits nothing still counts.** Each left click throws the next blow whether or not an **Enemy** is in reach; the chain counts throws, not hits.
2. **Clicking faster than the blows** does not skip ahead: one click made during a blow is remembered and throws the next blow as soon as it can; further clicks during the same blow are ignored.
3. **Every blow and the knock-away hit every Enemy in reach**, like today's punch, including from on top of the **Brute** (spec 005 item 10).
4. **`combo: N`** is the number of the last blow thrown in the current chain; `0` means no chain is going. The line sits at the end of the F3 panel, after every line that exists today, and shows for both **Characters**.
5. **Knocked lines.** `Brute knocked: yes|no` and `Ninja knocked: yes|no` come at the very end of the F3 panel, each only while that **Enemy** is on the **Stage**. While knocked, an **Enemy** cannot move on its own, attack or throw; a **Ninja** that is running up a wall, grappling or hiding is knocked out of it and falls. A second knock-away during a push starts a new push.
6. **The finisher** (ruled by the user, 2026-12-07): a knock-away within the combo's reset pause after at least one blow. It pushes about twice as far and hits harder (20 damage) than a knock-away alone, and it ends the chain.
7. **The Brute** (ruled by the user, 2026-12-07): pushed the same distance as the **Ninja**, alone and as a finisher.
8. **"Clearly higher"** (criterion 7): a player sees the difference at once; the peak is at least about 1 m above the **Test Character**'s 2.5 m. Both the ground jump and the air jump use **Spirit Warrior**'s height.
9. **The knock-away cooldown** also applies when it is a finisher. A right click during the cooldown does nothing and does not end the chain.
10. **While pinned** by the **Brute**, neither **Character** can attack, as today.
11. **Old checks** run on the **Test Character** (`?character=test`) and are judged by the frozen old-check script, as in 007a-0. New F3 lines are added only after the existing ones.
12. **The Stage wall stops every jump.** From the **Test Course**'s 13 m finish platform, two 4 m jumps reach 21 m, above the drawn 20 m wall. The **Character** is therefore held inside the **Stage** edge at any height (an invisible limit on its own move), so no jump leaves the **Stage**. The drawn wall, the camera and the aim do not change.

## Wording rulings (the user, 2026-12-07, on the tester's write-checks)
- **W1 Reach:** the 1.5 m punch reach is measured to the **Enemy**'s body (its edge), as today's punch; a **Brute** is in reach from a little farther than a **Ninja**.
- **W2 Count after blow 5:** the F3 line keeps showing `combo: 5` until the next click (then `combo: 1`) or the reset pause (then `combo: 0`).
- **W3 Right click at nothing:** any knock-away ends the chain, also one that hits nothing. A right click during the cooldown is no knock-away and ends nothing (reading 9).
- **W4 Held button:** holding the left button down is one click: one blow.
- **W5 "Several metres":** 3 m or more.
- **W6 Finisher distance:** at least 1.5 times the push of a knock-away alone.
- **W7 Brute and Ninja:** pushed the same distance within measuring error.
- **W8 Test Character's jump:** the same as before 007 within a few centimetres of F3 `feet height`.
- **W9 "About 1 m":** **Spirit Warrior**'s peak is 1 m or more above the **Test Character**'s.
- **W10 Boxes:** a pushed **Enemy** that ends on top of a low box has not passed through it: allowed.
- **W11 `knocked` back to `no`:** once the **Enemy** has landed and the push is over (not while it still slides).
- **W12 Click during the wait after blow 5:** remembered; it throws blow 1 when the wait ends.
- **W13 High places:** every high place is checked on its own, **Pillars** included, not only the 13 m finish platform.

## Delayed checks (the user, 2026-12-08, after verify round 1)
In round 1 the tester could not set up these scenes, so the checks were never run. They are delayed, not passed or failed: they are checked again once the tester has cheats that set these scenes (planned as their own slice). Until then they do not count toward this slice's verdict.
- **The Ninja side** of criteria 1, 3 and 5 (blows, knock-away and finisher on a **Ninja**), the **Ninja** knocked out of its wall-run, grapple or hiding, and W7 (**Brute** and **Ninja** pushed the same distance). In play the **Ninja** keeps 8 to 25 m away and comes close only to lunge, so the tester never had it in reach.
- **The Brute checks run only in part:** all 5 blows landing on a **Brute** in one chain, the **Test Character**'s right click at point blank, and a second knock-away while the **Enemy** still flies.
- **The scenes the tester never reached:** the jumps off the 13 m finish platform, blows from the **Brute**'s head, attacks while pinned, a finisher that pushes a **Brute** into a wall, and the sky and ground screenshots.

## Rulings after verify round 2 (the user, 2026-12-08)
- **The unit-test count lines of 001-005 (001-27, 002-23, 003-33, 004-40, 005-H1): Pass.** At the start of the old-check run, one unit test (`tests/double-jump.test.ts`, "never hangs on the side of a box below its top") went past its 5 s limit once (406/407). The same suite passed 407/407 in four other runs on the same code. The user's ruling: a flaky timeout, not a slowdown.

## Out of scope
- Ki, the ki blast, the supers, the faster walk (007b) and the dash look (its own slice).
- New art for **Spirit Warrior**: the blows and the knock-away use simple stick-figure poses and the existing hit flash.
- **Enemy** hit reactions other than the knock-away push (for example a stagger on combo blows).
- Making the **Test Course** harder for the higher jump.
