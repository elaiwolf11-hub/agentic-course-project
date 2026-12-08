# 007b: Spirit Warrior's ki, ki blast and energy wave

> **DRAFT, built under a one-time exception, not OK'd by the user.** The user allowed this spec to be written and built on 2026-12-08 before their OK; they will review it by playing and change it after. Every number is Tuning. No tester checks exist for it yet.

Version 4 (2026-12-08): a rule the user approved: with Ctrl held, only an input that has a super in its slot changes; every other input does what it does without Ctrl (reading 6, which replaces "Ctrl + right click and Ctrl + Space do nothing"). v3 (2026-12-08, after the build): the super menu gets the look the user approved (reading 11): a small list in the bottom-left corner, one slanted bar per slot with the real input on a round badge. It replaces the plain box. v2 (2026-12-08, during the build): reading 2 says how "standing still" is measured (the Character has come to a stop, not only "no key held"), and reading 9 says the Ctrl click is read on the click itself. v1: first version.

Design source: [the 007 moveset design](../superpowers/specs/2026-12-07-007-moveset-design.md), sections 4.3 (Q, Ctrl), 4.4 (ki) and 4.6 item 3. Builds on [007a](007a-spirit-warrior-moves.md).
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

**A first slice of 007b.** The design's 007b (ki, ki blast, the two supers, the faster walk) holds 5 behaviours, more than one small spec. This spec builds the first 3. Left for the next slice (007c): the feet blast (Ctrl+Space) and the faster walk.

## Why
**Spirit Warrior** gets a fighting resource, ki, and its first ranged moves: a free, weak ki blast on Q, and a strong energy wave on Ctrl + left click that costs a third of the ki bar. The player fills ki by charging (holding C), by landing blows, and slowly by itself.

## Behaviour
1. **The ki bar.** **Spirit Warrior** starts a **Run** with a full ki bar, drawn under the health bar. Standing still on the ground while holding C fills it fast; each combo blow or knock-away that hits an **Enemy** adds a little; and it also fills slowly by itself, slower than fighting.
2. **The ki blast (Q).** **Spirit Warrior** presses Q: a small ball of ki flies straight toward the aim, hits the first **Enemy** in its path for a little damage, and is stopped by the Stage wall, a box, a **Pillar** or the ground. It costs no ki.
3. **The super menu and the energy wave (Ctrl + left click).** While Ctrl is held, a small super menu in the bottom-left corner lists 4 slots, one under the other: the energy wave on the left button, the feet blast on Space (not built yet), and two empty slots. Ctrl + left click fires the energy wave: a fast beam along the aim that hits the first **Enemy** in its path hard, stopped by the same things as the ki blast. It costs about a third of the ki bar; with too little ki nothing fires and the ki stays as it was. While Ctrl is held, the left button throws no combo blow.

## Acceptance criteria
1. As **Spirit Warrior**, a new **Run** starts with the F3 line `ki: 100 / 100`, and a ki bar under the health bar is full.
2. Holding C while standing still on the ground raises ki clearly faster than waiting; F3 `ki charging: yes` shows while it does. Moving, jumping or being in the air stops the charge (`ki charging: no`).
3. A combo blow or knock-away that hits at least one **Enemy** raises ki by a small step; a blow that hits nothing does not. Without any input ki still rises slowly, never above the maximum.
4. Pressing Q sends a ki blast toward the aim. It damages the first **Enemy** it reaches and is gone after the hit; it never passes through the Stage wall, a box or a **Pillar**. Q does not change ki. Holding Q does not fire a stream faster than the blast's cooldown.
5. While Ctrl is held, the F3 line reads `super menu: open` and the 4-slot menu is on screen; on release it reads `super menu: closed` and the menu is gone.
6. With ki at or above the wave's cost, Ctrl + left click fires the energy wave: the first **Enemy** along the aim loses clearly more HP than from one ki blast, and ki drops by the wave's cost. With less ki than the cost, nothing fires and ki does not change. Ctrl + left click never throws a combo blow (`combo:` does not change).
7. Opened with `?character=test`, the **Test Character** has no ki bar and no ki lines; Q, C and Ctrl do nothing new, and it punches, slashes and jumps exactly as before 007.
8. Ki, the ki blast and the wave are plain logic with automated tests that run without a browser. All earlier tests still pass.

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
1. **`ki: N / 100`** shows ki rounded down to a whole number. The ki lines (`ki`, `ki charging`, `super menu`) come at the very end of the F3 panel, after every line that exists today, and only for **Spirit Warrior**.
2. **"Standing still"** means **Spirit Warrior** stands on the ground or on top of something and has come to a stop (flat speed under 0.3 m/s, Tuning), so the charge starts a moment after the move keys are let go. Attacking while charging is allowed and does not stop the charge.
3. **Melee ki** is given once per strike that hits, not once per **Enemy** hit.
4. **"The first Enemy in its path":** the ki blast and the wave stop at the first thing they meet along the aim, **Enemy** or obstacle. The wave hits at most one **Enemy**.
5. **While pinned** by the **Brute**, **Spirit Warrior** cannot fire the ki blast or the wave and does not charge, like the other attacks (007a reading 10). Passive refill goes on.
6. **With Ctrl held, only an input with a super in its slot changes** (approved by the user on 2026-12-08); every other input does exactly what it does without Ctrl, so the player can fight while holding Ctrl. In this slice: Ctrl + left click fires the energy wave; Ctrl + right click is the normal knock-away (no super in that slot yet); Ctrl + Q is the normal ki blast; Ctrl + Space is the normal jump until the feet blast exists; W, A, S, D and Shift always work with Ctrl held. The movement keys come from the 007a-3 fix (it lets them through with Ctrl down); this branch gets it when merged with 007a-3.
7. **The aim** is the same aim the camera gives the slash today: the blast and the wave fly from **Spirit Warrior**'s chest toward the point under the screen's centre.
8. **Old checks** run on the **Test Character** (`?character=test`) and are judged by the frozen old-check script, as in 007a.
9. **A Ctrl click** is a click made with Ctrl down at the moment of the click; releasing Ctrl a moment later does not turn it into a combo blow. For the **Test Character** a Ctrl click is a plain click (it punches or slashes, as before 007).
10. **The HUD:** for **Spirit Warrior** only, the FPS box and the F3 panel sit a little lower, to make room for the ki bar; for the **Test Character** nothing on screen moves.
11. **The super menu's look** (approved by the user on 2026-12-08): a small vertical list in the bottom-left corner, above the hint line, with no header. Each slot is one row: a dark, see-through bar with a slanted right end, the move's name in white and its ki cost in ki blue near the right end. At the bar's left end sits a round, dark badge with a thin ki-blue ring that shows the real input: a small mouse with its left button lit for the energy wave, and a pill with the word "space" for the feet blast. The feet blast row is greyed and says "soon" (no cost yet). The two empty rows are faded, with a grey ring, an empty badge and the name "Empty"; their keys are not decided. Sizes (about 22 px per row, about a quarter of the screen wide) are Tuning. Flat drawing only: rings and fills, no copied game art.

## Out of scope
- The feet blast (Ctrl+Space) and the faster walk: the next slice.
- The dash look (its own slice) and the Alt ultimate menu.
- New art: the blast is a simple glowing ball, the wave a simple glowing beam, the menu flat bars and badges (reading 11), no images.
- **Enemy** reactions to the blast and the wave other than losing HP (no push, no stagger).
