# 007a-3: Moving while Ctrl is held
Version 6 (2026-12-09): the user's rulings on the 6 INCOMPLETE checks of verify round 1, added as readings 19-22. All Pass.
Version 5 (2026-12-09): the user's rulings on the tester's 2 wording questions W14-W15, added as readings 17-18. No criterion changed.
Version 4 (2026-12-08): the user's corrections to v3: right click is Spirit Warrior's knock-away punch, not a slash (reading 14 fixed); Cmd on a Mac counts as Ctrl (reading 13).
Version 3 (2026-12-08): the user's rulings on the tester's 3 wording questions W11-W13, added as readings 14-16. On W11 the user ruled that Ctrl + left click is kept for 007b too, so it no longer punches: behaviour 1, criterion 2, reading 1 and reading 6 changed.
Version 2 (2026-12-08): the user's rulings on the tester's 10 wording questions (W1-W10), added as readings 4-13. On W5 the user ruled that Ctrl+Space is kept for a super attack slot (007b), so Space no longer jumps while Ctrl is held: behaviour 1, criterion 2 and reading 1 changed.
Version 1 (2026-12-08): first version, from the user's report after playing 007a: "I want Ctrl+W to run even if I press Ctrl and then W; currently it freezes me in place and killed me a couple times." This reverses 007a-0's ruling W8/W9 (reading 7: "Ctrl+W, Ctrl+A, Ctrl+S and Ctrl+D neither move the **Character**").

Design source: the user's request on 2026-12-08. Changes [007a-0](007a-0-spirit-warrior.md) reading 7; ruling 13 (no browser shortcut while the mouse is captured) stays.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
Ctrl opens the super menu (007b), so the player often holds it in the middle of a fight. Today a W, A, S or D pressed while Ctrl is down is dropped, and **Spirit Warrior** stands still and gets hit. Holding Ctrl must never stop the **Character** from moving.

## Behaviour
1. **Ctrl does not block movement.** **Spirit Warrior** runs with W. The player presses Ctrl and then W (or holds W and then presses Ctrl, in either order): the **Character** runs, and the same goes for A, S, D and Shift (dash). Space and left click are the exceptions: with Ctrl held, Space does not jump and left click does not punch, because Ctrl+Space and Ctrl + left click are kept for 007b's super attacks. The browser still does nothing: the tab stays open and no shortcut runs while the mouse is captured.
2. **The same for every Character.** The **Test Character** moves with Ctrl held too. Ctrl alone still does nothing for the **Test Character**.

## Acceptance criteria
1. With the mouse captured, holding Ctrl and then holding W moves the **Character** forward, as fast as W alone; the same for A, S and D in their directions.
2. With Ctrl held, Shift dashes as without Ctrl, Space does not jump (on the ground or in the air), and left click does not punch.
3. Pressing Ctrl while W is already held does not stop the **Character**; releasing Ctrl does not stop it either.
4. With the mouse captured, Ctrl+W leaves the tab open, Ctrl+A selects no page text, and the **Run** goes on (007a-0 criterion 6 and ruling 13 still hold).
5. Opened with `?character=test`, criteria 1-4 hold for the **Test Character** too.
6. The key handling is plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| (none) | This slice adds no number. | - |

## Readings (settled now, so the checks and the build agree)
1. **007a-0 reading 7 (W8, W9) is replaced:** Ctrl plus W, A, S or D now moves the **Character**. Ctrl plus any other key adds no job of its own unless a later spec gives it one. Ctrl+Space and Ctrl + left click are kept for 007b and do nothing today (readings 8 and 14).
2. **While the mouse is free,** the browser keeps its shortcuts, as in 007a-0 ruling 13.
3. **Old checks:** old checks that expect Ctrl+W, A, S or D not to move the **Test Character** are outdated by this spec.
4. **"As fast as W alone" (W1, ruled by the user 2026-12-08):** the same in every way: the same top speed and the same speed-up from a standstill.
5. **Ctrl alone (W2, ruled):** does nothing for every **Character** today; the line names the **Test Character** only because 007b will change **Spirit Warrior**.
6. **Ctrl with a key that has its own job (W3, ruled):** Ctrl adds no job; the other key still does its own job (Ctrl+Delete erases the **Brute** as Delete does, Ctrl+F3 opens the panel). A key with no job does nothing. The exceptions are Space and left click, kept for 007b (readings 8 and 14).
7. **"As without Ctrl" for the dash (W4, ruled):** the same dash, speed and distance.
8. **Ctrl+Space (W5, ruled):** kept for a super attack slot (007b). Today it does nothing: no jump on the ground and no double jump in the air. A Space pressed before Ctrl jumps as usual.
9. **"With the mouse captured" (W6, ruled):** only the setting of the check; Ctrl+W, A, S or D moves the **Character** whenever the key alone would. While the mouse is free the browser still gets its shortcuts (reading 2).
10. **"All earlier tests still pass" (W7, ruled):** a test written for the rule this spec replaces (007a-0 reading 7) checks a rule that no longer exists; it is removed or replaced. Every other earlier test passes unchanged.
11. **"Either order" (W8, ruled):** covers Shift too: Shift pressed and then Ctrl still dashes.
12. **"Does not stop" (W9, ruled):** the run goes on unchanged, with no slow-down, not even for one frame.
13. **Which Ctrl (W10, ruled):** either Ctrl key, left or right. Cmd (the Mac Command key, which the browser also reports for the Windows key) counts as Ctrl, as the Mac version of Ctrl (the user, 2026-12-08).
14. **Ctrl + left click (W11, ruled by the user 2026-12-08):** kept for 007b, like Ctrl+Space. Today it does nothing: no punch. Right click with Ctrl was not ruled and does what right click does today: the knock-away punch for **Spirit Warrior**, the slash for the **Test Character**.
15. **Space pressed with Ctrl, then Ctrl released while Space is still down (W12, ruled):** the press was Ctrl+Space, the super attack slot, and it counts as that. Releasing Ctrl does not turn it into a jump; only a new Space press jumps.
16. **"The same in every way" for running with Ctrl (W13, ruled):** also covers the slow-down: releasing W with Ctrl held stops the **Character** in the same way as releasing W alone.
17. **When Ctrl counts for a left click (W14, ruled by the user 2026-12-09):** at the moment the mouse button goes down, as for Space (readings 8 and 15). Ctrl down, button down, Ctrl up, button up: no punch. Button down, Ctrl down, button up: the punch happens.
18. **Ctrl + left click while the mouse is free (W15, ruled):** it captures the mouse as a plain click does; only the punch is withheld (the capturing click never punches anyway).
19. **Ctrl+W in a real browser (verify 1, SW-K1-real and TC-K1-real; ruled Pass by the user 2026-12-09):** a headless browser cannot close a tab on Ctrl+W, so the hand check from 007a-0 ruling 14 stands; the blocking code is unchanged and a unit test covers it.
20. **The Ctrl dash (SW-C2-DR and SW-C2-DO, ruled Pass):** the same top speed and charge use; a distance gap of about 3%, within the plain dash's own spread between tries, counts as the same dash.
21. **Cmd + left click (TC-M7B, ruled Pass):** one counted try with no damage, plus the unit test for Cmd + left click, is enough.
22. **The click order of reading 17 (TC-C2-W14, ruled Pass):** the unit test for both orders is enough where the game shows no blow count.

## Out of scope
- What Ctrl does in the super menu (007b), including the super attack on Ctrl+Space.
- Alt and the ultimate menu.
