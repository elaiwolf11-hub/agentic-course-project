# 007a-3: Moving while Ctrl is held
Version 2 (2026-12-08): the user's rulings on the tester's 10 wording questions (W1-W10), added as readings 4-13. On W5 the user ruled that Ctrl+Space is kept for a super attack slot (007b), so Space no longer jumps while Ctrl is held: behaviour 1, criterion 2 and reading 1 changed.
Version 1 (2026-12-08): first version, from the user's report after playing 007a: "I want Ctrl+W to run even if I press Ctrl and then W; currently it freezes me in place and killed me a couple times." This reverses 007a-0's ruling W8/W9 (reading 7: "Ctrl+W, Ctrl+A, Ctrl+S and Ctrl+D neither move the **Character**").

Design source: the user's request on 2026-12-08. Changes [007a-0](007a-0-spirit-warrior.md) reading 7; ruling 13 (no browser shortcut while the mouse is captured) stays.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
Ctrl opens the super menu (007b), so the player often holds it in the middle of a fight. Today a W, A, S or D pressed while Ctrl is down is dropped, and **Spirit Warrior** stands still and gets hit. Holding Ctrl must never stop the **Character** from moving.

## Behaviour
1. **Ctrl does not block movement.** **Spirit Warrior** runs with W. The player presses Ctrl and then W (or holds W and then presses Ctrl, in either order): the **Character** runs, and the same goes for A, S, D and Shift (dash). Space is the exception: with Ctrl held it does not jump, because Ctrl+Space is kept for a super attack slot (007b). The browser still does nothing: the tab stays open and no shortcut runs while the mouse is captured.
2. **The same for every Character.** The **Test Character** moves with Ctrl held too. Ctrl alone still does nothing for the **Test Character**.

## Acceptance criteria
1. With the mouse captured, holding Ctrl and then holding W moves the **Character** forward, as fast as W alone; the same for A, S and D in their directions.
2. With Ctrl held, Shift dashes as without Ctrl, and Space does not jump (on the ground or in the air).
3. Pressing Ctrl while W is already held does not stop the **Character**; releasing Ctrl does not stop it either.
4. With the mouse captured, Ctrl+W leaves the tab open, Ctrl+A selects no page text, and the **Run** goes on (007a-0 criterion 6 and ruling 13 still hold).
5. Opened with `?character=test`, criteria 1-4 hold for the **Test Character** too.
6. The key handling is plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| (none) | This slice adds no number. | - |

## Readings (settled now, so the checks and the build agree)
1. **007a-0 reading 7 (W8, W9) is replaced:** Ctrl plus W, A, S or D now moves the **Character**. Ctrl plus any other key, Space included, adds no job of its own unless a later spec gives it one (007b: Ctrl + left click, Ctrl+Space).
2. **While the mouse is free,** the browser keeps its shortcuts, as in 007a-0 ruling 13.
3. **Old checks:** old checks that expect Ctrl+W, A, S or D not to move the **Test Character** are outdated by this spec.
4. **"As fast as W alone" (W1, ruled by the user 2026-12-08):** the same in every way: the same top speed and the same speed-up from a standstill.
5. **Ctrl alone (W2, ruled):** does nothing for every **Character** today; the line names the **Test Character** only because 007b will change **Spirit Warrior**.
6. **Ctrl with a key that has its own job (W3, ruled):** Ctrl adds no job; the other key still does its own job (Ctrl+Delete erases the **Brute** as Delete does, Ctrl+F3 opens the panel). A key with no job does nothing.
7. **"As without Ctrl" for the dash (W4, ruled):** the same dash, speed and distance.
8. **Ctrl+Space (W5, ruled):** kept for a super attack slot (007b). Today it does nothing: no jump on the ground and no double jump in the air. A Space pressed before Ctrl jumps as usual.
9. **"With the mouse captured" (W6, ruled):** only the setting of the check; Ctrl+W, A, S or D moves the **Character** whenever the key alone would. While the mouse is free the browser still gets its shortcuts (reading 2).
10. **"All earlier tests still pass" (W7, ruled):** a test written for the rule this spec replaces (007a-0 reading 7) checks a rule that no longer exists; it is removed or replaced. Every other earlier test passes unchanged.
11. **"Either order" (W8, ruled):** covers Shift too: Shift pressed and then Ctrl still dashes.
12. **"Does not stop" (W9, ruled):** the run goes on unchanged, with no slow-down, not even for one frame.
13. **Which Ctrl (W10, ruled):** either Ctrl key, left or right.

## Out of scope
- What Ctrl does in the super menu (007b), including the super attack on Ctrl+Space.
- Alt and the ultimate menu.
