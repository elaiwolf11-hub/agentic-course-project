# 007a-0-spirit-warrior, verify run 1

**Verdict: PASS-PENDING-RULINGS** (0 FAIL. INCOMPLETE: C4, C5-real-esc, D4 by design, and 13 old checks the frozen script could not run.)

- Build: branch `feat/007a-0-spirit-warrior`, commit e379fa4. Date 2026-12-07.
- Init script: `init.ps1 OK: install, tests, build and smoke test all passed.` The test build left the repo unchanged.
- Browser: Playwright bundled headless Chromium, temporary profile, fake pointer lock (accepts options), audio muted.
- Evidence: `checks/agentic-course-project/007a-0-spirit-warrior/.ev/` (which, screen, refuse, moves, runover, unit logs and screenshots). Old checks: `checks/agentic-course-project/old-checks/out/20261207-182032-p4610/`.
- Spec v4 wording rulings W1-W14 are applied below. Every line that was "recorded only" is now judged under its ruling.

## Feature checks
| Check | Result | Evidence | What the user would experience if failed |
|---|---|---|---|
| A1 default name | PASS | bar "Spirit Warrior", panel `character: Spirit Warrior`; which/A1-name.png | |
| A2 `?character=test` | PASS | bar and panel "Test Character" | |
| A3 Test, TEST, foo, testx, spirit | PASS | all start Spirit Warrior | |
| A4 empty value | PASS | Spirit Warrior | |
| A5 option among others (W3) | PASS | `?character=test&x=1` and `?x=1&character=test` give Test Character | |
| A6 `#character=test` (W3) | PASS | Spirit Warrior; a fragment is not an address option under W3 | |
| A7 duplicate / encoded (W4) | PASS | `foo&character=test` gives Spirit Warrior (first decides); `te%73t` gives Test Character (decoded) | |
| A8 no switch without reload | PASS | still Spirit Warrior before reload, Test Character after | |
| A9 switch hidden | PASS | no visible text names the switch, F3 open and closed, before and after the click | |
| A10 Character kept after Run over | PASS | both Characters unchanged after HP 0 and restart (12 s, 20 s) | |
| B1 HP | PASS | 100 / 100 both | |
| B2 run speed (W14) | PASS | 10.8 vs 10.8 | |
| B3 jump | PASS | 2.41 vs 2.41 | |
| B4 double jump | PASS | 4.72 vs 4.73 (0.2%) | |
| B5 dash | PASS | peak 32.4 both; distance median 11.17 vs 11.51 (2.95%, inside the 3% panel resolution; each Character's own 3 dashes spread 3.2% and 7.4%); charges 2→1→2 both; refill 2.04 s both | |
| B6 slash | PASS | 15, 15, 15 for both | |
| B7 punch | PASS | 10, 10, 10 for both | |
| C1 no fullscreen on load | PASS | no fullscreen or lock request before the click; panel `fullscreen: no` | |
| C2 capture click | PASS | pointer lock (canvas) and fullscreen in the same click; panel `fullscreen: yes` | |
| C3 what fills the screen (W5) | PASS | fullscreen element is the page; canvas, bar, frame-rate readout and F3 panel inside | |
| C4 no browser bar | INCOMPLETE | headless has no browser bar (Reading 7); screen/C2-after-click.png | |
| C5 simulated Esc | PASS | panel `fullscreen: no`, mouse free | |
| C5-real-esc | INCOMPLETE | headless does not leave fullscreen on a real Esc; one real press freeing both needs a real browser (Reading 7) | |
| C6 next click after Esc | PASS | fullscreen and capture back, `fullscreen: yes`, `keyboard lock: on` | |
| C6-punch (W7) | PASS | the recapturing click took 0 HP from a Brute 1.05 m away, both Characters | |
| C7 clicks while captured (W6) | PASS | no new fullscreen request | |
| C8 three Esc/click cycles | PASS | each ends captured, fullscreen, lock on; no uncaught error | |
| D1 lock on | PASS | panel `keyboard lock: on`, lock asked 9 ms after the click, succeeded | |
| D2 keys locked (W11) | PASS | 104 keys, no Escape, all A-Z; missing only browser/media/launch keys, which W11 allows | |
| D3 Ctrl+W | PASS | page open, not reloaded, 118 frames advanced, HP 49→49, moved 0 m while held (W8) | |
| D4 Ctrl+W would close a real tab | INCOMPLETE | headless keeps the tab open even with no lock; needs real Chrome or Edge (Reading 7) | |
| D5 other Ctrl shortcuts | PASS | page open, not reloaded, the Run goes on | |
| D5-move (W9) | PASS | Ctrl+A, Ctrl+S, Ctrl+D moved the Character 0 m. See note 1. | |
| D6 lock after Esc (W10) | PASS | `keyboard lock: off` | |
| E1-E5 refused fullscreen / no lock | PASS | mouse captured, panel lines as the spec says, moves 6.5-11 m, jumps 2.4 m, no uncaught error, no console errors | |
| E6 refused then Esc/click | PASS | captured again, no uncaught error | |
| F1 impatient clicks with Ctrl+W, Esc | PASS | ends fullscreen, lock on, W moves 4.72 m, no error | |
| F2 `?character=TEST` | PASS | Spirit Warrior | |
| G1 whole Vitest suite | PASS | exit 0, 356 passed | |
| G2 Character-choice tests (W13) | PASS | 5 tests: no option, `test`, among others, any other value "including another case", F3 line. Judged by test names only. | |
| G3 no browser | PASS | no browser launch in the output | |
| M1 name on the bar | PASS | which/A1-name.png: "Spirit Warrior" top-left in the bar, readable | |
| M2 whole view after C2 and C6 | PASS | bar, timer, frame-rate readout and F3 panel visible | |

Note 1 (not a verdict): screen/C6-after-reclick.png shows all page text highlighted as selected, after Ctrl+A was pressed in D5. The game did nothing (W9 holds), but the browser's own select-all ran while the keyboard was locked. Whether that counts as "Ctrl plus a key does nothing" is for the user to rule.

Timing: the moves part ran alongside other scripts (`ranAlone: false`); no timing check failed, so no re-run was needed.

## Old checks (frozen script, Test Character)
- Run on e379fa4, port 4610, 17 min 35 s: **PASS 101, FAIL 0, SETUP 4, REPLACED 14, INFO 1**.
- 4 SETUP lines (groups 001-004): the script's "impatient" step crashed with `page.setViewportSize: ... To resize minimized/maximized/fullscreen window, restore it to normal state first.` The game now goes fullscreen on the capture click, and the frozen script then resizes the window. Harness error, not a game verdict.
- **INCOMPLETE: 13 old checks got no result** because of that crash. Each passed last on **bc30ef9** (run 20261207-103639-p4600):

| Old check | Old feature | What it checked |
|---|---|---|
| 001-30, 001-31, 001-32 | 001 stage movement | mashing and resize; camera without lock; W held through blur |
| 002-26, 002-30 to 002-34 | 002 superhuman jump | mashing/blur/resize; pointer lock refusals and relock cycles |
| 003-37 | 003 test course | mashing on the plates, blur, resize |
| 004-33a, 004-44, 004-45 | 004 combat brute | spawn distances, README names, mashing during a fight |

- Readings: (a) the frozen script is outdated, since fullscreen on click is new in 007a-0 and the browser refuses to resize a fullscreen window; (b) the game should not block a resize. The user decides. The script was not changed.

## Rulings needed
1. C4, C5-real-esc, D4: need a real Chrome or Edge (Reading 7).
2. The 13 old checks above: script outdated or code wrong.
3. Note 1 (Ctrl+A selects page text).
