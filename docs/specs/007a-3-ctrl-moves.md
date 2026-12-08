# 007a-3: Moving while Ctrl is held
Version 1 (2026-12-08): first version, from the user's report after playing 007a: "I want Ctrl+W to run even if I press Ctrl and then W; currently it freezes me in place and killed me a couple times." This reverses 007a-0's ruling W8/W9 (reading 7: "Ctrl+W, Ctrl+A, Ctrl+S and Ctrl+D neither move the **Character**").

Design source: the user's request on 2026-12-08. Changes [007a-0](007a-0-spirit-warrior.md) reading 7; ruling 13 (no browser shortcut while the mouse is captured) stays.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
Ctrl opens the super menu (007b), so the player often holds it in the middle of a fight. Today a W, A, S or D pressed while Ctrl is down is dropped, and **Spirit Warrior** stands still and gets hit. Holding Ctrl must never stop the **Character** from moving.

## Behaviour
1. **Ctrl does not block movement.** **Spirit Warrior** runs with W. The player presses Ctrl and then W (or holds W and then presses Ctrl, in either order): the **Character** runs, and the same goes for A, S, D, Space (jump) and Shift (dash). The browser still does nothing: the tab stays open and no shortcut runs while the mouse is captured.
2. **The same for every Character.** The **Test Character** moves with Ctrl held too. Ctrl alone still does nothing for the **Test Character**.

## Acceptance criteria
1. With the mouse captured, holding Ctrl and then holding W moves the **Character** forward, as fast as W alone; the same for A, S and D in their directions.
2. With Ctrl held, Space jumps and Shift dashes, as without Ctrl.
3. Pressing Ctrl while W is already held does not stop the **Character**; releasing Ctrl does not stop it either.
4. With the mouse captured, Ctrl+W leaves the tab open, Ctrl+A selects no page text, and the **Run** goes on (007a-0 criterion 6 and ruling 13 still hold).
5. Opened with `?character=test`, criteria 1-4 hold for the **Test Character** too.
6. The key handling is plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| (none) | This slice adds no number. | - |

## Readings (settled now, so the checks and the build agree)
1. **007a-0 reading 7 (W8, W9) is replaced:** Ctrl plus W, A, S or D now moves the **Character**. Ctrl plus any other key still does nothing in the game unless a later spec gives it a job (007b: Ctrl + left click).
2. **While the mouse is free,** the browser keeps its shortcuts, as in 007a-0 ruling 13.
3. **Old checks:** old checks that expect Ctrl+W, A, S or D not to move the **Test Character** are outdated by this spec.

## Out of scope
- What Ctrl does in the super menu (007b).
- Alt and the ultimate menu.
