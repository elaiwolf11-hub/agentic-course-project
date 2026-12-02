# Verify run 3: 002-superhuman-jump (commit ef58842, spec v2), 2026-12-02

**Verdict: PASS.** One limit: whether the one-frame camera snap is gone in Chrome on Windows was **not tested**. It needs the user's playtest with the real mouse.

Change since run 2 (as described by the requester): the mouse lock asks for raw input first and falls back to a plain lock.

Environment and limits:
- Playwright bundled headless Chromium, temporary profile, pointer lock faked and confirmed before clicking. Mouse movement is simulated.
- The branch head file reads ef58842. `git` was blocked, so uncommitted changes were not checked.
- The tested build is the `dist/` from the requester's `init.ps1` run, served by a static server in `checks/`. It is dated 13:14:55 and was not rebuilt here. No file in `src/` or `index.html` is newer (latest 13:14:35), and the app did request raw input. The branch ref was written later (13:17:06).
- Unit tests (54/54) are the requester's result and were not repeated.

| Check | Result | Evidence |
|---|---|---|
| Click locks the mouse, raw input requested (30) | PASS | one raw request per click; camera turns in proportion to movement, none before the click or after release |
| Raw input refused: plain lock instead (31) | PASS | raw request, then plain one; locked; same turns; no errors |
| Browser whose lock call returns nothing (32) | PASS | locked, same turns, no errors |
| Every lock refused (33) | PASS | stays unlocked, "Click to look around" hint stays, game still plays; a console message "Could not lock the mouse; click the game to try again", nothing on screen about the failure; no unhandled errors; the next allowed click locks |
| Release and click again, 3 times; rapid clicks (34) | PASS | all 4 modes |
| Camera snap on fast spins, and how look speed feels with raw input (no Windows pointer acceleration), real mouse (35) | NOT TESTED | cannot be reproduced with a faked lock |
| Dash in the air keeps the double jump; dash gives no new jump (18) | PASS | jump, dash, jump: peak 2.68; after a double jump, dash then jump adds nothing |
| README controls and no jumps-left display (24, 25) | PASS | README lists the double jump; no such display in screenshots |
| Logic tests without a browser (23, criterion 9) | PASS | test names cover jump height, refresh on landing, one jump after walking off, grace; 54/54 reported by requester |
| Heights, double jump, third press, hold, cycles (1-10, 29) | PASS | single 1.34, double 2.62-2.68. One low falling press read 1.24 rise (limit 1.25) from a panel height of 0.17. Its peak 1.41 is above a single jump, and the Character had fallen further by the time of the press, so the reading understates the rise. Other falling presses: 1.28-1.34 |
| Box top: land, stand, jump on top, walk off, fall, dash off (11-15, 19) | PASS | one box; stands at 1.67 |
| Single jump into that box | PASS | slides along the side, does not get up or through |
| Grace window (28) | PASS | presses 2-60 ms after leaving: full jump plus double jump; 150-400 ms: one jump only. At about 85 ms one trial gave the double jump and one did not (it had dropped 0.08 below the top against 0.02, so it really came later): edge of the 0.1 s window. Timing is accurate to about 50 ms |
| Stage edges and corners, impatient user (20, 26) | PASS | stays within 27.56; jumps normally afterwards |
| 001 regression: movement, camera directions, dash, panel, blur (27) | PASS | 60.1 fps headless, no console errors |
| 001 regression: jumps near boxes and edges, camera orbit, edges, tilt | PASS | apex 1.34-1.35 everywhere; 3 contact sheets viewed |

Not rerun, run 2 results stand: box-side stick sweep on every box (16: PASS), jumps near a top's rim (17: PASS), over the wall from a box top (21: PASS, partial), camera at jump peaks and on box tops (22: PASS). The reported change is to mouse capture only.

Cleanup: the server was stopped and every script closed its browser. Listing processes needed approval, so leftover `chrome-headless-shell` processes were not checked.
