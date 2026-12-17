# 010 install the game as an app: verify 1
**Verdict: PASS-PENDING-RULINGS** (0 FAIL, 1 INCOMPLETE, MANUAL lines for the user)

Commit 38f0626 (feat/010-install-app, local), spec version 4 (reading 9 = rulings W1-W13). Starting commit e31926a (009 merge). Built and served from a copy under `agents/tester/work`, folder `/agentic-course-project/` on local ports 4740-4747. REPO unchanged. Browsers: Playwright headless shell and Playwright Chromium 1254 (full), temporary profiles, muted, fake pointer lock.

## Results
| Check | Result | Evidence | What the user would experience if failing |
|---|---|---|---|
| INIT-TEST, INIT-BUILD, INIT-BASE-BUILD | PASS | npm test, build of both commits exit 0 | |
| K-CONTROL-NONE, K-GOOD, K-UPDATE-GOOD, K-UPDATE-CACHEFIRST (kit self-test) | PASS | `.ev/controls.log` | |
| I1-MANIFEST, I1-INSTALLABLE, I1-OFFER, I1-SCOPE, I1-ICONS, I1-NOTHING-OUTSIDE, R3-NO-OWN-INSTALL | PASS | no install problems; install offer fired | |
| I1-NAME, I1-SHORT-NAME (W1) | PASS | both "Spirit Warrior" | |
| I1-DISPLAY (W2) | PASS | standalone, no display_override | |
| I1-START-URL (W3) | PASS | exactly the folder with its last slash | |
| I1-ICON-DARK (W4), I1-ICON-NOT-BLANK | PASS | 512 icon edge brightness 19 / 255, opacity 255 | |
| C2-app and C2 option visits (stickman, test, debug): START, PLAYS, NO-MISSING, NO-ERRORS, IN-APP, READ (W5) | PASS | 22 PASS in `.ev/app.log` | |
| C2-SOUND (W13) | PASS by W13 | sound attempts 0 in the tab and 0 at the app address: the same | |
| C3-NEW-BUILD, C3-STARTS, C3-NO-QUESTION (W9) | PASS | start 2 showed the new page and script; no question, no new words | |
| U2A-NOTHING-KEPT (W10) | PASS | no service worker, 0 game files kept in storage | |
| C4-tab, cannot-install, no-sw-api, sw-refused visits; C4-SAME-START, SAME-FILES, PLAYS-AS-BEFORE | PASS (after re-run alone) | see note 1 | |
| C5-TAB-NAME, all options incl. `?character=test` (W6) | PASS | "Spirit Warrior" from the first sample, no other name seen | |
| X-IMPATIENT, X-INSTALL-FROM-debug-1, X-INSTALL-FROM-character-test | PASS | | |
| X-ROOT-START, PLAYS, NO-MISSING, NO-ERRORS | PASS (after re-run alone) | see note 1 | |
| R4-PUBLISH-SAME, R4-ADDRESS-SAME | PASS | `.github/` unchanged, link unchanged | |
| R5-INSTALL-PART, R5-NEXT-TO (W8), R5-BROWSERS, R5-WHERE, R5-REMOVE, R1-OTHER-BROWSERS (W12) | PASS | `.ev/files.log` | |
| **R4-TESTS-SAME (W7)** | **INCOMPLETE** | see note 2 | |
| O1 old checks (Test Character) | PASS | 105 / 105, `010-install-app-1-old.txt` | |

**Note 1 (flaky under load).** With three groups running side by side, C4-tab-PLAYS, C4-PLAYS-AS-BEFORE, C4-sw-refused-PLAYS and X-ROOT-PLAYS failed (moved 0.18 in 1 s, feet 0.01 after Space). Run again alone: all PASS (moved 3.8-8.5, feet 2.17). Parallel logs kept in `.ev/parallel/`. Counted as PASS; flaky under load, not a game fault.

**Note 2 (R4-TESTS-SAME, needs a ruling).** W7 allows one changed line in 009's tests. `tests/publish.test.ts` has that allowed line (files copied from `public/` count), and also other changed lines: the build and the code-file filter moved into a new shared file `tests/builtGame.ts`; the constants moved with them. What the 009 tests check looks the same.
- Reading A: "stay as they are, except the one line" is about the file: the extra moved lines break it (FAIL).
- Reading B: it is about what the tests check: unchanged apart from the allowed line (PASS).

## MANUAL (for the user, in real Chrome and Edge)
- C1-REAL-INSTALL: the Install icon and menu item, one click and confirm, the icon named Spirit Warrior on the desktop or Start menu.
- C2-OWN-WINDOW, C2-FULL-SCREEN (F11), C2-REAL-LOCK, C2-REAL-SOUND in the app window.
- I1-ICON-HEAD: the icon picture (placeholder, reading 8). R5-PLAIN-WORDS: read the README "Install it" part. U2A-OFFLINE-SIGHT: what the app window shows offline. C2-ADDRESS-BY-HAND is not checked (W5).

## Not covered
The real install and app window; Chrome and Edge themselves (Playwright Chromium 158 used); Windows, Mac and Linux differences; Safari and Firefox (README only); GitHub's own cache and the real public link.
