# 007a-0: Spirit Warrior as the default, and fullscreen with the Keyboard Lock
Version 5 (2026-12-07): the user's rulings after verify run 1: C4, C5 (real Esc) and D4 pass, checked by hand in Chrome; ruling 13 added (Ctrl plus a key does nothing in the browser while the mouse is captured). v4: rulings W12-W13. v3: rulings W1-W11 and W14. v2: approved as is; Esc ruling (reading 4); reading 8 added.

Design source: [the 007 moveset design](../superpowers/specs/2026-12-07-007-moveset-design.md), sections 4.1, 4.5 and 4.6 item 1. This is the first slice of 007 and the pilot of the new builder workflow.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
The game gets its first real **Character**, **Spirit Warrior**, as the one the player starts with. The old figure stays only as a hidden **Test Character**, so the old checks keep a fixed target while **Spirit Warrior**'s moves change in 007a and 007b. The game also goes fullscreen and takes the keyboard, so Ctrl+W no longer closes the tab in the middle of a fight.

## Behaviour
1. **Spirit Warrior is the default.** The player opens the game as usual: the health bar in the top-left corner reads "Spirit Warrior". In this slice **Spirit Warrior** still moves and fights exactly like the **Test Character** (same moves, same numbers); its own moves come in 007a and 007b.
2. **The Test Character switch.** Opening the game with `?character=test` at the end of the address starts it with the **Test Character** instead: the health bar reads "Test Character", and everything plays as it did before 007. Nothing on screen mentions the switch.
3. **Fullscreen and the Keyboard Lock.** The player clicks the game to capture the mouse, as today. The same click puts the game in fullscreen and locks the keyboard. While locked, Ctrl+W (and other browser shortcuts made of a key plus Ctrl) reach the game instead of the browser: the tab stays open and the **Run** goes on. One press of Esc frees the mouse and leaves fullscreen; the next click on the game brings both back.

## Acceptance criteria
1. Opened with no option, the health bar's name reads "Spirit Warrior" and the F3 panel shows the line `character: Spirit Warrior`.
2. Opened with `?character=test`, the health bar's name reads "Test Character" and the F3 panel shows `character: Test Character`.
3. Opened with `?character=` followed by any other value, the game starts with **Spirit Warrior**, as in criterion 1.
4. In this slice, **Spirit Warrior** and the **Test Character** move and fight the same: the same run, jump, dash, punch and slash.
5. After the click that captures the mouse, the game fills the screen with no browser bar visible, and the F3 panel shows `fullscreen: yes`. After Esc it shows `fullscreen: no`.
6. In Chrome or Edge, while fullscreen, the F3 panel shows `keyboard lock: on`, and pressing Ctrl+W leaves the tab open with the **Run** still going.
7. When the browser refuses fullscreen or has no Keyboard Lock (for example Firefox), the game still captures the mouse and plays as before; the F3 panel shows `keyboard lock: off` (and `fullscreen: no` when fullscreen was refused), and no uncaught error appears in the console.
8. The **Character** choice is plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| (none) | This slice adds no number. | - |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **The switch** is the address option `character=test`, read once when the page loads. Changing it needs a reload. It is case-sensitive: `character=Test` is "any other value" and starts **Spirit Warrior**.
2. **"Hidden"** means nothing inside the game shows or names the switch. The README may name it for developers.
3. **"Everything plays as it did before 007"** (behaviour 2) is judged by the frozen old-check script, which switches to the **Test Character** first.
4. **The keys locked** are every key except Esc. Esc stays with the browser, so one press of it frees the mouse and leaves fullscreen together. OS-level keys the browser cannot take (for example Ctrl+Alt+Del) are out of reach and not checked.
5. **"Ctrl+W caught"** means the tab stays open and the game keeps running; Ctrl+W does nothing in the game.
6. **Fullscreen is asked for only on the click that captures the mouse**, never on page load. If fullscreen is refused, the mouse is still captured.
7. **Headless browsers:** if the tester's browser cannot show a real fullscreen or Keyboard Lock, criteria 5 and 6 are INCOMPLETE, not FAIL, and the user rules on them.
8. **"As before 007"** (behaviour 2) means the **Test Character**'s moves and numbers. Fullscreen and the Keyboard Lock (behaviour 3) are new for both **Characters**.

## Wording rulings (the user, 2026-12-07)
The tester's wording report listed lines that read two ways. The user ruled:
1. **W1, W2: exact text.** The health bar's name is exactly "Spirit Warrior" (or "Test Character"), and the F3 lines are exactly `character: ...`, `fullscreen: ...` and `keyboard lock: ...`, with no extra words.
2. **W3: anywhere in the address.** `character=test` counts wherever it sits among the address options (`?x=1&character=test` too).
3. **W4: the value the browser reads.** An encoded value is decoded (`te%73t` is `test`); when the option appears twice, the first one decides.
4. **W5: the whole game goes fullscreen,** with the health bar, timer, frame-rate readout and F3 panel over the 3D view.
5. **W6: only the capturing click asks.** A click while the mouse is already captured (a punch or slash) never asks for fullscreen, even after a refusal.
6. **W7: the capturing click does not punch.** The click that brings back the mouse capture and fullscreen after Esc is not a left-click attack.
7. **W8, W9: Ctrl plus a key does nothing in the game.** Ctrl+W, Ctrl+A, Ctrl+S and Ctrl+D neither move the **Character** nor trigger anything else.
8. **W10: after Esc, `keyboard lock: off`,** since the lock only works in fullscreen.
9. **W11: the keys of a normal keyboard are locked.** Letters, digits, F1-F12, Tab, arrows, modifiers and the like; browser, media and launch keys (Back, Volume, Play/Pause, Mail) may stay free.
10. **W14: exactly the same numbers, in this slice.** **Spirit Warrior** is its own **Character**; it starts as an exact copy of the **Test Character** only to make it easier to build. So in 007a-0 every speed, height, distance, damage and timing is exactly the same. 007a and 007b then give it its own moves and numbers, and their specs say which ones change.

11. **W12: only uncaught errors count.** An uncaught exception or an unhandled promise rejection fails criterion 7. A warning the game catches and writes to the console on purpose (for example when fullscreen is refused) is allowed.
12. **W13: the tests cover every case the spec names.** The automated tests of the **Character** choice cover no option, `test`, another value, and the case-sensitive `Test`.

13. **Ctrl plus a key does nothing in the browser either, while the mouse is captured** (the user, after verify run 1). Ctrl+A selects no page text, and no other Ctrl or Cmd shortcut the page can catch runs. While the mouse is free, the browser keeps its shortcuts. Esc is not affected.
14. **Checked by hand (the user, 2026-12-07, verify run 1):** in a real Chrome, fullscreen shows no browser bar (C4), one press of Esc frees the mouse and leaves fullscreen together (C5), and Ctrl+W leaves the tab open (D4). All three pass. Reading 7 still applies to later rounds in a headless browser.

## Out of scope
- **Spirit Warrior**'s own moves, combo, knock-away, higher jump (007a); ki, ki blast, supers and the faster walk (007b); the dash look (its own slice).
- A **Character** select screen, and a look or model of its own for **Spirit Warrior**.
- Switching **Character** without a reload, or an F3 key for the switch.
