# 007b: Spirit Warrior's ki, ki blast and energy wave

> **Approved by the user on 2026-12-09** (the spec-OK page, every answer A). v1-v4 were a draft built overnight under a one-time exception (2026-12-08); v5 rewrote it from the code as rebuilt on `main`. Every number is Tuning.

Version 9 (2026-12-09): the user's ruling on verify round 1's two INCOMPLETE checks (B2-WALL, B2-GROUND): PASS, from playing the build (reading 17). Version 8 (2026-12-09): the user's rulings on the tester's last two wording questions, W16 and W17 (reading 16), both as built; no behaviour change. Version 7 (2026-12-09): the user's rulings on the tester's 15 wording questions (W1-W15, reading 16). One behaviour change: while charging, no attack comes out (reading 2, behaviour 1, criterion 2), modelled on how a reference game mod handles its ki charge. Version 6 (2026-12-09): the user's rulings from the spec-OK page (every answer A): the spec is approved as built; Ctrl + Space does nothing until the feet blast exists (reading 6); the **Test Character**'s Ctrl + left click does nothing (reading 9); new reading 15 on how the keys meet the next slice, with Ctrl + Q left free of any super for an input the user may add later. Version 5 (2026-12-09): rewritten from the code as rebuilt on `main`. Changed to agree with merged specs: Ctrl + Space and the **Test Character**'s Ctrl + left click do nothing, as 007a-3 readings 8 and 14 rule (reading 6 and 9; the user is asked on the spec page); the ki lines come before the three `?debug=1` lines (reading 1, 007a-4 reading 6); Cmd counts as Ctrl for the super menu too (reading 13); new debug hook `setKi` (reading 14, the user's ruling in 007a-4 reading 8). Version 4 (2026-12-08): a rule the user approved: with Ctrl held, only an input that has a super in its slot changes; every other input does what it does without Ctrl (reading 6, which replaces "Ctrl + right click and Ctrl + Space do nothing"). v3 (2026-12-08, after the build): the super menu gets the look the user approved (reading 11): a small list in the bottom-left corner, one slanted bar per slot with the real input on a round badge. It replaces the plain box. v2 (2026-12-08, during the build): reading 2 says how "standing still" is measured (the Character has come to a stop, not only "no key held"), and reading 9 says the Ctrl click is read on the click itself. v1: first version.

Design source: [the 007 moveset design](../superpowers/specs/2026-12-07-007-moveset-design.md), sections 4.3 (Q, Ctrl), 4.4 (ki) and 4.6 item 3. Builds on [007a](007a-spirit-warrior-moves.md).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

**A first slice of 007b.** The design's 007b (ki, ki blast, the two supers, the faster walk) holds 5 behaviours, more than one small spec. This spec builds the first 3. Left for the next slice (007c): the feet blast (Ctrl+Space) and the faster walk.

## Why
**Spirit Warrior** gets a fighting resource, ki, and its first ranged moves: a free, weak ki blast on Q, and a strong energy wave on Ctrl + left click that costs a third of the ki bar. The player fills ki by charging (holding C), by landing blows, and slowly by itself.

## Behaviour
1. **The ki bar.** **Spirit Warrior** starts a **Run** with a full ki bar, drawn under the health bar. Standing still on the ground while holding C fills it fast, but while it charges **Spirit Warrior** cannot attack; each combo blow or knock-away that hits an **Enemy** adds a little; and it also fills slowly by itself, slower than fighting.
2. **The ki blast (Q).** **Spirit Warrior** presses Q: a small ball of ki flies straight toward the aim, hits the first **Enemy** in its path for a little damage, and is stopped by the Stage wall, a box, a **Pillar** or the ground. It costs no ki.
3. **The super menu and the energy wave (Ctrl + left click).** While Ctrl is held, a small super menu in the bottom-left corner lists 4 slots, one under the other: the energy wave on the left button, the feet blast on Space (not built yet), and two empty slots. Ctrl + left click fires the energy wave: a fast beam along the aim that hits the first **Enemy** in its path hard, stopped by the same things as the ki blast. It costs about a third of the ki bar; with too little ki nothing fires and the ki stays as it was. While Ctrl is held, the left button throws no combo blow.

## Acceptance criteria
1. As **Spirit Warrior**, a new **Run** starts with the F3 line `ki: 100 / 100`, and a ki bar under the health bar is full.
2. Holding C while standing still on the ground raises ki clearly faster than waiting; F3 `ki charging: yes` shows while it does. Moving, jumping or being in the air stops the charge (`ki charging: no`). While `ki charging: yes` shows, Q, Ctrl + left click, the left button and the right button do nothing: no ki blast, no wave, no combo blow, no knock-away, and ki does not drop.
3. A combo blow or knock-away that hits at least one **Enemy** raises ki by a small step; a blow that hits nothing does not. Without any input ki still rises slowly, never above the maximum.
4. Pressing Q sends a ki blast toward the aim. It damages the first **Enemy** it reaches and is gone after the hit; it never passes through the Stage wall, a box or a **Pillar**. Q does not change ki. Holding Q does not fire a stream faster than the blast's cooldown.
5. While Ctrl is held, the F3 line reads `super menu: open` and the 4-slot menu is on screen; on release it reads `super menu: closed` and the menu is gone.
6. With ki at or above the wave's cost, Ctrl + left click fires the energy wave: the first **Enemy** along the aim loses clearly more HP than from one ki blast, and ki drops by the wave's cost. With less ki than the cost, nothing fires and ki does not change. Ctrl + left click never throws a combo blow (`combo:` does not change).
7. Opened with `?character=test`, the **Test Character** has no ki bar, no ki lines and no super menu; Q, C and Ctrl do nothing new, and it punches, slashes and jumps exactly as before 007b (as 007a-3 left it).
8. Ki, the ki blast and the wave are plain logic with automated tests that run without a browser. All earlier tests still pass.
9. Opened with `?debug=1`, `debugHooks.setKi(n)` with `n` from 0 to 100 makes the F3 line read `ki: n / 100` at once; any other value, or the **Test Character**, gets `{ ok: false, reason }` and ki does not change (reading 14).

## Numbers
| What | Value | Whose |
|---|---|---|
| Ki bar maximum (and the start value) | 100 | Tuning |
| Charge rate (C held, standing still on the ground) | 35 ki per second | Tuning |
| Ki per combo blow or knock-away that hits | 5 | Tuning |
| Passive refill | 2 ki per second | Tuning |
| Ki blast cost | 0 | Tuning |
| Ki blast damage | 6 | Tuning |
| Ki blast speed | 30 m/s | Tuning |
| Ki blast cooldown | 0.35 s | Tuning |
| Ki blast range (it fades after this) | 40 m | Tuning |
| Energy wave cost | 33 ki (about a third) | Tuning |
| Energy wave damage | 40 | Tuning |
| Energy wave range | 60 m | Tuning |
| Energy wave cooldown | 0.6 s | Tuning |
| How long the wave's beam stays drawn | 0.4 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **`ki: N / 100`** shows ki rounded down to a whole number. The ki lines (`ki`, `ki charging`, `super menu`), in that order, come after every line that exists today, and only for **Spirit Warrior**. With `?debug=1` the three debug lines stay the very last ones (007a-4 reading 6), so the ki lines come just before them.
2. **"Standing still"** means **Spirit Warrior** stands on the ground or on top of something and has come to a stop (flat speed under 0.3 m/s, Tuning), so the charge starts a moment after the move keys are let go. **While charging, no attack comes out** (the user's ruling, 2026-12-09, replacing "attacking while charging is allowed"): the ki blast, the energy wave, combo blows and the knock-away are all ignored, not saved for later. To fight, let go of C or move. Holding C while moving or in the air charges nothing and blocks nothing.
3. **Melee ki** is given once per strike that hits, not once per **Enemy** hit.
4. **"The first Enemy in its path":** the ki blast and the wave stop at the first thing they meet along the aim, **Enemy** or obstacle. The wave hits at most one **Enemy**.
5. **While pinned** by the **Brute**, **Spirit Warrior** cannot fire the ki blast or the wave and does not charge, like the other attacks (007a reading 10). Passive refill goes on.
6. **With Ctrl held, only an input with a super slot changes** (approved by the user on 2026-12-08); every other input does exactly what it does without Ctrl, so the player can fight while holding Ctrl. In this slice: Ctrl + left click fires the energy wave; Ctrl + right click is the normal knock-away (no super slot); Ctrl + Q is the normal ki blast; W, A, S, D and Shift work with Ctrl held (007a-3). **Ctrl + Space** is the feet blast's slot: until the feet blast exists it does nothing (no jump, no double jump), as 007a-3 reading 8 rules (confirmed by the user on 2026-12-09). **Ctrl + Q** has no super in 007b, so it is the normal ki blast; no super is bound to it (reading 15).
7. **The aim** is the same aim the camera gives the slash today: the blast and the wave fly from **Spirit Warrior**'s chest toward the point under the screen's centre.
8. **Old checks** run on the **Test Character** (`?character=test`) and are judged by the frozen old-check script, as in 007a.
9. **A Ctrl click** is a click made with Ctrl down at the moment the button goes down (007a-3 reading 17); releasing Ctrl a moment later does not turn it into a combo blow. For the **Test Character**, Ctrl + left click does nothing (no punch, 007a-3 reading 14 and criterion 5) and Ctrl + right click slashes (confirmed by the user on 2026-12-09).
10. **The HUD:** for **Spirit Warrior** only, the FPS box and the F3 panel sit a little lower, to make room for the ki bar; for the **Test Character** nothing on screen moves.
11. **The super menu's look** (approved by the user on 2026-12-08): a small vertical list in the bottom-left corner, above the hint line, with no header. Each slot is one row: a dark, see-through bar with a slanted right end, the move's name in white and its ki cost in ki blue near the right end. At the bar's left end sits a round, dark badge with a thin ki-blue ring that shows the real input: a small mouse with its left button lit for the energy wave, and a pill with the word "space" for the feet blast. The feet blast row is greyed and says "soon" (no cost yet). The two empty rows are faded, with a grey ring, an empty badge and the name "Empty"; their keys are not decided. Sizes (about 22 px per row, about a quarter of the screen wide) are Tuning. Flat drawing only: rings and fills, no copied game art.

12. **Run over and a new Run:** ki goes back to full and the blasts in flight are gone, like health.
13. **Which Ctrl:** either Ctrl key, or Cmd (the Mac Command key), as in 007a-3 reading 13. The super menu opens for each of them.
14. **The debug hook `setKi(n)`** (the user's ruling in 007a-4 reading 8, 2026-12-09): only with `?debug=1`, `debugHooks.setKi(n)` sets **Spirit Warrior**'s ki to `n`, a number from 0 to 100, under 007a-4's rules (`{ ok: true }` or `{ ok: false, reason }`, never throws, a refused call changes nothing). A value outside 0-100 or not a number is refused; the **Test Character** has no ki, so it is refused there. It changes only ki: not the cooldowns, not the charge. The tester sets the target with `placeEnemy` and `holdEnemy`, the aim with `aim`, and fires the blast and the wave only with real key presses and clicks from its script, never with a hook.
15. **The keys and the next slice** (the user's ruling, 2026-12-09): in 007c, Ctrl + Space becomes the feet blast, on the ground and in the air. Ctrl + right click, Q and C keep what they do with Ctrl today. **Ctrl + Q** stays free of any super: the user may give it its own input later, not decided yet, so 007b binds nothing new to it.
16. **The tester's wording questions** (the user's rulings, 2026-12-09):
    - W1: holding Q throws one ki blast; each further blast needs a new press.
    - W2: at full ki, standing still with C held still shows `ki charging: yes` (and still blocks attacks, reading 2).
    - W3: the charge starts as soon as **Spirit Warrior** has slowed below the still speed, with no extra wait.
    - W4: with C still held, the charge starts again by itself once **Spirit Warrior** lands and stands still.
    - W5: see reading 2: while charging, no attack comes out.
    - W6: the menu's rows, top to bottom: energy wave, feet blast, Empty, Empty.
    - W7: the whole super menu sits higher on screen than the top of the hint line.
    - W8: the ki bar sits directly under the health bar, in the same top-left group.
    - W9: `setKi` accepts any number from 0 to 100, decimals too; the line shows it rounded down.
    - W10: the F3 panel shows the new ki at its next refresh after the call.
    - W11: the super menu opens whenever Ctrl is held on the game page, also while the mouse is not captured.
    - W12: if the mouse button goes down first and Ctrl comes after, it is a normal click (a combo blow comes out).
    - W13: the passive refill keeps running during a charge, so charging fills about 37 ki per second in all.
    - W14: standing on top of an **Enemy** (the **Brute**'s head) counts as standing for the charge.
    - W15: the ki blasts in flight are cleared when the new **Run** starts, like health; during Run over the game stands still, so they stay where they were until then.
    - W16: an attack pressed during the charge does nothing, also if its key or button is still held when the charge ends; every Q and every click is one press, so the attack needs a new press after the charge.
    - W17: the charge (and the block on attacks) ends once **Spirit Warrior** moves faster than the still speed or leaves the ground, not at the key press itself. Spirit Warrior speeds up past the still speed within the same step, so a Q pressed together with W throws a ki blast.
17. **The ki blast at the Stage wall and the ground** (the user's ruling on verify round 1's INCOMPLETE checks B2-WALL and B2-GROUND, 2026-12-09): **PASS**. The user played the build: the ball is gone where it meets the wall or the ground. A screenshot series that cannot catch the 30 m/s ball at the moment it stops is not a failure.

## Out of scope
- The feet blast (Ctrl+Space) and the faster walk: the next slice.
- The dash look (its own slice) and the Alt ultimate menu.
- Any new input on Ctrl + Q (the user may add one later; not decided, reading 15).
- New art: the blast is a simple glowing ball, the wave a simple glowing beam, the menu flat bars and badges (reading 11), no images.
- **Enemy** reactions to the blast and the wave other than losing HP (no push, no stagger).
