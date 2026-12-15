# 009 the game has a public link: verify 1
**Verdict: PASS-PENDING-RULINGS** (0 FAIL, 6 INCOMPLETE, C8 owed after the merge)

Commit 6e0991a (branch feat/009-play-online, local only), spec version 4. Starting commit for "as before": 84e8626 (the 008d merge). Date 2026-12-15. Built and run only in tester copies; REPO's `git status` is the same before and after. Nothing was pushed, no GitHub run, no setting touched.

Checks were brought in line with spec v4 before the run: W1 to W13 now judged by their rulings (reading 9), and `?model=stickman` added to criterion 2 (folder start, same as root, plays, option read).

## Counts
| Group | PASS | FAIL | INCOMPLETE |
|---|---|---|---|
| Folder game, criteria 1, 2 (plain link + 7 option sets, incl. `?model=stickman`) | 70 | 0 | 0 |
| Impatient / no slash / `index.html` / sizes | 9 | 0 | 0 |
| Built files, README (criteria 6, 7) | 8 | 0 | 0 |
| Publishing file, read and run here (criteria 4, 5, 6; reading 4) | 14 | 0 | 0 |
| Kit self-check (control + 11 broken files) | 12 | 0 | 0 |
| Developer's computer (criterion 3) | 7 | 0 | 6 |
| Old checks, frozen script, Test Character | 114 | 0 | 0 |

## Main lines
| Check | Result | Evidence |
|---|---|---|
| C1 game in `/agentic-course-project/` (all 8 address forms) | PASS | starts, Spirit Warrior moves and jumps, 0 missing files (also later ones, W1), 0 errors, nothing sent elsewhere |
| B1 Spirit Warrior on the plain link (W13) | PASS | character line and name "Spirit Warrior", his model asked for |
| C2 `?model=stickman` (v4) | PASS | root and folder agree; red Stickman shows (`params/model-stickman-folder.png`); no model file asked; plays in both |
| C2 `?model=rodin`, `?character=test`, `?debug=1` and pairs (W2: same build at root) | PASS | same in root and folder for every set |
| X-NO-SLASH, X-INDEX-HTML (W6) | PASS | both land on the game and play |
| C1-NO-ROOT-ADDRESSES | PASS | none in the built files |
| C3 addresses dev / preview | PASS | `http://localhost:5173/`, `http://localhost:4173/`, as before |
| C3 init.ps1, init.sh (W4) | PASS | exit 0 now and before; init.sh on the new copy run alone after freeing 4173 from the kit's own leftover base server |
| C4 tests and build first, stops on a failing test / a broken build (W10) | PASS | run here: stops at `npm test`; type error stops at `npm run build` (holds the type check); upload never reached |
| C5 only `main` (W5) | PASS | push to `main` only; no manual, schedule, tag or pull request |
| C6 only the game, no source maps (W7) | PASS | 6 files, 7.4 MB, no maps |
| R4 own actions, exact commits (W8), rights (W9) | PASS | 4 `actions/*` pinned to commits; read repo + pages/id-token write in deploy only |
| C7 README link, browsers next to the link (W12), how to go offline | PASS | |
| C8 public link | owed after the merge | not run (reading 5); does not fail the round |

## INCOMPLETE (need a ruling or a better kit)
| Check | Moment | Readings | Evidence |
|---|---|---|---|
| C3-DEV-PLAYS, C3-DEV-character-test, -debug-1, -model-rodin; C3-PREVIEW-debug-1, -model-rodin | the playtester visit at `localhost:5173` / `:4173`: Space right after W | A: the local game does not jump (a fault). B: the kit's local visits have no fixed random seed, and a Brute attacks him mid-visit, so the jump read lands while he is hit | jump height 0.01 to 0.02 in these visits; picture `local-preview/new-preview-debug-1.png` shows a Brute hitting him, HP 16/100. **The starting commit 84e8626 fails the same lines the same way** (base preview plain moved 0.00; base dev 3 of 4 jump 0.01). The same build at the root and in the folder (fixed seed) moves and jumps in every set. Re-run alone: same pattern. Points to B, not proven |

Run-together note: the first run had 2 C2 PLAYS-BOTH FAILs while 3 scripts ran; re-run alone, all 28 params lines PASS. They do not count.

## Old checks
Frozen script, `?character=test`, 114 PASS, 0 FAIL (`old-checks/out/20261215-203840-p4610/summary.md`).

## Not covered
- GitHub's own Linux machines never ran the tests or the build (reading 5).
- Pages setting, `github-pages` environment rules, GitHub's own redirect without the last slash.
- The browser's tab-icon request (W3): headless Chromium does not ask.
- Smoothness (W11, ruled "as smooth"): headless frame rate says nothing about a player's computer; not measured for 009.
- Firefox/Safari Ctrl+W (reading 7): README text only.
- Traffic limits (reading 8), IP addresses kept by GitHub.
