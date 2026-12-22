# Agent run log

One entry per agent run, written as it happens.

## 2026-12-02 · Run 1 · Framing interview

- **Goal:** find the game idea and write `docs/framing.md`, `GLOSSARY.md` and `docs/adr/` in one interview.
- **Prompt / spec:** the user asked for an interview to find a "crazy" game, one question at a time, with options and a recommended one, and said not to invent answers for them. Method: domain-modeling (grill-with-docs style).
- **Produced:** `docs/framing.md`, `GLOSSARY.md` (12 terms), `docs/adr/0001-third-person-3d-in-the-browser.md`.
- **Accepted / rejected:**
  - Rejected: the agent's first question offered kinds of "crazy" game ideas. The user already had the concept, so the agent switched to asking the user to describe it.
  - Accepted from the agent's recommended options: Stage as a bounded open area, Exit then Boss to clear a Stage, Mastered = used enough times, Summon rewards Run Points, staying after the Boss to keep Summoning.
  - Decided by the user against the agent's recommendation: 3D third-person instead of 2D top-down (ADR 0001).
  - Decided by the user beyond the offered options: two trees (Mastery Tree and Run Tree) instead of one Progression Tree; MVP with 2 Characters.
  - Framing approved by the user as drafted.

## 2026-12-02 · Run 2 · Spec 001 (movement in a Stage)

- **Goal:** write the first spec, `docs/specs/001-stage-movement.md`, for the slice the user picked: one Character moving in one Stage.
- **Prompt / spec:** the user picked the "movement in a Stage" option the agent offered for spec 001. The agent drafted v1 from the approved framing and left numbers as proposals for the user to approve.
- **Produced:** `docs/specs/001-stage-movement.md` v1 and its `feature_list.json` entry. The spec leaves three numbers as proposals and two open questions (jump/sprint/dash, engine).
- **Accepted / rejected:** the user did not pick any of the three jump/sprint/dash options. They answered with their vision instead: a very fast run, a lot of freedom, the player feels strong. That answer drives spec v2 (run 3).

## 2026-12-02 · Run 3 · Spec 001 v2 (fast base run)

- **Goal:** update spec 001 from the user's answer to the open movement question.
- **Prompt / spec:** the user's answer: a very fast run is part of their vision, the player has a lot of freedom and feels strong.
- **Produced:** spec 001 v2: the base movement is a very fast run (no separate sprint), a new speed acceptance check, and a proposed run speed. Jump and dash stay open.
- **Accepted / rejected:** the user accepted v2 and decided the jump/dash question: both are part of the base movement, against the agent's recommendation (jump in the base, dash as a later Technique). That drives v3 (run 4).

## 2026-12-02 · Run 4 · Spec 001 v3 (jump and dash)

- **Goal:** update spec 001 from the user's decision on jump and dash.
- **Prompt / spec:** the user's answer: both jump and dash are part of the base movement.
- **Produced:** spec 001 v3: jump and dash behaviour, three new acceptance checks, and proposed numbers for dash speed, dash charges and jumps.
- **Accepted / rejected:** the user rejected the proposed run speed ("5 seconds per Stage") as too fast and shared a video of a Risk of Rain 2 mod as a reference for one Character's growth. The agent could not watch the video (Gemini watcher closed; the page gave only the title). The user then decided: the lowest speed is a bit faster than a regular survivor, and each Character gets faster in its own way. That drives v4 (run 5).

## 2026-12-02 · Run 5 · Spec 001 v4 (starting speed)

- **Goal:** fix the run speed in spec 001 after the user rejected the first number.
- **Prompt / spec:** the user's words: each Character has its own way of getting faster; at the lowest level it should be a bit faster than a regular survivor.
- **Produced:** spec 001 v4: run speed is a starting speed, measured in body lengths per second instead of time to cross the Stage (the Stage has no fixed size yet); per-Character speed growth moved out of scope to a later spec.
- **Accepted / rejected:** the user approved spec 001 v4 with all its numbers. Still open: the engine choice, which blocks building but not the spec.

## 2026-12-02 · Run 6 · Engine decision (ADR 0002)

- **Goal:** close the framing's open engine decision from the research agent's recommendation.
- **Prompt / spec:** the user forwarded the research agent's answer (Three.js + Rapier first, Babylon.js second) and asked for it to be recorded.
- **Produced:** `docs/research/001-engine-choice.md` (summary of the research), `docs/adr/0002-threejs-and-rapier.md`, and the framing's open decision and spec 001's open question closed with a link to the ADR.
- **Accepted / rejected:** accepted the research agent's first pick, Three.js + Rapier. Babylon.js recorded as the rejected close second.

## 2026-12-02 · Run 7 · Tester writes hidden checks for spec 001

- **Goal:** a separate, blind tester agent reads spec 001 v4 and writes its own hidden checks before any code exists, so the builder cannot tune the code to them.
- **Prompt / spec:** headless tester run in write-checks mode for feature `001-stage-movement`, given only `docs/specs/001-stage-movement.md` and this repo.
- **Produced:** the tester reports 32 hidden checks for `001-stage-movement` (2 of them runnable browser tests), kept outside this repo so the builder cannot see them. Tester status: PENDING, run 0. No file in this repo changed.
- **Accepted / rejected:** accepted as the blind gate for spec 001. The verdict will be copied into `docs/` after the build.

## 2026-12-02 · Run 8 · Build spec 001 (movement in a Stage)

- **Goal:** build spec 001 v4 test-first on branch `feat/001-stage-movement`: Vite + TypeScript + Three.js + Rapier (ADR 0002), movement logic tested in Vitest without a browser, a README and an init script.
- **Prompt / spec:** `docs/specs/001-stage-movement.md` v4. The builder (main agent) handed the implementation to a Sonnet subagent with the spec, the ADRs and the glossary, and checks its work before the tester runs.
- **Produced:** on `feat/001-stage-movement`: Vite + TypeScript project, simulation in `src/sim/` (Rapier kinematic character controller, fixed 1/60 s step), drawing and input in `src/render/`, 23 Vitest tests in `tests/` (committed failing first, then the code), README, `init.ps1` / `init.sh` (install, test, build, preview smoke test), `progress.md` pointing here.
- **Accepted / rejected:**
  - Builder check by the main agent: `npm test` 23/23 passed, `npm run build` green, no personal data in tracked files.
  - Accepted one test change: the "stop within 0.15 s" test first ran into an obstacle, so it was moved to run along +x; its assertions did not change.
  - Accepted subagent choices not fixed by the spec: capsule radius 0.4 m, gravity 25, jump height 1.6 m, Stage 100 x 100 m, five 3 m tall obstacles, speed capped back to run speed after a dash.
  - Not done in this run: the recorded 60 FPS check in Chrome (acceptance check 6).
  - Process note: the subagent tried a command that would have stopped every Node process on the machine; the permission classifier blocked it and it stopped only its own server instead.
  - Added by the main agent: `.gitattributes` so `init.sh` keeps LF line endings.

## 2026-12-02 · Run 9 · Tester verifies spec 001

- **Goal:** the blind tester runs its hidden checks against branch `feat/001-stage-movement` and gives a PASS or FAIL verdict.
- **Prompt / spec:** headless tester run in verify mode for feature `001-stage-movement`, given the spec and this repo.
- **Produced:** no verdict. The headless tester read the repo but was not allowed to run `init.ps1` / `init.sh` or npm commands (its run mode does not approve shell commands), so it stopped before testing. Tester status stays PENDING, run 0.
- **Accepted / rejected:** run rejected as incomplete. Next: rerun the verify in a tester session where the user can approve its commands.

## 2026-12-02 · Manual check of spec 001 by the user

- **Goal:** the user played the build and ran a 5-item check list the agent proposed, covering acceptance items not yet checked by anyone (above all the frame-rate check).
- **Produced:** `docs/evidence/001-manual-playtest.md`. All 5 checks passed; the frame-rate readout stayed at 165 fps (target 60).
- **Accepted / rejected:** accepted as evidence for acceptance item 6. The user's feedback that the jump is too low is noted for a later spec revision (the spec sets no jump height). The blind tester's verdict is still pending.

## 2026-12-02 · Run 10 · Tester verifies spec 001 (with user approvals)

- **Goal:** rerun the blind tester's verify of `001-stage-movement`, this time in a desktop session where the user approves its commands (run 9 was blocked).
- **Prompt / spec:** tester session started in its own folder with the verify-mode line for feature `001-stage-movement`, the spec and this repo.
- **Produced:** verdict FAIL (not proven), copied to `docs/evidence/001-tester-verdict-run1.md`. Passed: page loads with no console errors, Stage look, follow camera, 23 unit tests, frame rate (165 fps, target 60), key mashing. Not proven: speed, ramp time, jump, dash, mouse camera, edges. The tester could only send synthetic key events (no held keys, no pointer lock) and the game shows no position or speed, so it had no black-box way to measure them.
- **Accepted / rejected:** accepted as a real gap, not a tester mistake: the spec asks for checks that can fail, but gives an outside observer nothing to measure movement with. Next: a spec revision that makes movement observable. Side effect: the tester's `npm ci` failed in the repo because a running dev server locked `node_modules`; `npm install` must be rerun once that server is stopped.

## 2026-12-02 · Run 11 · Spec 001 v5 (debug panel)

- **Goal:** close the gap the tester found in run 10: make movement measurable from outside the game.
- **Prompt / spec:** the agent proposed a debug panel toggled with F3 (speed, height, dash charges, position); the user answered "yes, add it".
- **Produced:** spec 001 v5: behaviour item 11 (F3 debug panel: speed, height, on ground, dash charges, position, camera direction) and acceptance checks 11-12; jump height listed as an open question.
- **Accepted / rejected:** the user approved v5 (with the camera rule added in run 13) and asked to build it.

## 2026-12-02 · Run 12 · Tester verify run 2 (real held keys)

- **Goal:** the tester's second verify of `001-stage-movement`, run in its own session with real held keys in Playwright, while spec v5 was waiting for the user.
- **Prompt / spec:** started in the tester session (not by the builder), same verify line as run 10.
- **Produced:** verdict FAIL, copied to `docs/evidence/001-tester-verdict-run2.md`. Reported failure: holding S (back) for about 4.7 s makes the Character and the ground disappear, leaving only grey; releasing S does not bring them back. Passed: load, W and release, mouse camera, jump and land, mashing, resize, focus loss, unit tests, frame rate.
- **Accepted / rejected:** accepted the failure as real, but not its cause. The builder reproduced the run in the simulation: holding back for 14 s, the Character stops at z = 49.59 (edge at 50) and never leaves the Stage. The real cause: the camera stays about 5.6 m behind the Character, so at the far edge it ends up outside the grey edge wall and the wall's outer face fills the view. Next: a failing test, then a fix that keeps the camera inside the Stage and out of obstacles.

## 2026-12-02 · Run 13 · Fix: camera goes outside the Stage (bug from tester run 2)

- **Goal:** fix the cause of tester run 2's failure, test-first, on `feat/001-stage-movement`.
- **Prompt / spec:** the tester's bug report (holding S hides the Character and the ground) and the root cause found in run 12.
- **Produced:** `tests/camera.test.ts` (4 tests) committed failing first, with camera placement moved out of the three.js rig into `src/sim/camera.ts` so it runs in Node. Fix: the camera casts a ray back from the Character and stops 0.3 m short of the first wall or obstacle. Spec 001 v5 draft now states where the camera may not go (behaviour 3, acceptance check 12).
- **Accepted / rejected:** the first fix attempt kept a 0.5 m minimum camera distance and still failed the edge tests (the minimum pushed the camera back through the wall); it was dropped before committing. Final: 27/27 tests pass, build green. The tester has not rechecked yet.

## 2026-12-02 · Run 14 · Build the F3 debug panel (spec 001 v5)

- **Goal:** build behaviour item 11 and acceptance checks 11 and 13 of spec 001 v5, test-first.
- **Prompt / spec:** the user: "approved, build". Also asked that the tester's checks stop taking over their mouse; the next tester run will be told to use a headless browser only.
- **Produced:** failing tests first (`tests/debug-readout.test.ts`), then `src/sim/debugReadout.ts` (values computed from the simulation state, no three.js) and `src/render/debugPanel.ts` (page text, F3 toggles it, starts hidden, refreshes 20 times per second). README controls list F3. One of the new tests first ran straight into the obstacle in front of the start; it now runs along +x. 33/33 tests pass, the build is green and `init.ps1` passed.
- **Accepted / rejected:** self-check passed; the verdict is the tester's (run 15).

## 2026-12-02 · Run 15 · Tester verify run 3 for spec 001

- **Goal:** blind verdict on spec 001 v5, now that the debug panel lets the tester measure movement.
- **Prompt / spec:** verify mode for feature 001-stage-movement against spec v5. At the user's request the tester was told to use a headless browser only and never take over the mouse or keyboard; the mouse-camera check rests on the user's manual playtest.
- **Produced:** no verdict. The first attempt ran inside the user's own Chrome and the user stopped it. The second used a separate headless Chromium, but clicking the game asked for mouse lock, and on Windows that trapped the user's real mouse in a rectangle. All test runs were stopped and the mouse was released.
- **Accepted / rejected:** rejected by the user (it blocked their computer). Lesson: "headless" is not enough; the next run must fake mouse lock inside the test browser so the real mouse is never touched.

## 2026-12-02 · Run 16 · Tester verify run 4 for spec 001 (fake mouse lock)

- **Goal:** blind verdict on spec 001 v5 without touching the user's computer.
- **Prompt / spec:** verify mode for feature 001-stage-movement against spec v5. Rules from run 15: Playwright's own headless Chromium only, and mouse lock replaced by a fake inside the test browser so the real mouse is never confined.
- **Produced:** verdict FAIL, copied to [docs/evidence/001-tester-verdict-run4.md](evidence/001-tester-verdict-run4.md). Mouse lock was faked; the user's computer was not touched. Passed: speed, jump, dash, edges, obstacles, panel, 60 fps headless. Failed: (1) with a wall or obstacle behind, the camera moves so close that only the top of the head shows; (2) dash charges refill one after another, so the second takes about 3 s (the spec wording allows both readings); (3) no automated test checks that the Character stays in view.
- **Accepted / rejected:** accepted as a real failure for (1) and (3); (2) waits for the user's decision on the spec wording.

## 2026-12-02 · Run 17 · Spec 001 v6 (dash refill rule)

- **Goal:** settle the dash refill wording that verify run 4 flagged.
- **Prompt / spec:** the user played the current build and chose that each dash charge refills on its own. They also asked for an on-screen dash display, then withdrew it: they plan to show it to the player in their own way later.
- **Produced:** spec 001 v6 draft with the refill rule and a dash display; the display was removed before approval.
- **Accepted / rejected:** v6 approved by the user without the dash display.

## 2026-12-02 · Run 18 · Fix verify run 4 failures (camera framing, dash refill)

- **Goal:** fix what verify run 4 found and build the v6 refill rule.
- **Prompt / spec:** the tester's run 4 report and spec 001 v6.
- **Produced:** failing tests first, then fixes. The camera climbs higher when the space behind is short, so the whole Character stays in view (new automated test for check 12). Each dash charge now refills on its own. Two old dash tests encoded the v5 refill rule; one was replaced and one now checks at 2.1 s instead of 3.1 s. 36/36 tests pass, the build is green and `init.ps1` passed.
- **Accepted / rejected:** self-check passed; the verdict is the tester's (run 19).

## 2026-12-02 · Run 19 · Tester verify run 5 for spec 001 (fake mouse lock)

- **Goal:** blind verdict on spec 001 v6.
- **Prompt / spec:** verify mode for 001-stage-movement against spec v6, with the run 16 rules: headless Chromium only, fake mouse lock, nothing left running.
- **Produced:** verdict FAIL, copied to [docs/evidence/001-tester-verdict-run5.md](evidence/001-tester-verdict-run5.md). Fixed and passing: the camera at all four edges, and the v6 dash refill. Still failing: with an obstacle right behind, the camera climbs over the box but the box still hides the Character. The project's in-view test checked angles only, not whether something blocks the line of sight. The tester also noted that at an edge the camera now looks straight down.
- **Accepted / rejected:** accepted as a real failure. This is the fourth failed verify round for spec 001, so per the executor rule the report goes to the user before another fix.

## 2026-12-02 · Run 20 · Fix the camera hiding the Character behind an obstacle (verify run 5)

- **Goal:** fix the one failure from verify run 5: with the 3 m box right behind, the box hides the Character (also while jumping and turning the camera).
- **Prompt / spec:** the tester's run 5 report and spec 001 v6, item 3 / criterion 12. The user approved the fix after a plain-words explanation.
- **Produced:** cause: the camera climbed only until one ray from a point above the head was clear, but the lines from the camera to the feet, centre and head could still pass through the box. The project's in-view test checked angles only. First, the test now also requires a clear line of sight to feet, centre and head, plus a jumping case; it failed on the old camera (3 tests). Then `placeCamera` picks the lowest pitch with enough room and a clear view of all three points. Pre-tester gate: a player-side test that sweeps the camera around the box at three pitches (it fails on the old camera, passes now), and `/code-review` at high. Review findings: a stray comment (fixed); possible camera pop between pitches near the box, and the edge "looking straight down" view, left for the user to judge by playing. 38/38 tests, the build and `init.ps1` pass.
- **Accepted / rejected:** self-check passed; the verdict is the tester's. Not called yet: this is past the 3-round limit, so the user decides.

## 2026-12-02 · Run 21 · Tester verify run 6 for spec 001 (fake mouse lock)

- **Goal:** blind verdict on spec 001 v6 after the run 20 camera fix.
- **Prompt / spec:** verify mode for 001-stage-movement against spec v6, with the run 16 rules: Playwright's headless Chromium only, fake mouse lock, nothing left running. The user approved this fifth round.
- **Produced:** verdict FAIL, copied to [docs/evidence/001-tester-verdict-run6.md](evidence/001-tester-verdict-run6.md). Much better than run 5, but at all 5 boxes the box edge still cuts across the Character and only its upper half shows. The camera now looks down from high above, so the side of the body facing the camera is the part pressed against the box. Seeing the centre line of the body is not enough. Everything else passed; edge and obstacle collision was not rerun (only the camera changed). The edge view still looks straight down (note for the user).
- **Accepted / rejected:** accepted as a real finding. The spec says the Character stays "in view" and the tester reads that as the whole body. With the Character flush against a 3 m box and the camera behind the box, no camera spot behind the box can show its lower body, so this needs a decision from the user (fifth failed round).

## 2026-12-02 · Run 22 · Fix: a jump against a box stops midway (user report)

- **Goal:** fix the user's report: running into a box and jumping stops the jump halfway up.
- **Prompt / spec:** the user's bug report while playing; spec 001 v6 items on jumping and obstacles (the jump height must not depend on touching a wall).
- **Produced:** reproduced it in a test: pressed against the box, the jump peaked at 0.76 m instead of about 1.6 m. Cause: the "bumped a ceiling" check zeroed upward speed whenever the physics move came back larger than asked, which float32 rounding causes while pressing into a wall (a real ceiling makes the move smaller, so the check also pointed the wrong way). Failing test committed first, then the fix: the check now triggers only when most of the upward move is blocked. 39/39 tests pass and the type check is clean. `init.ps1` first failed with EPERM because the user's dev server was running; after the user stopped it, `init.ps1` passed (install, 39/39 tests, build, smoke test).
- **Accepted / rejected:** self-check in progress; the user plays to confirm, and the tester checks it in the next verify round.

## 2026-12-02 · Run 23 · Spec 001 v7 and the camera that never climbs

- **Goal:** build the user's camera decision after verify run 6: no auto-raise, the standard pull-in camera, at obstacles and at edges.
- **Prompt / spec:** the user's words, relayed by the tester session: the auto-raise "feels annoying like a glitch"; use the standard method, even if that means not seeing the Character. The user confirmed it covers the Stage edges too. Spec 001 v7 written and approved (also adds criterion 14 for the run 22 jump bug).
- **Produced:** failing tests first: at every edge, while turning the camera near the box, and while jumping by the box, the camera keeps the player's yaw and pitch and only moves closer. Then `placeCamera` lost the climbing search and its line-of-sight checks (43 lines removed). Pre-tester gate: `/code-review` at high. It found that the angle check passed when the camera collapsed onto the look-at point (fixed: it now also needs a real distance). It also found that at edges and flush against a box, the camera comes within 0.14 m of the look-at point above the head, so the Character leaves the view completely. v7 allows an obstacle to hide it but does not say this for edges, so this is left for the user to judge by playing. 38/38 tests, the build and `init.ps1` pass.
- **Accepted / rejected:** self-check passed; waiting for the user to play before the tester is called.

## 2026-12-02 · Run 24 · Tester verify run 7 for spec 001 v7 (fake mouse lock)

- **Goal:** blind verdict on spec 001 v7 (camera never climbs; jump against an obstacle).
- **Prompt / spec:** the user played the run 23 build and found the camera fine, including the Character leaving the view when the camera is pulled in at an edge or a box. v7 now says so in one added sentence. The tester first updates its checks for v7, then runs verify mode with the run 16 rules: headless Chromium only, fake mouse lock, nothing left running.
- **Produced:** verdict PASS (45 checks), copied to [docs/evidence/001-tester-verdict-run7.md](evidence/001-tester-verdict-run7.md). The camera keeps the player's angle at edges, corners and all 5 boxes and never climbs; the straight-down view is gone. A jump against a box or edge reaches the same height as in open space. Limits: mouse lock was faked, and the frame rate was measured headless, not in desktop Chrome.
- **Accepted / rejected:** accepted. Spec 001 passes after 7 verify rounds; next is closing out with a pull request.

## 2026-12-02 · Run 25 · Close out spec 001: final review and pull request

- **Goal:** close spec 001 after the tester's PASS (verify run 7).
- **Prompt / spec:** the user played the build, found it good and asked to push and open the pull request.
- **Produced:** a final `/code-review` of the whole branch: 4 small findings, none blocking (an unhandled promise when the mouse lock is refused, latched jump/dash surviving a window blur, the debug panel showing feet height 0.01 while standing, no guard against errors repeating every frame). They are left for a later pass. Pushed the branch and opened [pull request #1](https://github.com/elaiwolf11-hub/agentic-course-project/pull/1) with the tester evidence. Not merged.
- **Accepted / rejected:** the pull request waits for the user's review and merge.

## 2026-12-02 · Run 26 · Spec 002 (superhuman jump and double jump)

- **Goal:** turn the user's request into a spec: a double jump, and a starting Character that already feels superhuman, like the hero at the start of a shonen series.
- **Prompt / spec:** the user's words: add a double jump to get a feel; the starter Character should be "kinda superhuman". Two questions, one at a time: first jump height (2.5 m chosen over 2 m and 3.5 m) and double jump strength (same as the first, chosen over about 60%).
- **Produced:** [docs/specs/002-superhuman-jump.md](specs/002-superhuman-jump.md) v1 and its `feature_list.json` entry, on a new branch so pull request #1 for spec 001 stays as the tester passed it. Defaults the agent chose and the user accepted with the spec: walking off a box still allows one air jump, dash does not use up the double jump, no on-screen jump counter.
- **Accepted / rejected:** spec 002 v1 approved by the user.

## 2026-12-02 · Run 27 · Tester write-checks for spec 002

- **Goal:** the blind tester writes its hidden checks for spec 002 while the builder builds.
- **Prompt / spec:** write-checks mode for 002-superhuman-jump against spec v1.
- **Produced:** the tester's status file now lists `002-superhuman-jump` as PENDING (run 0). The checks themselves stay hidden from the builder.
- **Accepted / rejected:** accepted; the checks are ready for a verify run.

## 2026-12-02 · Run 28 · Build spec 002 test-first, pre-tester review

- **Goal:** build spec 002 v1: a 2.5 m ground jump and one double jump of the same strength.
- **Prompt / spec:** [docs/specs/002-superhuman-jump.md](specs/002-superhuman-jump.md) v1, test-first, then the pre-tester `/code-review` at high.
- **Produced:** 9 failing tests first (`tests/double-jump.test.ts`: heights standing and running, double jump to about 5 m, a third press ignored, refresh after landing, dash keeps the double jump, double jump onto the 3 m box, single jump cannot, one jump after walking off a box). The old 001 test "no double jump" was removed because spec 002 replaces that rule. Then `JUMP_HEIGHT` 1.6 to 2.5 m and an `AIR_JUMPS = 1` counter that refills on landing. Two tests were wrong, not the code: the third-press test measured one step later than its comparison, and the box test kept holding forward and flew over the 6 m box, so it now lets go above the box like a player would. The 001 test "jump into an obstacle" assumed the box always blocks; with the double jump the Character may land on top (spec 002 item 5), so it now checks every step that the Character is never inside the box. A probe spamming jump against an edge wall peaked at 3.39 m, so there is no wall climb. Review: 5 findings. Fixed: the README still said "no double jump"; the single-jump box test could pass without reaching the box. No change: a feared extra jump after walking off an edge (the grounded flag is already from the end of the last step, and the test for it passes); the obstacle test change sat in the feature commit (explained here); this log entry. 46/46 tests, build and `init.ps1` pass.
- **Accepted / rejected:** accepted for a blind tester verify run, which waits for the user's OK.

## 2026-12-02 · Run 29 · Spec 002 v2: grace window after an edge

- **Goal:** fix a bug the user found while playing: a jump pressed right at the edge of a box used up the double jump.
- **Prompt / spec:** the user's report ("happened when I jumped off a ledge really close"). Probes showed the simulation was right by spec v1: standing on a box is steadily grounded, and the Character counts as airborne from the first step past the edge, so a late press was the air jump. The user approved spec 002 v2: a 0.1 s grace window after running off an edge (behaviour 4, criterion 7 changed, criterion 10 added).
- **Produced:** a failing test first (press 0.05 s after running off the box, then double jump). The walk-off test now presses after the window, as the changed criterion 7 says. Fix: the simulation tracks time in the air and whether the Character jumped since it last stood on something; inside the window a press is a ground jump. 47/47 tests and the type check pass. `init.ps1` could not run: `npm ci` failed with EPERM (-4048) because the user's dev server was still running; it is rerun before the tester is called.
- **Accepted / rejected:** accepted; waits for the user to play it, then a tester verify run.

## 2026-12-02 · Run 30 · Tester: update checks for spec 002 v2, then verify

- **Goal:** blind verdict on spec 002 v2 (2.5 m jump, one double jump, 0.1 s grace window after an edge).
- **Prompt / spec:** `init.ps1` now passes with the dev server stopped (install, 47/47 tests, build, smoke test), which closes the open point from run 29. The tester first updates its hidden checks for v2 (behaviour 4, criteria 7 and 10), then verifies commit 1b05213 with the run 16 rules: headless Chromium only, fake mouse lock, nothing left running.
- **Produced:** verdict FAIL, copied to [docs/evidence/002-tester-verdict-run1.md](evidence/002-tester-verdict-run1.md). One failure: holding forward into a box, jumping, then double jumping late left the Character hanging on the side of the box about 0.3 m below its top, marked "on ground", and it could jump again from there. Everything else passed, including the grace window (presses 1-64 ms after leaving gave both jumps; 153 ms and later gave one). Not tested: escaping over the Stage wall from a box top.
- **Accepted / rejected:** accepted; fixed test-first in run 31.

## 2026-12-02 · Run 31 · Fix: hanging on the side of a box

- **Goal:** fix the failure from tester verify run 1 for spec 002.
- **Prompt / spec:** the tester's report; spec 002 v2 item 5 (stand on top of obstacles, never inside) and the out-of-scope ledge grabs.
- **Produced:** reproduced in the simulation first: one press timing left the feet at 2.74 m, the same height the tester saw. A failing test now double jumps at 60 different moments against the box and checks the Character never ends between the ground and the top. Cause: Rapier's controller counts any contact with a slightly upward normal as ground, including the box's top edge pressing on the side of the capsule (about 70 degrees from flat). The simulation then switched gravity off, so the Character never slid down. Fix: grounded now also needs a ball cast under the feet to find a surface no steeper than 45 degrees. A probe of 420 runs (6 angles, 70 timings) found no hang; running on flat ground stays grounded for 600 of 600 steps. Pre-tester review: 3 nits, one fixed (a doc comment above the wrong function). 48/48 tests and `init.ps1` pass.
- **Accepted / rejected:** accepted for a second tester verify run, which waits for the user's OK.

## 2026-12-02 · Run 32 · Fix: perching on a box edge (user playtest)

- **Goal:** fix what the user still saw after run 31, in their words: "Still happens but way more rarely it happens when I jump off after the grace of supposed to fall".
- **Prompt / spec:** the user's playtest report, spec 002 v2 item 5. No spec change: the grace rule already makes a press inside the window a full ground jump with the air jump kept (to be confirmed with the user).
- **Produced:** 360 walk-off-and-jump cases found nothing, but a random fuzz did: with run 31's 45-degree rule, the Character could rest on a box's top edge with its middle 0.2 m past the side, which looks like hanging. A failing test reproduced it (feet 3.00 m, centre at z -8.82, outside the box). The first fix (a centre ray plus sliding on any contact tilted over 5 degrees) had its own gap, found while reviewing it: resting 0-2 cm past the edge counted as airborne, so the next jump would spend the air jump. A second failing test (creeping to the edge with short taps) showed it at z -9.000 and was checked to fail on the old code. Final fix: footing is a 5 cm column cast down from the centre, a little wider than the strip too flat to slide off. Fuzz of 300 random 10 s runs: no perching (the only hit was a dash off the edge, not a rest); flat ground grounded 600 of 600 steps; standing feet height 0.013 m as before. Review: 1 nit fixed (a named margin). 50/50 tests and `init.ps1` pass.
- **Accepted / rejected:** accepted; waits for the user to play it, then a tester verify run.

## 2026-12-02 · Run 33 · Tester verify run 2 for spec 002 v2

- **Goal:** blind verdict on spec 002 v2 after the box-side fixes (runs 31-32).
- **Prompt / spec:** the user played the build ("feels nice") and asked for the tester. The user also confirmed the grace rule stays: a press inside the 0.1 s window is a full ground jump and keeps the double jump. `init.ps1` passed (50/50 tests). Verify mode on commit b5f8b57 with the run 16 rules: headless Chromium only, fake mouse lock, nothing left running. Its checks from run 30 are reused; the spec did not change.
- **Produced:** verdict **PASS** on commit f600af7 (same code as b5f8b57; f600af7 only opened this log entry). Report copied to [docs/evidence/002-tester-verdict-run2.md](evidence/002-tester-verdict-run2.md). The box-side stick from run 1 is gone; every check in the report passed. Partial: escaping over a wall at peak height (no box close enough to a wall), 3 of 5 camera orbit sheets viewed, real mouse capture left to the user's playtest.
- **Accepted / rejected:** accepted. Spec 002 v2 is done; next is close-out (code review, PR) and then spec 003.

## 2026-12-02 · Run 34 · Camera snap fix from the user's 002 playtest

- **Goal:** fix the "TP glitch" the user saw after jumping off a ledge while spinning the camera.
- **Prompt / spec:** bug report relayed with a screen recording (last 15 s). The user added: "It seems to be triggered by a spin but also feels like a rollback glitch". Builder (Opus) with systematic debugging; a haiku web-research subagent checked the browser bug because the Gemini watcher was not running.
- **Produced:** frame-by-frame reading of the recording's F3 panel: at about 2:00.6 the camera turned 14 to 246 degrees in one frame with no turn before or after, while the Character's position did not change. The user's real fast turns spread over several frames. Running direction follows the camera, so the snap felt like a teleport or rollback. Cause: Chrome on Windows can send one fake mouse movement of hundreds of pixels with the mouse locked (Chromium issue 40547981). Fix in commit 74fbc0f: lock the mouse with raw input (`unadjustedMovement`) first, fall back to a plain lock, never leave a refused lock unhandled (also closes the 001 nit). Test first: `tests/mouse-lock.test.ts` (4 tests) failed, then passed; 54/54 tests and `init.ps1` passed. No automated test can make Chrome send the fake movement, and the tester fakes the mouse lock, so the real check is the user's playtest. Raw input also turns off Windows mouse acceleration, so turning may feel slightly different.
- **Accepted / rejected:** the user skipped the playtest and asked for the tester ("Skip, call tester"), so the fix is not yet checked with a real mouse. Code review (high) on f600af7...HEAD found 5 nits, none blocking: raw input may change turn speed (SENSITIVITY was tuned on accelerated input); browsers without raw input fall back and keep the old bug; the fallback retries on any error, not only NotSupportedError; this log line (now fixed); and no spec records the raw-input choice (this entry records it instead). The tester PASS in run 33 was on f600af7; the branch head has this fix on top.

## 2026-12-02 · Run 35 · Tester verify run 3 for spec 002 v2 (after the camera snap fix)

- **Goal:** blind verdict on spec 002 v2 with the run 34 fix, so the PASS covers the branch head.
- **Prompt / spec:** the user: "Skip, call tester". Verify mode on the branch head with the run 16 rules: headless Chromium only, fake mouse lock, nothing left running. The spec did not change.
- **Produced:** verdict **PASS** on commit ef58842. Report copied to [docs/evidence/002-tester-verdict-run3.md](evidence/002-tester-verdict-run3.md). The new mouse lock asks for raw input, falls back to a plain lock, and survives refused or missing locks with no errors. All jump checks from runs 1-2 passed again. Not tested: whether the camera snap is gone in Chrome on Windows, and how look speed feels without Windows mouse acceleration; both need the user's playtest with a real mouse. The tester could not list processes, so leftover headless browsers were not checked.
- **Accepted / rejected:** accepted. Spec 002 v2 passes at the branch head. The user then played with a real mouse (turn speed and hard spins near box edges): "Feels good, push and open the PR".

## 2026-12-02 · Run 36 · Spec 003 draft (timed Test Course); PRs for 001 and 002 merged

- **Goal:** start spec 003, a small timed parkour course to test movement, with a fresh builder session that replaces the 002 builder.
- **Prompt / spec:** the user's decisions from the 003 planning chat (a test-only course in one corner of the **Stage**, about 10 platforms that leave room for skips, the timer keeps running after a fall, the start plate restarts it, best time saved in the browser), passed on in a handoff note from the 002 builder with a spec draft. One open question was put to the user: is the finish a second Pressure Plate on the last platform? The user chose the recommended answer, yes.
- **Produced:** before this run, the user had PR #1 (spec 001) and PR #2 (spec 002) merged into `main` on GitHub (merge commits 2da5b4b and 25126a3). This run pulled `main`, branched `feat/003-test-course`, and ran `init.ps1` (54/54 tests, build and smoke test pass). Then [docs/specs/003-test-course.md](specs/003-test-course.md) v1, the `003-test-course` entry in `feature_list.json`, and two glossary terms (**Test Course**, **Pressure Plate**), in commits 2027805 and 7700b47. Checked against the repo, the draft said the course must avoid "the 3 obstacles"; the **Stage** has 5, so the spec now says "any box obstacle".
- **Accepted / rejected:** the user asked for the visual reasons behind the draft changes. Then, instead of leaving a best-time reset out of scope, the user asked for a third plate: "just make another plate called reset record". Added in commit 55a1de2 (behaviour 7, acceptance criterion 11, glossary, feature entry). The user was fine either way on when the start plate starts the timer, so the recommended rule stays: on stepping onto it. The user approved spec 003 v1 ("Approve spec"), which also cleared the write-checks call to the tester; marked approved in commit 6bf3f99.

## 2026-12-02 · Run 37 · Build spec 003 (timed Test Course)

- **Goal:** build spec 003 v1 test-first while the blind tester writes its checks.
- **Prompt / spec:** the user: "start building while the tester writes checks". [Spec 003 v1](specs/003-test-course.md). Builder on Opus (course layout and gap design are game-feel work). The tester's write-checks run is a fresh Opus session: the user stopped a Sonnet one part-way and asked for Opus, and asked for a fresh tester session for every verify round.
- **Produced:** the course timer and plate rules as plain logic (`courseTimer.ts`, `bestTime.ts`); the Test Course as a list of 10 platforms and 3 Pressure Plates (`course.ts`), with colliders, meshes, a timer HUD and the best time in local storage. Tests: layout rules (corner, walls, obstacles, start, no overlaps), plate detection in the real simulation, a scripted run from the start plate to the finish (timer 12.95 s), and AC9 sweeps: P3 to P4 fails with one jump at every timing; P6 to P7 fails without a dash at 70 jump timings (2.86 m short at best) and lands with one dash. P5 moved from z 38 to 37 so the spec 001 edge-walk test along z = 40 stays clear. 85 tests pass, `init.ps1` passes, headless screenshots in `evidence/003-builder-*.png` show the course, the plates and the timer counting.
- **Accepted / rejected:** (in progress) Open question for the user: the spec says a clean run takes about 30-45 s, the scripted run takes about 13 s.

## 2026-12-02 · Run 38 · Course-rule gaps found by an audit (on the 003 branch)

- **Goal:** fix three gaps an audit session found when it checked the repo against the course rules. The user approved sending them to this builder ("Yes, send them").
- **Prompt / spec:** a message from the audit session listing the gaps: a missing tester verdict, no decision record for the raw mouse input fix, and stale context files.
- **Produced:**
  - Gap 1: [evidence/001-tester-verdict-run3.md](evidence/001-tester-verdict-run3.md), a copy of the tester's report for spec 001 verify run 3 (commit 3dac4e1, spec v5). Verdict: FAIL (camera framing with a wall or obstacle behind, dash refill timing, no test for the in-view rule). Correction to run 15: run 15 says "no verdict", but the tester did write this report, partly from the session the user stopped. Run 15 is left as written at the time.
  - Gap 3: [adr/0003-raw-mouse-input.md](adr/0003-raw-mouse-input.md) records the raw mouse input choice from run 34. A decision record, not a spec change, so no approved spec was edited. The builder opened Chromium issue 40547981 itself: it was closed as fixed in 2018, and comments from 2022-2023 report the jumps again with 1000 Hz mice, with one commenter saying raw input fixed it. The record says this, instead of calling it the proven cause.
  - Gap 4: stale context files. Spec 001: pointers to spec 002 were added after "Jump height is still open" and in the Jumps row; the approved wording itself is unchanged. README: now lists features 001-003. feature_list.json, 001 step 6: checked first. It names no outcome, but it was there to check 001's "no double jump" rule, which 002 replaced, so it now says "Jump and land (the mid-air jump rules are in 002-superhuman-jump)".
- **Accepted / rejected:** waiting for the user to read the changes. Nothing pushed.

## 2026-12-02 · Run 39 · Playtest of the Test Course; spec 003 v1.1

- **Goal:** the user played the course on the dev server before any tester verify.
- **Prompt / spec:** the user's playtest. They first reported a double jump that "did nothing", then said "The glitch is probably my fault I probably jumped in the air and thought I scored a good jump". Later: "I broke the parkuor even further and its a good thing, I specifically asked for a parkuor that has possible shortcuts to make it more fun for me".
- **Produced:** the user's best times: 7.73 s, then 4.77 s with shortcuts (the scripted intended route takes 12.95 s). Double jump check: in the simulation, a jump pressed 100 ms or more after running off an edge uses up the air jump, so the next press does nothing. That is spec 002's walk-off rule, so no code was changed. The effective grace window is about 83 ms, against "about 0.1 s" in spec 002, which was noted and left alone. Spec 003 v1.1: the clean-run number changed from "about 30-45 s" to "about 13 s on the intended route; shortcuts can be much faster".
- **Accepted / rejected:** the user accepted the course with its shortcuts. The tester's 003 checks were written from v1, so the next verify run may need to know the number changed.

## 2026-12-02 · Run 40 · Pre-tester gate for spec 003: code review and fixes

- **Goal:** the pre-tester gate from the executor rules: a code review at high effort on the 003 branch, then fix the real findings before the tester's verify run.
- **Prompt / spec:** `/code-review high` on `feat/003-test-course` against main. [Spec 003 v1.1](specs/003-test-course.md).
- **Produced:** four findings, three fixed, each in its own commit:
  - Reset Record plate on the walk back (important). It sat at (-22, 30), straight between P7/P8 and the start plate, so falling off P8 and walking back to restart cleared the best time. Spec 003 item 7 says it must not be stepped on by accident. Moved to (-28, 15). A new layout test checks that a straight walk from the spawn point or any platform to the start plate, plus 6 m past it, stays 2 m clear of it (it failed on the old spot first). Commit f19b3ad.
  - No test for saving a new best. The save-on-change check lived only in `main.ts`. It is now `saveBestIfChanged` in `bestTimeStore.ts`, with tests for a faster finish, Reset Record and an unchanged best. Commit b92f6b4.
  - The course autopilot (test helper) divided by zero on the target centre. Fixed. Commit 6929772.
  - Run 37's "Accepted / rejected" line still says "(in progress)". Closed here instead of rewriting run 37: the course and the timer from run 37 were accepted by the user in the run 39 playtest, with the clean-run number changed in spec v1.1.
  - 90 tests pass, `tsc` is clean, the build passes. The headless reload check (`scripts/check-003-reload.py`, fake pointer lock) passes 6 of 6 with the plate in its new place; `evidence/003-builder-reset-record.png` is updated.
- **Accepted / rejected:** waiting for the tester's verify run. Nothing pushed.

## 2026-12-02 · Run 41 · Spec 003 v2: run time is a description; shortcuts intended

- **Goal:** settle the run-time question in spec 003 before the tester's checks are updated.
- **Prompt / spec:** the user's decision, forwarded by the audit session at their request: "My best is 4.77 s with shortcuts. For spec 003 v2: drop "clean run 30-45 s" as a target. Say the full route takes about 13 s and shortcuts are intended and can go under 5 s. Run time is a description, not a pass/fail check."
- **Produced:** [spec 003 v2](specs/003-test-course.md): a v2 change line; item 5 now says shortcuts are intended, including routes that skip the double-jump or dash gaps, and that criterion 9 is about each gap itself; the "Clean run" row is now "Run time (a description, not a pass/fail check)": about 13 s for the full route, under 5 s with shortcuts. No code changed.
- **Accepted / rejected:** waiting for the user's OK on the v2 text. After that, a fresh Opus write-checks session updates the tester's checks (the user is asked first).
- **Update (same day):** the user approved v2: "Approve v2 the course isn't something that will be publicly released and its just there for testers to have fun testing, finding those little unintended skips is the most fun part".

## 2026-12-02 · Run 42 · Tester verify run 1 for spec 003: FAIL on the README

- **Goal:** the tester's blind verdict on spec 003 v2.
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify` for 003 with the full rules list. The user chose Sonnet for this run and added a rule that production features always verify on Opus.
- **Produced:** FAIL on one tester check: the README never said what the three plates do, so a player could clear their best on the red pad without knowing why. All 12 spec criteria passed (report `agents/tester/reports/agentic-course-project/003-test-course-1.md`). The tester flagged a two-way reading of criterion 9 (per gap, or any approach) and used "per gap", as v2 says. Fix: a Test Course section in the README with what each pad does. Side effect: the tester's `npm ci` hit files held by two running vite servers and removed most of `node_modules` in this checkout. The builder stopped its own leftover preview server; the user's dev server still needs stopping before `npm ci`.
- **Accepted / rejected:** waiting for verify run 2.

## 2026-12-02 · Run 43 · Tester verify run 2 for spec 003: PASS

- **Goal:** the tester's blind verdict on spec 003 v2 after the README fix.
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify` for 003 at commit b6ff98b, with the full rules list. The user: "Yes, start round 2".
- **Produced:** PASS on all 12 spec criteria and run 1's README check ([report](evidence/003-tester-verdict-run2.md); run 1 is [here](evidence/003-tester-verdict-run1.md)). The tester ran `init.ps1` in a separate clone, so this checkout's `node_modules` was not touched. Spec readings it states: criterion 9 read per gap; a plate triggers when the Character is over it, not on any body contact (under the other reading the finish-pad edge case would fail criterion 5). The scripted full route sometimes fell or stopped short of the finish pad; the tester judged that its own fixed key timings, not the game. Not tested: real mouse, hidden tab, desktop Chrome, shortcuts, criterion 9's other reading. Cost from `/usage` was not available to the builder session.
- **Accepted / rejected:** the tester's PASS. Next: final code review, then a PR with the user's OK to push.

## 2026-12-02 · Run 44 · Grill and spec 004 v1 draft (combat, health, the Brute)

- **Goal:** settle and write spec 004: basic attacks, **Character** health, restart at zero health, the shared **Enemy** base and the **Brute**.
- **Prompt / spec:** the Enemy designs the user approved earlier today (Brute: fixed numbers, pride, head-on, jumps straight up, leaves if it cannot reach), then four grill rounds with the user. User answers: attacks depend on the **Character** ("for testing give me a basic ranged slash and punches"); health in the top-left corner after an example screenshot; regen while out of combat and later lifesteal; on death lose the **Run Tree** and keep the **Mastery Tree**; the **Brute** tuned so "I am where I need to be to match the brute or a bit weaker"; random **Brute** spawns; a bigger **Brute** jump "with more force behind" it; Del erases the **Brute**, End pauses spawning; out of combat after 15 s, not 5 s; "make a list of unfinished mechanics".
- **Produced:** [spec 004 v1 draft](specs/004-combat-brute.md), [docs/unfinished.md](unfinished.md) (10 mechanics that wait on later work), two glossary terms (**Brute**, **Out of Combat**) and the `004-combat-brute` entry in `feature_list.json`. Branch `feat/004-combat-brute` from main after PR #3 was merged. `init.ps1` passed on main first (90 tests, build, smoke test).
- **Accepted / rejected:** waiting for the user's OK on the spec text.
- **Update (same day):** while reviewing the draft the user asked: "make my character also a stick man instead of the red bag". Added item 21 and criterion 16: the **Character** becomes a red stickman of separate parts; its height, physics body and movement stay the same. Still waiting for the user's OK.
- **Update (same day):** the user approved spec 004 v1: "Approve spec". Next: a fresh Opus write-checks tester session, then the build.

## 2026-12-02 · Run 45 · Tester write-checks for spec 004

- **Goal:** the blind tester writes its hidden checks for spec 004 v1 while the builder builds.
- **Prompt / spec:** a fresh Opus tester session, `MODE=write-checks` for `004-combat-brute` with the full rules list (no sound, headless Chromium with a temporary profile, faked pointer lock, one script at a time, say when the spec can be read two ways). The user: "Start tester checks".
- **Produced:** the tester's checks, kept in the tester's own folder. The builder does not read them.
- **Accepted / rejected:** accepted as the basis for the verify runs.

## 2026-12-02 · Run 46 · Build spec 004 (combat, health, the Brute)

- **Goal:** build spec 004 v1 test-first on `feat/004-combat-brute`.
- **Prompt / spec:** [spec 004 v1](specs/004-combat-brute.md). The user: "Start building".
- **Produced:**
  - Sim (plain logic, test-first): attacks and cooldowns, health with Out of Combat and regen, the **Enemy** base with its four empty slots, the **Brute**'s brain (chase, wind-up, strike, jump, give up and come back), its physics body, random spawns with Del and End, knockback, respawn, Run over and the F3 combat lines.
  - Screen: red stickman **Character**, purple stickman **Brute** with a health bar over its head and a glowing wind-up, the top-left health bar with a recent-damage strip, crescents, shockwave rings, hit flashes, camera shake, the "Run over" and "Brute spawns: paused" labels.
  - Checks: 163 tests pass, `tsc` is clean, `init.ps1` passed, and a headless player-side script (`scripts/check-004-combat.py`, fake pointer lock, no sound) passed 13 of 13 with [screenshots](evidence/).
- **Code review (pre-tester gate, `/code-review` high):** 8 findings, all fixed with a test first where it was logic:
  1. The **Brute** could move into the **Character** or land on its head.
  2. The health bar and F3 rounded HP differently.
  3. Del and End were dropped while "Run over" showed.
  4. The slash flash showed short of the hit.
  5. A jump could cancel a knockback.
  6. A new **Brute** was drawn sliding from the old one's spot.
  7. The click that captures the mouse also punched.
  8. This log was missing Runs 45 and 46.
- **Spec readings the spec does not settle (told to the user):**
  - Punch reach "about 1.5 m" is read from the **Character**'s centre to the **Enemy**'s body surface: a **Brute** whose centre is up to about 2.1 m away is hit, one 2.5 m away is not.
  - The **Brute**'s strike reach is a 0.8 m gap between the two bodies, inside the punch reach.
  - The shockwave's 3 m is measured sideways from where the **Brute** landed, with feet within 1.5 m in height.
  - F3 shows "chasing" while the **Brute** recovers after a strike.
- **Accepted / rejected:** the builder's self-check passed. Waiting for the tester's blind verdict (verify run 1). Cost from `/usage` is not available to the builder session.

## 2026-12-02 · Run 47 · Tester verify run 1 for spec 004: FAIL

- **Goal:** the tester's blind verdict on spec 004 v1 at commit 0b9bc35.
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify` for `004-combat-brute` with the full rules list (one check script at a time). It ran for about 79 minutes (17:58 to 19:17).
- **Produced:** FAIL ([report](evidence/004-tester-verdict-run1.md); the garbled first line of the tester's file is left out). 42 of 45 checks passed. Failures:
  1. The **Brute**'s jump reached 5.2 to 6.6 m in 9 of 13 jumps (spec: about 4 m, within 10%).
  2. In 2 of 60 approaches it slid along a box face and round its corner without jumping. The tester named two readings of "no detour" and noted the verdict does not depend on it.
  3. The README did not list the combat controls or health rules.
- **Observations without a verdict:** a hit lands at 1.78 m between centres (the reading from Run 46); at the default camera angle the crosshair lies on the ground short of a far **Brute**; the **Brute** attacks while the mouse is not captured; F3 shows "jumping" for about 0.2 s when it walks off a ledge; its wind-up glow is close to the **Character**'s red.
- **Accepted / rejected:** all three failures accepted as real. Fixed in Run 48.

## 2026-12-02 · Run 48 · Fix spec 004 after verify run 1

- **Goal:** fix the causes of verify run 1's three failures.
- **Prompt / spec:** the build loop's FAIL step: "read the evidence, fix the cause (not the symptom)". [Spec 004 v1](specs/004-combat-brute.md) unchanged.
- **Produced (test-first, a real-physics test red before each fix):**
  1. Jump height. Rising against a box face, the physics briefly reported ground contact and the **Brute** jumped again in mid-air (6.65 m reproduced). A rising **Brute** no longer counts as on the ground. A landing on a box top also counted as "blocked" and set off an instant second jump (7.2 m reproduced); the landing step no longer changes "blocked".
  2. Sliding. "Blocked" measured any movement, so a slide along a slanted face counted as progress. It now measures progress along the line to the **Character**, and a blocked **Brute** moves only straight up or down instead of sliding, on the ground and in the air. In a sweep of 300 chases from the game's own spawn spots, none strayed more than 1 m from its line (13 of 150 did before), and none gave up.
  3. README: combat controls, health rules and the **Brute**.
- **Code review (pre-tester gate, `/code-review` high):** found two regressions from fix 2, both reproduced and fixed with a red test first: the **Brute** never gave up behind the 7 m platform P4 (its give-up count reset every jump), and after giving up it stood still against platform P1 on its way home. A blocked **Brute** now jumps in every mode, and "blocked" also counts in the air. Commit 79565a9 bundled three behaviour changes in one commit; noted, history not rewritten.
- **Checks:** 169 tests pass, `tsc` is clean, `init.ps1` passed, and `scripts/check-004-combat.py` passed 13 of 13 again.
- **Accepted / rejected:** waiting for verify run 2. From here on the tester may run up to 3 check scripts at once (a rule change from the executor's workflow audit); run 2's time is logged for comparison with run 1's 79 minutes.

## 2026-12-03 · Run 49 · Tester verify run 2 for spec 004: FAIL on one wording question

- **Goal:** the tester's blind verdict on spec 004 v1 at commit 6a311cb, after the Run 48 fixes.
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify` for `004-combat-brute`, with the new rules: up to 3 check scripts at once, and a timing check that fails while others run is re-run alone.
- **Produced:** FAIL ([report](evidence/004-tester-verdict-run2.md)). All three run 1 failures are fixed: 22 jumps all 4.18 to 4.19 m, 60 of 60 chases on the straight line, README complete. One open item: a **Brute** landing on a 3 m box right beside a **Character** on the ground does no shockwave damage. Under "within 3 m measured flat" that fails; under straight-line distance it passes. The spec did not say, so the tester returned FAIL and asked the user.
- **Round times:** verify run 1 took about 79 minutes (one check script at a time); verify run 2 took about 67 minutes (04:24 to 05:31 UTC, up to 3 scripts at once). Run 2 also re-ran one crashed script alone.
- **Accepted / rejected:** accepted as a real gap in the spec, not in the build. The user decided neither reading: "It makes sense that height protects you from shockwave". The rule is the one the build already has: within 3 m measured flat and the **Character**'s feet within about 1.5 m of the landing height. Spec change in Run 50.

## 2026-12-03 · Run 50 · Spec 004 v1.1: the shockwave height rule

- **Goal:** write the user's shockwave decision into spec 004, with no code change, so round 3 judges the rule the user wants.
- **Prompt / spec:** the user's decision, relayed by the workflow-review session. Four further playtest changes from the user (the box blocks the shockwave, standing on the **Brute**'s head, knockback on its hits, leaping at the **Character**) go into a new spec 005 after 004 is closed; the Ninja moves to 006.
- **Produced:** [spec 004](specs/004-combat-brute.md) v1.1: item 15, criterion 9 and the numbers table now say the shockwave counts flat distance and only reaches a **Character** within about 1.5 m of the landing height.
- **Accepted / rejected:** the user approved v1.1 ("Approve v1.1"). Next: a fresh write-checks session updates the check, then verify round 3 (the last of 3) in a brand-new session.

## 2026-12-03 · Run 51 · Tester verify run 3 for spec 004: PASS

- **Goal:** the tester's blind verdict on spec 004 v1.1 at commit bfc3aec, after a fresh write-checks session updated the shockwave check for v1.1.
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify` for `004-combat-brute`, with the full rules list (up to 3 check scripts at once; timing checks re-run alone).
- **Produced:** PASS ([report](evidence/004-tester-verdict-run3.md)). Run 2's open item passes under v1.1: box-top landings 1.5 to 3.2 m away do nothing. The run first came back FAIL on one new question: the **Brute** stepping off a box and dropping beside the **Character** makes no ring and no damage. The user ruled in the tester session that a step off an edge is not a landing; only the end of a jump the **Brute** took counts. The tester changed the verdict to PASS.
- **Round times:** run 1 about 79 minutes, run 2 about 67 minutes, run 3 about 126 minutes (06:06 to 08:12 UTC, including the wait for the user's ruling).
- **Still open, not part of the verdict:** after a step-off the **Brute** can end up standing inside the **Character**. The user has not decided what to do with it.
- **Accepted / rejected:** PASS accepted. The ruling goes into spec 004 v1.2 as a wording change after the user's OK; the tester's stored check still treats a step-off as a landing, so a fresh write-checks session updates it after that.

## 2026-12-03 · Run 52 · Close spec 004: code review and spec v1.2

- **Goal:** close spec 004 after the verify run 3 PASS (build loop step 7).
- **Prompt / spec:** `/code-review` at high effort on the code changed since the pre-tester review (`47e093a..HEAD`); the user's step-off ruling from verify run 3.
- **Produced:** five review findings. Important: a leaving **Brute** blocked by a platform it cannot clear jumps in place forever (leave mode has no give-up time); this needs the **Brute** on the far side of a tall course platform from its spawn spot. Pre-existing: after a step-off the **Brute** can stand inside the **Character**. Minor: the real-physics give-up test allows 10 s for an "about 4 s" rule; Run 47 was logged after the Run 48 fixes; the spec lacked the step-off ruling. [Spec 004](specs/004-combat-brute.md) v1.2: only the end of a jump the **Brute** took is a landing; stepping off an edge makes no ring and no damage.
- **Accepted / rejected:** v1.2 approved by the user ("Approve v1.2"); wording only, no code change. The two behaviour findings are not fixed in 004: a code change now would need another verify round after the last of 3. The leave-mode loop is proposed for spec 005, which rewrites how the **Brute** moves; the overlap waits for the user's decision. A fresh write-checks session updates the tester's step-off check.

## 2026-12-03 · Run 53 · Spec 005 "Brute feel": design talk and the build approach

- **Goal:** plan spec 005 with the user: the four playtest changes (the box blocks the shockwave, standing on the **Brute**'s head, knockback on its hits, the leap) and the two bugs left from 004 (the overlap, and the leaving **Brute** that jumps in place forever).
- **Prompt / spec:** brainstorming in the builder session; the user's answers came in chat and through the workflow-review session.
- **Produced:** the settled design: the leap is the **Brute**'s long-range attack and its way to close distance while chasing (about every 8 s, not inside about 5 m, up to about 15 m); a leap that lands on the **Character** pins it for a very short moment, then the shockwave throws it clear; a step-off does nothing; standing on its head is a normal dodge it takes about 1 s to notice, then a reach-up punch; its punch throws about 8 m; a box or platform between the landing and the **Character** blocks the shockwave. Three build approaches for the leap were laid out (physics arc, scripted curve, boosted jump).
- **Accepted / rejected:** the user chose the physics arc, with three conditions: diagnose the overlap bug before writing the contact part of the spec and say its cause in the spec; settle in the spec whether a leap landing makes a shockwave, what happens when no arc reaches the **Character**, and a pass/fail number for the landing spot; put a recommended answer next to each and wait for the user's OK.

## 2026-12-03 · Run 54 · The overlap bug: failing tests and the cause

- **Goal:** reproduce tester 004 run 3 F1 (the **Brute** ends up inside the **Character** after dropping off a box) and find the cause before the spec says how the two bodies touch.
- **Prompt / spec:** systematic debugging in the builder session, on branch `feat/005-brute-feel`.
- **Produced:** `tests/brute-overlap.test.ts`, two tests marked `it.fails` until the fix: the **Brute** drops off the first box onto a **Character** standing just off its face (the two end 0.64 m inside each other), and the **Character** walks straight through a standing **Brute** (0.95 m inside). Cause: Rapier 0.21 only refreshes its collision lookup in `world.step()`, and the game calls that once, when the Stage is built (`src/sim/world.ts:67`). Every body is moved later with `setTranslation`, so a query finds a moving body only near where it was at build time. The **Character** stays solid to the **Brute** only while it is near its start spot, and the **Brute**, created after the build, is never in the lookup at all. Static boxes are not affected. One `world.step()` before the drop makes the controller see the **Character**: the **Brute** stops on its head and slides off.
- **Accepted / rejected:** accepted as the cause. The fix (refresh the lookup every fixed step) waits for the spec OK. 004's flat-ground test missed it because the **Character** never left its start spot there.

## 2026-12-03 · Run 55 · Spec 005 draft and the builder check

- **Goal:** write spec 005 with the overlap cause, the open questions 2a to 2c and D with recommended answers, then have a fresh reader check it can be planned from.
- **Prompt / spec:** the superpowers builder-check prompt, a fresh Sonnet subagent, read-only, told not to open the tester's folders.
- **Produced:** [spec 005](specs/005-brute-feel.md) draft. The reviewer asked eight questions: no leap while the **Character** is on its head, the pin for an airborne **Character**, leaping down from a box, cancelling during the crouch, when the cooldown starts, how the 8 m push works, the reach-up push direction, what "reachable" means when leaving, and roofs over the shockwave line.
- **Accepted / rejected:** none needs the user beyond 2a to 2c and D. One is already answered by the spec (on its head is inside 5 m, so no leap); the rest are written into the spec as builder's calls the user can overrule. Waiting for the user's answers and OK.

## 2026-12-03 · Run 56 · Spec 005 v1 approved

- **Goal:** the user's answers to the open questions and their OK on spec 005.
- **Prompt / spec:** the four open questions (2a, 2b, 2c, D) with recommended answers, shown to the user as a picture of each case.
- **Produced:** [spec 005](specs/005-brute-feel.md) v1: a leap landing makes the shockwave; no leap when the path is blocked or the spot is more than about 4 m up, the leap stays ready; it lands within about 1 m of where the **Character** stood at take-off; the **Character** rides on its head. The `feature_list.json` entry `005-brute-feel` is added.
- **Accepted / rejected:** approved by the user ("Yes to all"), including the builder's calls. Next: the tester's write-checks session (Opus) and the build plan.


## 2026-12-03 · Run 57 · Tester write-checks for spec 004 v1.2: the step-off check

- **Goal:** bring the tester's stored 004 checks in line with spec 004 v1.2 (a step off an edge is not a landing), so a later 004 re-check judges the rule the user gave.
- **Prompt / spec:** a fresh Opus tester session, `MODE=write-checks` for `004-combat-brute` at `f86ae88`, with the full tester rules list (08:19 to 08:21 UTC).
- **Produced:** the tester reported that the 004 checks now follow v1.2: a ring, damage or push on a step-off fails, and its landing analyser tags each event as a jump, a step-off or unclear. No verify run was done, and the 004 status stays PASS (run 3).
- **Accepted / rejected:** accepted. 004 needs no further tester round.

## 2026-12-03 · Run 58 · PR 4 opened for spec 004

- **Goal:** close spec 004 (build loop step 7).
- **Prompt / spec:** the `pr-evidence` template, with the user's OK to push.
- **Produced:** [PR 4](https://github.com/elaiwolf11-hub/agentic-course-project/pull/4), `feat/004-combat-brute` into `main`, opened 08:25 UTC. It links the three tester verdicts and names the two known issues that went to spec 005.
- **Accepted / rejected:** open, not merged. The builder never merges it; the user decides.

## 2026-12-03 · Run 59 · Tester write-checks for spec 005

- **Goal:** the tester writes its hidden checks for spec 005 v1 before the build starts.
- **Prompt / spec:** a fresh Opus tester session, `MODE=write-checks` for `005-brute-feel`, with the full tester rules list. It started 09:00 UTC.
- **Produced:** the tester reported 43 checks plus runnable scripts in its own folder. The 005 status is PENDING (run 0). Its world reader now tracks both figures frame by frame and was tried on the 004 build. Nothing is verified yet, because 005 is not built.
- **Accepted / rejected:** accepted. Next: the build, in a fresh builder session (hand-over below).

## 2026-12-03 · Run 60 · Fresh 005 builder: spec v1.1, the overlap fix, the plan

- **Goal:** start the 005 build from the hand-over below: settle the open F3 question, fix the overlap bug first, plan the rest.
- **Prompt / spec:** the executor build loop, [spec 005](specs/005-brute-feel.md), the hand-over section below.
- **Produced:** the user chose "Add both lines": spec 005 v1.1 adds the **Brute** feet height and a "pinned: yes/no" line to the F3 panel (item 16). The overlap fix: `syncCollisionLookup` in `src/sim/world.ts` steps the world after every body move (zero gravity, only kinematic and fixed bodies, so nothing moves; a new test checks that). Both overlap tests pass as plain tests; suite 172 pass. The build plan is in `docs/superpowers/plans/2026-12-03-brute-feel.md`.
- **Accepted / rejected:** accepted. The tester's checks were written for v1, so a fresh write-checks session must update them before any verify round; the app would not start it from a builder turn, so it waits for the user.

## 2026-12-03 · Run 61 · 005 built: leap, pin, head, knockback, step-off, box-blocked shockwave, F3, poses

- **Goal:** build spec 005 v1.1 from the plan, then pass the pre-tester gate.
- **Prompt / spec:** the executor build loop, [spec 005](specs/005-brute-feel.md) v1.1, `docs/superpowers/plans/2026-12-03-brute-feel.md`.
- **Produced:**
  - The leap: a solved physics arc (`src/sim/enemies/leap.ts`), crouch, no steering, the path check, aim at the surface under the **Character**, an 8 s cooldown.
  - The pin and the forced shockwave: a pinned **Character** cannot move or act.
  - The head: no damage, the 1 s notice, the reach-up punch, the rider moves with the **Brute**.
  - Punch knockback of about 8 m. The leaving fix.
  - Step-off when it walks onto the **Character**. A box between the landing and the **Character** blocks the shockwave (1 m above the landing, to its waist).
  - F3 lines "Brute feet height" and "pinned". The crouch, reach-up and pressed-down poses: `docs/evidence/005-builder/poses.png`.
- **004 test changed (the user's call, "Leave leaps out"):** in `tests/brute-chase.test.ts` the 004 hop-height check skips airborne stretches labelled "leaping". A leap is 4 to 5 m by design, not a hop.
- **Pre-tester gate:** `/code-review` at high found 6 issues. 5 were fixed with tests first:
  - A **Character** in the air at touchdown was pinned.
  - The leap path check skipped the climb.
  - The **Brute** could stay on a pinned **Character** pushed into a box face.
  - The reach-up strike was drawn from frame state.
  - Tests were missing for the first and third cases.
  One finding was not reachable: the cooldown is spent only when the body is grounded, the same flag it launches on. Player-side tests were added for criteria 2, 3 and 7. Suite: 227 pass; `tsc` clean; `init.ps1` OK.
- **Accepted / rejected:** built, not verified. Next: the user plays it. Then a fresh write-checks session updates the checks to v1.1. Then the verify rounds.

## 2026-12-03 · Run 62 · Spec 005 v1.2: a stronger reach-up punch; the checks updated

- **Goal:** the user played the build and asked for a stronger knockback from the punch that throws the **Character** off the **Brute**'s head.
- **Prompt / spec:** the user's request in chat, then "About 12 m (Recommended)". [Spec 005](specs/005-brute-feel.md) is now v1.2.
- **Produced:** v1.2 changes items 11 and 14 and criterion 9 to "about 12 m flat, within 20%". The build has `reachUpKnockbackSpeed: 25` (12.05 m measured) and `reachUpPush`, with a test for 9.6-14.4 m in the strike's direction. A fresh write-checks session (Opus) wrote 45 checks for v1.2.
- **Accepted / rejected:** accepted. Suite 229 pass.

## 2026-12-03 · Run 63 · 005 verify run 1: FAIL (the pin is not on top)

- **Goal:** the blind verdict on v1.2.
- **Prompt / spec:** `MODE=verify`, a fresh Sonnet tester session, the full tester rules.
- **Produced:** the tester's report `005-brute-feel-1.md` (in the tester's own folder). One defect: in a pin the **Brute** freezes in the air about 1 m beside the **Character** instead of on top of it (item 9, criterion 6). The blocked leaving **Brute** (criterion 11) was not reached in 16 tries. Everything else the tester could judge passed.
- **Accepted / rejected:** accepted as a real defect. The tester's reading (a), "visibly under the body", matches the spec's "pressed down under the weight".

## 2026-12-03 · Run 64 · Fix: the leap pin puts the Brute on top of the Character

- **Goal:** fix the cause of verify run 1's failure.
- **Prompt / spec:** `superpowers:systematic-debugging`, [spec 005](specs/005-brute-feel.md) item 9.
- **Produced:**
  - **Cause:** a pin started on any downward touch, including the **Brute**'s rounded bottom on the **Character**'s shoulder about 1 m to the side. It then froze where it touched.
  - **Fix:** at a pin the **Brute** rises until its feet are on the head, then slides over it. If something above stops the rise, it stays where it touched, so they never overlap.
  - The pin's push now goes the way the **Brute** leapt. Right over the **Character**, "away from the landing" has no direction.
  - The drop after a pin only falls, with no hop and no step aside. Before this, the **Brute** hopped 4 m off the head of a **Character** pinned against a box face.
  - **Tests, written to fail first:** on top during the pin, the push direction, and no rise after the pin.
  - **Pre-tester gate:** `/code-review` at high found 5 issues, all fixed:
    - the slide over the head was swept from the old height;
    - a blocked rise could overlap the **Character**;
    - the intent stayed frozen for one step;
    - two tests were missing;
    - this log entry was missing.
- **Accepted / rejected:** built. Suite 231 pass, `tsc` clean, `init.ps1` OK. Next: verify run 2 in a fresh tester session.

## 2026-12-03 · Run 65 · 005 verify run 2: FAIL (the Character can hang in the air)

- **Goal:** the tester's verdict on the pin fix (Run 64).
- **Prompt / spec:** a fresh Sonnet tester session, `MODE=verify`, [spec 005](specs/005-brute-feel.md) v1.2.
- **Produced:** FAIL. The pin on flat ground now works.
  - **Failure:** a **Character** that came down on the rounded edge of the **Brute**'s head hung in the air, about 2.1-2.5 m up. Next to a **Brute** standing still in "leaving", the hang was permanent (a soft lock).
  - **Needs the user's decision:** no pin on a **Character** standing on the 3 m box top. The leap peaks about 4.5 m, below that head (4.8 m), so only a side hit is possible.
  - **Marginal:** after a pin the **Brute** came down 1.15-1.29 m from the spot. The push after a pin had no lift.
  - **Not shown:** the blocked leaving **Brute** (criterion 11) again.
- **Accepted / rejected:** a different criterion than run 1, so the "same criterion twice" stop does not apply. Run 3 is the last allowed round.

## 2026-12-03 · Run 66 · Fix: no hang on the head's edge; the pin's push lifts; the drop after a pin is straight

- **Goal:** fix verify run 2's failure and its two marginal notes.
- **Prompt / spec:** `superpowers:systematic-debugging`, [spec 005](specs/005-brute-feel.md) criteria 1 and 9, item 9.
- **Produced:**
  - **Cause of the hang:** Rapier stops a straight-down move against a contact steeper than the climb angle, and does not slide it. The footing check says "in the air". So the **Character** stayed there for good.
  - **Fix:** a blocked fall now moves along the contact, lifted 2 cm off it, so the **Character** slides off.
  - **No lift after a pin:** the **Brute** is still overhead for the first steps of the push, and the ceiling rule cancelled the lift. A knockback now keeps its lift while it is blocked.
  - **Landing 1.3 m off:** the 0.1 s drop window ended in mid-air, so the chase steered the **Brute**. The drop now lasts until it stands somewhere.
  - **Tests, each seen failing first:** no hang at 10 offsets on 3 sides of the head, the lift after a pin (0.47 m), and touching down within 0.5 m of the spot.
- **Accepted / rejected:** built. Suite 234 pass, `tsc` clean. The box-top question is open with the user.

## 2026-12-03 · Run 67 · Spec 005 v1.3 and v1.4; the side touch is the leap's one hit

- **Goal:** settle verify run 2's box-top question and the wording file's open readings before the last verify round.
- **Prompt / spec:** the user's choices in chat; a fresh Opus tester write-checks session for v1.3; [spec 005](specs/005-brute-feel.md) v1.4.
- **Produced:**
  - **v1.3 (the user chose B):** the leap is a fixed attack and does not rise for a high target. A **Character** whose head is above the peak (on the 3 m box) takes a side hit, not a pin. Spec text only.
  - **Write-checks v1.3:** the tester updated its checks (46) and its wording file listed 20 two-way lines, 10 already decided.
  - **v1.4 (the user chose "Approve all"):** a "Readings (v1.4)" section settles the other 10.
  - **Code change for readings 2 and 6:** the side touch was not a hit by itself; the 10 HP came from the landing beside the **Character**. Now the first touch of a standing **Character**'s side during a leap hits at once, and that leap's landing only shows its ring.
  - **Tests:** a side hit on the 3 m box top hits once, in the air, and never pins. The 004 box-landing test now accepts the hit at the touch (the v1.4 reading moved it).
- **Accepted / rejected:** built. Suite 235 pass, `tsc` clean, `init.ps1` OK. Next: a fresh write-checks session for v1.4, then verify run 3 (the last allowed).

## 2026-12-03 · Run 68 · Write-checks v1.4; verify run 3 waits for the user

- **Goal:** update the tester's checks to spec v1.4, then start verify run 3 (the last allowed).
- **Prompt / spec:** a fresh Opus tester write-checks session for [spec 005](specs/005-brute-feel.md) v1.4.
- **Produced:**
  - **Write-checks v1.4:** 46 checks; status stays PENDING. The wording file has 3 new two-way lines, all about the pin's edges:
    1. Feet land on the head or a shoulder, then the **Brute** slides off and never ends up on top: a pin (reading 1) or not (reading 5)?
    2. "The same push as an ordinary leap shockwave": the same distance (about 4 m), or the same kind of push whose distance may differ?
    3. "And it ends up on top": right at the touch, or at any point after it?
  - The other 10 lines it lists were decided by the user earlier; 3 of them still read the old way in the spec text (criterion 3 says 8 m, item 7 says the spot under the airborne **Character**, item 12 says it rides).
  - **Verify run 3 is not started.** The app refuses to start a session on an automated turn (this turn began when write-checks finished), and it cannot make a start card for the tester folder. It needs one line from the user in the builder chat: "Start verify 3".
  - **Spec 006 draft:** [docs/specs/006-ninja.md](specs/006-ninja.md), open questions at the top. Not committed (kept out of the 005 PR), not built, no tester.
- **Accepted / rejected:** waiting for the user. Not changed: the 3 new wording lines (the spec changes only with the user's OK).

## 2026-12-04 · Run 69 · Spec 005 v1.5: the user settles the last wording

- **Goal:** settle the 3 new two-way lines from write-checks v1.4, and make 3 old lines match the user's earlier decisions, before the last verify round.
- **Prompt / spec:** the user's decisions in chat; [spec 005](specs/005-brute-feel.md) v1.5.
- **Produced:**
  - **Reading 1:** a leap whose feet come down on the head or shoulders is a pin, even if the **Brute** would slide off; walking off a box onto the **Character** still does nothing.
  - **Reading 4:** a side hit and a pin's end throw with the ordinary shockwave's strength (about 4 m on open ground; farther from a box top is fine).
  - **Reading 5:** during the pin the **Brute** rests anywhere on the head or shoulders, never inside, not necessarily centred.
  - **Aligned:** criterion 3 says 5 to 15 m; item 7 aims at where an airborne **Character** comes down; item 12 says the **Brute** stands and punches with the **Character** on its head.
  - **Build check before any code change:** all match. Measured in a throwaway sim test (deleted): ordinary shockwave push lifts 0.46 m and first lands 4.4 m away; a pin's throw lifts 0.47 m and lands 4.5 m away, from 3 spawn spots. The pin starts when the falling **Brute** first touches a standing **Character** with its feet above the **Character**'s middle. No code changed.
- **Accepted / rejected:** spec only. Next: a fresh write-checks session for v1.5, then verify run 3.

## 2026-12-04 · Run 70 · The user's answers on the v1.5 wording; a leaving Brute stands with the Character on its head

- **Goal:** act on the user's answers to the write-checks v1.5 wording file (relayed by the reviewer session in the user's own words).
- **Produced:**
  - **Fix (test first):** a leaving **Brute** with the **Character** on its head stops and stands at once (pride), like a chasing one; it never carries the **Character** home. New test in `tests/brute-brain.test.ts` failed first, then one check in `leave()`. Full suite 236 passed.
  - **Answers matching the build, no code change:** the end spot after a pin (within about 1 m), the first second on a chasing **Brute**'s head (stands at once), the 4 m throw (to the first landing), a step-off (nothing).
  - **Airborne target, answer B (where it would land as things stood at take-off): the build does not match.** Throwaway sim test (deleted): a **Character** that jumps and runs on at take-off is 3 m up at z -2.34; the **Brute** first touches down at z -2.55 (straight under the take-off spot) and the **Character** lands at z -8.59. The build aims at the ground under the **Character** at take-off, neither A nor B. Waits for the user before any code change.
- **Accepted / rejected:** spec v1.6 waits until the airborne line is settled, so it is bumped once. Then a fresh write-checks session on the user's word.

## 2026-12-04 · Run 71 · Airborne aim B; spec 005 v1.6

- **Goal:** the user chose B for the airborne target ("predict where I land from my motion at take-off; change the code, test first"), then spec v1.6 and a fresh write-checks run.
- **Produced:**
  - **Code (test first):** `leapSpot` steps an airborne **Character** forward from its speed at take-off under gravity until it would come down on the ground or a box top. Three new tests (predicted spot; jump-and-run is landed near; a double jump away after take-off dodges it) failed first where they should, then passed. Full suite 239 passed. Commit 80aebf0.
  - **Spec v1.6:** item 7 (predicted landing, it commits at take-off), item 11 (stops moving at once), item 12 (a leaving **Brute** stands too), criterion 5 (airborne spot), and a new section "Readings (v1.6)" with the user's seven answers.
- **Accepted / rejected:** next a fresh write-checks session for v1.6 (Opus), then verify run 3 on the user's word.

## 2026-12-04 · Run 72 · Write-checks v1.6; spec 005 v1.7

- **Goal:** settle the 8 two-way lines from the write-checks v1.6 wording file before verify run 3.
- **Produced:** write-checks v1.6 (48 checks) found 8 lines; in 2 of them the checks applied a reading the build does not follow. The user chose the build's side on both (line 1: a pure arc from the speed at take-off; line 2: the first surface the arc meets) and approved lines 3-8 as the tester applied them. Spec v1.7 adds "Readings (v1.7)". No code changed.
- **Accepted / rejected:** next a fresh write-checks session for v1.7, then verify run 3.

## 2026-12-04 · Run 73 · Verify run 3 FAIL: 1 pin in 5 not thrown; fixed

- **Goal:** verify run 3 (commit a42f15d, spec v1.7) failed on one defect: 16 of 80 pins dealt the 10 HP but did not throw the **Character**, and the **Brute** came down 2.0-2.6 m off the spot. The user allowed a fourth round for this one bug.
- **Produced:**
  - **Cause (traced in the sim):** after the pin the push sets the knockback speed; the first step moves about 0.2 m; on the second step the push's lift meets the **Brute**'s rounded underside and Rapier blocks the whole move, sideways too. `dropBlockedVelocity` then zeroes the flat speed while the lift is held, so the **Character** stays put and the **Brute** slides off beside it. It depends on the angle (15°, 75°, 105°, 345° from 13 m).
  - **Test first:** a sweep of 24 approach angles at 9 m and 13 m in `tests/brute-leap-world.test.ts` checks every pin throws the **Character** at least 3 m and the **Brute** first touches down within 1 m of the spot. It failed on 4 angles before the fix (0.22-0.74 m thrown).
  - **Fix:** `Simulation.knockbackOutFromUnder`: during a knockback, a move whose rise is blocked is tried again flat, so the **Character** slides out from under. Full suite 240 passed, tsc clean. Commit 3ff5ec8.
  - The three 005 FAIL reports are copied to `docs/evidence/005-brute-feel-1.md`, `-2.md`, `-3.md`.
  - **Pre-tester gate (/code-review high on the fix):** one real finding: the flat retry also fired when only the sideways part was blocked, so a push into a wall paused its rise for 2 steps. New test in `tests/knockback-respawn.test.ts` failed first (pauses on steps 5 and 6), then the retry was limited to a blocked rise. Tester-side test: the 24-angle sweep above checks what the player sees for criterion 6 (thrown clear, the **Brute** down on the spot). Full suite 241 passed, tsc clean.
- **Accepted / rejected:** next verify run 4 in a fresh session.

## 2026-12-04 · Run 74 · Verify run 4 FAIL on one step-off defect; accepted as a known issue

- **Goal:** verify run 4 (commit a017396, spec v1.7) after the pin fix.
- **Produced:**
  - **Run 3's pin defect is gone on open ground:** 101 of 103 pins good. The other 2 were beside a Stage corner and a box face, where the throw itself is blocked.
  - **FAIL on one defect:** after a step-off from the 3 m box, the **Brute** can stay standing on the **Character**'s head (2 times in about 95 step-offs, same box face, **Character** 0.9-1.1 m from it). It does not slide off (item 2); walking away frees it.
  - **Still unverified:** blocked leaving (criterion 11), fourth run; only the unit tests cover it.
- **Accepted / rejected:** the user accepted the step-off defect as a known issue and waived the PASS rule for 005 this once (`docs/unfinished.md`, Known issues). The user's call on the tester's open question: when a wall or box blocks the throw after a pin, the **Brute**'s end spot is not judged. Round 4 report copied to `docs/evidence/005-brute-feel-4.md`; README has a 005 section. Next: /code-review, then the PR against `feat/004-combat-brute` with the FAIL verdict stated.

## 2026-12-04 · Run 75 · Two code review fixes for the 005 PR

- **Goal:** fix two findings of the high /code-review on the 005 branch, as the user chose (the others stay as they are).
- **Produced:**
  - The log no longer names the user's private play folder (repo CLAUDE.md: no personal paths from outside the repo).
  - `syncCollisionLookup` throws on a world with gravity or a dynamic body, where its extra `world.step()` would move things. New test `tests/collision-lookup.test.ts` failed first (2 of 3), then passed.
- **Gate:** 244 of 244 tests pass, `tsc --noEmit` clean.
- **Accepted / rejected:** not changed, by the user's choice: the step-off known issue, the leap cooldown pausing during a pin, and the "rides along" comments on `moveWithRider` and `carry`.

## 2026-12-04 · Run 76 · 004 and 005 merged; hand-over to the 006 builder

- **Goal:** merge the open PRs on the user's word, then hand 006 to a fresh builder session.
- **Produced:** PR 4 (004) merged into `main` (784ec40). PR 5 (005) retargeted to `main` and merged (7259107), with its round-4 FAIL and the step-off known issue stated in the PR text. Branch `feat/006-ninja` made from `main`. The hand-over below replaces the 005 one.
- **Accepted / rejected:** the user merged 005 without a tester PASS, as they decided in run 74.

## 2026-12-04 · Run 77 · Fresh 006 builder: bearings, a trial port of the night Ninja, the close-slash bug reproduced

- **Goal:** start 006 from the hand-over below and the review session's notes; check whether the Ninja built during the night run of 2026-12-03 (on a throwaway copy of this repo, branch `night/2026-12-03`) can be brought here, as the user wishes.
- **Produced:**
  - `init.ps1` on `feat/006-ninja`: install, 244 of 244 tests, build and smoke test pass.
  - A trial port in a scratch worktree (not on this branch): the night run's seven 006 code commits, without the 007 moveset commits, apply on top of `main` with one conflict on a comment line in `src/sim/world.ts`. After it, 295 of 295 tests pass and `tsc --noEmit` is clean.
  - A scratch test reproduces the night tester's close-slash finding: a right-click slash at a **Brute** chasing a **Character** who backs away misses every time at 1.4 to 3.4 m (5 of 5), on `main` and on the port alike; with the **Character** standing still it hits. So it is a bug in `main` since 004, not a 006 regression.
- **Accepted / rejected:** nothing is committed from the trial; the real port waits for the user's OK on the 006 specs.

## 2026-12-04 · Run 78 · The 006 specs, split in four, and the close-slash fix spec

- **Goal:** write the specs from the user's answers to the five planning questions (split the Ninja into four small specs, verify them in order a to d with one PR; skip the grill; the assassination may end the **Run** below 35 HP; four **Pillars** of different sizes; fix the close-range slash first).
- **Produced:** `docs/specs/004-fix-close-slash.md`, `006a-ninja-body.md`, `006b-ninja-hiding.md`, `006c-ninja-shurikens.md`, `006d-ninja-movement.md` (all v1 drafts, taken from the night draft v1.2 with its readings), and their five entries in `feature_list.json`. New beyond the night draft: varied **Pillar** sizes (006a) and the stalk spot moved off solids (006b items 7 and 8, criterion 5).
- **Accepted / rejected:** waiting for the user's OK; nothing committed yet.
- **Update:** the user approved all five as written; committed in 52632f7 with the old single-spec draft removed.

## 2026-12-04 · Run 79 · The close-slash miss does not reproduce in the simulation

- **Goal:** find the root cause of the close-range slash miss (spec 004-fix) before writing the failing test.
- **Produced:** the Run 77 repro was wrong. Its stand-in camera sat 5.5 m behind the **Character**, and after the long backward chase the **Character** stood at the edge wall (z = 49.6), so the camera was outside the wall and the slash flew into the wall. Rebuilt with the game's own camera (`placeCamera`, the crosshair on the camera's centre line, the camera from the step before): every slash hit, 24 of 24, backing away in open ground and against the edge wall, standing, walking toward and strafing, at 1.5 to 3.5 m. So the "reproduced on main" line in spec 004-fix and in Run 77 is wrong.
- **Still open:** the night tester's browser count (4 of 10 at 2.7 to 3.2 m) and the user's own feel. Two causes that are not in the aim: a right click is ignored unless the mouse is locked to the game, and the 1.5 s slash cooldown has no sign on screen, so a second click within 1.5 s does nothing. Only a browser run can tell which, if any.
- **Accepted / rejected:** no code change; asked the user how to go on.

## 2026-12-04 · Run 80 · The night Ninja brought over; four Pillar sizes; the stalk spot moved off solids

- **Goal:** bring the night run's 006 code onto `feat/006-ninja` (the user's call: all of it, without 007), then the two changes the new specs add over the night draft, while a headless browser run checks the close-slash question apart from this branch.
- **Produced:**
  - The night run's 006 code commits, cherry-picked from `night/2026-12-03` in order: 220b1db (sim, from 11751ff), 6615b7c (screen, 6204fb0), 12c6adb (review fixes, 562e0b7), 08bac88 (headless check script, 458a9fb), 32a6b02 (e1ac199), 221c7a1 (9c1a8f0), 787e47f (83811cc) and 6090c6a (72fe864). Only their code and tests came over: the night docs (its single 006 spec, `night-decisions.md`, its log lines and screenshots) were left out, so the messages of 32a6b02 and 221c7a1 still name a spec version and a log that are not on this branch. One conflict, on a comment in `src/sim/world.ts`, kept `assertStepMovesNothing` and took the **Pillars** comment. The check script now uses port 4173 (the night copy used 4273).
  - GLOSSARY: the **Ninja** and **Pillar** terms (801e8d7).
  - 006a: four **Pillars**, each with its own footprint and height, all at most 11 m, with `tests/pillars.test.ts` (2c7c63d).
  - 006b items 7 and 8: a stalk spot inside or on a box, **Pillar** or platform moves to the nearest point outside every solid by the **Ninja**'s radius plus 0.3 m (8746c47). A world test failed first: a ready **Ninja** that hooked onto the **Pillar** at (10, 8), with the **Character** standing still 8 m from it and the camera facing away, sat on its top for all 10 s. After the fix it steps off.
  - `docs/unfinished.md`: the view and shadow reaction rows are gone (006 fills them for the **Ninja**).
- **Gate:** `init.ps1` passes: install, 300 of 300 tests, build and smoke test. `tsc --noEmit` clean. One full run before it had a single failure, the **Brute**'s slanted-face test in `tests/brute-chase.test.ts` at 5.3 s, over the 5 s test time limit under load; it passed alone twice and in the next full run.
- **Still open:** the close-slash browser run (spec 004-fix); the pre-tester gate and the tester sessions for 006a to 006d.

## 2026-12-04 · Run 81 · The close-slash miss does not reproduce in a browser either

- **Goal:** on the user's word, check the close-slash question (spec 004-fix) in a headless browser while the Ninja work went on.
- **Produced:** a subagent ran the game at 52632f7 in its own worktree and port, in Playwright's bundled headless Chromium with a fake pointer lock and no sound. Every right-click slash at a **Brute** hit and took 15 HP: 24 of 24 in the final run (12 backing away with S held, 12 standing, 1.6 to 2.9 m, 38 to 58 FPS), 16 of 16 in an earlier run (up to 3.3 m). Also hits with the camera pulled in by a wall, and with the crosshair just past the **Brute**'s head (the slash is 0.3 m wide). Control: two clicks 0.25 s apart took 15 HP, not 30 (3 of 3), so a click inside the 1.5 s cooldown does nothing. Six shots at 11 to 26 FPS (CPU slowed 20×) all hit too.
- **Likely causes of the night tester's 4 of 10 (not proven):** a click inside the cooldown, more so below about 7.5 FPS, where each frame is capped at 0.1 s and game time runs slower than the clock; a fake pointer lock without the `pointerLockElement` getter, which makes the game ignore every right click; a **Brute** in the air, where the crosshair line passes under it.
- **Changed:** spec 004-fix's Why section corrected; no game code changed.
- **Accepted / rejected:** the user's answer to the slash question (option A: "if it hits, drop the fix and go on to the Ninja port") settles it: spec 004-fix is withdrawn and its `feature_list.json` entry removed; the spec file stays as the record.

## 2026-12-04 · Run 82 · Wording answers, specs 006b and 006c v1.1, and the pre-tester code review

- **Goal:** settle the two-way readings the four write-checks sessions (Opus, one per spec 006a to 006d) listed in their wording files, then pass the pre-tester gate (code review at high) before the first verify round.
- **Wording:** the testers listed 55 two-way lines. The builder settled 50 that change nothing (the game already does them) and brought the user the five that matter. The user's answers: a new **Ninja** is ready to assassinate at once; a shuriken stops at the ground; a lunge on a **Character** with exactly 35 HP ends the **Run** ("if you get hit by 35 HP when you have 35 HP you die"); a hiding **Ninja** picks a new spot when the **Character** comes within about 10 m; 006a re-runs the acceptance checks of 001 to 005.
- **Changed:** specs 006b and 006c bumped to v1.1 with those answers (09df32f). The shuriken already stopped at the ground (the ground is a solid box); the builder's earlier claim that it flew through was wrong, and a test now guards it. A unit test for exactly 35 HP (c9c9e45), since the browser check may not reach exactly 35. A fresh write-checks session (Opus) updated only the checks behind the changed lines: 006b 51 checks, 006c 34; all four 006 features PENDING.
- **Code review (high), 6 findings:** two real bugs fixed with failing tests first (d3386f8): a respawning **Brute** could land on the **Ninja** (now both spawns keep 4 m through one helper), and the grappling pull passed 0.77 m into a **Character** standing in its path (it now ends where it touches a body). One finding was not real: a still **Ninja** can act every step (test kept as a guard). Two small fixes (d4d6aa1): shurikens leave from the hand after the step's move, and hide spots check shadow at the **Ninja**'s own height. One conventions finding: this run was not yet logged; this entry fixes it.
- **Accepted / rejected:** all five answers accepted as given; nothing rejected.

## 2026-12-05 · Run 83 · 006a verify round 1 (first split round), the Brute shadow, spec 005 v1.8

- **Goal:** the first verify round on 006a as a split round (Speed rule 6), with the Sonnet / Opus comparison inside the round, then act on the user's rulings.
- **Round 1:** 4 sessions on commit 4518c5e, started 08:55, verdict 09:46: about 51 minutes against about 1 h 50 min for a one-session round. Nothing broke in the split (ready file, ports, the lead merging the slice reports). Lead (criteria 1-2) and slice 2 (3-4) on Sonnet took about 28 and 48 minutes; slices 3 (5-6) and 4 (7-8) on Opus at low effort took about 4 and 1 minutes. Slice 2 found the only real defect; slice 4 did not run the 001-005 acceptance checks, which the builder's prompt ("run the automated-test part") may have steered. No cost figures. Verdict FAIL on two lines that read two ways.
- **The user's rulings:** the **Brute** gets a ground shadow like the other figures (Behaviour item 4, "figures"). Criterion 8's "All tests from 001 to 005 still pass" means the tester's 001-005 acceptance checks too ("I don't see a reason to let an update roll without certain tests"). A **Brute** that stays standing on the **Character**'s head after a step-off is fine: "the brute standing on top of the player is a non issue and both ways work".
- **Changed:** every stickman now casts a shadow from `createStickman`, so the **Brute** does and no later figure can miss it (5e28623, test first). Spec 005 v1.8: item 2 and criterion 2 no longer judge where the **Brute** ends up after a step-off.
- **Next:** a short write-checks session on spec 005 v1.8 (criterion 2 only), then verify round 2 on 006a as 6 sessions, two of them running the 001-005 checks.
- **Accepted / rejected:** all three rulings applied as given.

## 2026-12-05 · Run 84 · 006a verify round 2 and spec 006a v1.1

- **Goal:** the second 006a verify round (7 sessions: a write-checks session for spec 005 v1.8 plus a 6-way split, two slices running the 001-005 acceptance checks), then act on the verdict.
- **Round 2:** commit bbc3618, 10:19 to 11:13, 54 minutes. FAIL on criterion 2 only: in the "assassinating" state the **Ninja** closed at 15.16 m/s against the **Character**'s 10.80; its ordinary run (11.3) passes. The **Brute** shadow fix passed. No 001-005 check failed, but some were not run or not judged: 004 slash at range and several others ("out of this slice's time"), and the 005 height checks (the tester's world reader miscounts the **Brute**'s parts with shadows drawn). The old checks ran with the **Ninja** erased. The two slices on the old checks set the round's length; the other four took 10 to 25 minutes.
- **Model comparison (rounds 1 and 2):** no wrong verdict from either model. Opus at low effort was about twice as fast per criteria pair, but cut its own scope twice, gave thinner evidence on sampled checks, and one session edited the tester's check library during the round. The user: "they just weren't directed as well as the sonnets, they need better guardrails". The next tester prompts carry guardrail lines (no budget, never edit check scripts, keep sample sizes, an unrun check is not a PASS).
- **The user's ruling:** "Yes, the faster closing run is fine for 006a". Spec 006a v1.1: criterion 2 and Reading 3 judge only the ordinary run; the closing run and lunge are judged in 006b.
- **Open with the user:** a new **Ninja** sometimes appears up to about 1 m above the ground; whether a **Character** under a **Brute** standing on its head must be able to walk out (005 v1.8 wording).
- **Next:** a write-checks session for the changed 006a lines, then a short re-check of criterion 2 and the old 004/005 checks still owed.
- **Accepted / rejected:** the ruling applied as given.

## Run 85: 006b, 006c and 006d verified in one parallel round (2026-12-05)
- **The user's ruling (about 13:10, relayed by the review session):** "Yes, parallel round". 006b, 006c and 006d are verified together, not one after another: their code is already in the build and their checks are written, so one pass shows every failure at once. Cost named to the user: a code fix in one of them means a re-check of the others. The 006a spec's "verified in that order" line now says this.
- **Round shape:** one build lead for all three features, slices per feature, one write of each feature's verdict, and the old 001-005 checks run once for the round by Haiku runners with one Opus-low judge (the user's 2026-12-05 experiment). Inputs: the executor's `006bcd-verify-1-sessions.md`.
- 006a re-check 3 is still open (PENDING only because its old-checks slice is still running); the round's build waits until that slice has finished.

## Run 86: the user's rulings on verify round 1 of 006b-d (2026-12-05)

- Question page `agents/executor/question-pages/2026-12-05-006bcd-round1.html`; the user answered "all A" in the builder chat:
  1A a hiding Ninja stands in shadow (fix: it stood "hiding" on the sunny top of Pillar A after a grapple); 2A it hides until the 8 s cooldown is over (fix: "stalking" within 6.8 s); 3A it stands fully still while hiding (fix: 0.53 m drift); 4A only a lunge shows "assassinating" (spec 006b v1.2, Reading 12); 5A no throwing into a blocked line (spec 006c v1.2, item 1 and criterion 1); 6A fix the one-frame "grappling" right after a lunge.
- The builder also fixes without a ruling: 006c named tests for four shuriken rules; the testers' Pillar/box probe and the missing outer-wall scene go to a write-checks session.
- Fixes are built on branch `feat/006-ninja-r1fix` (worktree) while round 1 finishes on `a0ef930`.

## Run 87: the user's answers after the round 1 fixes (2026-12-05)

The fixes for rulings 1A-6A are commits 835a694, 5326d4d, 3c88c67, c13c786, f2c5406 and 771123e (321 tests). The fixer raised two questions and the round's write-checks session listed 10 two-way lines (`006bcd-wording.md`). The user's answers (question page `2026-12-05-006-fixes.html`):
- 1A: the freeze during "Run over" is fine; the checks skip those 2 s. Spec 006b v1.3 Reading 13.
- 2B: a new state while it runs to a spot with a clear line: "moving to throw". Spec 006c v1.3 item 1, criterion 1, Reading 9. Code to follow.
- 3A: all 10 wording picks as proposed. Pick 8 (it may read "throwing" while it runs) is replaced by 2B. Picks 1-4 are 006b Readings 14-17; picks 5, 6, 7, 9 and 10 are 006c Readings 10-13.
A fresh write-checks session updates the checks for the v1.3 lines.

## Run 88: the user's wording answers on 006b/006c v1.3 (2026-12-06)

The v1.3 write-checks session listed 4 lines that still read two ways (`006bc-v13-wording.md`). The user approved all four picks (question page `2026-12-06-006-v13.html`): 1B timers pause during "Run over" (006b Reading 18); 2A the cooldown counts from the first "assassinating" (006b Reading 19); 3B "fully still" allows settling under about 5 cm (006b Reading 20); 4A a Ninja first seen already blocked gets the same 5 s from that moment (006c Reading 14). Specs bumped to v1.4; a fresh write-checks session updates the checks for these lines.
Also found (2026-12-06, builder helper): the round 1 old-004 failures (regen 3.05 HP/s, punch pair 10, first punch 0) are test set-up, not code: Insert alone removes the Ninja for 5 s only (Home is needed too), the Brute's hit knocked the Character out of reach between two clicks, and the first click only captures the mouse. Game time matched wall time (1.00) on both a017396 and 7854407.

## Run 89: the user's wording answer on 006b v1.4, and a new way to run old checks (2026-12-06)
- 006b v1.5: Reading 20's "about 5 cm" allows drift up to about 5.75 cm (the user picked reading A of the tester's v1.4 wording file).
- Old checks 001-005: the user chose "A plus C". A: the tester freezes the old acceptance checks into one automatic script that runs without an AI session. C: checks that need judgment become a core set of 3-5 per old feature, judged every round; the full judged set runs at milestones. Old checks still run every round.

## Run 90: verify round 2 of 006a-d and the user's rulings (2026-12-06)
- Round 2 on 0b5eada: 7 sessions (lead, 4 slices, old-check judge, Haiku script runner), about 1 h against round 1's 3 h. 006d's own checks PASS; 006a PENDING (unseen checks only); 006c no own FAIL, unrun F1-F3 and H1 plus unseen checks; 006b FAIL on C1.7, C2.1, C3.6, C3.7 (C3.6 and C3.7 also alone). Old checks: script 114 PASS after the lead's alone re-run of 002-18; core set 005-C5 and 002-16 not shown. Reports `006a-2.md` to `006d-2.md`, `006-2-old.md`.
- The user's rulings (all A): lunge speed judged over the whole flight (C3.6); one panel row at a state change does not count (C3.7); up to about 0.2 s of seen/sun disagreement at a shadow edge is fine (C1.7); the first about 1 s after arriving in a hiding spot does not count toward the 0.5 m (C2.1); a short re-check of the failed, unrun and unseen checks, then the PR. Spec 006b v1.6, Readings 21-24. No code change.

## Run 91: v1.6 re-judge, spec 006b v1.7 and the seen fix (2026-12-06)
- The tester updated C1.7, C2.1, C3.6, C3.7 to v1.6 and re-judged round 2's saved runs (`006b-v16-checks.md`): C2.1 PASS (the 0.54 m was the check reading the first "stalking" row as the stay's end); C1.7, C3.6 (reading A of W16-1) and C3.7 still FAIL. Each had failed twice in a row, so the builder stopped and asked.
- The user approved all 4 proposals: (1) lunge speed over the flight only (Reading 21, W16-1 reading B); (2) "fast" judged over at least about 0.3 s (new Reading 25); (3) the builder checks the code for a one-frame "seen" lag; (4) a shadow edge is any change of the game's own "in shadow" line (Reading 23, W16-2 reading B). Spec 006b v1.7.
- (3) was real: `NinjaActor.step` judged seen and in shadow before the move while the panel showed the position after it (a lunge or hide that starts unseen and moves into view showed "seen: no" for that step). Fix: seen and in shadow are judged again after the move; the brain still decides from the sense before it. New test in `tests/ninja-world.test.ts` (12 stale steps before, 0 after). 335/335 tests, build OK. Because `src/` changed, the next verify is a full round, not a short re-check.

## Run 92: spec 006b v1.8, only the user's numbers are checked exactly (2026-12-06)
- The tester updated C1.7, C3.6 and C3.7 to v1.7 (`006b-v17-checks.md`, no wording file). Round 3 was ready, but weekly usage is at 95%, so it waits for the Monday reset.
- The user's ruling: a number the user did not set should not be held to a band. In 006b only the HP numbers are the user's (35 HP per touching lunge, never more in one hit, 35 HP or less left ends the **Run**); the lunge speed, length and range, the cooldown, the hiding and stalk distances and the 0.5 m were the builder's starting tuning values, yet checked to about ±15%.
- Spec 006b v1.8: the Numbers table marks each number **User** or **Tuning**; new Reading 26 says tuning numbers are guides, failed only when the behaviour a player would notice is clearly off (the lunge no faster than running, lunges chaining, hiding beside the **Character** or in sun, visible wandering, staying on the **Pillar** top). No game code changed.
- The user also approved a standing rule in `agents\executor\CLAUDE.md` (build loop step 2): every spec marks each number User or Tuning.
- Next: a write-checks session for v1.8 (Reading 26), then full verify round 3 on 0bdf21f, after the weekly reset (Monday 2026-12-07 03:00).

## Run 93: spec 006b v1.9, lenient readings (2026-12-07)
- The tester updated the 006b checks to v1.8 (`006b-v18-checks.md`) and asked two wording questions (`006b-v18-wording.md`): W18-1, do the earlier allowances (5 cm, 0.2 s, 1 s) become guides too; W18-2, is criterion 5's 20 s a hard line.
- The user: "006 is developed very inefficiently, don't be strict on its result." Both settled the lenient way: W18-1 reading B (every non-User number is a guide), W18-2 reading B (up to about 23 s is fine). Spec 006b v1.9, no game code changed. Round 3's 006b sessions are told to judge by these readings; no extra checks session.
- After round 3, the builder fixes only what traps the player, crashes the game or breaks a User number; everything else is brought to the user as a proposal to accept.

## Run 94: verify round 3 of 006a-d, the user accepts the remaining failures (2026-12-07)
- Round 3 on bc30ef9 (7 sessions). Slices: 006d PASS; 006a FAIL (the Ninja sinks up to 0.6 m into a Pillar top while grappling); 006b FAIL (C5.4 moved stalk spot; C3.10/C3.11 wait on cooldown-across-Run-over wording; C3.12 missed lunge not seen); 006c FAIL (B6: one shuriken stopped 5 m above the ground). Old checks: script 114 PASS, core set PASS except 005-C5 not staged.
- None traps the player, crashes the game or breaks a User number. The user: "Yes, accept all 3". They are accepted as known issues; no fix round. 006 ships as one PR; 007 goes to the new sessions.

## Run 95: repo prep for the new builder workflow (2026-12-07)
- **Goal:** prepare the repo for feature 007 and the new builder setup, before the 007a-0 spec. Branch `feat/007a-0-spirit-warrior` from `origin/main` (006 merged); the tree was clean at `origin/main`, so the commit-before rule was already met.
- **Prompt / spec:** the approved 007 design (public copy below): hand-over in a git-ignored folder, graded workflow parts in `CLAUDE.md`, public copy of the game parts.
- **Produced:**
  - `.gitignore` ignores `.scratch/`, where the hand-over between builder sessions now lives (7c19535).
  - The "Hand-over" section at the end of this log is removed; the log holds only the course log (4966f78).
  - `CLAUDE.md`: two new rules under "Working with other agent setups": the INCOMPLETE tester verdict, ruled on by the user and written into the spec with a version bump; the hand-over in `.scratch/handover.md`. Every earlier rule is kept (008cb87).
  - `docs/superpowers/specs/2026-12-07-007-moveset-design.md`: the game parts of the design and the tester-verdict spec rules; the inspiration is named only as "a shonen martial-artist power fantasy" (6462879).
- **Accepted / rejected:** decided alone (cheap to undo, not seen in the game): the public copy leaves out the design's tooling details and names no other game. Checked with a text search that the new files hold no anime names and no personal paths.

## Run 96: spec 007a-0 v1 draft (2026-12-07)
- **Goal:** write the spec of 007a-0, the first slice of 007 and the pilot of the new builder workflow, and get the user's OK before any build.
- **Prompt / spec:** the 007 design, sections 4.1, 4.5 and 4.6 item 1 of the public copy; the builder's spec template (behaviours, criteria, User/Tuning numbers, readings).
- **Produced:** `docs/specs/007a-0-spirit-warrior.md` v1 (3 behaviours, 8 criteria, no new number), its `feature_list.json` entry, and the glossary terms **Spirit Warrior** and **Test Character** (4021c66).
- **Accepted / rejected:** decided alone (cheap to undo, not seen in the game):
  - the switch is the address option `?character=test`, not an F3 key: it applies before the first frame and needs no key press, so the frozen old-check script can use it;
  - the observable difference is the name the health bar already shows, plus F3 lines for the **Character**, fullscreen and the Keyboard Lock;
  - the draft is committed on the unpushed branch before the OK, as a visible turn of the spec spiral.
- **Waiting for the user:** the OK on the spec, and the Esc behaviour (reading 4: every key locked except Esc, so one Esc press frees the mouse and leaves fullscreen).

## Run 97: spec 007a-0 approved, write-checks session started (2026-12-07)
- **Goal:** record the user's OK on spec 007a-0, then start the tester's write-checks for it.
- **Prompt / spec:** the user's answers on the question page: "Spec 007a-0 v1: approved as is" and "Esc: one press frees the mouse and leaves fullscreen (lock every key except Esc)".
- **Produced:** spec 007a-0 v2 (b218835): the approval and the Esc ruling in the version line, and reading 8, which spells out that "as before 007" means the **Test Character**'s moves and numbers while fullscreen and the Keyboard Lock are new for both **Characters**. A fresh tester session (Opus) writes the checks and a wording file for v2; the build starts in parallel.
- **Accepted / rejected:** reading 8 was added without a new question: it only states what v1 already implied (cheap to undo, nothing changes in the game).

## Run 98: build 007a-0 (2026-12-07)
- **Goal:** build spec 007a-0 v2 while the tester writes its checks.
- **Prompt / spec:** `docs/specs/007a-0-spirit-warrior.md` v2.
- **Produced:**
  - 6828f4e: `src/sim/characters.ts` picks **Spirit Warrior** unless the address says exactly `character=test`; the health bar shows the chosen name; the F3 panel ends with `character: <name>`. Tests: `tests/character-choice.test.ts` (5).
  - 3f92114: `src/render/fullscreenLock.ts`: the capture click asks for the mouse lock, then fullscreen, then the Keyboard Lock on every key except Esc; fullscreen ends whenever the mouse lock ends; a refused fullscreen or lock only logs a warning. F3 adds `fullscreen: yes/no` and `keyboard lock: on/off`. Tests: `tests/fullscreen-lock.test.ts` (10, with a fake page and keyboard).
  - 9ac64ed: README names fullscreen, the Keyboard Lock and the switch.
- **Self-check:** 350/350 tests, build OK, `init.ps1` smoke test OK. In a local preview (no click, so no mouse capture), the health bar read "Spirit Warrior" and "Test Character" with `?character=test`, the F3 lines matched, and the console had no errors. Fullscreen and Ctrl+W were not tried by hand: that needs a real click and mouse capture.
- **Accepted / rejected:** decided alone: the new F3 lines go last, so the old lines keep their places for the old checks; fullscreen covers the whole page so the HUD stays visible.

## Run 99: Ctrl shortcuts do nothing in the game (2026-12-07)
- **Goal:** make spec 007a-0 reading 5 hold: under the Keyboard Lock, Ctrl+W reaches the page, and its W started walking forward.
- **Prompt / spec:** spec 007a-0 v2, reading 5 ("Ctrl+W does nothing in the game").
- **Produced:** 8f0bafa: a key pressed with Ctrl or Cmd held starts no move, jump or dash; a key already held stays held. Tests: `tests/keyboard-input.test.ts` (4; the two shortcut cases failed before the fix). 354/354 tests, build OK, `init.ps1` smoke test OK.
- **Accepted / rejected:** decided alone (cheap to undo, and nobody walks with Ctrl held today): the rule covers every movement, jump and dash key, not only W. The tester's update prompt (outside the repo) now names the switch `?character=test`, so the frozen old-check script can use it.

## Run 100: tester workflow update pasted by the user (2026-12-07)
- **Goal:** bring the tester in line with the 007 workflow before 007a-0's first verify round.
- **Prompt / spec:** the builder's update prompt, run by the user in a fresh tester session: the INCOMPLETE verdict; old checks only from the frozen old-check script; only the 006a-d checks that passed in round 3 (bc30ef9) are frozen, the rest listed as known issues; every old check opens the game with `?character=test`; how a failing old check is reported; the browser guardrails.
- **Produced:** changes in the tester's own folder (outside this repo). The builder does not read them; the next verify report shows the effect.
- **Accepted / rejected:** the user confirmed the paste. The verify gate for 007a-0 is open once the write-checks session ends and its wording questions are answered.

## Run 101: tester wrote the 007a-0 checks (2026-12-07)
- **Goal:** blind checks for spec 007a-0 v2 before the first verify round.
- **Prompt / spec:** the tester in write-checks mode on spec 007a-0 v2 (started in Run 97).
- **Produced:** 44 checks (2 manual) in the tester's folder, and a wording report with 14 spec lines that read two ways (W1-W14). Status PENDING. Nothing was left running.
- **Accepted / rejected:** accepted. The 14 lines went to the user on one question page in 5 groups, each with a recommended reading. W6 (fullscreen asked only on the capturing click) does not match today's code: every click asks again when fullscreen was refused. If the user picks that reading, the code gets a small fix before the verify round.

## Run 102: user's wording rulings, part 1, and the W6 fix (2026-12-07)
- **Goal:** settle the tester's 14 two-way lines for 007a-0 before the first verify round.
- **Prompt / spec:** question page with 5 cards (W1-W14), spec 007a-0 v2.
- **Produced:** the user agreed with the recommended readings for W1-W11 except W14. W6 (only the capturing click asks for fullscreen) did not match the code, so it is fixed test-first: `FullscreenLock.onGameClick(wasMouseCaptured)`, 2 new tests that failed before the fix. 356/356 tests, build OK, `init.ps1` smoke test OK.
- **Accepted / rejected:** W14 (are the two Characters' numbers exactly the same) and W12-W13 (console errors; how many choice tests) need a short clarification from the user; asked in chat. The spec's v3 with all rulings comes after that.

## Run 103: spec 007a-0 v3 with the wording rulings (2026-12-07)
- **Goal:** write the user's rulings on the tester's two-way lines into the spec before the verify round.
- **Prompt / spec:** the user's answers to the wording question page, plus a clarification on W14: "Spirit Warrior is its own character he only starts as a copy to make it easier to create".
- **Produced:** spec 007a-0 v3, new section "Wording rulings" for W1-W11 and W14.
- **Accepted / rejected:** W14 ruled as exact same numbers in this slice only; 007a and 007b change them. W12-W13 (console warnings; which choice tests) still wait for the user, so the verify round waits too.

## Run 104: spec 007a-0 v4, and verify round 1 (2026-12-07)
- **Goal:** rule the last two-way lines, then run the first blind verify of 007a-0.
- **Prompt / spec:** the user agreed with the recommended W12 (only uncaught errors count) and W13 (tests cover every case the spec names). Verify prompt: `MODE=verify PRODUCT=agentic-course-project FEATURE=007a-0-spirit-warrior` on spec v4, in a fresh tester session, with the old-check, INCOMPLETE and browser-guardrail lines.
- **Produced:** spec 007a-0 v4. Verify run 1 on e379fa4: PASS-PENDING-RULINGS, 0 FAIL. Feature checks all PASS except C4, C5-real-esc and D4, which are INCOMPLETE because headless Chromium has no real fullscreen or tab (reading 7). Old checks: PASS 101, FAIL 0; 13 old checks got no result because the frozen script resizes the window after the capture click and the browser refuses to resize a fullscreen window. The tester also noted that Ctrl+A selects the page's text while the keyboard is locked.
- **Accepted / rejected:** the 3 INCOMPLETE checks, the 13 old checks and the Ctrl+A note go to the user on one question page (old-check report outside the repo). The report is copied to `docs/evidence/` once the rulings make it a PASS.

## Run 105: rulings after verify run 1, and the Ctrl+A fix (2026-12-07)
- **Goal:** act on the user's rulings on verify run 1 (PASS-PENDING-RULINGS).
- **Prompt / spec:** the user's answers: C4, C5-real-esc, D4 pass (checked by hand in Chrome); the 13 old checks with no result are a frozen script out of date (leave fullscreen before the resize); Ctrl+A must do nothing in the browser while the mouse is captured.
- **Produced:** spec 007a-0 v5 (rulings 13 and 14). Fix test-first: `KeyboardInput` blocks the browser's own action for Ctrl or Cmd plus a key while the mouse is captured; 3 new tests, one failed before the fix. 359/359 tests, build OK, `init.ps1` smoke test OK (the first try failed in `npm ci` with EPERM while a dev server for the hand check held `node_modules`; passed once it stopped).
- **Accepted / rejected:** the frozen old-check script is updated by the tester, outside this repo. A short re-check of the Ctrl checks follows in a fresh tester session.

## Run 106: re-check run 2 of 007a-0 is PASS (2026-12-07)
- **Goal:** close verify run 1 after the user's rulings and the Ctrl+A fix.
- **Prompt / spec:** short re-check on b8609de, spec 007a-0 v5: the Ctrl checks under ruling 13, D3, D5, E1-E6, F1, and the 13 old checks after the tester updated its frozen script's resize step per the user's ruling.
- **Produced:** verdict PASS: 0 FAIL, 0 INCOMPLETE left. Old checks: PASS 106, FAIL 0. Reports copied to `docs/evidence/007a-0-spirit-warrior-1.md` and `-2.md`.
- **Accepted / rejected:** accepted. One flaky result is noted, not hidden: E4 (no Keyboard Lock API) once moved the Character 0 m on W while 3 scripts ran at once, then passed twice, the second time alone. Next: a PR, after the user's OK to push.

## Run 107: spec 007a v1, Spirit Warrior's combo, knock-away and higher jump (2026-12-07)
- **Goal:** the second slice of 007: Spirit Warrior's own moves, per the 007 moveset design (sections 4.2, 4.3, 4.6 item 2).
- **Prompt / spec:** builder session on the merged 007a-0 (`origin/main` 0f1620f); the write-spec skill. A read-only subagent mapped today's punch, slash, Enemy bodies and jump code first.
- **Produced:** `docs/specs/007a-spirit-warrior-moves.md` v1 (3 behaviours, 9 criteria, 12 readings, all numbers Tuning) and its `feature_list.json` entry. Decided alone: new F3 lines go after every existing line; the Character options default to the Test Character's numbers so the old tests stay untouched; the Stage wall gets an invisible solid extension, since two 4 m jumps from the 13 m Test Course finish reach above the 20 m wall.
- **Accepted / rejected:** waiting for the user's OK on a question page, with two design questions: how the knock-away finisher differs from a lone knock-away, and how far the Brute is pushed.

## Run 108: spec 007a v2, the user's OK and two rulings (2026-12-07)
- **Goal:** settle spec 007a before write-checks and the build.
- **Prompt / spec:** question page with 3 cards on spec 007a v1.
- **Produced:** the user approved the spec as is; the finisher pushes about twice as far and hits harder (20 damage), as recommended; the Brute is pushed the same distance as the Ninja (not the recommended half). Spec 007a v2 holds both rulings.
- **Accepted / rejected:** accepted. Next: tester write-checks on v2 in a fresh session, and the build on `feat/007a-spirit-warrior-moves` meanwhile.

## Run 109: tester write-checks for 007a (2026-12-07)
- **Goal:** the blind tester writes its checks for spec 007a v2 while the build runs.
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007a-spirit-warrior-moves`, spec v2, in a fresh tester session.
- **Produced:** the tester's check files (hidden from the builder), status PENDING, and a wording report with 13 two-way lines (W1-W13): reach, combo count after blow 5, held button, buffered click, right click at nothing, "several metres", finisher ratio, Brute = Ninja distance, Test jump tolerance, "about 1 m", landing on a box, when `knocked` turns `no`, which high places.
- **Accepted / rejected:** all 13 go to the user on one question page (5 cards); the recommended reading in each is what the build already does. The verify round waits for the rulings.

## Run 110: build 007a on `feat/007a-spirit-warrior-moves`, with a subagent for the Enemy push (2026-12-07)
- **Goal:** build behaviours 1-3 test-first.
- **Prompt / spec:** spec 007a v2. The builder wrote the jump, the combo logic and the Combat wiring; an Opus subagent wrote the knock-away push in the Brute's and the Ninja's bodies (`src/sim/enemies/knock.ts`, `knock(direction, distance)` and `knocked`), with its own tests, to a fixed API.
- **Produced:** per-Character jump height (`SimulationOptions.jumpHeight`, 4 m for Spirit Warrior); the combo and knock-away as plain logic (`spiritMoves.ts`, 13 tests); Combat's `moves` option, `comboCount` and `BruteView.knocked` (7 integration tests); the F3 lines `combo: N`, `Brute knocked`, `Ninja knocked` at the very end (4 tests); simple poses (blows alternate arms, both arms for the knock-away). Decided alone: the Stage edge is a clamp on the Character's move (`keepInsideStage`) instead of a taller wall, because a taller wall would change the camera and aim rays for the Test Character; a new test showed the old wall let Spirit Warrior out (86 m from the centre) before the fix.
- **Accepted / rejected:** accepted after the builder read the subagent's code and the self-check passed (407 tests, build, init.ps1 smoke test). Verify round 1 (run 112) found no FAIL in the 007a checks.

## Run 111: spec 007a v3 with the wording rulings (2026-12-07)
- **Goal:** settle the tester's 13 two-way lines before the first verify round.
- **Prompt / spec:** question page with 5 cards (W1-W13) on spec 007a v2.
- **Produced:** the user chose the recommended reading on all 5 cards, which is what the build already does, so no code changes. Spec 007a v3 holds the rulings, and its reading 12 now names the edge limit (run 110) instead of the taller wall.
- **Accepted / rejected:** accepted. Next: a full verify round in a fresh tester session.

## Run 112: verify round 1 of 007a (2026-12-07)
- **Goal:** the first full blind verify of 007a on the final code.
- **Prompt / spec:** `MODE=verify PRODUCT=agentic-course-project FEATURE=007a-spirit-warrior-moves`, spec v3, commit 1a9b591, in a fresh tester session (Opus, low effort), with the old-check, INCOMPLETE and browser-guardrail lines.
- **Produced:** verdict FAIL (tester report `007a-spirit-warrior-moves-1.md`, on 55fee32 = 1a9b591 plus a log commit). No 007a check failed; every check with a verdict passed, including the combo, the knock-away push and finisher on the Brute, the higher jump and the edge limit. 16 checks are INCOMPLETE because the tester's kit could not set the scene: the whole Ninja side (it never stood calm at arm's length), the Brute-vs-Ninja push (W7), the 13 m platform, pinned, the Brute's head, and a few more. The FAIL is one old check, 004-36 (spawns paused, a Test Character standing next to the Brute: no Run over within 40 s), in both runs, last passed on b8609de. Four other old checks failed once each and passed in the other run (003-10, 003-12, 003-21, 004-45).
- **Accepted / rejected:** accepted as the round's result. Next: the old-check report for 004-36, then the user's rulings on it and on the INCOMPLETE checks.

## Run 113: the user's rulings after verify round 1 of 007a (2026-12-08)
- **Goal:** settle the round 1 FAIL and the INCOMPLETE checks.
- **Prompt / spec:** question page with 5 cards; the old-check report on 004-36; spec 007a v3.
- **Produced:** the user played the game by hand and saw a Brute spawn behind a Pillar and never attack. The code explains it: the Brute walks head-on and never round anything (spec 005), gives up after about 4 s, and comes again only when the Character moves more than 3 m, so a Character who stands still is never reached. The spawn rule (spec 004 item 17) does not ask for a clear path. Rulings: old check 004-36 is **script outdated**: the tester's frozen script must make sure the Brute can reach the Character (for example by moving it when the Brute gives up); no game change. The Ninja-side checks and the Brute checks run only in part are **delayed** until the tester has cheats to set those scenes; spec 007a v4 lists them. The four flaky old checks (card 2) and the scenes never reached (card 5) are still open.
- **Accepted / rejected:** accepted. Next: the user's answer on cards 2 and 5, a plan for the tester's cheats, then a short re-check that includes the updated 004-36.
- **Later the same run (the user's further rulings):** the four old checks that failed in one run only (003-10, 003-12, 003-21, 004-45) are **flaky script**: the tester makes them steadier, no game change. The scenes never reached (13 m platform, the Brute's head, pinned, finisher into a wall, the sky and ground screenshots) are **delayed** like the Ninja side; spec 007a v4 lists them too. The tester's cheats will be **debug hooks** behind `?debug=1`, called from the tester's browser script (chosen over cheat keys), built as their own slice after 007a's short re-check.

## Run 114: short re-check 2 of 007a (2026-12-08)
- **Goal:** close round 1 with the user's rulings (run 113).
- **Prompt / spec:** `MODE=verify` short re-check on deb862f, spec v4, in a fresh tester session (Opus, low effort): update and rerun old check 004-36 (script outdated), steady and rerun the four flaky old checks, list the delayed checks as DELAYED, plus install, tests, build and smoke.
- **Produced:** verdict FAIL, status PENDING (tester report `007a-spirit-warrior-moves-2.md`, on 66e11dd, no `src/` change since 55fee32). Install, 407 unit tests, build and smoke pass. With the updated script, 004-36, 003-10, 003-12 and 003-21 pass. 004-45 still failed once in two runs. New: seven old 004 checks from one long fight (004-11, 004-16, 004-17, 004-18, 004-24, 004-25, 004-38) failed in both runs. In that fight the Brute only chased, jumped and left (`leaving`), never struck, so health stayed 100. That is the same cause as the 004-36 ruling: the Brute gives up behind a Pillar. The tester gave two readings (script outdated, or the game changed) and picked neither. The delayed checks were listed and not run.
- **Accepted / rejected:** accepted as the result. Next: the user rules on the seven fight checks; a playable 007a build runs on port 4300 for the user to try.
- **The user's ruling on run 114 (2026-12-08, sent from the user's advisor session):** the seven old 004 fight checks (004-11, 004-16, 004-17, 004-18, 004-24, 004-25, 004-38) are **script outdated**, like 004-36. The user played the 007a build and said: "I played it, the Brute kills me in the open". The tester's frozen fight script must make sure the Brute can reach the Character (a Brute that gives up behind a Pillar comes back only after the Character moves more than 3 m). No game change. Next: a full verify round (round 2), because round 1's FAIL left a full run owed.

## Run 115: verify round 2 of 007a (2026-12-08)
- **Goal:** the full blind verify on the final code, with the frozen old-check script updated per the rulings in runs 113 and 114.
- **Prompt / spec:** `MODE=verify` full round on e782e6c plus this log commit, spec v4, in a fresh tester session (Opus, low effort): update the 004 fight script so the Brute can reach the Character, make 004-45 steadier, run every non-delayed 007a check and the full old-check script, and list the delayed checks as DELAYED.
- **Produced:** report `007a-spirit-warrior-moves-3.md` on 860a3ac, verdict PASS-PENDING-RULINGS. Every counted 007a check passes. Install, 407/407 tests, build and smoke pass in a fresh clone. The updated 004 fight checks, 004-36 and 004-45 pass with the walk never needed. Old checks: PASS 109, FAIL 0 after the re-run. INCOMPLETE: the five unit-test count lines (001-27, 002-23, 003-33, 004-40, 005-H1), because one test (`tests/double-jump.test.ts`, "never hangs on the side of a box below its top") timed out at 5 s once and passed 407/407 in four other runs.
- **Accepted / rejected:** accepted. The five INCOMPLETE lines go to the user for a pass or fail ruling.
- **New requests from the user while round 2 runs (2026-12-08):** after playing 007a, the user asked for hit stun on Spirit Warrior's combo blows, with blow 5 ending the chain with a small knockback, and for movement keys to work while Ctrl is held (today a key pressed with Ctrl down is dropped, which reverses 007a-0 reading 7). The user approved both draft specs, 007a-2 (hit stun) and 007a-3 (moving while Ctrl is held), to be built as their own slices after 007a. The specs are committed on their branch when the build starts. The user also approved a rule for 007b, sent to the 007b builder: while Ctrl is held, only an input with a super in its slot changes.
- **007b draft frozen (the user, 2026-12-08):** "Freeze the draft no session should talk to it". No session messages the 007b draft builder or commits on its branch. The menu look and the Ctrl rule had already reached it as 6 local, unpushed commits; they stay as they are. New design decisions go into the main specs (007a-2, 007a-3, and 007b when its turn comes).
- **Ruling on run 115 (the user, 2026-12-08):** the five INCOMPLETE unit-test count lines pass (a flaky one-time timeout). Written into spec 007a v5. A short re-check of those lines sets the final status; no file under `src/` changed since 860a3ac.

## Run 116: short re-check 3 of 007a (2026-12-08)
- **Goal:** set the final status of 007a after the user's ruling on the five unit-test count lines.
- **Prompt / spec:** `MODE=verify` short re-check on 4c3ef9a plus this log commit, spec v5, in a fresh tester session (Opus, low effort): only the five unit-test count lines (001-27, 002-23, 003-33, 004-40, 005-H1) as ruled, plus install, tests, build and smoke.
- **Produced:** report `007a-spirit-warrior-moves-4.md` on 9a033f6, verdict PASS. Install, 407/407 tests with no timeout, build and smoke passed in a fresh clone; the five ruled unit-test lines pass; no file under `src/` changed since the full run on 860a3ac.
- **Accepted / rejected:** accepted. 007a is PASS. Reports 3 (the full round) and 4 (this re-check) are copied into `docs/evidence/`.
- **PR (the user approved the push, 2026-12-08):** branch pushed and PR #8 opened against `main`, body from the `pr-evidence` template. Not merged.


## Run 117: tester write-checks for 007a-2 (2026-12-08)
- **Goal:** the blind tester writes its checks for spec 007a-2 v1 (hit stun) while the build runs.
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007a-2-hit-stun`, spec v1 (approved by the user as a draft on 2026-12-08, committed in a141830), in a fresh tester session (Opus), with the wording-file line.
- **Status (amended later the same day):** not started yet. This builder session could not open a session in the tester's folder, so it handed the prompt to the parent builder session; the parent session or the user starts the tester.

## Run 118: build 007a-2 on `feat/007a-2-hit-stun` (2026-12-08)
- **Goal:** build spec 007a-2 v1 (hit stun) while the tester writes its checks (Run 117).
- **Prompt / spec:** spec 007a-2 v1 (committed in a141830). **Setup note:** the build runs in its own worktree on `feat/007a-2-hit-stun` (branched from `origin/main` at 56bf243, with the 007a PR log line cherry-picked). In the main checkout `npm ci` could not replace `node_modules` while two Vite servers held a native module open, so the build uses a separate install; init.ps1 passed there (407 tests, build, smoke).
- **Produced:** commits b684374, e7f0868 and 650cf81. **Builder decisions while building (cheap to undo, not visible to the player):** a blow on an Enemy that is being pushed by a knock-away is ignored (the push wins, reading 5); a knock-away clears any stun. A stunned Brute's leap stops in the air and it falls straight down; that fall is no landing of its own, so it makes no shockwave. The Ninja's plan keeps running while it is stunned but it cannot act (like a knocked Ninja), so it picks up where it was. The flinch is a small lean back with the arms out, plus the existing hit flash.
- **Accepted / rejected:** accepted on the build self-check: new tests failed before the code; then 428/428 tests, build and init.ps1's smoke test pass in the worktree. A headless screenshot (fake pointer lock, muted, own port) shows a stunned Brute flinching with F3 Brute stunned: yes, and `no` again 1.2 s after the last blow: docs/evidence/007a-2-builder-flinch.png.

## Run 119: the reading 6 fix for 007a-2 (2026-12-08)
- **Goal:** stop a finisher one step after blow 5 from hitting (reading 6).
- **Prompt / spec:** spec 007a-2 v1, reading 6; a new test (814582e).
- **Produced:** the new test showed a finisher one step after blow 5 still hit, because blow 5's push takes 0.4 s. Fix (814582e test, 8602b83 code): an Enemy still flying from blow 5's push is out of Spirit Warrior's reach until it stands again; the 007a knock-away is unchanged.
- **Accepted / rejected:** accepted: init.ps1 passes again (429/429 tests, build, smoke).

## Run 120: wording rulings and spec 007a-2 v2 (2026-12-08)
- **Goal:** settle the tester's 14 two-way lines (W1-W14) for 007a-2.
- **Prompt / spec:** a question page with W1-W14.
- **Produced:** the user's rulings, written into spec 007a-2 v2 as readings 7-20. The user picked differently from the builder's suggestion on W3 (a moment of `stunned: yes` at blow 5 is allowed) and W7 (any distance beyond punch reach). The user also noted that the F3 panel is for the tester, not the player; the player gets a different display later.
- **Accepted / rejected:** accepted. Both W3 and W7 already hold in the build, so no code changes.

## Run 121: verify round 1 of 007a-2 and the rulings (2026-12-08)
- **Goal:** the tester's first verify round of 007a-2.
- **Prompt / spec:** verify round 1 by the tester on commit c63b909.
- **Produced:** PASS-PENDING-RULINGS; no FAIL, 429/429 tests, old checks 114 PASS, 4 INCOMPLETE items (I1-I4).
- **Accepted / rejected:** the user ruled on I1-I4 on a question page the same day: I1 Pass (the lunge hit lands before the stun; `throwing` is the plan only), I2 Pass (the lunge's slide back is 007a behaviour; the re-check steps in to chain on a Ninja), I3 Pass (on the wall and hook tests), I4 Retry (a blow that misses, stepping in after blow 5 and the Test Character at arm's length are re-tried in the game). Written into spec v3 as readings 21-24. No code change. Next: a short re-check of the I2 and I4 checks.

## Run 122: short re-check 2 of 007a-2 (2026-12-08)
- **Goal:** re-check the I2 and I4 checks after the rulings in Run 121.
- **Prompt / spec:** short re-check by the tester on commit 39544ae, in a fresh session the user started.
- **Produced:** PASS-PENDING-RULINGS; no FAIL, 429/429 tests, build and smoke pass, `src/` unchanged since the full run on c63b909, so no full run is owed. The Ninja chain checks (stepping back in after the lunge slide), S1-miss-brute and G7d pass. Two INCOMPLETE items, both misses in the tester's kit: I5 (S3-ninja held the stun, but blows 2-3 went out about 180 ms apart, faster than reading 19's pace) and I6 (S5e-brute's one try met a leaping Brute; S5e passed on the Ninja).
- **Accepted / rejected:** I5 and I6 sent to the user on a question page with 007a-3's wording questions.

## Run 123: the user's rulings on short re-check 2 of 007a-2 (2026-12-08)
- **Goal:** settle I5 and I6 from short re-check 2 (Run 122).
- **Prompt / spec:** the question page shared with 007a-3's wording questions.
- **Produced:** I5 Pass (a Ninja chain clicked faster than the pace still held the stun; the longest gaps were at the pace) and I6 Pass (stepping in after blow 5 passed on the Ninja through the same code; the one Brute try met a leap). Written into spec v4 as readings 25-26.
- **Accepted / rejected:** accepted. No code change. Next: a short re-check of the ruled checks (S3-ninja, S5e-brute) to set the final status.

## Run 124: short re-check 3 of 007a-2, PASS (2026-12-08)
- **Goal:** set the final status of 007a-2 after the rulings in Run 123.
- **Prompt / spec:** short re-check of S3-ninja and S5e-brute under readings 25 and 26, by the tester on commit b60cc07, in a fresh session the advisor session started.
- **Produced:** PASS. S3-ninja and S5e-brute pass under readings 25 and 26; 429/429 tests, build and smoke pass; `src/` unchanged since the full run on c63b909.
- **Accepted / rejected:** accepted. **007a-2 is PASS.** Reports 1 (the full round), 2 and 3 (the short re-checks) are copied into `docs/evidence/`, with the one local folder path in reports 1 and 2 replaced by `<local worktree>`.

## Run 125: 007a-2 pull request (2026-12-08)
- **Goal:** open the PR for 007a-2 after the tester's PASS (short re-check 3).
- **Prompt / spec:** the pr-evidence skill for the body; evidence in `docs/evidence/007a-2-hit-stun-1.md` to `-3.md`.
- **Produced:** branch `feat/007a-2-hit-stun` pushed with the user's OK, and PR #9 to `main`.
- **Accepted / rejected:** not merged: merging is the user's call.

## Run 126: 007a-3 spec v1 (2026-12-08)
- **Goal:** let the Character move while Ctrl is held (the user's report after playing 007a: Ctrl then W froze Spirit Warrior in place).
- **Spec:** `docs/specs/007a-3-ctrl-moves.md` v1, approved by the user on 2026-12-08 (relayed by the advisor session). It replaces 007a-0 reading 7 (W8, W9); ruling 13 stays.
- **Branch:** `feat/007a-3-ctrl-moves` from `origin/main`, built alongside 007a-2 (no overlap: 007a-2 changes enemy stun, 007a-3 changes key handling).
- **Next:** tester write-checks, then build test-first.

## Run 127: 007a-3 build (2026-12-08)
- **Goal:** spec 007a-3 v1, movement keys work while Ctrl is held.
- **Produced:** `KeyboardInput` no longer drops W, A, S, D, Space or Shift when Ctrl (or Cmd) is down; while the mouse is captured, Ctrl shortcuts are still blocked in the browser, now with one `preventDefault` per key press. Test-first: the two unit tests that asserted 007a-0 reading 7 (Ctrl+key does not move) are replaced by six tests for criteria 1-4, because the approved 007a-3 spec replaces that reading.
- **Decided alone:** Cmd is treated like Ctrl (cheap to undo; no Mac player in scope). The smoke test ran by hand on a free port, because `init.ps1` uses port 4173, which other sessions may hold.
- **Self-check:** 411/411 tests, build, and the smoke test (HTTP 200, canvas and frame-rate readout) passed.

## Run 128: 007a-3 tester write-checks (2026-12-08)
- **Goal:** the blind tester writes its checks for spec 007a-3 v1.
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007a-3-ctrl-moves`, spec v1 (d98a994), in a fresh tester session (Opus) started by the advisor session, with the wording-file line and the guardrails.
- **Produced:** 68 checks, status PENDING, and a wording file with 10 two-way lines (W1-W10). Sent to the user on a question page; the builder's picks match what the code does.

## Run 129: 007a-3 wording rulings and spec v2 (2026-12-08)
- **Rulings (the user, on a question page):** W1-W4 and W6-W10 as the builder suggested. W5: the user ruled that Ctrl+Space is kept for a super attack slot (007b), so Space no longer jumps while Ctrl is held. W7: a test for a rule that no longer exists is irrelevant and is removed (the builder had replaced the two 007a-0 reading 7 tests). Written into spec v2 (2fc01ac) as readings 4-13; behaviour 1, criterion 2 and reading 1 changed for Ctrl+Space; the feature_list steps follow.
- **Build (test first):** the criterion 2 test now expects no jump on Ctrl+Space and a dash on Ctrl+Shift; a new test keeps the jump for a Space pressed before Ctrl. It failed before the code change, then passed.
- **Self-check:** 412/412 tests, build, and the smoke test by hand on a free port (HTTP 200, canvas and frame-rate readout).
- **Next:** criterion 2 changed after the checks were written, so the tester updates its checks for spec v2 (write-checks), then the first full verify round.

## Run 130: 007a-3 tester write-checks update for spec v2 (2026-12-08)
- **Goal:** the blind tester updates its checks for spec v2 (the W1-W10 rulings and the Ctrl+Space change).
- **Prompt / spec:** `MODE=write-checks` for spec v2 (2fc01ac), in a fresh tester session (Opus) started by the advisor session, with the guardrails.
- **Produced:** 81 checks, status PENDING, a clean kit dry run, and 3 new two-way lines (W11-W13: Ctrl + left click today, letting go of Ctrl while Space is held, and the slow-down to a stop). Sent to the user on a question page; verify round 1 waits for the rulings.

## Run 131: 007a-3 wording rulings W11-W13 and spec v3 (2026-12-08)
- **Rulings (the user, on a question page):** W11: Ctrl + left click is kept for 007b, like Ctrl+Space, so it does not punch today (the builder had suggested a normal punch). W12: a Space pressed while Ctrl is held is the super attack slot; releasing Ctrl while Space is still down does not turn it into a jump. W13: "the same in every way" also covers the slow-down to a stop. Written into spec v3 (0be4084) as readings 14-16; behaviour 1, criterion 2, readings 1 and 6 and the feature_list steps changed for Ctrl + left click.
- **Decided alone:** Ctrl + right click was not ruled and still slashes (reading 14), as today; Cmd + left click is treated like Ctrl + left click, as for Space.
- **Build (test first, 95e5bc0):** new `tests/combat-controls.test.ts` (Ctrl + left click gives no punch, plain left click punches, Ctrl + right click slashes, Ctrl+Delete erases); the Ctrl + left click test failed before the code change, then passed. A keyboard test for reading 15 passed with no code change.
- **Self-check:** 417/417 tests, build, and the smoke test by hand on a free port (HTTP 200).
- **Next:** criterion 2 changed after the checks were written, so the tester updates its checks for spec v3 (write-checks), then the first full verify round.

## Run 132: 007a-3 spec v4, the user's corrections (2026-12-08)
- **Corrections (the user, in chat):** right click is **Spirit Warrior**'s knock-away punch, not a slash; v3 reading 14 called it a slash and is fixed (f21b5b6). Cmd (the Mac Command key) counts as Ctrl, as the builder had decided alone in v1; now written into reading 13.
- **Code:** none needed; the code already did both. 417/417 tests stand.

## Run 133: 007a-3 wording rulings W14-W15 and spec v5 (2026-12-09)
- **Context:** the tester's write-checks update for spec v4 (a fresh Opus session started by the advisor session) ended with a clean dry run and 2 new two-way lines.
- **Rulings (the user, on a question page):** W14: Ctrl counts at the moment the mouse button goes down, as for Space. W15: Ctrl + left click while the mouse is free captures the mouse, with no punch. Both as the builder suggested; written into spec v5 as readings 17-18.
- **Code:** none needed; the code already does both. 417/417 tests stand.
- **Decided alone:** no new write-checks round. The rulings pick one of the two readings the tester itself wrote and change no criterion, so the verify prompt names readings 17-18 instead.

## Run 134: 007a-3 verify round 1 and the rulings (2026-12-09)
- **Prompt / spec:** `MODE=verify` for spec v5 (07b98a7), in a fresh tester session (Opus, effort low) started by the advisor session, with the old-check line and the guardrails.
- **Produced:** PASS-PENDING-RULINGS: 0 FAIL, the 114 old-check lines pass, 6 INCOMPLETE (Ctrl+W needs a real browser; the Ctrl dash is 3% from the plain dash, below the kit's resolution; 1 counted Cmd + left click try; the reading-17 click order cannot be seen on the Test Character).
- **Builder:** added unit tests for Cmd + left click and for both click orders of reading 17 (15414b2, tests only; 419/419).
- **Rulings (the user, on a question page):** all 6 Pass; written into spec v6 as readings 19-22.
- **Next:** a short re-check of the 6 ruled checks, plus install, tests, build and smoke.

## Run 135: 007a-3 short re-check 2, PASS (2026-12-09)
- **Prompt / spec:** short re-check of the 6 ruled lines (readings 19-22) plus install, tests, build and smoke, on 3902f03 (spec v6), in a fresh tester session (Opus, effort low) started by the advisor session.
- **Produced:** PASS (status run 2). `src/` unchanged since the full round at 07b98a7. Reports 1-2 copied into `docs/evidence/007a-3-ctrl-moves-1.md` and `-2.md`, with local paths replaced.

## Run 136: 007a-3 pull request (2026-12-09)
- **Goal:** open the PR for 007a-3 after the tester's PASS (short re-check 2, evidence in `docs/evidence/007a-3-ctrl-moves-1.md` and `-2.md`).
- **Produced:** branch `feat/007a-3-ctrl-moves` pushed with the user's OK, and PR #10 to `main`, body written with the pr-evidence skill. Not merged: merging is the user's call.

## Run 137: 007a-3 merge main after PR #9 (2026-12-09)
- **Goal:** bring PR #10 up to date after the user merged PR #9 (007a-2 hit stun) into `main`. Asked by the advisor session for the user.
- **Produced:** merged `origin/main` (c4752c5) into `feat/007a-3-ctrl-moves`, no rebase. Two conflicts, docs only: `docs/log.md` (both sets of entries kept, 007a-2 first) and `feature_list.json` (both entries kept; the JSON parses). No conflict under `src/` or `tests/`.
- **Self-check on the combined code, hit stun and Ctrl moves together for the first time:** 441/441 tests, build, and the smoke test by hand on a free port (page and game bundle HTTP 200).

## Run 138: tidy the course log (2026-12-09)
- **Goal:** fix 4 of the 007 workflow review, approved by the user: give every entry after Run 117 a run number again, split Run 117 into its own runs, and fix two broken lines.
- **Prompt / spec:** the task from the user's advisor session (fix 4); branch `docs/log-tidy` from `origin/main` (caf90ac), docs only.
- **Produced:** Run 117 keeps the 007a-2 write-checks and its Status bullet, which now starts its own line. Its later bullets are Runs 118-124 (the build, the reading 6 fix, the wording rulings, verify round 1 with its rulings, short re-check 2, the rulings on it, short re-check 3), and the 007a-2 PR is Run 125; Runs 118-125 each have Goal, Prompt / spec, Produced and Accepted / rejected. The setup note moved into the build run it describes. The self-check line is joined again: `no` again 1.2 s after the last blow. The twelve 007a-3 entries are Runs 126-137, in file order.
- **Accepted / rejected:** accepted after a scripted check of the old block against the new one: no hash, count, check ID, spec version, date or number was dropped, and no word was dropped beyond the broken `o` and one "them" now written as "I1-I4". The new numbers are only run numbers and facts repeated from the same entry. No file outside `docs/log.md` cites the renumbered entries.

## Run 139: spec 007a-4 v1, debug hooks to set up a scene (2026-12-09)
- **Goal:** the "cheats" slice the user ruled in Run 113: debug hooks behind `?debug=1`, called from the tester's browser script, so the tester can set the scenes spec 007a v4 delayed, shaped so 007b's supers can add their own set-up hooks.
- **Prompt / spec:** the task from the user's advisor session; the `write-spec` skill; spec 007a v5 "Delayed checks"; the 007b draft spec, read only, for what its supers will need.
- **Produced:** `docs/specs/007a-4-debug-hooks.md` v1 (3 behaviours: hooks only with `?debug=1`; place the Character and aim; place an Enemy and hold it calm) and its `feature_list.json` entry. The delayed scenes need more than 3 behaviours, so a second slice, 007a-5 (force the Ninja's wall-run, grapple or hiding, and the Brute's pin), comes after it; 007a's delayed checks are re-run after both.
- **Decided alone (cheap to undo, not seen by the player):** the branch `feat/007a-4-debug-hooks` starts from `docs/log-tidy` (Run 138), not from `origin/main`, so this entry follows the renumbered log; if `docs/log-tidy` changes before it is merged, this branch is rebuilt on it before any push.
- **Accepted / rejected:** waiting for the user's OK on a question page, with one question on how the hooks work with 007b. No write-checks and no build before the OK.

## Run 140: the user's OK on spec 007a-4, and spec v2 (2026-12-09)
- **Goal:** settle spec 007a-4 v1 and how its hooks work with 007b (write-spec step 4b).
- **Prompt / spec:** question page with 2 cards; spec 007a-4 v1.
- **Produced:** the user's answers: the spec is OK as written, build 007a-4 first and then 007a-5; for 007b, 007b adds its own hook that sets ki, the supers' targets use `placeEnemy` and `holdEnemy`, and the supers fire only from real key presses. The user's note for 007b: in play, ki is charged with the C key. Spec v2 writes the ruling into reading 8, plus wording fixes found while waiting (cheap to undo, no behaviour change): the F3 panel's last three lines named in order (reading 6), "in front" is the camera's flat forward direction that the punch aims along (reading 9), the finish platform reads about 7.2 body lengths in F3, and the full `Brute held: no` / `Ninja held: no` lines.
- **Decided alone:** `docs/log-tidy`'s Run 125 fix (f899d12) is merged into this branch rather than rebased, so no commit is rewritten.
- **Accepted / rejected:** accepted. Next: tester write-checks for spec v2, and the build test-first while it runs.

## Run 141: tester write-checks for 007a-4 (2026-12-09)
- **Goal:** the blind tester writes its checks for spec 007a-4 v2 (debug hooks).
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007a-4-debug-hooks`, spec v2 (69a16f0), in a fresh tester session (Opus) started by this builder session, with the wording-file line and the guardrails.
- **Produced:** the checks, kept in the tester's own folder, and a wording file with 16 spec lines that can be read two ways (W1 to W16). Status: PENDING, run 0, "checks written against spec v2".
- **Accepted / rejected:** accepted. The 16 wording lines go to the user before the first verify round (Run 144).

## Run 142: build 007a-4, debug hooks (2026-12-09)
- **Goal:** build spec 007a-4 v2: `window.debugHooks` with `placeCharacter`, `aim`, `placeEnemy` and `holdEnemy`, only with `?debug=1`, and the three F3 debug lines.
- **Prompt / spec:** the build task from the advisor session (loop step 4 onward); spec 007a-4 v2 (69a16f0); test-first for the logic, as plain modules under `src/sim/` with vitest tests; thin browser wiring in `main.ts`.
- **Produced:** `src/sim/debugHooks.ts` and `src/sim/debugPlacement.ts` (the hooks, their argument checks and the spots), `place` on the simulation, `hold` on the Brute and the Ninja, the Combat wiring, and the `main.ts` wiring with the three F3 lines. Tests first: `tests/debug-hooks-logic.test.ts` and `tests/debug-hooks.test.ts`, with a real simulation and Combat. `scripts/check-007a4-hooks.py` is a headless page check with fake pointer lock and muted audio.
- **Builder decisions (cheap to undo, not seen in play):**
  - A spot past the wall's inner face, less the body's radius, answers ok: false; no clamp.
  - A height below a top surface stands on that top.
  - A distance that is negative or too small for the two bodies means point blank.
  - A hold belongs to the current Enemy; a freshly placed Enemy is not held.
  - `holdEnemy` on an absent Enemy answers ok: false.
  - Holding the Brute ends any pin, quietly.
  - Near a box corner, the round body's distance to the corner decides whether it stands on the box.
  - Before the game loads, every hook answers "the game is still loading".
  - The camera pitch limits moved to `src/sim/camera.ts`, so the sim and the rig share them.
- **Accepted / rejected:** accepted. `npm test` 474 of 474 pass (53 files), `npm run build` passes, init.ps1 OK (install, tests, build, smoke test). The headless check passes 12 of 12; its first run was 11 of 12 because the script expected exactly `7.22` body lengths on the finish platform. It now accepts about 7.2, as the spec says. The game was not changed for this. Waiting on the tester's verify round.

## Run 143: push the log tidy and open PR #11 (2026-12-09)
- **Goal:** publish the course-log tidy on branch `docs/log-tidy` (084cdc7, f899d12) for review.
- **Prompt / spec:** the user approved the push of `docs/log-tidy` on 2026-12-09; the PR body was written with the pr-evidence skill.
- **Produced:** PR #11, "docs: tidy the course log", open against `main`: https://github.com/elaiwolf11-hub/agentic-course-project/pull/11. It has no CI checks and is mergeable.
- **Accepted / rejected:** opened, not merged. Merging is the user's call.

## Run 144: 007a-4 wording questions, and fresh hook answers (2026-12-09)
- **Goal:** bring the tester's 16 two-way spec lines to the user before verify, and fix one thing found while comparing them with the build.
- **Prompt / spec:** the tester's wording file for 007a-4 (Run 141); the question-page skill.
- **Produced:**
  - A question page with 16 cards, each preselected to what the build does today:
    - W5: refuse a spot where the body would reach into the wall;
    - W8: take any yaw, refuse a pitch outside -90 to 90 and a missing pitch;
    - the other 14: reading A.
  - While comparing, found that every hook returned one shared `{ ok: true }` object, so a caller that changed one answer changed every later one. Test first (ab1c68e), then the fix (c8178f8): each call returns a fresh object.
- **Accepted / rejected:** the fix is accepted. init.ps1 OK: 475 of 475 tests, build, smoke test. The rulings wait on the user. They go into the spec as v3, then a full verify round runs.
- **Ruling (the user, 2026-12-09):** "Yes, all as built". All 16 lines are written into spec v3 (cf24506).

## Run 145: tester verify round 1 for 007a-4 (2026-12-09)
- **Goal:** a full blind verify round on spec 007a-4 v3 and the built hooks.
- **Prompt / spec:** `MODE=verify PRODUCT=agentic-course-project FEATURE=007a-4-debug-hooks`, spec v3 (cf24506), on branch `feat/007a-4-debug-hooks`, in a brand-new tester session (Opus, effort low), with the old-check line, the INCOMPLETE line and the guardrails.
- **Produced:** verdict FAIL on d3dbe69 (report `007a-4-debug-hooks-1.md`).
  - Init passed, and all 16 wording rulings match the build.
  - FAIL, H1-N: a held Ninja's F3 state read `hiding` for the whole hold.
  - INCOMPLETE, 3 rulings needed:
    - A2-SKY: looking straight up shows 27% sky at the camera's own limit;
    - H2-N and H3-N: the free comparison Ninja runs off;
    - E3-ONE: an unclear screenshot.
  - Old checks: 109 PASS and 5 FAIL. All 5 are the unit-test lines of 001 to 005, from one timeout in `tests/double-jump.test.ts` (5 s limit). It timed out in 2 of 4 runs and gave no wrong result.
- **Accepted / rejected:** accepted as a FAIL. The H1-N fix and the questions are in Run 146.

## Run 146: fix H1-N, and ask about round 1 (2026-12-09)
- **Goal:** fix the round-1 FAIL, and bring the INCOMPLETE checks and the old-check failure to the user.
- **Prompt / spec:** the round-1 report; CLAUDE.md "After a tester verdict"; the old-check-report and question-page skills.
- **Produced:**
  - The cause of H1-N: a placed Ninja starts in brain mode `hiding`, and a held Ninja never steps its brain. So F3 read `hiding`, and the figure was drawn in the hiding crouch. A held Brute read `chasing`.
  - Test first (7a5d13f), then the fix (4b69729). Both Enemies show a new state label, `held`, while held, and their figures stand in the plain pose. Builder decision: the label only shows in F3 and the pose.
  - The double-jump timeout:
    - alone, the test takes 0.6 s;
    - in the full suite, 1.8 to 3.0 s, with or without the new 007a-4 test files.
    - So this feature does not slow it; CPU load from parallel test files and other programs does.
  - The report for Gemini and a question page: the 3 INCOMPLETE rulings (my pick: Pass each) and the timeout (my pick: a 15 s limit for that one test, the same check, only with the user's OK).
- **Accepted / rejected:** the fix is accepted: 35 of 35 hook tests pass, and the type check passes. The rulings wait on the user, then a short re-check.
- **Ruling (the user, 2026-12-09, via the hub session):**
  - "The 3 are Pass": A2-SKY, H2-N/H3-N and E3-ONE pass. Written into spec v4 (3697789).
  - "4 = A": the slow double-jump test gets a 15 s limit, with the same check (0fa3b69).
  - init.ps1 OK: 476 of 476 tests, build, smoke test.

## Run 147: tester verify round 2 for 007a-4 (2026-12-09)
- **Goal:** a full blind verify round on spec 007a-4 v4, with the H1-N fix and the longer test limit.
- **Prompt / spec:** `MODE=verify PRODUCT=agentic-course-project FEATURE=007a-4-debug-hooks`, spec v4 (3697789), branch `feat/007a-4-debug-hooks`, a brand-new tester session (Opus, effort low), with the old-check line, the INCOMPLETE line and the guardrails.
  - Builder decision: a full round, not a short re-check. `src/` changed since round 1, so a short re-check could only end PENDING with a full round owed. A short re-check also runs no old checks, which must confirm the timeout fix.
- **Produced:** verdict PASS on 78b8422 (report `007a-4-debug-hooks-2.md`).
  - 0 FAIL and 0 INCOMPLETE.
  - A2-SKY, H2-N and H3-N pass by the v4 Verify rulings.
  - H1-N now reads `held`.
  - Vitest 476 of 476, with no timeouts.
  - Old checks: 114 PASS, 0 FAIL; the round-1 unit-line timeout is gone.
- **Accepted / rejected:** accepted. The report is copied into `docs/evidence/007a-4-debug-hooks-2.md` (4a5a579), without the local repo path. Next: the PR, after the user's OK to push.

## Run 148: the PR for 007a-4 (2026-12-09)
- **Goal:** open a pull request for the debug hooks, now that verify round 2 passed.
- **Prompt / spec:** the user's OK in chat: "Yes, push and open". The PR body follows the pr-evidence template: summary, before and after evidence, and merge danger.
- **Produced:** branch `feat/007a-4-debug-hooks` pushed, and a PR against `main`.
- **Accepted / rejected:** accepted. The user merges; the builder never merges.

## Run 007b-1: one-time exception, spec 007b written and built before the user's OK (2026-12-08)
- **Goal:** the user, asleep, granted a one-time exception on 2026-12-08: write spec 007b and build it overnight without waiting for their spec OK; they review it by playing in the morning and change the spec after. No tester runs tonight. Runs on this branch are numbered 007b-N so they do not clash with the 007a session's run numbers on its own branch.
- **Prompt / spec:** the task from the 007a builder session, with guardrails (new worktree on `feat/007b-ki-and-supers` from `feat/007a-spirit-warrior-moves`, no tester calls, no push or merge, every number Tuning, 2-3 behaviours). Design source: the 007 moveset design, section 4.
- **Produced:** spec `docs/specs/007b-ki-and-supers.md` v1, marked DRAFT, and its `feature_list.json` entry. The design's 007b holds 5 behaviours, so this spec is a first slice of 3 (ki bar and refill, ki blast on Q, super menu and energy wave on Ctrl + left click); the feet blast and the faster walk are left for the next slice. A Sonnet subagent mapped the code paths to hook into (input, Combat, HUD, F3, projectiles; read-only).
- **Accepted / rejected:** accepted as a draft; the user rules on it after playing.

## Run 007b-2: build 007b on `feat/007b-ki-and-supers` (2026-12-08)
- **Goal:** build spec 007b v1 (DRAFT) behaviours 1-3 test-first: ki bar and refill, ki blast on Q, super menu and energy wave on Ctrl + left click.
- **Prompt / spec:** spec 007b v1 (DRAFT, one-time exception, run 007b-1). The builder writes the code itself; pure logic first (`spiritKi.ts`), then the shots, then the Combat, input and HUD wiring.
- **Produced:** pure logic with tests first: `spiritKi.ts` (ki refill, blast and wave costs and cooldowns, F3 lines; 13 tests), `kiShots.ts` (the ball's flight and the beam; 7 tests; the slash's flight is now the shared `flyStraight` in `attacks.ts`, its old tests unchanged and green). Combat wiring (`ki`, `kiBlasts`, events `kiBlastFired`, `kiBlastHitAt`, `wave`; 9 integration tests, including the Test Character unchanged by Q, C and Ctrl). Input: `KiKeys` (Q latch, C held, Ctrl held; 3 tests) and Ctrl clicks latched apart in `CombatControls`. Screen: `KiView` (ki bar under the health bar, the 4-slot super menu, glowing balls, a fading beam). Decided alone: "standing still" is measured as come to a stop (under 0.3 m/s on the ground), so spec v2 says so; the FPS and F3 boxes move down only for Spirit Warrior, so the Test Character's screen is unchanged. Self-check: 439 tests pass (407 before), `npm run build` passes, smoke test on port 4183 (the 007a session may use 4173) finds the canvas, the FPS readout and the ki bar. In the built-in browser (pointer lock faked, game loop driven by a timer because the pane was hidden): the ki bar and the F3 lines show, a wave takes 33 ki, a second one within the cooldown does nothing, and Ctrl shows the super menu. In a second probe with game time slowed down, the beam shows on screen as a glowing rod from the chest toward the crosshair; the ball itself was not caught on screen. In the first probe, the very first Ctrl + left click fired nothing while both Enemies were still active (HP 65); in a clean probe (spawns paused and erased, HP 100, not pinned) the very first Ctrl + left click fired at once. Most likely the first click fell into Run over or a pin, which swallow input by design; not proven.
- **Accepted / rejected:** accepted as a draft build for the user to play. No tester run tonight (one-time exception); write-checks come after the user's OK on the spec.

## Run 007b-3: super menu look v3 (2026-12-08)
- **Goal:** replace the super menu's centered row of text boxes with the look the user approved on 2026-12-08 (relayed from the 007a session with a written design note).
- **Prompt / spec:** spec 007b bumped to v3 first (commit 45f6d21): behaviour 3 places the menu in the bottom-left corner, new reading 11 describes the look, the out-of-scope line no longer says "a plain box".
- **Produced:** `index.html` only: a vertical list of 4 rows above the hint line, each a dark see-through bar with a slanted right end; a round ki-blue-ringed badge at the left end with a mouse (left button lit) for the energy wave and a "space" pill for the feet blast (greyed, "soon"); two faded "Empty" rows with grey rings and empty badges (their keys are not decided, so none is shown). The show-while-Ctrl logic is unchanged. Self-check: `npm run build` passes; `npm test` had one fail on the first run (`double-jump.test.ts`, "never hangs on the side of a box", a physics test this change does not touch), then 3 runs of that file alone and a full rerun passed (439/439): logged as a flaky test under full-suite load. Screenshot in the built-in browser with the menu forced visible: 4 rows, 170 px wide, bottom-left, clear of the hint line.
- **Accepted / rejected:** accepted as part of the 007b draft. Not tester-checked.

## Run 007b-4: Ctrl only changes inputs with a super (2026-12-08)
- **Goal:** apply the rule the user approved on 2026-12-08 (relayed from the 007a session): with Ctrl held, only an input with a super in its slot changes; every other input works as without Ctrl.
- **Prompt / spec:** spec 007b bumped to v4 first (commit e42230f): reading 6 now says Ctrl + left click is the wave, Ctrl + right click the knock-away, Ctrl + Q the ki blast, Ctrl + Space the jump, and W, A, S, D, Shift always work. The movement keys are the 007a builder's fix (007a-3, `keyboardInput.ts`); this branch does not touch that file and gets the fix by merging 007a-3.
- **Produced:** two of my own 007b tests changed to the new rule first, because the spec changed (Ctrl + Q now fires a ki blast; Ctrl + right click now knocks the Brute away), and both failed. Then the code: `kiKeys.ts` no longer drops Q with Ctrl; in `combat.ts` Spirit Warrior treats Ctrl + right click as the knock-away (the `ctrlRight` input stays apart, so a later super can take that slot). Self-check: the two tests pass; `npm run build` passes; the full `npm test` (52 parallel workers) timed out in `double-jump.test.ts` "never hangs on the side of a box" (5 s limit) in 3 of 4 runs today, a test whose code this branch does not touch; with `--maxWorkers=4` all 439 pass. Logged as a slow test under load, not a fail of this change.
- **Accepted / rejected:** accepted as part of the 007b draft. Not tester-checked. Ctrl + Space as a jump waits for 007a-3.

## Run 149: 007b rebuilt on main from the frozen draft, spec v5 (2026-12-09)
- **Goal:** start 007b (ki, ki blast, energy wave, super menu) from the frozen overnight draft, on top of current `main` (11c4926, after 007a-2, 007a-3 and 007a-4).
- **Prompt / spec:** the task from the hub session: start from the draft, rebase it onto `origin/main`, write the spec from the draft as built, get the user's spec OK (with the question on how the new keys meet the next feature), then the usual loop. Spec `docs/specs/007b-ki-and-supers.md`.
- **Produced:** a new branch `feat/007b-ki-supers` from `origin/main`, with the 13 draft commits copied in by cherry-pick (a rebase was refused, and the draft branch `feat/007b-ki-and-supers` stays frozen and untouched). Conflicts settled: `feature_list.json` and this log (both entries kept), `spiritConfig.ts` (both sets of numbers), `combat.ts` (the 007a-2 push list and the ki state side by side), `main.ts` (the ki F3 lines go before the three `?debug=1` lines, so 007a-4 reading 6 still holds; a choice made alone), `combatControls.ts`. Then 4 fixes so the draft agrees with the merged specs, each in its own commit: Ctrl + right click is the plain right click again (it broke a 007a-3 test; two draft-only tests that fed the removed `ctrlRight` input were removed); the **Test Character** no longer punches on Ctrl + left click (007a-3 reading 14 and criterion 5; one draft-only test that expected the punch now expects none); Cmd opens the super menu like Ctrl (007a-3 reading 13); and a new debug hook `setKi` (the user's ruling in 007a-4 reading 8). Spec v5 rewritten from the code as built. Self-check: init.ps1 OK, 511/511 tests, build and smoke pass.
- **Accepted / rejected:** accepted as the build for review. Two draft lines clash with merged 007a-3 (Ctrl + Space jumps until the feet blast exists; the **Test Character** punches on Ctrl + left click); the code keeps 007a-3's behaviour, and both go to the user on the spec-OK page. Next: the user's spec OK, then write-checks.

## Run 150: the user's rulings on spec 007b, v6 (2026-12-09)
- **Goal:** write the user's answers from the 007b spec-OK page into the spec before write-checks.
- **Prompt / spec:** the user's answer, relayed by the hub: every answer A (approved as built; Ctrl + Space does nothing until the feet blast; the **Test Character**'s Ctrl + left click does nothing; in 007c Ctrl + Space is the feet blast on the ground and in the air), plus a note that Ctrl + Q may get its own input later, not decided.
- **Produced:** spec 007b v6: approval banner, readings 6 and 9 confirmed, new reading 15 (the keys and the next slice; Ctrl + Q stays free of any super), one out-of-scope line. No code change: Ctrl + Q stays the normal ki blast, as the approved reading 6 says.
- **Accepted / rejected:** accepted. Next: write-checks with a new tester session.

## Run 151: tester write-checks for 007b v6 (2026-12-09)
- **Goal:** the blind tester writes its checks for spec 007b v6 and lists every spec line that reads two ways.
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007b-ki-and-supers`, spec `docs/specs/007b-ki-and-supers.md` v6, in a new tester session on Opus, with the standing guardrails (headless browser, fake pointer lock, no sound).
- **Produced:** the tester's checks for 007b (kept in its own folder) and a wording file with 15 spec lines that read two ways (W1-W15). Started by the user by hand, because the app's session cap was full.
- **Accepted / rejected:** accepted. For each of the 15 lines the builder notes which reading the code follows; all 15 go to the user on one question page before the first verify round.

## Run 152: the user's wording rulings, spec 007b v7, charging blocks attacks (2026-12-09)
- **Goal:** apply the user's answers to the tester's 15 wording questions (W1-W15) before the first verify round.
- **Prompt / spec:** the user's answers: every card A (keep as built) except the charge card. There the user ruled: while charging, no attack comes out (the ki charge of a reference game mod is the model; its normal hits are not); standing on an Enemy counts as standing (an edge case, only if cheap); W2, W3, W4 and W13 as built. Spec `docs/specs/007b-ki-and-supers.md` v7 (commit 52d54b3).
- **Produced:** spec v7 (reading 2 replaced, criterion 2 and behaviour 1 extended, reading 16 lists all 15 rulings). Code test-first: two new tests (pure ki logic and the fight), red on the old code, then `isCharging` in `spiritKi.ts` holds back the ki blast and the wave, and `combat.ts` holds back blows and the knock-away while charging. W14 needed no code: the existing tests already show the Character grounded on the Brute's head. The fight test holds the Brute calm, because its punches knocked Spirit Warrior out of the charge. 514/514 tests, build and smoke pass.
- **Accepted / rejected:** accepted. The wording page said W14 was "an Enemy does not count"; that was wrong, the code already counts it. Next: fresh write-checks for v7.

## Run 153: tester write-checks for 007b v7 (2026-12-09)
- **Goal:** the blind tester updates its 007b checks for spec v7 (charging blocks attacks; the 15 wording rulings in reading 16).
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007b-ki-and-supers`, spec v7, a new tester session on Opus, with the standing guardrails.
- **Produced:** the tester's 007b checks updated to v7 (89 checks, kept in its own folder, status PENDING) and a new wording file: W1-W15 settled, two lines still open (W16: an attack input still held when the charge ends; W17: whether the charge ends when a move key goes down or when Spirit Warrior has sped up).
- **Accepted / rejected:** accepted. The code follows reading A of W16 (clicks and Q are one press each) and reading B of W17 (speed); both go to the user before the verify round.

## Run 154: the user's rulings on W16 and W17, spec 007b v8 (2026-12-09)
- **Goal:** settle the tester's last two wording questions before the first verify round.
- **Prompt / spec:** the user's answer, relayed by the hub: "Keep as built" for both. Spec `docs/specs/007b-ki-and-supers.md` v8.
- **Produced:** reading 16 gains W16 (an attack pressed during the charge needs a new press) and W17 (the charge ends once Spirit Warrior moves, which happens in the same step as the key press; checked with a throwaway test, not committed). No code change.
- **Accepted / rejected:** accepted. Next: the hub starts verify round 1 from `tester-requests`.

## Run 155: tester verify round 1 for 007b v8 (2026-12-09)
- **Goal:** the blind tester's first full verify round of 007b on commit 9fd3903, with the old checks on the Test Character.
- **Prompt / spec:** `MODE=verify PRODUCT=agentic-course-project FEATURE=007b-ki-and-supers`, spec v8, a new tester session on Opus with low effort, started by the hub (new rule: the hub starts every tester). No new write-checks for v8: it only records two wording rulings, with no behaviour change since v7.
- **Produced:** report `007b-ki-and-supers-1.md`, verdict FAIL: 151 browser checks PASS, 1 FAIL, 2 INCOMPLETE; unit tests and old checks (114 PASS, 0 FAIL) pass. FAIL S2-PLACE (W7): at 1280x720 the hint wraps to 3 lines and the super menu's bottom (672 px) is lower than the hint's top (643 px). INCOMPLETE B2-WALL and B2-GROUND: the screenshots cannot show the ki blast reaching the wall or the ground.
- **Accepted / rejected:** the FAIL is accepted against a clear spec line and fixed in run 156. The two INCOMPLETE checks go to the user to rule.

## Run 156: fix the super menu below the hint line (2026-12-09)
- **Goal:** fix verify round 1's FAIL S2-PLACE: the whole super menu must sit above the hint line (reading 16, W7).
- **Prompt / spec:** the tester's report `007b-ki-and-supers-1.md` and spec 007b v8 reading 16 (W7).
- **Produced:** a test first (`tests/ki-view-layout.test.ts`, red), then `superMenuBottom` in `kiView.ts`: while Ctrl is held, the menu's bottom follows the hint's top plus an 8 px gap, never lower than its usual 48 px. Checked in the in-app browser at 1280x720: menu bottom 635 px, hint top 643 px. 516/516 tests, build and smoke pass (commit f472850).
- **Accepted / rejected:** accepted. Next: the user rules on the two INCOMPLETE checks, then verify round 2.

## Run 157: the user's ruling on round 1's INCOMPLETE checks, spec 007b v9 (2026-12-09)
- **Goal:** record the user's ruling on B2-WALL and B2-GROUND (verify round 1, INCOMPLETE).
- **Prompt / spec:** the user played the build, relayed by the hub: "I can't launch ki blasts mid charge good. Ki blasts do disappear when hitting walls / ground but don't have a blowing effect".
- **Produced:** spec 007b v9, reading 17: both checks PASS. The missing burst where a ki blast stops is a new wish, not in the spec ("no new art"); it goes to the user as a question: in 007b, or later.
- **Accepted / rejected:** accepted. The user also confirmed the charge rule in play (no ki blast during a charge).
- **Ruling (2026-12-09):** the impact burst waits for a later feature, in the user's words: "The blow-up effect can wait for later just mentioned it as the likely reason the tester didn't catch the hit theres no visual indication before the disappearance". Not in 007b (spec out of scope: no new art).

## Run 158: tester verify round 2 for 007b v9 (2026-12-09)
- **Goal:** a full verify round on the code with the menu fix (f472850), with the old checks on the Test Character.
- **Prompt / spec:** `MODE=verify PRODUCT=agentic-course-project FEATURE=007b-ki-and-supers`, spec v9, a new tester session on Opus with low effort, started by the hub. No new write-checks: v9 only records the user's PASS ruling on B2-WALL and B2-GROUND (reading 17).
- **Produced:** report `007b-ki-and-supers-2.md`, verdict **PASS**: 152 browser checks PASS, 0 FAIL, 0 INCOMPLETE; unit tests 516 pass; old checks 114 PASS, 0 FAIL. The menu now sits above the hint line (635 px vs 643 px). Copied to `docs/evidence/007b-ki-and-supers-2.md` (local path removed).
- **Accepted / rejected:** accepted. Next: the user's OK to push and open the PR.

## Run 159: spec 007c v1, the feet blast and the faster run (2026-12-09)
- **Goal:** write the last slice of the design's 007b, left out of spec 007b: the feet blast on Ctrl + Space and Spirit Warrior's faster run.
- **Prompt / spec:** the task from the hub session (007c scope from spec 007b line 10 and readings 6 and 15; the impact burst stays deferred). Design source: the 007 moveset design, sections 4.2 and 4.3. Written with the write-spec skill; a stronger reviewer model checked the approach (the dash must scale with the faster run, the cost must stay below the wave's, settle 007b-style readings up front).
- **Produced:** spec `docs/specs/007c-feet-blast-walk.md` v1 (3 behaviours: faster run with a matching dash, the feet blast, the live Space row in the super menu; every number Tuning; 11 readings) and its `feature_list.json` entry. Branch `feat/007c-feet-blast-walk` from `origin/main` (d9cd6df); init.ps1 OK.
- **Accepted / rejected:** a draft for the user's OK. Four choices go to the user on the spec-OK page: damage or movement only, aiming down on the ground, the double jump after a feet blast, and how the keys meet the next slice (the dash look).

## Run 160: the user's rulings on spec 007c, v2 (2026-12-10)
- **Goal:** write the user's answers from the 007c spec-OK page into the spec before write-checks.
- **Prompt / spec:** the user's answer, relayed by the hub: 1 A (approved), 2 B (the flash hurts a close Enemy a little), 3 A (aim down on the ground lifts the launch to 15 degrees), 4 A (jumps untouched), and on the keys: "Shift dash and Ctr + shift dash are the same dash its not a new mechanic simply 2 Ctrl not getting in the way of activating dash". The user also said the answer text did not show on the page.
- **Produced:** spec `docs/specs/007c-feet-blast-walk.md` v2: approval banner; reading 5 replaced (flash damage 8 within 1.5 m of the feet, once per Enemy, no push, no ki; both Tuning, chosen by the builder as first values); new criterion 8; reading 9 gains the Ctrl + Shift ruling; readings 2 and 4 marked confirmed. `feature_list.json` gains a flash step.
- **Accepted / rejected:** accepted. Next: write-checks for v2 through the hub, the build meanwhile.

## Run 161: tester write-checks for 007c v2 (2026-12-10)
- **Goal:** the blind tester writes its checks for spec 007c v2 and lists every spec line that reads two ways.
- **Prompt / spec:** `MODE=write-checks PRODUCT=agentic-course-project FEATURE=007c-feet-blast-walk`, spec v2, on a detached worktree at f8c4f33 so the build on the branch does not move under it; a new tester session on Opus started by the hub, with the standing guardrails.
- **Produced:** checks written, status PENDING, and a wording file with 10 spec lines that read two ways (W1-W10): 9 about the feet blast (aim path, held Space/Shift during the launch, presses during the cooldown, Space held before Ctrl, aim straight down, jumps left after a launch, the pin window, flash reach from the body or its centre, carried run speed) and 1 about the Test Character run (exact digits or within noise).
- **Accepted / rejected:** accepted as written for v2, but the user then rejected the v2 feet blast and menu (run 163), so these checks will not be run as they stand. Spec v3 settles the wording items that still apply in its own lines, and a new write-checks round follows its OK.

## Run 162: build of 007c v2 (2026-12-10)
- **Goal:** build spec 007c v2 test-first while the write-checks tester runs (builder workflow step 3).
- **Prompt / spec:** spec `docs/specs/007c-feet-blast-walk.md` v2, behaviours 1-3; the builder session's own work, no new agent run.
- **Produced:** Spirit Warrior runs 1.4x and dashes 3x its own run (`CharacterKit.runSpeed`, threaded through the simulation's targets, dash, dash end and acceleration). The feet blast: ki cost and its own cooldown in `spiritKi.ts`; aim and the 15-degree ground lift plus the flash reach in `feetBlast.ts`; a timed launch in the simulation that shares the knockback timer (keys ignored, gravity on, a hit ends it); Combat pays the ki, hurts each Enemy within reach of the feet once and launches. Ctrl/Cmd + Space is latched once per press in `kiKeys.ts`; the flash shows as a flat ki-blue disc that fades; the menu's Space row is live with cost 20. New tests: spirit-run (5), feet-blast, feet-blast-combat (6), feet-blast-keys (4), feet-blast-menu (2). Full suite 549/549 at the last full run, build and init.ps1 smoke test OK; a browser check (pointer lock faked, no sound) saw ki 100 to 80, the disc at the take-off point and the live menu row.
- **Accepted / rejected:** accepted for the verify round. One of my own new tests was wrong before it ever passed: it expected Spirit Warrior still airborne 0.85 s after a ground blast aimed level, but the 15-degree lift lands it after about 0.46 s, so the test now aims steeply up; the check itself is unchanged. No existing test was edited.

## Run 163: the user plays the 007c build (2026-12-10)
- **Goal:** the user's own play-test of the 007c build (d2e4c20) before the verify round.
- **Prompt / spec:** spec 007c v2. The user, relayed by the hub: "feet blast is pretty lame, this is closer to my intention" (a short video of an energy beam fired from the feet); "the superattack menu is too small"; "the space super attack slot is at the bottom of the super attack list".
- **Produced:** a question page for the user with three choices: what the feet blast should be (a big beam from the feet that throws Spirit Warrior far, a held thrust, or a beam attack), how much bigger the super menu gets, and the new row order (Energy wave, Empty, Empty, Feet blast). The builder could not watch the video, only read its title, so the page asks rather than guesses.
- **Accepted / rejected:** the v2 feet blast and menu are rejected by the user; spec v3 follows the answers. The faster run (behaviour 1) stands. The write-checks round on v2 covers behaviours that change, so v3 needs a new write-checks round for behaviours 2 and 3.
- **Later the same day:** the user, relayed by the hub, on adding the ki blast burst (deferred in 007b run 157) to 007c: "Yes, add it". It goes into spec v3 as a new behaviour with the feedback answers: a ki blast that hits a wall or the ground bursts in a short ki-blue blow-up at the hit point (look only: no damage, no push, no sound); a blast that fades at the end of its range does not burst; an Enemy hit keeps today's hit flash. Size and show time are Tuning.

## Run 164: spec 007c v3 from the user's play-test answers (2026-12-10)
- **Goal:** rewrite spec 007c with the user's answers after playing the v2 build, plus the ki blast burst the user asked to add.
- **Prompt / spec:** the user's answers, relayed by the hub: "1B, 2C, 3, A" and "for 1 also I still want the blast to hurt the enemies it touches" (1 B = a held beam from the feet that pushes along the aim and drains ki; 2 C = the super menu grows with the window, about a sixth of its height; 3 A = rows energy wave, Empty, Empty, feet beam). The burst: "Yes, add it". The v2 write-checks wording items (run 161) that still apply.
- **Produced:** spec v3 (4 behaviours, 10 criteria, 11 Tuning numbers, 13 readings) and the matching `feature_list.json` entry. The readings settle each held-key case one way (what starts and stops the push, presses dropped during it, jumps as after running off an edge, the pin window, the beam passes through every Enemy it touches, the Test Character's "as before"). A stronger reviewer model checked the approach first.
- **Accepted / rejected:** a draft for the user's OK on a spec-OK page; write-checks wait for that OK. The v2 one-shot launch, its flash, their numbers and their tests will be replaced because the spec changed, not to make tests pass.
- **Later the same day:** while the OK is pending, built only the v3 parts with no open choice: the super menu scaled to a sixth of the window height with the Space row last (27a1be1), and the ki blast burst at a wall or the ground (bfe6948). 558/558 tests pass, the build is green; a browser look showed the menu 128 px high in a 768 px window and the ki-blue burst where a blast hit the ground. The feet beam waits for the OK.
- **The user's OK on v3 (2026-12-10):** "1. A: spec 007c v3 approved as written. 2. A: the feet beam passes through Enemies and hurts every one it touches, up to a wall or the ground. 3. A: Test Character as before 007c = the same F3 speed digits, and the same dash ground give or take frame noise." All three match the spec text, so only the banner changes. Next: build the feet beam, then a new write-checks round.

## Run 165: build the 007c v3 feet beam (2026-12-10)
- **Goal:** build behaviour 2 of spec 007c v3 after the user's OK: the held feet beam.
- **Prompt / spec:** `docs/specs/007c-feet-blast-walk.md` v3 (2e4feae), readings 2-8; the hub's relay of the user's OK.
- **Produced (81ed12e):** a held Ctrl + Space key state (ends on Space or Ctrl up, or focus lost); `feetBeam.ts` (start and stop rules, push direction, whom the beam touches, hits every 0.2 s); a one-step push in the physics with no gravity (`Simulation.thrust`) and a throw counter so a hit ends the beam; the ki drain; the beam rod in the view; the menu row `Feet beam 25/s`. The v2 one-shot launch, its flash and its four test files are removed and replaced by four new ones, because the spec changed, not to make tests pass. 572/572 tests pass, build green.
- **Decided alone:** the beam starts only with at least 1 ki (what F3 shows as above 0), so the passive trickle right after ki hits 0 does not restart it; while the beam fires, ki does not fill passively, so it drains at exactly 25/s. Both are Tuning, cheap to undo, and the player would not notice them.
- **Self-check:** `npm test` and `npm run build` pass. `init.ps1` stopped at `npm ci` (EPERM): a dev server on port 5190 started outside this session held a file in `node_modules`. I left it running, restored the install with `npm install`, and ran the smoke test's page check in the browser instead (`id="app"` and `id="fps"` present). In the browser, holding Ctrl + Space lifted Spirit Warrior, showed the ki-blue rod from the feet, and dropped ki from 100 to 70; after letting go, ki rose again. The menu rows read Energy wave 33, Empty, Empty, Feet beam 25/s.
- **Next:** a new write-checks round on spec v3 (`tester-requests/007c-feet-blast-walk-write-checks-v3.md` in the builder folder), worktree `-007c-checks` moved to 2e4feae.

## Run 166: write-checks on spec 007c v3, and the user's wording rulings (2026-12-10)
- **Goal:** the blind tester writes checks for spec 007c v3; the user rules on the lines it found that read two ways.
- **Prompt / spec:** the write-checks request on `docs/specs/007c-feet-blast-walk.md` v3 (2e4feae), run by the hub in a fresh tester session.
- **Produced:** a v3 check set (status PENDING) and a wording file with 13 items (W1-W13). The builder put them on one voiced question page, each with a pick that matches what is built (checked against the code: the beam stops at any solid, the menu rescales every frame, beam timers reset when it stops).
- **Accepted:** the user agreed with the picks on W1-W4 and the rest; on W5 the user left the ki the beam spends to the builder, to tune after playing. Written into the spec as version 4 ("Wording rulings"), with no behaviour change, so the build needs no change.
- **Next:** a full verify round on spec v4.

## Run 167: verify round 1 on spec 007c v4, and the fixes (2026-12-10)
- **Goal:** a full blind verify round on f901710, then fix what failed against clear spec lines.
- **Prompt / spec:** the verify request on `docs/specs/007c-feet-blast-walk.md` v4, run by the hub in a fresh tester session.
- **Produced:** FAIL: 7 FAIL lines, 3 INCOMPLETE, 114/114 old checks PASS. Report copied as evidence only on PASS; this one is summarised here.
- **Causes found** (reproduced in tests with the game's own camera placement):
  - P1-UP, P2-AIR-UP, P2-PITCH: the camera can look up only about 9 degrees (`CAMERA_MIN_PITCH`), so the aim never rises higher in the open. A player-visible choice, so it goes to the user.
  - D2-WALL (two lines): at a wall the crosshair point sits above the chest, so the push climbed the wall and the beam left the Brute. Against W10. Fixed (4f6d9d2): in the air against a wall the push keeps only its flat part.
  - D1-OPEN-BRUTE (INCOMPLETE): an Enemy between the camera and Spirit Warrior took the push's aim and threw it backwards into that Enemy. Fixed in the same commit: only Enemies past the chest count for the push.
  - L4-NO-CARRY: the aim came from the last drawn camera, which a low frame rate left over a metre behind a fast strafe; with the aim point on the ground just ahead, the push went sideways. Fixed (16a8a70): the aim is taken each step from the camera's place for the Character now. At normal frame rates the aim is the same, so this is decided alone.
  - S5-ZERO-AIR: no cause in the code (a test shows nothing starts at 0.63 ki); the passive refill puts the line at 1 after 0.5 s, which W9 allows. Evidence goes to the user.
  - The tester's INFO line S4-AFTER showed W1 was only half built: the flat speed stopped after the push. Fixed (40ecafb): it carries on until landing, a dash or a move key.
- **Tests:** 576/576, build green. **Waits on:** the user's answers (`question-pages/2026-12-10-007c-verify1.html` in the builder folder), then a full verify round, because `src/` changed.

## Run 168: the user's verify 1 rulings applied (2026-12-10)
- **Goal:** apply the user's answers to the verify 1 question page, then ask for verify round 2.
- **Prompt / spec:** the answers V1 A, V2 A, V3 Pass, V4 Pass, V5 Fail-fixed; spec `docs/specs/007c-feet-blast-walk.md` now version 5 (a0c1269).
- **Produced:** the camera looks up about 60 degrees instead of about 9 (f6f5516, Tuning), with tests that a push from the lowest pitch climbs more than it moves forward and that the camera stays above the ground. Rejected nothing. The user said the camera itself will get its own update later.
- **Tests:** 578/578, `tsc` clean, build green. **Next:** verify round 2 (full, since `src/` changed), new tester session.

## Run 169: spec 007c v6 and the body hit during the feet beam (2026-12-10)
- **Goal:** add the body hit the user asked for during the feet beam, from the front only, and build it.
- **Prompt / spec:** the user's request and their body-hit page answers (R1 A: 25 damage, thrown about 14 m, stunned 0.5 s; R2 A: Spirit Warrior keeps flying). Spec `docs/specs/007c-feet-blast-walk.md` version 6 (0fc109f): behaviour 5, criterion 11, reading 14, four Tuning numbers. The user's own word for the move names an anime technique, so the spec paraphrases it.
- **Produced:** `src/sim/bodyHit.ts` (meets head-on within about 45 degrees and 0.3 m, the throw direction, once per press, stun on landing) wired into the feet beam. Tests: 7 unit tests and 5 Combat tests (Brute in front, once per press, side touch, after the beam stopped, Ninja in front).
- **Found while testing:** the first Combat test threw the Brute into the 6 m box at z -9 to -15; the body-hit scenes now use a clear lane at x 45.
- **Commits:** 689dee0 and 6562982. 689dee0's message says "refactor", but it also holds the body-hit wiring in `combat.ts`, so it does not build on its own; 6562982 adds the rest. Left as is (rewriting local history was refused by the permission check).
- **Tests:** 590/590, `tsc` clean, build green. Smoke test not run (the `npm ci` lock from run 165). **Next:** write-checks for v6, then a full verify round; the old verify 2 request is on hold.

## Run 170: tester write-checks for spec 007c v6 (2026-12-10)
- **Goal:** the blind tester writes its checks for the body hit (v6) and keeps its earlier 007c checks.
- **Prompt / spec:** the call-tester write-checks prompt on Opus, spec `docs/specs/007c-feet-blast-walk.md` v6 (0fc109f).
- **Produced:** checks in the tester's own folder (not read by the builder); status PENDING; a wording list of 9 lines that read two ways (W14-W22: how strong "harder than any attack" is, whether a side touch still stops Spirit Warrior, the 45 degree angle in 3D or on the ground, the 0.3 m gap, held Enemies, the stun shown, a new press, the damage counted, the throw distance).
- **Accepted:** the checks as written. **Next:** the user rules on W14-W22, then a full verify round.

## Run 171: the user's v6 wording rulings and notes, spec 007c v7 and v8, the path rule and the clash flash (2026-12-10)
- **Goal:** apply the user's answers to the v6 wording page (W14 B, W15-W22 A) and their two notes, asked back on a short page (N3 A: a body hit only when the flight would run into the Enemy, in place of 45 degrees; N2 C: a clash goes to whoever lands first and must be visible).
- **Spec:** v7 (9ca1011) holds W14-W22; v8 holds N2, N3, new criterion 12 and two Tuning numbers for the flash.
- **Produced:** `meetsHeadOn` now sweeps Spirit Warrior's body along the flight in 3D against the Enemy's body (the 45 degree constant is gone); the body hit and an Enemy's hit that ends the beam each send an event, shown as a short white flash. Tests: 4 new path tests (one replaces the 30/60 degree test, whose rule the user replaced) and 3 clash tests. Commit 168a5f1.
- **Order slip:** the code was committed before spec v8; the spec follows in the next commit.
- **Tests:** 596/596, `tsc` clean, build green. Not done: the smoke test (the `npm ci` lock from run 165) and a screenshot of the flash. **Next:** write-checks for v8 (new criterion 12 and the new "in front"), then a full verify round.

## Run 172: tester write-checks for spec 007c v8 (2026-12-10)
- **Goal:** the blind tester updates its checks for the path rule and adds checks for the clash (criterion 12).
- **Prompt / spec:** the call-tester write-checks prompt on Opus, spec v8 (ede3a8d).
- **Produced:** checks in the tester's own folder (not read by the builder); status PENDING; a wording list of 11 lines that read two ways (W23-W33: when the flash shows, whether a shuriken counts, where the flash sits, what counts as running into the body, which direction decides, whether the body hit must stay below the wave, how the finisher's throw is measured, blows already under way, "head-first", and whether the flash is in the world or on the screen).
- **Accepted:** the checks as written. **Next:** the user rules on W23-W33, then a full verify round.

## Run 173: the user's v8 wording rulings, spec 007c v9 (2026-12-10)
- **Goal:** write the user's answers to the v8 wording page (W23-W33) into the spec.
- **Produced:** spec v9, "Clash wording rulings". Every ruling matches the build, so no code changes and no new write-checks. Behaviour 5 now says the energy wave being stronger is only today's numbers (W29).
- **Next:** a full verify round on spec v9.

## Run 174: tester verify round 2 on spec 007c v9 (2026-12-10)
- **Goal:** a full blind verify of 007c on 0c0d64a (spec v9).
- **Prompt / spec:** the call-tester verify prompt on Opus, effort low.
- **Produced:** FAIL. 138 PASS lines, old checks 114/0, unit tests 596. 10 FAIL lines: the run's sideways speed carries 0.504 m into the push (L4), a rise at 0 ki in the air (S5-ZERO-AIR), no stun after the body-hit throw (BH1, BH2), a meeting again in the same push (BH6), no body hit on a new press while already touching (BH7, BH8), no white flash pixels (CL1), and a shuriken that did not end the beam (CL2, which W24 C allows). 4 INCOMPLETE (the throw distance, an edge overlap, two flash lines).
- **Found:** the knock-away throw hops and then slides: the body hit first lands about 5 m out and comes to rest about 14 m out. The builder's v8 wording card (W22, W30) said there was no slide, which was wrong, so those two rulings were made on a wrong fact.
- **Next:** fix the clear FAILs; ask the user about the throw and the lines a ruling may cover.

## Fixes after verify 2, and the user's play-test ruling (2026-12-10)
- **Fixed (builder, test-first):** the feet beam press now stops the run speed on its own step (L4-NO-CARRY). The clash flash is pure white at full size, holds, then fades (CL1). The combat types moved to `combatTypes.ts` to keep `combat.ts` under 800 lines. 600 tests pass.
- **Not reproduced in the sim:** BH7/BH8 (a new press while touching gives a body hit at every camera pitch tried) and S5-ZERO-AIR (the same peak height with and without Ctrl+Space at 0 ki). Both stay in verify 3.
- **Ruling:** the user played the build and kept the feet beam and the body hit as built, moving three improvements (an angle-based impact, a physics-based hit, a flying pose) to the next update. Spec v10 writes this down (P1-P3) and replaces W19, W22 and W30: the throw is measured to where the **Enemy** stops. The builder's T1-T4 and H1-H2 cards are dropped.
- **Next:** a full verify round 3 on spec v10. `src/` changed, so no short re-check.

## Run 175: tester verify round 3 on spec 007c v10 (2026-12-10)
- **Goal:** a full blind verify of 007c on a193261 (spec v10).
- **Prompt / spec:** the call-tester verify prompt on Opus, effort low, plus evidence asks for BH7, BH8 and S5.
- **Produced:** FAIL, with 2 FAIL lines and 4 INCOMPLETE. The 2 FAILs: the run still drifts 0.5-0.76 m sideways into the push (L4), and a free Brute hit by the body hit stops at 7.5 m, unstunned, and chases again (BH2). The v10 rulings turned BH1, BH4, BH6 and CL2 to PASS. The clash flash now passes (CL1). Old checks 113/0 with 1 SETUP. 600 unit tests pass.
- **INCOMPLETE:** S5-ZERO-AIR (by game time the 0-ki arc lies inside the spread of plain jumps). BH7 (presses where the flight passes over the Enemy, or is blocked by a wall). BH8 (presses where the bodies never met). CL2-ENEMY-FIRST-BRUTE (the Brute never landed first).
- **Next:** find the cause of each FAIL; the user rules on the INCOMPLETE lines.

## User rulings after verify 3 (2026-12-10)
- **Ruling:** the user took every pick on the verify 3 page ("Yes, all picks"). R1-R3, R5 and R6 are Pass; R4 (a high flight onto the Ninja's head) waits for the next update. Written as spec v11, "Verify 3 rulings".
- **Next:** a short re-check of BH2 with a full position trace, plus install, tests, build and smoke. `src/` is unchanged since round 3 (a193261), so the re-check can PASS.

## Run 176: tester short re-check (round 4) on spec 007c v11 (2026-12-10)
- **Goal:** re-check BH2 with a full trace, plus the v11 rulings R1-R6, on 8bdad23. `src/` is unchanged since round 3.
- **Prompt / spec:** the call-tester short re-check prompt on Opus, effort low.
- **Produced:** PASS-PENDING-RULINGS: 0 FAIL, 1 INCOMPLETE. The free Brute takes the body hit, stops with nothing in its path, and stays stunned about 0.45 s from the stop. Its throw stopped at 12.83, 11.67 and 12.25 m, against "more than 12 m". 601 unit tests pass, and install, build and smoke pass.
- **Ruling:** the user ruled the 11.67 m throw a Pass, because the move is reworked in the next update. Written as spec v12, "Re-check 4 ruling".
- **Next:** a short re-check applying the ruling sets the final status. After a PASS, the evidence goes into the repo and the PR waits for the user's push OK.

## 007c: evidence and PR (2026-12-10)
- **Decision:** the user skipped the final short re-check ("Why retest we already retested its time for PR?"). Re-check 4 had 0 FAIL, and their ruling (spec v12) closed its one INCOMPLETE line; `src/` is unchanged since round 3, so a re-check would only restate the ruling. Then the user's OK: "Yes, push and PR".
- **Evidence:** the full round 3 report and the round 4 short re-check are copied into `docs/evidence/` (007c-feet-blast-walk-3.md and -4.md). Round 3's two FAILs are closed by the round 4 report and the v11/v12 rulings.

## Run 177: spec 007d v1, the body hit follows its angle (2026-12-10)
- **Goal:** the next update the user asked for after 007c ("merged, start the next update spec"). It covers the play-test notes in 007c v10: an impact that follows the angle of the hit as a physics-based attack, and a flying pose while the feet beam fires. It also covers verify 3 ruling R4: the hit lands when the bodies touch.
- **Prompt / spec:** the write-spec skill; 007c's "Out of scope" next-update lines.
- **Produced:** `docs/specs/007d-body-hit-physics.md` v1 has 3 behaviours, 9 criteria and 5 Tuning numbers. The throw runs along the line between the two bodies, like one ball striking another. A glancing hit throws less far. A hit flying up throws the Enemy up, and a hit flying down drives it into the ground. The figure lies along the flight. The spec is also listed in `feature_list.json`.
- **Next:** the user's spec OK on a question page. It asks what "physics-based" means, the damage, Spirit Warrior after the hit, and the pose.

## Spec 007d v2: damage by speed, the user's addition (2026-12-10)
- **Input:** the user saw a Gemini picture of the plan (built from the builder's prompt) and said "I like this". They then added: "it would be cool if the damage scaled based on your speed".
- **Change:** today the feet beam always pushes at 20 m/s, so there is no speed to scale by. v2 makes the push build speed while held, from 10 to 30 m/s over about 1.5 s. The body hit's damage and its throw both scale with **Spirit Warrior**'s speed at the hit: 25 HP and 14 m at 20 m/s, as in 007c. This adds criterion 6, readings 7-8 and 4 Tuning numbers. The v1 page (S2, damage by angle) is replaced by a new page.
- **Next:** the user's OK on the new page.
- **Spec OK (2026-12-10):** the user approved v2 on the v2 page: "V1. A", "OK2. Yes". Next: tester write-checks, and the build while they run.

## Build 007d step 1: throw by angle and speed, the push speed-up, the touch rule (2026-12-10)
- **Goal:** behaviours 1 and 2 of spec 007d v2, test-first, while the tester writes its checks.
- **Produced:** `bodyHit.ts` now lands the hit when the two bodies' surfaces are within reach and the flight heads toward the Enemy. The throw runs along the line between the bodies, scaled by how square the hit is and by **Spirit Warrior**'s speed. Its upward part adds to the hop; a downward part removes it. The damage is 25 HP at 20 m/s, scaled by speed and rounded, at least 1. `beamSpeed` builds the push from 10 to 30 m/s over 1.5 s held. The knock chain (Brute and Ninja) takes the hit's upward start. One builder Tuning value is new: `BODY_HIT_UP_THROW` = 12 m/s. New tests: 17 in `tests/body-hit.test.ts`.
- **Old tests changed by the spec, not to make them pass:** 007c's fixed 20 m/s push, 25 HP and 14 m no longer hold. The level-flight test now checks that the climb keeps its share of a growing speed. The 4 m "more than a finisher" tests became a short hop (less than 25 HP) plus a new long run-up test (more than 25 HP, more than 12 m). The free-Brute test compares free against held on the long run-up. The path-rule tests in `body-hit.test.ts` became touch-rule tests.
- **Found:** aiming the push at a point on the Enemy below the chest tilts the last stretch of flight down, which makes the hit less square and the throw shorter. The long run-up test aims at the Brute's middle.
- **Result:** `npx vitest run`: 609/609 pass. `npx tsc --noEmit`: clean.

## Build 007d step 2: the flying pose, then the self-check (2026-12-10)
- **Goal:** behaviour 3 of spec 007d v2: while the feet beam fires, the figure lies along the flight, and it turns upright again within about 0.15 s after the beam stops.
- **Produced:** `src/render/flightPose.ts` gives the tilt from the flight direction (0 straight up, level lies flat, straight down is head first) and turns toward it at a rate that covers even a half turn in 0.15 s (Tuning). The feet beam event now carries the flight direction. `main.ts` leans the figure forward along its heading by that tilt. It is the figure's tilt only: the body, hits and the camera are unchanged (reading 6). New tests: 4 in `tests/flight-pose.test.ts`.
- **Check:** headless screenshots with faked pointer lock and no sound: `docs/evidence/007d-builder-pose-level.png` (lying along a level flight, feet at the beam), `007d-builder-pose-up45.png` (tilted up on a 45 degree aim), `007d-builder-pose-upright-after.png` (upright 0.25 s after letting go).
- **Self-check:** `init.ps1`: install, 613/613 tests, build and smoke test all pass. `npx tsc --noEmit` is clean.
- **Next:** the tester's write-checks (the hub starts them), then the wording file, then a verify round.

## Build 007d step 3: guard tests that can fail again, and a check with the game's camera (2026-12-10)
- **Why:** a review of step 1 found that three 007c guard tests still compared HP with 25 and 50. A short hop now takes about 13 HP, so those comparisons could no longer fail. It also asked whether criteria 1 and 6 hold with the game's own camera, not only with an aim set by hand.
- **Changed:** the guard tests now count body hits. One press gives exactly one hit, a late meeting gives none, and a pass-by with the body beyond reach (1.6 m to the side) gives none. 007c's "touched from the side takes no body hit" is replaced by 007d behaviour 2 and criterion 2: a side touch just ahead is a glancing hit, which throws the Brute to the other side and short. This is a spec change, not a fix to make a test pass. New test: a new press starts the push again from 10 m/s. Every way the beam ends (letting go, ki running out, the clash) passes through the same reset.
- **Probe, game camera (not committed):** a long run-up of about 1 s at a Brute 18 m ahead, at the start pitch or level, from the ground or 1 m up. Result: 29-30 HP and a 14.4-15.2 m throw. Aiming down at it (pitch -0.1) gives a short throw, as criterion 4 expects.
- **For the wording page:** criterion 5 still says "HP drops by 25", from v1. Reading 8 (v2) scales the damage by speed.
- **Result:** 615/615 tests, `tsc` clean.

## 007d: new builder session, self-check at the branch tip (2026-12-10)
- **Why:** the previous builder session grew too long. The user agreed to hand 007d to a fresh builder session, which starts from the handoff note.
- **Check:** `init.ps1` at `eb4007b`: install, 615/615 tests (69 files), build and smoke test all pass.
- **Next:** the 007d write-checks tester is still running. Its wording questions, plus criterion 5's leftover "HP drops by 25" (v2 scales damage by speed), go on one question page.

## Run 178: 007d write-checks by the blind tester (2026-12-10)
- **Goal:** the tester writes its hidden checks for spec 007d v2 (commit c2fbb30), started by the hub from the builder's request.
- **Produced:** status PENDING (waits on the build). 60 judged check lines (46 for criteria 1-10 and the old checks, 6 clash lines kept from 007c, 8 error lines), plus INFO lines. A dry run on the base build ran every browser part with no page errors. One 007c clash line already fails on the base build; a FAIL of it in verify is not caused by 007d.
- **Wording:** 13 spec lines that read two ways (D1-D13). D1 is criterion 5's leftover "HP drops by 25", which the builder also flagged. The builder's picks match the build: D1 B, D2 A, D3 A, D4 A, D5 A, D6 A, D7 B, D8 A, D9 B, D10 A, D11 B, D12 A, D13 A.
- **Next:** the user rules on one question page. The rulings go into the spec as v3; then a full verify round.

## Spec 007d v3: the user's wording rulings, and the F3 speed line (2026-12-10)
- **Input:** the user's answers on the 007d wording page, forwarded word for word by the hub: D1-D8 and D10-D13 as the builder picked, D9 A. Notes: D7 "the opponent gets hit by the blast"; D8 "Next update is a camera update save it for there"; D9 "I assume you mean that you want F3 to display current speed instead ground speed"; D13, a question: the throw already keeps the **Enemy** from moving or attacking, so is it the same as a stun?
- **Change:** spec v3 adds "Wording rulings" (D1-D13). Criterion 5 now follows the speed. A straight-down dive in play moves to the camera update. The F3 `speed:` line now shows the speed in 3D (`debugReadout.ts`). New test: a standing jump's climb shows on the line, which the old flat speed could not show. 616/616 tests, `tsc` clean.
- **Checked for D13:** a knocked **Brute** only runs its knocked step, a knocked **Ninja** cannot act, and the stun waits until the knock ends. So the user is right. A short notes page confirms D7 and D13.
- **Next:** the user's answer on the notes page, then a full verify round (`src/` changed with D9).
- **Follow-up (2026-12-10):** the user confirmed D7 ("D7 you read correctly"). On D9 they asked whether ground speed and 3D speed should be two separate lines, which would help earlier features' checks that read `speed:` as ground speed. D9 is reopened on its own page (two lines, or one 3D line as built in 9302bbc). Nothing more is built until the answer. D13 waits on the notes page.
- **D9b (2026-12-10):** the user: "For D9b: make it 2 different lines". The F3 `speed:` line is the ground speed again, and a new `speed 3D:` line under it shows the full speed. The D9 test from 9302bbc was changed by this ruling, not to make it pass: it now checks that a standing jump's climb shows only on `speed 3D:`. A new test checks that the line sits right under `speed:`. Spec v4 records D9b and the D7 confirmation; criterion 6 reads `speed 3D:`. 617/617 tests, `tsc` clean. D13 still waits on the notes page.
- **D13 (2026-12-10):** on the notes page the user agreed with the builder's answer ("I agree with him on D13"): the throw keeps the **Enemy** from moving or attacking, and the stun starts where it stops. Spec v5 records it; no behaviour changes. All 007d wording items are now ruled. Next: a full verify round on spec v5 (`src/` changed with D9b).
- **D13 quote corrected (2026-12-10):** the hub had glossed "I agree with him on D13" as agreeing with the builder. The user clarified: "I meant agreed with the old hub on D13 that a stun is the same as a knockaway as in both the enemy can't move in that regard". The meaning is the same (the throw and the stun both keep the **Enemy** from moving), so the D13 ruling stands. Only the quote in spec v5 changes.

## Run 179: 007d verify 1 by the blind tester (2026-12-10)
- **Goal:** a full verify round on spec v5, commit 59c7d47 (started by the hub from `tester-requests/007d-body-hit-physics-verify.md`).
- **Produced:** FAIL. 1 FAIL, 10 INCOMPLETE, old checks 114 PASS / 0 FAIL. Most own checks pass: the square throw (29 HP, 14.5-15.4 m), the glancing throws, up and down, the high hit, damage and throw by speed, `speed 3D:` climbing to 30, one hit per press, the head toward the aim.
- **FAIL C7-STUN:** in 3 of 23 hits, a Brute thrown far was not stunned 100 ms after it stopped. It stopped 833 ms after the hit, while the base build stopped at 383 ms.
- **INCOMPLETE:** C7-BESIDE (13 HP while flying away: a body hit, or beam damage?), C7-NEAR-PASS (D2 reads it as PASS), C7-ONCE-NINJA (the scene was missed), C4-STRAIGHT-DOWN (D8), CL2 (fails the same way on the base build), C8 and C9 pose (the pixel measure and the look disagree), G4 (earlier test names rewritten for 007d).
- **User play-test notes on 59c7d47:** "The walking animation is played when flying instead of the superman type animation I expected"; "My character was flying and playing the walking animation really fast mid flight".
- **Next:** find the cause of C7-STUN and fix it (a clear criterion 7 / D13 line); check C7-BESIDE; one question page for the walk cycle and the INCOMPLETE lines.
- **C7-STUN fix (2026-12-10, 81835f6):** the cause, found with a unit probe: Spirit Warrior, still holding the beam after the hit (D11), caught up with the stopped Brute and shoved it about 0.14 m at a time after its stun had begun. The stun ran out about 0.1 s before the Brute really stopped, which matches the tester's 833 ms. Fix: a body-hit-stunned Enemy that still moves has its stun restarted, so the stun counts from where it really stops (D13). The new test fails without the fix and passes with it. 618/618 tests, `tsc` clean.
- **C7-BESIDE cause (2026-12-10):** the Brute is taller, so a flight that is flat-sideways but tilted slightly up still points a little at its centre (squareness about 0.035): a body hit at full speed damage (13 HP) with a 0.23 m throw. This reads two ways, so it goes on the question page.
- **Walk cycle in flight (2026-12-10):** `combatView.poseCharacter` drives the walk swing from the speed, so at 30 m/s in flight the legs swing very fast. The flying pose only tilts the body. Criterion 8 covers this pose, so it belongs in 007d. It is a visible choice, so it waits for the user.
- **Question page `2026-12-10-007d-verify1`:** L1 (superman pose in 007d, picked), C7b (a near-sideways graze is no body hit, picked), INC (five INCOMPLETE lines that the rulings settle: Pass), POSE (Pass by the look, re-checked next round). Waits on the user.
- **Verify 1 rulings (2026-12-10):** the user answered the verify 1 page: "L1. A: fix in 007d ... he holds a superman pose", "C7b. A: Pass; a slight graze is still a body hit, as now", "INC. A: all five Pass", "POSE. A: Pass by the look; the next full round re-checks the pose". Spec v6 records them (5ce4ef3). The builder had picked B on C7b; the user kept the graze as a hit, so nothing changes there.
- **Superman pose (2026-12-10, 9dceec9):** while the feet beam flies **Spirit Warrior**, the figure holds `poseSuperman` (legs straight, both arms past the head) and the walk phase stops. The new test failed first, then passed. A headless screenshot (Playwright with a fake pointer lock, own port 4187, stopped after) shows the legs straight and still across two frames. 619/619 tests, `tsc` clean.

## Run 180: 007d verify 2 by the blind tester (2026-12-10)
- **Goal:** a full verify round on spec v6, commit 4d16a1c (started by the hub from `tester-requests/007d-body-hit-physics-verify.md`).
- **Produced:** PASS-PENDING-RULINGS. 0 FAIL, 5 INCOMPLETE, old checks 114 PASS / 0 FAIL. C7-STUN passes now (23 hits, all stunned from where they stopped). The level and steep pose frames now measure as lying, and C8-UPRIGHT-AGAIN passes.
- **INCOMPLETE:**
  - C6-SHORT-LONG-BRUTE: the short-hop scene was not met.
  - C6-SHORT-LONG-NINJA: the parallel run passed; in the alone run the long throw moved 0.79 m, likely into a solid.
  - C7-ONCE-NINJA: a 4 HP drop after the body hit, the size of a beam tick; a body hit takes at least 13 HP.
  - CL2-ENEMY-FIRST-BRUTE: the alone run did not meet the scene; the parallel run showed the 007c pattern.
  - C8-SUPERMAN arms: from behind, the camera cannot show whether the arms reach past the head. The legs pass.
- **User play-test note on 4d16a1c:** "The pose is fine I played with it and it feels good".
- **Next:** one question page on the 5 INCOMPLETE lines.
- **Verify 2 rulings (2026-12-10):** the user answered the verify 2 page: "ARMS. A: Pass; the arms reach past the head, and the pose is fine." and "INC2. A: all four Pass". Spec v7 records them (e7d1c2a) with the user's play-test notes on 4d16a1c (no change). No file under `src/` changed since 4d16a1c, so a short re-check of the ruled checks sets the final status.

## Run 181: 007d short re-check by the blind tester (2026-12-10)
- **Goal:** a short re-check on spec v7, commit 981604a, of the checks behind verify 2's five INCOMPLETE lines (from `tester-requests/007d-body-hit-physics-recheck.md`, started by the hub). No file under `src/` had changed since the full verify 2 on 4d16a1c.
- **Produced:** PASS, with 0 FAIL and 0 INCOMPLETE in scope, plus install, 619/619 tests, build and smoke.
  - The scenes the tester could not set up last round were met this time (C6-SHORT-LONG-BRUTE, CL2-ENEMY-FIRST-BRUTE).
  - C7-ONCE-NINJA and C8-SUPERMAN pass by the v7 rulings.
  - C8-TILT-STEEP was flaky on its first frame and passed when re-run alone.
- **Accepted:** 007d's tester status is PASS. The full round (report 2) and this re-check (report 3) are copied into `docs/evidence/`.
- **Next:** the PR, after the user's OK to push.
- **PR (2026-12-10):** with the user's OK in chat ("Yes, push and open PR"), the branch was pushed and PR #15 opened to `main`, with the pr-evidence body. Not merged: the user merges.

## Run 182: 008a spec v1, Spirit Warrior's Rodin model, part 1 (2026-12-11)
- **Goal:** part 1 of the 5-part model split the user approved with the hub on 2026-12-11: one static Rodin model of **Spirit Warrior**, drawn in place of the stickman behind a switch. The stickman stays the default until part 5, so the old checks keep passing.
- **Spec:** `docs/specs/008a-rodin-model.md` v1 (3 behaviours, 6 criteria; height 1.8 m and facing are User, from the split's "same size, same facing"; the 5 cm tolerance is Tuning), plus its `feature_list.json` entry.
- **Decided alone:** the switch is the address option `model=rodin`, read once at load like `character=` and `debug=1`. The model sits inside the stickman's group with the stickman's parts hidden, so turning, the flight tilt and the squashes need no new logic.
- **Rodin tools:** this session can reach the hyper3d (Rodin) tools. They come from the user-level config, not the repo's `.mcp.json`. Only free reads were used: Rodin's stock human animations include idle, walking, boxing, kicks, hit reactions and crouched walking, but no superman flight, punch-up or wind-up.
- **init.ps1:** failed at `npm ci` (EPERM). The user's dev server on port 5190 locks a rolldown file, and `npm ci` had already removed most of `node_modules`. It needs a re-run after the dev server stops.
- **Next:** one question page: the look, who generates, the user's Rodin questions, and the spec OK.
- **Question page `2026-12-11-008a-start`:** LOOK (the builder's A-pose text prompt, picked), WHO (the builder generates through the Rodin tools at the Medium tier, with the user's OK before each generation, picked), QS (the user's open Rodin questions; a seeded list sorted by the part that answers each one), SPEC (v1 OK), DEV (stop the dev server on 5190 so `npm ci` can reinstall). Waits on the user.
- **WHO and LOOK (2026-12-11):** through the hub, the user wrote: "עצור אני אצור את המודל בעזרת מודל אנימאטור ואשלח לך שתשתח לו" (stop, I will make the model myself with a model animator and send it on). The user makes the model and picks its look; the builder generates nothing in Rodin. The `.glb` comes through the hub. The page's LOOK and WHO cards are settled this way. QS, SPEC and DEV still wait.

## Run 183: re-plan, 008a becomes the figure interface (2026-12-11)
- **Goal:** the user added a new first part to the model split, through the hub. The hub asked "Add a figure-interface step as part 1 of the model split?"; the user answered "Yes, add it". New split: 1 figure interface, 2 static model behind the switch, 3 skeleton with idle and walk, 4 flight, 5 punch and wind-up, 6 the rest and the model becomes the default, then the camera. The hub's read-only scan pointed at `combatView.poseCharacter`, the render-side 0.15 s timers, `SLASH_LAUNCH_HEIGHT` and the centre-vs-feet origin.
- **Produced:** `docs/specs/008a-figure-interface.md` v1. It has 3 behaviours: **Spirit Warrior** is drawn through one figure interface; the game reports the move and its progress (F3 `move:` line with `?debug=1`); launches leave from the figure's hand point. There is no visible change, and both numbers are Tuning at today's values. The static-model spec moved to `docs/specs/008b-rodin-model.md` v2.
- **Corrected:** 008b v1 said the model squashes in the crouch before a leap. **Spirit Warrior** has no crouch pose (only the **Brute** and the **Ninja** crouch), so v2 drops it.
- **Decided alone:** only **Spirit Warrior** goes behind the interface now; the **Brute** and the **Ninja** keep their pose code. The punch's rising percentage is checked by a unit test, because the F3 panel refreshes every 50 ms and a punch lasts 0.15 s.
- **Next:** one page that replaces the 008a start page: 008a OK, 008b v2 OK, the Rodin questions, and the dev server.
- **Question page `2026-12-11-008-plan`** (replaces the 008a start page): FIG (008a v1 OK), 008b SPEC (v2 OK), QS (the Rodin questions, renumbered to the 6 parts), DEV (stop the dev server on 5190). Waits on the user.
- **008 plan page answers (2026-12-11, forwarded by the hub word for word):** "FIG. A: spec 008a v1 (figure interface) OK.", "008b SPEC. A: spec 008b v2 OK.", "QS. A: my Rodin questions are in the chat.", "DEV. A: I stopped the dev server on 5190; reinstall." Both specs are approved. The Rodin questions have not arrived yet; the hub has asked for them. Next: re-run `init.ps1`, then write-checks for 008a, then build 008a. 008b's write-checks wait for the user's model.

## Run 184: 008a build, the figure interface (2026-12-11)
- **Goal:** build spec 008a v1 (approved) on branch `feat/008a-figure-interface` (renamed from `feat/008a-rodin-model`; the static model is 008b now). `init.ps1` passed again after the user stopped the 5190 dev server (619/619).
- **Produced (test-first, each test failed before its code):**
  - `src/sim/characterMove.ts` (9e9c63f) reports the move and its progress, counted in game steps, as behaviour 2. Overlaps keep the 007d order, and a ki blast keeps the last punch's arm.
  - `src/sim/figureSpec.ts` (fce4165) adds the figure's height and hand point. `Combat.launchPoint` reads the hand point (0.4 m for the stickman) in place of `SLASH_LAUNCH_HEIGHT`, which is gone (behaviour 3).
  - `src/render/figure.ts` and `stickmanFigure.ts` (93b06d7) add the interface (`place`, `show`, `root`, `spec`) and the stickman behind it.
  - `main.ts` and `CombatView` (560981c) now pose **Spirit Warrior** only through the figure. `CombatView` lost its punch and push timers and the walk phase. The F3 `move:` line shows with `?debug=1`, just above the three hook lines.
- **Self-check:** `npm test` 630/630 (11 new), `tsc` clean, `npm run build` OK, `init.ps1` smoke OK. No headless screenshot this round: the poses come from the same 007d pose functions, which unit tests check move by move, and the tester checks the look.
- **Tester requests:** `tester-requests/008a-figure-interface-write-checks.md` (write-checks, Opus) and `...-verify.md` (verify on 560981c, held until the wording file is settled).
- **Next:** the hub starts write-checks; then the wording questions go to the user, then a full verify round.

## Run 185: 008a write-checks by the blind tester (2026-12-11)
- **Goal:** checks for spec 008a v1 (started by the hub from `tester-requests/008a-figure-interface-write-checks.md`).
- **Produced:** 34 checks (status PENDING) and a wording file with 11 lines that read two ways (W1-W11).
- **Builder's readings:** each is what the code does now, and what 007d did:
  - W1: the **Test Character's** slash leaves from the stickman's hand point.
  - W2: the feet beam's aim starts at the hand point, the same point as 007c's "chest".
  - W3: the F3 line may trail the pose by one panel refresh (50 ms).
  - W4: a ki blast with no punch before it uses the right arm and does not change the next punch's arm.
  - W5: jumps, dashes, falls, throws and ki charging read `none`.
  - W6: only the pose may move one step; hits do not.
  - W7: whole percentages, and 100% never shows.
  - W8: `push` is only the knock-away and the wave pose.
  - W9: the line also shows for the **Test Character**.
  - W10: only the top move's pose is drawn.
  - W11: the arm follows the combo blow number.
- **Question page `2026-12-11-008a-wording`:** WORD (accept all 11, picked). Waits on the user. Verify is held until the ruling is in the spec.
- **Wording rulings (2026-12-13, through the hub):** the user answered the wording page: "WORD. A: all 11 builder readings (W1-W11) as written." Spec 008a v2 records them; no behaviour and no file under `src/` changes. Next: a full verify round on v2.
- **A rule for the later model parts (2026-12-13, the user's words through the hub):** "בכללי אני רוצה שהיד תישאר בתנוחת אגרוף זה בכוונה כדי להקל על עבודה עם אצבעות" (in general the hand stays in a fist, on purpose, to make work with fingers easier). 008a and 008b do not change: the model file already has closed fists. The skeleton and move parts keep the fists closed.
- **Verify 1 (tester, 2026-12-13, on e731096, spec v2): PASS.** 0 FAIL, 0 INCOMPLETE, old checks 114 PASS / 0 FAIL, 630/630 unit tests. The tester played the 007d game and this build side by side: frames and F3 lines match, except that the punch pose while walking can end one game step later, which 008a reading 1 allows. Report: `docs/evidence/008a-figure-interface-1.md`. Next: the user's OK to push, then the PR.

## Run 186: 008b build, the Rodin model behind the switch (2026-12-12)
- **Goal:** build spec 008b v2 (approved 2026-12-11). The user's model arrived through the hub with the words "There are artifacts on the face but I don't see how we can surpass this level without wasting too much time, send the model to hub so he can start working". The face artifacts are accepted for now.
- **Where:** branch `feat/008b-rodin-model` in its own git worktree, on top of `feat/008a-figure-interface`, so 008a stays still for its verify round.
- **Produced (test-first, 9 new tests; commit 9aad07c):** `src/render/modelFigure.ts` holds the switch, the model figure (scaled to 1.8 m, feet at the stickman's feet, turned from +z to -z, shadow, lean, pinned squash) and the fallback to the stickman. `main.ts` waits for the model before the first frame, so no stickman flashes first. The pinned squash is now one function shared with the stickman.
- **Packaging:** a copy with the base colour only, stored as lossless WebP: 7.4 MB down to 2.2 MB, every pixel of the colour texture unchanged, 16,000 triangles, 1 mesh, 1 material, 1 texture. The metal/roughness map is gone, so the material is set to non-metal and fully rough; without that the glTF default is full metal, which would draw him almost black.
- **Seen in the built game (built-in browser, pointer lock faked):** same height as the stickman at the same camera aim; back to the camera at the start, face when the camera turns round; shadow; head first along the feet beam with `move: superman`; with the file missing, the stickman and one warning. Load to playable: 673 ms with the model, 643 ms without (one local run each).
- **Not checked by eye:** the pinned squash (a unit test covers it).
- **Waits on the user:** question page `2026-12-12-008b-model`: PUB (is this the right model, and original enough for the public repo) and PACK (WebP now, KTX2 with the rigged model). The `.glb` stays out of git until PUB is answered.
- **Base colour only, confirmed by the user (2026-12-12, through the hub):** shown the face with and without the normal and metal/roughness maps (Blender renders, not the game's lighting), the user wrote "The bottom looks fine for me" (the row without the maps: metal 0, roughness 0.9). The packaged copy already had no such maps; its roughness goes from 1 to 0.9 to match that render. A short line at the mouth corner and a faint one by the ear remain, and the user accepts them. PUB and PACK still wait.
- **New part in the split (2026-12-12, through the hub):** asked when the Toon + Outline shader should go in, the user wrote "Right after 008b". New order: 1 figure interface (008a), 2 static model (008b), 3 Toon + Outline shader, 4 skeleton with idle and walk, 5 flight, 6 punch and wind-up, 7 the rest and the model becomes the default, then the camera. 008b does not change. The part numbers written in specs 008a v1 and 008b v2 are the older 6-part ones; each spec's next version corrects them.
- **Open for the shader's own spec (not approved to build):** whether the **Brute**, the **Ninja** and the **Stage** get the look too; the final ramp and outline values (the style bench is to be re-run before they are locked); the frame-rate cost, because the outline effect draws the whole scene twice.
- **PUB, first half (2026-12-13, the user's words through the hub):** "הבחור עם השיער הלבן היה גרסה ישנה יותר אחר כך המשכנו לעבוד עליו והתמונות האלו הן העדכניות" (the one with the white hair was an older version; we kept working on it, and these pictures are the current ones: black hair, red belt, closed fists). So the packaged model is the right one. Still open: whether it is original enough for the public repo, and PACK. The `.glb` stays out of git until then.
- **PUB answered: A (2026-12-13, the user's words through the hub):** "תשאיר את האדומה, הוא מקורי ועבדתי קשה כדי ליצור אותו" (keep the red one; he is original and I worked hard to create him). The model may be committed, red belt and all. This is not an OK to push. The commit waits for PACK, so only one version of the file enters the history.
- **PACK answered: KTX2 (2026-12-13, through the hub):** after playing both versions the user wrote "I couldn't tell the difference so I assume the more optimal one". No format was named; the hub reads it as KTX2 and tells the user so. The trial with both versions stays on the local branch `trial/008b-texture-packing`, with the WebP file as the backup the user asked for.
- **KTX2 in 008b:** the model is now 993 KB (WebP: 2,196 KB) plus a 585 KB decoder that Vite takes from three.js into the build, so no decoder file is committed. Measured by recording the texture the game allocates in the built game on this PC: KTX2 becomes BC7, 5.6 MB of graphics memory; WebP becomes plain RGBA, 22.4 MB. Quality: 40.1 dB PSNR against the lossless source.
- **Found on the way:** when only the texture fails, three.js hands over the model without its colours instead of failing. A new test covers it (failed first), and it now counts as a failed load. Tried in the built game with the file missing, cut short, empty, with a damaged texture, and with no decoder: the stickman and one game warning each time (three.js adds its own error line when the texture is at fault).
- **Checks:** 640/640 tests, type check and build pass; the model seen in the dev server and in the built game. The tester's write-checks are PENDING with 17 wording items, which wait for the user.
- **Wording rulings (2026-12-13, through the hub):** asked for the answers to the wording page, the user wrote "Take all 5 picks": the builder's pick on every card (HEIGHT, WAIT, LOOK, MOVE, LOAD), which settles W1-W17. Spec 008b v3 records them and corrects the part numbers to the 7-part split. No behaviour and no file under `src/` changes. Next: a full verify round on v3.
- **008a merged (2026-12-13):** the user wrote "Yes, push 008a"; the branch was pushed, and the user merged pull request 16 into `main` (6453c96).
- **Verify 1 (tester, 2026-12-13, on 5463219, spec v3): PASS-PENDING-RULINGS.** 008b checks 334 PASS, 0 FAIL, 0 INCOMPLETE; 640/640 unit tests; old checks 113 PASS, 1 INCOMPLETE. The open one is old check 005-D1: 1 of 9 **Brute** throws slid along a box face for 3.0 m instead of going 7.8 m straight; the check passed when its group was run again alone.
- **Builder's read of 005-D1 (the user decides):** a gap in the check, not a game fault. Spec 005 says a box or wall stops the throw early and that criterion 10 is measured on open ground, and this throw started against a box. 008b changed no file under `src/sim/`, and the check runs without the model.
- **Ruling on 005-D1 (2026-12-13, through the hub):** the hub replayed the throw in the game and asked whether the slide along the box is fine or a bug. The user wrote "For now slide is fine , in the future I might replace that with something cooler". Spec 005 v1.9 records it; the game does not change. The later idea is not a request, so nothing is built for it. Next: the tester corrects its 005-D1 script and runs a short re-check.
- **Short re-check (tester, 2026-12-13, on 307cfae): PASS-PENDING-RULINGS.** Old check 005-D1 passes with the corrected script (14 throws, 7.79 to 7.81 m). Old check 005-G1, which ran in the same group, is INCOMPLETE: the **Brute** rested on a box edge above the still **Character** until the fight ended at 41 s; the check passed in the two fights after it.
- **Ruling on 005-G1 (2026-12-13, through the hub):** after a replay in the game, the user wrote "It's a bug". Spec 005 v1.10 records it. Cause, confirmed by running the **Brute**'s decision code alone: the 4 s give-up clock (004 item 16) counts only while the **Character** is above the **Brute** or something blocks its walk, so it never starts here. The bug is older than 008b, which changed no Enemy code. Nothing is fixed yet: whether it goes into 008b or into its own change, and what the **Brute** should do instead, wait for the user.
- **LOAD answer changed to B (2026-12-13, through the hub):** the user's note: "אין כזה דבר במשחק האמיתי ששחקן בוחר דמות ומקבל סטיקמן, זה כמו לשחק טאקן ולקבל מקל במקום, היחידי שמותר לו להיות סטיקמן זה הדמות הישנה לבדיקות" (in the real game a player never picks a character and gets a stickman; only the old test character may be one). The other four cards stay A. Read as: a failed load must not fall back to the stickman. Spec 008b v4 is a draft with that change; what the player sees instead waits for the user, so nothing is built. The change touches game code, so 008b needs another full verify round.
- **What a failed load shows (2026-12-13, through the hub):** the hub proposed a loading sign, up to 3 retries by itself (after 2, 4 and 8 s), a try that fails after 20 s without progress (replacing "no time limit"), and a message with a "try again" button. The user answered: "בהודעה פשוט תרשום: "המשחק לא נטען" ואז כפתור של נסה שוב שאמרת ואת ה20 שניות תעשה משהו שאני יכול לשנות בקלות אחר כך בהמשך הפיתוח". Spec 008b v4 is final with that and may be built in 008b. The stuck-**Brute** fix stays on hold.

## Run 187: 008b v4 build, the game waits for its fighter (2026-12-13)
- **Goal:** build spec 008b v4: no stickman instead of a chosen character.
- **Produced (test-first; commit f8c2c8b):** `src/render/modelLoad.ts` (retries, the time limit, downloads that report progress), `src/render/loadingScreen.ts` (sign, message, button) and a covering screen in `index.html`. The 20 s is `noProgressSeconds` in `MODEL_LOAD_SETTINGS`, at the top of `modelLoad.ts`; nothing else repeats it. `modelOrStickman` is gone.
- **Tests changed because the rule changed:** the two 008b tests that expected the stickman after a failed load now expect 4 tries and then a failure.
- **Why the game downloads the files itself:** three.js joins a retry to a stuck request for the same address, and it reports no progress for the decoder. Now every arriving part of the model and the decoder counts, and a failed try cancels its downloads. This also ends the endless wait on a damaged decoder.
- **Tried in the built game (built-in browser, downloads broken on purpose):** normal load; first try fails, then works (2 s later); missing, cut short, empty, damaged texture and no decoder: 4 tries at about 0, 2, 6 and 14 s, then the message and the button, with one game line in the console; a download that stops after half the file: a new try after about 20 s; a steady download of about 30 s: one try, not cut off; a damaged decoder: a new try after about 20 s; the button loads the page with the same address and the game starts; without the switch no model file is asked for. The dev server loads the model too.
- **Checks:** 650/650 tests, type check, build and `init.ps1` pass. Next: the tester updates its checks for v4, then a full verify round.

## Run 188: English loading text, and the Brute stuck above the Character (2026-12-13)
- **The user, through the hub:** "ההודעה תיהיה בשפה שהשחקן בוחר, בינתיים המשחק באנגלית אז באנגלית. תתקן עם זה את הBrute שנתקע". So the loading text is in English (spec 008b v5; the words are the hub's), and the stuck **Brute** is fixed inside 008b (spec 005 v1.11).
- **Cause of the stuck Brute:** it walks until it is right over the **Character**. When he stands against the box, its rounded body still rests on the rim there, so it never drops. It then steps back and forth over him, or walks back into the rim, counts that as "blocked" and hops. The 4 s give-up clock only ran while he was above it or it was blocked, so it kept starting over.
- **How common:** in a sweep around every box, Pillar and platform, 531 of 2,700 starts with the **Brute** on top never ended in a strike, a leap or leaving. Some of them stood on his head against the box, with the same missing clock.
- **Fix (test-first, commit 909c09f):** right over the **Character** on a rim, the **Brute** walks off the rim instead of turning back over him. The 4 s clock also runs while he is right below it, hopping or not. Wedged on his head against a box, the step-off now also tries the ways straight along the box face, and rises 5 cm for a step if every level way is closed; before, it could stand there forever, even in the "leaving" state.
- **Checked:** 24 new tests (`tests/brute-rim.test.ts`); no old test changed. A sweep of 10,170 other starts around every box, Pillar and platform: none stuck. In the built game both reported spots end in a strike (HP 100 to 75) within about 2 s, and the failed-load screen shows the English text. The "gives up after about 4 s" part is checked in the decision logic only: no spot on this Stage was found where the **Brute** cannot get down.
- **Checks:** 674/674 tests, type check, build and `init.ps1` pass. Next: the tester updates its checks for 008b v5 and 005 v1.11, then a full verify round.
- **Wording only, builder's call:** 008b reading 8 now says three.js may log its own line on every failed try; 005 v1.11 says what counts as a hop. No behaviour changed.

## Run 189: the tester's 17 wording items on 008b v5 and 005 v1.11 (2026-12-13)
- **Tester (write-checks, specs at 86228f7):** PENDING with 17 wording items, no verify round yet.
- **Settled by the builder, 15 items:** written into spec 008b v6 and spec 005 "Reading (v1.11)". They follow from the spec or the user's words, or the build does what both readings ask.
- **Two of them changed the build (test-first):** the loading sign used to appear only after the game's code had arrived, and went away before the first picture. Now a small script in the page shows it at once (V3) and the game takes it away with its first picture (V2). In the built game: on at 17 ms, off right after the first picture was drawn.
- **Measured for V16:** 1,216 strikes after coming down from a box, all with the **Brute**'s feet on the ground; 13 of the wind-ups began in the last metre of the slide.
- **Asked the user (V8 and V18 together):** whether the 20 s also cover unpacking.
- **The user's ruling on V8 and V18 (through the hub):** "A, להשאיר ככה". The 20 s also cover unpacking; a damaged decoder may fail late. Spec 008b v7, no code change. Next: the full verify round.

## Run 190: 008b verify 3 (2026-12-13)
- **Blind tester, full round on `abf8065` (008b v7, 005 v1.11): PASS.** 650 lines PASS, 0 FAIL, 0 INCOMPLETE; old checks 114 PASS / 0 FAIL; 005-G1 and 005-D1 both pass. Report: `docs/evidence/008b-rodin-model-3.md`.
- **Not covered:** a real slow connection, the public game's server, frame rate with the model on a real computer, and whether the model looks good enough (the user's eye).
- **Next:** the user's OK to push, then the PR. Only `docs/` changed after `abf8065`.
- **The user's verdict on the model's look, after playing it on `16a255c` (through the hub):** "המודל לא מושלם אבל זה דברים קטנים מידי בשביל שיהיה שווה את הזמן לתקן" (not perfect, but the things are too small to be worth the time). No model fixes now.

## Run 191: 008b merged, spec 008c v1 (2026-12-13)
- **008b:** the user approved the push and the PR in the builder's chat and merged PR 17 with a merge commit (b763491). A review by another model advised a squash merge; not followed, because the commit trail is part of the grade.
- **Goal:** the spec for part 3, the Toon + Outline look (`docs/specs/008c-toon-outline.md` v1). Waits for the user's OK.
- **Trial pictures first (throwaway code on a local branch, never merged):** the real model in the real game with the style test's preset (three steps, line 0.004), a softer one and a bolder one, and the preset on the fighters and on the whole **Stage**. They are on the question page.
- **Measured in the trial (RTX 4070 Ti, 1024 x 768):** one drawn frame took 1 to 3 ms with and without the look. The readings vary too much to name a difference; the build measures it again.

## Run 192: 008c look trial and spec v2 (2026-12-13)
- **Goal:** the user saw the hard light steps break into patches on the model and asked for a code fix on a copy before picking a look.
- **Cause:** the model's light directions are split along edges. That opens the black line's shell, and the few large triangles of the face turn hard steps into patches.
- **Trial (local branch, never merged):** one direction per spot for the line, and a rounded light for the face. The model file stayed byte-identical. In 36 before/after picture pairs no pixel changed outside the face light and the line.
- **Result:** the line got clean. The hard steps still left patches on ears, neck, arms and hands, and the face went flat.
- **Found by a second session in the trial:** an **Enemy** or a shuriken that appears later also got a line, and the 0.004 line covered hair, face and boots at play distance.
- **The user's choice after playing the variants (through the hub):** "For now lets stick with soft and thin line, fixing that issue is a time sink and will probably be doable with newer technology". Accepted: soft light, the clean line at 0.002. Rejected: the three hard steps, the face light, cleaning the model.
- **Spec 008c v2** written from that. It waits for the user's OK, also on who gets the look. Nothing is built yet. Not measured: the look's frame cost.

## Run 193: spec 008c approved (v3), build started (2026-12-13)
- **The user's ruling (through the hub):** spec v2 is OK, the look is only for **Spirit Warrior**, with one addition: "Build the look as one shared piece that any character model can turn on, but turn it on only for Spirit Warrior now." Written into reading 1.
- **Corrected by the builder:** the line is 0.002 of half the picture's height on upper and lower edges, but of half its width on the sides, so about 1 and 2 pixels on a wide screen. This is how the variant the user picked already looked.
- **Next:** the tester writes its checks while the builder builds, test-first.

## Run 194: 008c built (2026-12-13)
- **Goal:** spec 008c v3, test-first: 9 new tests (`tests/character-look.test.ts`), written before the code. Their first run failed as a whole, because the look did not exist yet; only the check for the 4 mm was seen failing on its own. No old test changed.
- **Built:** `src/render/characterLook.ts` is the one shared look; a character model turns it on for itself. Only the `?model=rodin` model does. The trial code was not merged. All its numbers sit in `CHARACTER_LOOK`.
- **Different from the trial, builder's call:** the trial's line used a list of face triangles that fits only this one model file, so it could not be shared. Instead the line lies 4 mm behind the body, for every model. Seen close up: his eye is as clean as in the variant the user picked, and a short piece of the line under his jaw is thinner or gone. At play distance no difference was seen.
- **Checked in the running game:** in 22 s with new Enemies, an erased Brute and Ninja and a shuriken, 22 things came into the scene later and none got the look. Without the switch, and with `character=test`, nothing has it. In pictures the line and the light stay on him standing, turned, flying and pinned, near and far.
- **Frame cost (RTX 4070 Ti, only the drawing of him on the Stage, middle of 21 rounds):** 0.80 ms with the look and 0.84 ms without at 1920 x 1080; 0.92 and 0.89 ms at 2560 x 1440. The rounds vary by more than that, so no cost could be measured. The look adds about 13 ms once, while loading. Not measured on a weaker computer.
- **Unchanged:** the model file, byte for byte. Only files under `src/render` changed. The known issues in the spec are still there.
- **Checks:** 692/692 tests, type check, build and `init.ps1` pass. Next: the tester's checks, then a full verify round.

## Run 195: the tester's 13 wording items on 008c (2026-12-13)
- **Tester (write-checks, spec v3 at 6912e40):** 13 wording items, no verify round yet.
- **Settled by the builder, all 13:** written into spec 008c v4. No code change. One known issue was added: faint flat patches round his eyes and nose, close up. They are in the variant the user picked; the user is told about it.
- **Measured first, so the stricter reading could be taken (T7, T12):** the game's own camera, 1920 x 1080, 7 heights from looking steeply up to steeply down, 8 turns each. On about 56,000 pixels of his edge 4 had no line beside them, never more than 2 together. Standing, flying and squashed: no gap. The line is on average 1.6 pixels thick, standing and squashed alike, and 1.4 to 1.6 in flight.
- **Next:** the full verify round.

## Run 196: the tester's last two wording items, and one small fix (2026-12-13)
- **Tester:** two items were added after Run 195, T14 and T15. Both settled by the builder with the stricter reading, in spec 008c v5.
- **Found while checking T15:** the edge of his ground shadow was slightly different from 008b (up to 21 of 255 on a pixel, in 29 of 72 views). The model file asks to be drawn from both sides, and the new material was drawn from the front only. The builder's own check of Run 194 had missed it.
- **Fixed, test-first:** the look keeps the sides of the model's own material. After it, 0 pixels outside him differ from 008b in 72 views (standing, squashed and flying, three camera heights, eight turns, 1920 x 1080; him, his shadow and the Stage, without other fighters in the picture).
- **The line measured again, for T14, with the game's smooth edges:** it is missing on none of about 64,000 edge pixels, and fainter than half on 194. In the two worst views no break is seen at real size. Without smoothing, which the game does not use, 12 pixels have no line, up to 9 in one flying view. The fix changed none of these numbers.
- **Checks:** 693/693 tests, type check, build and `init.ps1` pass. Next: the full verify round.

## Run 197: 008c verify 1 is a FAIL on one line; the cause is found, nothing changed yet (2026-12-14)
- **Tester:** full round on 8bbd21f. The light and the line pass everything. Criterion 6 (T15) fails: one or two points at the **Brute's** legs differ from 008b in 3 of 130 pictures, because its limbs stand up to about 0.01 mm elsewhere. Criterion 8 is INCOMPLETE for the same reason. Old check 005-D1 (about 8 m throw) failed on one short throw.
- **Cause of the limb difference, found by playing the same scripted fights in 008b and 008c and comparing every value:** three.js gives every new object a random ID. The look adds objects, so 008c draws 24 more random numbers while loading (892 instead of 868). The first **Brute** then spawns elsewhere, and the rounding of its first steps leaves its walking swing a tiny bit different (at most 0.00005 radians in these runs). That swing is kept when a new **Brute** comes.
- **Proof:** with the same random numbers at the start of the fight, 008b and 008c are equal to the last digit, limbs included. 008b with 24 extra random numbers equals 008c to the last digit, in four scenes. The random numbers are different in every real game anyway.
- **005-D1:** `src/sim` has no change since 008b, and the **Test Character's** fight is equal to the last digit in both. Staged on 008b: 7.80 m on open ground, 4.59 and 3.59 m with the box at (0, -12) in the way, 3.55 and 2.09 m against the pillar at (10, 8). 008c gives the same numbers.
- **Not decided by the builder:** whether the tiny difference is fine, and whether the old script is outdated. Both go to the user. No code or spec changed in this run.

## Run 198: the user's two rulings on 008c verify 1 (2026-12-14)
- **F1 and I1, the Brute's limbs:** accepted, up to 0.1 mm, with the single picture points it changes. Hits, damage and shown positions stay equal. Written into spec 008c v6.
- **Old check 005-D1:** the script is outdated. A throw that a box, wall or pillar stops or turns aside on the way may land short. Written into spec 005 v1.12. The tester corrects its script.
- **No file under `src/` changed** since the full round on 8bbd21f, so the next step is a short re-check.

## Run 199: 008c verify 2 (short re-check) is a FAIL on one line, and two more rulings (2026-12-14)
- **Tester, on f48f255:** 005-D1 passes with the corrected script (23 throws, 7.79 to 7.81 m). New F2: in a fight with both **Enemies**, the **Ninja's** arms and legs stand up to 163 mm away from 008b for about 1 second of 10. 008b against itself does the same when its random numbers differ. Old check 005-G2 failed in 1 of 3 runs, because the recording stopped in the middle of a leap; a 008b run failed the same way.
- **The builder's mistake:** the 0.1 mm limit in Run 198 came from runs that compared only the **Brute**. One of the builder's own runs had already shown larger swings with other random numbers, and the builder did not say so.
- **F2, the user's ruling:** "allow it". The walking swing may be at any point; hits, damage and positions stay equal, and an **Enemy** gets no line and no new light. Spec 008c v7.
- **005-G2, the user's ruling:** "Yes, fix the test". Spec 005 v1.13.
- **For a later spec, the user's words:** "put the models in the game in a way that is easily replaceable". It goes into the spec of the next model part (skeleton, idle and walk). After the model parts and the cleanup update, the user plans a new **Spirit Warrior** model of about 20,000 triangles.
- **No file under `src/` changed** since the full round on 8bbd21f. Next: a short re-check.

## Run 200: 008c verify 3 PASS (2026-12-14)
- **Tester, short re-check 2 on 7909569: PASS.** Nothing failed and nothing is INCOMPLETE. No full run is owed: the full round ran on 8bbd21f, and `src/` has not changed since.
- **The swing, checked again by the tester:** with the swing started at the same point in both games, no limb and no point of the picture differs. Old check 005-G2 passes in 4 of 4 runs with the corrected script.
- **Evidence:** `docs/evidence/008c-toon-outline-1.md` (the full round, FAIL on one line, later ruled on), `docs/evidence/008c-toon-outline-3.md` (PASS) and `docs/evidence/008c-builder-before-after.jpg` (008b left, 008c right, the same moment in the game).
- **The user played it next to 008b:** "Looks good".
- **Next:** the user's OK to push and open the PR.

## Run 201: 008c merged, draft spec 008d, the skeleton (2026-12-14)
- **008c:** with the user's OK in the builder's chat, the branch was pushed and PR #18 opened. The user merged it (24a6b4f, a merge commit); `main` has the same files as 4677ca5.
- **Goal:** a spec for part 4 of the model split: **Spirit Warrior** gets bones. Branch `feat/008d-skeleton` from `main`. Nothing is built yet.
- **Looked at a copy of the rigged model the user had made** (read only, with three.js in node; the original is untouched):
  - the body is the one already in the game: 16,000 triangles, the same size, and all 48,000 colour coordinates match, so the packed colours can be used again;
  - 59 bones and 10 clips. Idle (093), walk (089), sprint (067), boxing (004) and high kick (084) all end where they start;
  - 6,445 of 48,000 triangle corners have more than 4 bones. three.js keeps the strongest 4 and scales them up to a whole; 1,131 corners lose more than a tenth of their weight;
  - the fingers stay closed in idle, walk, sprint, boxing and kick.
- **What the numbers changed in the plan:** the part was called "idle and walk", but the game has no walk. **Spirit Warrior** runs at 15.1 m/s; the walk clip fits about 1.6 m/s and the sprint about 5.6 m/s. The draft uses the sprint. The user decides.
- **Produced:** `docs/specs/008d-skeleton-idle-run.md` v1 (draft) and its `feature_list.json` entry. A three-move test comes before any build, and the user rules on it. The spec includes the user's wish for models that are easy to replace.
- **Still open in the draft:** two lines wait for the text of earlier scan notes.
- **Next:** a question page with the spec for the user's OK.
- **Draft v2 (the same day):** the open lines are filled in. They came from a code review of 0522829 (2026-12-13), checked again on `main`:
  - the move the game reports is still put together in `main.ts`, and no test drives it from a real fight. It goes into the simulation in this part, with such a test;
  - the figure is not told whether he is on the ground, so he would run in the air. It is told in this part. One clock for all moves waits for the punch (part 6), and the up-and-down speed for the jump (part 7).
- **The scan notes of 2026-12-11, where they stand:**
  - browser checks that can pass falsely: still open. The scripts in `scripts/` still use fixed waits and a slow software browser. Proposed for the cleanup update, not started. The stickman that stayed after a failed load is gone since 008b;
  - model files: partly handled (packed colours, 1 MB, a check for failed loads). Still open: a size limit and marking `*.glb` as binary. The command that packs a model comes into the repo in this part, because swapping a model needs it;
  - the hips' own travel and one rule for bone names: both are in this spec (readings 6 and 7).

## Run 202: spec 008d approved, the three-move test starts (2026-12-14)
- **The user's answers (through the hub), all four A:** the sprint, up to 2 times its own speed (RUN); his legs hold still mid-step in the air (AIR); a new model comes with the same skeleton and bone names (SWAP); "spec 008d v2 OK. Start with the three-move test." (SPEC). Spec v3 records them.
- **Goal now:** only the three-move test, on the local branch `trial/008d-three-moves`. It is not merged. Checks by the tester, the code review and the build start only after the user says to go on.

## Run 203: the three-move test is ready to watch (2026-12-14)
- **Goal:** step 1 of spec 008d: the user watches sprint, boxing and high kick on the model with bones and rules on the skeleton.
- **Produced, on the local branch `trial/008d-three-moves` (890f70b, not for merging):**
  - `scripts/pack-rigged-model.mjs` adds the bones, the weights and three moves to the body the game already has. The body's points and packed colours stay as they were. The test model is 1.4 MB; the game's own model file is unchanged;
  - the line now bends with the bones (`characterLook.ts`); the soft light and the ground shadow bend by themselves;
  - a page of its own, `three-move-test.html`, on the game's **Stage** with its sun and camera distance. Buttons: move, distance, side and speed. Close up, the camera goes along with him.
- **Checked by the builder:** every button, and 216 pictures (3 moves, 3 distances, 4 sides, 6 moments). No errors. 693/693 tests. This is a trial, so the line was changed without a test of its own; the real build writes one first.
- **Seen by the builder, for the user to judge:** in boxing the right fist touches the cheek or goes into it, and he looks down at the ground. No gap in the line was seen in the pictures looked at.
- **Next:** the user watches it and rules: go on, fix the skeleton, or get a better model.

## Run 204: the skeleton is good enough, the chin gets fixed (2026-12-14)
- **The user's ruling on the three-move test (through the hub):** "Only issue I found was the chin flapping too much during the running animation but I don't see a problem with the skeleton". 008d goes on with this skeleton and model. Spec v4 records it, with criterion 13 and reading 13 for the chin.
- **Cause, measured on the copy of the rigged model:** the jaw bone holds no part of the body and never moves. The chin's points are tied 33-55% to the head and the rest to the neck. In the sprint the head turns up to 42 degrees against the neck, so the chin moved 4-5 cm in the head's own frame on every step (standing: 0.1 cm).
- **Two fixes compared** (how much the distance from chin to nose changes in the sprint; today 1.8 cm):
  - a calmer head, half the turn: 0.9 cm. Only halves it, must be repeated for every move, and the head swings more in the world;
  - the head alone carries the chin and jaw, fading out towards the throat: 0.1 cm, and it helps boxing and the kick too. Short edges under the chin stretch up to 2 times, where today the longest stretch is 1.6. **Picked as the proposal.**
- **Produced on the trial branch (ead8abc, not for merging):** `--steady-chin` in the packer, a second test model, and a Before/After switch with a face camera on the test page. Without the option the packer writes the same test model as before, byte for byte.
- **Checked by the builder:** pictures of both versions at the same 6 moments, in 3 moves from 2 sides; the four sheets looked at show a pulled, crooked mouth before and a steady face after.
- **Next:** the user watches Before/After and rules. Meanwhile the tester writes checks for v4 and the build starts.

## Run 205: 008d built, ready for the code review (2026-12-14)
- **Goal:** spec 008d v4 on `feat/008d-skeleton`, test first. The tester writes checks at the same time.
- **Produced:**
  - the fight itself reports the move (`Combat.move`); `main.ts` no longer puts it together. `tests/move-report.test.ts` plays real fights: five blows read right, left, right, left, right; the feet beam reads `superman` from its first step; a pin reads `pinned`;
  - every figure is told whether he is on the ground. A figure that forgets a move name does not compile (tried with an extra name: both figures failed to compile);
  - the line bends with the bones (`characterLook.ts`), and `modelMoves.ts` stands, runs, passes between them in 0.15 s and holds still in the air;
  - the model is two files now: the body with 59 bones (1.3 MB, was 1.0) and the moves (0.13 MB). `scripts/pack-rigged-model.mjs` makes both from the rigged .fbx;
  - a second body of plain blocks on the same bones (`tests/fixtures/second-body.glb`) for criterion 9, and a README part about swapping the model.
- **Decided alone:** the two clips do not travel over the ground, so nothing had to be taken out; the packer refuses a clip that does. While the feet beam flies him, his breathing stops too.
- **The chin:** the body is packed with the proposed fix. The check for it fails on a body without the fix (the gap from chin to nose changes by 1.5 cm) and passes with it. If the user also wants a calmer head, the moves file changes too.
- **Checked in the real game (headless, at 58-60 FPS, no errors):** standing, running four ways, a jump while running, the feet beam, the block body in his place, the stickman without the switch, and a body without bones ("The game didn't load").
- **Not checked yet:** the code review, the tester's round, and the user's look at the chin.
- **Self-check:** the first `init.ps1` run failed at `npm ci`, because a test server of the builder held a file in `node_modules`. After moving that server: install, 730/730 tests, build and smoke test all pass.

## Run 206: the chin fix is approved (2026-12-14)
- **The user's ruling, after watching Before/After (through the hub):** "Yes, use it". The head alone carries the chin and jaw. The body file already has this fix, so no code and no model file changes. Spec v5 records it.
- **Waits on:** the code review, and the user's answers on the 20 lines of the spec that the tester found can be read two ways.

## Run 207: code review round 1, and the user's finding in the air (2026-12-14)
- **Code review of abbd2b9:** FIX, two small items, both accepted and fixed in 8f3126f. One number (`MOVING_SPEED`) now decides from which speed he turns and from which he runs, with a test that failed first; two exports that nothing used are gone. 731/731 tests pass. The four LATER items stay for later.
- **The user played the build (through the hub):** "The freezing mid jump doesn't look good we need an inbetween animation". His ten moves hold no jump, and a new one from the model service costs credits. So the proposal is free: two poses, rising and falling, made from his standing move by turning single bones.
- **A trial, not merged (`trial/008d-air`):** a test page with today's freeze, the two poses, and one single pose, in four kinds of jump; the game plays it too. Looked at as film strips and in the game (60 FPS, no errors). With one pose he still looks frozen for most of the jump, so two poses are the pick.
- **Spec v6 is a draft.** Nothing of it is in the game code before the user's OK. The checks written for v4 are out of date for the air.
- **The user also found a gap between his feet and the feet beam in flight.** Confirmed: the beam starts 0.9 m straight below his middle, but in flight he lies along his way, so in level flight his feet are 0.9 m behind his middle and the beam starts about 1.3 m from them. The stickman shows it too, and 008d did not touch that code, so it is older. Whether it is fixed here or in part 5 is the user's choice.

## Run 208: the feet beam's gap joins 008d (2026-12-14)
- **The user's ruling on when to fix it (through the hub):** "Now, in 008d".
- **Tried on the trial branch:** the beam is drawn from the feet the player sees; its hits are not touched (no file of the simulation changed). First try rejected: at full width the beam hid most of him from the game's camera. Second try kept: it starts narrow at his feet and grows to its old width at its end. Looked at in the game from behind with both figures, and from the side on the test page.
- **Draft spec v6 now has criterion 15 and reading 14.** The fix covers the stickman too, so criterion 12 names that one exception. The user rules on the jump and the beam together; nothing of either is in the 008d code yet.

## Run 209: even legs, the other leg each jump, and a flip (2026-12-14)
- **The user, after watching the first try of the jump (translated from Hebrew):** the left leg leans too far to the side and looks slightly broken in the jump; each jump should go from the other leg; the double jump should be a flip.
- **The cause, measured:** in the standing move his left leg leans 19 degrees out and its toes point 52 degrees out (the right leg: 2 and 30). The model's own resting pose is even (7 and 6). The first air poses were built on the standing move and took the lean along.
- **Second try, on the trial branch:** the legs of the air poses start from the resting pose; every pose also has a mirrored twin, so the knee changes with each jump; the double jump turns the drawn body once around its middle, rolled up. No credits, no new move from outside. Looked at from four sides, close up, and in the game, also with the feet beam started in the middle of a flip.
- **For the user to choose:** the flip forward (the pick) or backward, and whether the standing pose gets its left toes turned in as well (52 to about 30 degrees; the ankle stays where it is).
- **Draft spec v6:** criteria 16 and 17 and reading 15 are new. Still nothing of it in the 008d code.

## Run 210: the feet beam leaves both feet (2026-12-14)
- **The user, after watching the beam's first try (through the hub):** "This feet makes the beam looks bad it need to fit better", and "the beam doesn't look like it comes from both of them". Rejected as it was.
- **The cause:** in flight he held the standing move, the same one whose left leg leans 19 degrees out. One foot was outside the beam.
- **Second try, on the trial branch:** a still flight pose made from the even resting pose: legs straight and together, toes back. The beam starts at the end of his toes, as wide as his two feet (0.28 m measured, beam 0.3 m), and its middle is the middle of his feet. Looked at from behind, from the side, at take-off, at the stop, and in the game.
- **Not touched:** where the beam hits and how much it hurts. The trial changes the simulation only by counting jumps.
- **Draft spec v6** has it in criterion 15 and readings 4 and 14. The user rules on the jump, the flip, the standing foot and the beam together.

## Run 211: the jump, the flip and the beam are approved; the standing pose is open (2026-12-14)
- **The user, after playing the trial (through the hub):** "Feet beam is almost complete would prefer if the hand I pointed to paralleled the other hand during the animation", "Flips and jump I like it", "I like the running animations and the jumps as well as the double jumps", "Something feels auraless in his standing pose".
- **The arm:** in flight his arms came from the standing move, whose right arm stands further out. His right arm is now the mirror image of his left one, measured from the even resting pose. Both hands are 0.23 m from his middle.
- **A fault of the trial page:** it showed the changed standing pose (left toes turned in) by default, also in the game link, without saying so there. So "auraless" may be about that pose and not about the one in the build. The hub got a link to compare the two.
- **Not ruled yet:** the standing pose and the stickman's beam. The build goes on without changing either.

## Run 212: the jump, the flip and the flight are built into 008d (2026-12-14)
- **Goal:** spec 008d v6, criteria 14 to 17, from the trial the user approved. Test-first.
- **Tests first:** 33 failed before the code was written, each because the behaviour was missing. Two checks of spec v5 were replaced, because v6 rules the opposite: the limbs that freeze in the air, and the standing pose during the feet beam.
- **Made:** the packing script turns single bones into six still poses (rising and falling with either knee, rolled up, flight) and keeps them in the moves file. One table in the code now says how much each of the eight moves has in the pose. The simulation counts jumps. The flip and the beam's start are only drawing.
- **Checked against the trial:** all 59 bones of all six poses are in the same place as in the approved trial. The standing and running moves and the body file are unchanged, number for number.
- **A test of mine was wrong, not the code:** it measured a foot that points straight down by its direction seen from above, which means nothing. It now measures how far the leg leans to the side (at most 9 degrees; the old fault was 19).
- **Result:** 772 of 772 tests, typecheck, build and smoke pass. Played in the real build with no page errors: both knees in turn, the flip, a blow in the middle of a flip, the beam level, and the stickman, who looks as before.
- **Open:** the user's ruling on the stickman's beam, the standing pose, and the three wording questions. Then code review round 2 and new tester checks for v6.

## Run 213: a stronger standing pose, the fighting stance, and the model on the plain link (2026-12-14)
- **The user, through the hub:** "When he stands its with the B pose , if 2-3 seconds pass he starts the A fighting stance animation loop". B is a pose the hub tried out on a page of its own; A is clip 040 from the user's file. And: "Don't bother fixing visual bugs for stickman, the stickman version is only for pure game logic, the model versions is the main one, in general I want to change the direct local link sending you to the stickman instead of the model one".
- **Measured first:** the standing clip has its right foot 18 cm away from where the fighting stance starts, so simply passing from one to the other would slide that foot.
- **Made, on a trial branch only:** pose B on top of the standing clip, breathing included, with both feet set flat where the fighting stance begins. The stance starts after 2.5 seconds of standing still. Measured on the drawn model: while he passes into it his feet move at most 3 mm, and the soles stay within 4 mm of the ground. The stance closes on its own first moment.
- **Looked at:** from four sides, through one whole round of the stance, and going from it into a run and a punch.
- **Draft spec v7:** criteria 18 to 20 and readings 16 to 18 are new; the open question on the Stickman's beam is closed; the Stickman is in the glossary with the rule that his looks are not fixed. Draft because the user has not seen the standing pose on the test page yet.
- **Said openly in the spec:** with the model on the plain link, a punch, a wave, a wind-up and a flinch show no arm movement until parts 5 to 7.
- **Not touched:** nothing of this is in the 008d code. The code handed over for review is still the one of Run 212.

## Run 214: measuring the gaps in the black line (2026-12-14)
- **The user, through the hub, on the tester's wording questions:** everything accepted except one: "only issue I see is the gap in outline only being a problem if I can notice it while playing, I expect geometrical analysis that alerts me to a problem you find if its realistic to notice while directly searching which I then say if I allow or ont".
- **Made, on the trial branch:** a measurement that draws him 4 times finer than a 1080p screen, marks every point as body, line or nothing, and reports every edge with no line beside it, with its length, place and time. It ran over standing, the stance, running, starting and stopping, both jumps, the flip and the flight, from 24 sides, at 6 m and at 3 m.
- **Does it really find gaps?** Holes cut into the line on purpose, 9 cm wide at the hands, were found at the right spot, and with the line switched off it reports his whole outline.
- **Wrong at first, then fixed:** it called the soles a gap. A sole seen nearly edge-on changes its depth so fast that it looked like an edge. Every find is now checked again 6 times finer, and one part in front of itself does not count. The first rule for "another part" was too strict and lost the jaw; colour decides too now. The last version was run again over everything.
- **Found:** no gap worth asking about in the outer line. Two inner places, the jaw in front of the neck and the forearm in front of the wrist. Both are open until the user rules; pictures are on the question page.
- **Also noticed while writing down the accepted wording:** in the new standing pose he is about 5 cm lower than in his resting pose, not the 3 cm of the old one that the card named. It is in reading 19 and on the page.
- **Not done:** no fix was tried, and the measurement is not in the 008d code yet. It goes in with the build, so it can be run again.

## Run 215: the second code review, the plain link, and the new way of standing (2026-12-14)
- **Goal:** fix the 3 faults of code review round 2 on 3e1f8fb, and build what the user ruled today: the plain link now, the standing pose "Fix 2, bigger", and the fighting stance. Spec 008d v7; the user still has to OK the version as a whole.
- **The review's faults, each with a failing test first:**
  1. After a feet beam that went up he took the rising pose. He now keeps the falling pose until he lands or jumps.
  2. A second jump while falling turned his arm 41 to 51 degrees in one picture. Now 12 at most, like a jump on the way up.
  3. A second jump during a blow had no flip. The flip now waits for the blow to end.
- **Not taken from the review:** its three LATER items. One suggested the falling pose whenever he did not jump himself; reading 4 says that someone thrown up by an Enemy rises as in a jump.
- **The plain link** opens the model; `?model=stickman` opens the Stickman and downloads no model file. The builder's own logic checks in `scripts/` now ask for the Stickman.
- **Standing:** the pose is made by the packing script and matches the one the user picked to less than a thousandth of a millimetre. The body file, the run and the poses in the air did not change. His fists stay at least 10 cm away from his clothes while he breathes.
- **Found on the way:** a Ninja's shuriken hurts him without moving him, and the figure could not know. The fight now counts every hit he takes, so that also ends the stance.
- **Changed tests, and why:** four tests of `tests/model-files.test.ts` and the address tests followed the old spec lines (8 s of standing still with no stance, the switch `model=rodin`). They now follow v7.
- **Checks:** 814 tests, typecheck, build and smoke test pass. In the built game every address of criterion 20 gives the right figure, at 60 pictures a second.
- **The black line, measured again on the final code:** the standing pose has no gap left that is worth asking about. The jaw, the bent arm, and the white sole against its boot are open. The last one was first left out as "a part in front of itself", but it is as long and lasts as long as the others, so the user rules on it too. The measurement stays on the local trial branch: it is a tool for the builder, not a part of the game.
- **Ruling (2026-12-14, through the hub):** the user allows the gaps at the jaw and at the elbow: "I barely found Allow both". The sole against the boot and a spot on the upper arm were not in the pictures they saw, so those two stay open.

## Run 216: the third code review is clean (2026-12-14)
- **Goal:** a fresh reviewer checks the fixes and the new parts of 008d, on commit a2c81e2.
- **Result:** CLEAN. The 3 faults of round 2 are fixed, and nothing new has to be fixed. The reviewer ran all 814 tests and broke 15 lines on purpose to see if a test notices.
- **Accepted now:** the steps of 008a and 008b in `feature_list.json` still looked for the Stickman on the plain link. They now open `?model=stickman`.
- **Left for the cleanup update:** three rules that no test protects (one of them is a test of Run 215 that cannot fail), and a few lines the two pose scripts share. The reviewed code stays as it is.

## Run 217: the user approves spec 008d version 7 (2026-12-14)
- **The question, through the hub:** "Do you OK the final plan (v7), including the two new tiny gaps?" **The answer:** "I am fine with your plan".
- **Written into the spec:** version 7 is approved. The white sole against its boot and the spot on the upper arm are allowed at the size that was measured. No gap is open now.
- **Also ruled, for part 6:** "for the melee animations I want us to plan before we add". So the melee animations start with a talk with the user, not with a trial.
- **Next:** the blind tester writes its checks for version 7.

## Run 218: a draft spec for a public link (2026-12-14)
- **Goal:** other people can playtest. The user chose the method, through the hub: "GitHub Pages". This branch starts from `main`; runs 201 to 217 are on the 008d branch.
- **Read:** GitHub's own help pages and Vite's page about publishing. They are linked in the spec.
- **Tried, with throwaway copies outside the repo:** the game of today, served from a folder the way GitHub does it, stays dark, because it looks for its code in the wrong place. With one setting changed, both `main` and 008d play at 60 pictures a second and no file is missing.
- **Made:** spec 009, version 1, with the steps only the user can do. Nothing is built or published.
- **Next:** the user's OK on the spec.

## Run 219: 009 built, nothing published (2026-12-15)
- **The user's OK, for building only:** "Yes, after 008", through the hub. The game goes online right after 008d is merged. Spec 009 v2.
- **Built, test-first:** one setting in `vite.config.ts` makes the addresses in the build relative. `.github/workflows/publish.yml` runs the tests and the build on every push to `main` and then publishes `dist`. The README names the link. 8 new tests; all 8 failed before the build, the first two because the page and its code asked for files at the root of the site.
- **Do the tests of the publishing file really fail?** The builder broke the file in eight ways (every branch, a manual start, no tests, ignored tests, publishing alone, the whole repo, a loose version, more rights). Each one was caught.
- **Played, in a browser without a window, from a folder `/agentic-course-project/`:** the plain link, `?model=rodin`, `?character=test` and `?debug=1` load, walk and run at 60 pictures a second. No file is missing.
- **Left out on purpose:** GitHub's step `configure-pages`, which Vite's example has. The game does not need to know its address, so publishing needs one part less.
- **GitHub's computers are slower:** all tests also pass on 4 and on 2 processor threads, far under the time limit. The list of packages has what Linux needs. Not checked: the tests on Linux itself, and the publishing.
- **Checks:** 701/701 tests, type check, build, `init.ps1` and `init.sh` pass.
- **Next:** the code review. After 008d is merged: take the new `main` in, then the full verify round.

## Run 220: write-checks for version 7, and the user's OK on the tester's wording items (2026-12-15)
- **Tester, write-checks on 66690d8:** 225 checks, status PENDING. A wording file with 11 items, V7-1 to V7-11. Runs 218 and 219 are on the 009 branch.
- **The builder's readings, with the user's OK through the hub:** "READ11. A: OK all 11 readings, as the game does today." Checked before asking: the hips in the stance go up to 24 cm from his spot (38 cm from side to side), no move turns the jaw, and in the built game he goes into his fighting stance while he charges ki and while he presses against a wall.
- **Also from the user, for later:** "later I plan that C will have an animation". Charging ki gets a move of its own in a later part. It is out of scope here.
- **Written:** spec version 8, wording only. No file under `src/` changed.

## Run 221: 008d verify 1 is a FAIL in 4 checks; the builder looked for the causes (2026-12-15)
- **Tester, full round on 66690d8:** 12 FAIL lines in 4 checks, 6 lines open on V7-11 (now settled by version 8), 52 INCOMPLETE, old checks 114 PASS and 0 FAIL.
- **The flight pose (reading 4):** it moved 5 to 10 cm in the tester's run. Played again in the built game with a measuring line in a throwaway copy: after the first 0.15 s the pose itself moves 0.00 cm, in level, steep and falling flights. What moves is his forward lean, which eases in over the flight, as in 007d.
- **One pixel with the Test Character (criterion 12):** 008d draws 4 more random numbers at the start than 008c (756 against 752, one new object), so an **Enemy's** walking swing starts elsewhere. Reading 11 allows this, as 008c did.
- **The second body sinks 8 cm (criterion 9):** its bones go exactly where Spirit Warrior's do (ankles at 11 cm, toe tips at -0.5 cm, scaled to size). Its feet are blocks that hang only on the foot bone and do not bend at the toes, so their front goes through the floor when the foot rolls. The fault is in the builder's test body, not in the game.
- **The chin (criterion 13):** points of the face that hang on the head do not move against the skull. The points that move 2 to 3 cm at the height of the chin hang on the neck and the shoulders: the collar right under his chin, which bends with the neck while his head turns.
- **Not changed yet:** all four go to the user first. No file under `src/` changed.

## Run 222: the user's rulings on verify 1, and why the second body's feet sank (2026-12-15)
- **The rulings, through the hub** (the hub showed the user the second body running and the feet-beam flight in the game): the chin stays as approved; the flight and the one pixel are fine ("the flight looks fine"); fix the test body, and find out why its feet sank; the 52 open lines are not passed on the builder's reading, so the tester judges them itself. Spec version 9.
- **Why the feet sank:** the moves stand him on his toes and bend them up. The test body's feet were single blocks on the foot bone, so they stayed stiff, and they also reached 3 cm further forward than his. To check that this is the cause, the builder made Spirit Warrior's own toes stiff in a test copy: his feet then sink 4.5 cm in the run too. So a real new model with stiff feet would sink the same way. Reading 7 now asks that the front of each foot hangs mostly on the toe bone.
- **Test-first:** two new tests for every body: no point of the body goes under the floor in any picture of the run (the old test looked at every fifth point in every sixth picture, and missed the 8 cm), and the front of each foot hangs mostly on the toe bone. Both failed for the old test body (-8.0 cm, and 0 of its weight on the toes) and passed for Spirit Warrior. The test body now has two blocks for each foot, and both pass.
- **Seen on the way, not a check that failed:** in the first few pictures after he starts to run from standing, the tip of a foot dips up to about 5 cm, while the two moves blend. It lasts under 0.1 s.
- **Checks:** 818/818 tests, type check, build and `init.ps1` pass. No file under `src/` changed.

## Run 223: the user's rulings on verify 2 (2026-12-15)
- **Verify 2** (a fresh tester, Opus, effort low, on 2b5233e): no FAIL; 3 lines open for the user: two new gap places and G2. Old checks 114/0. Report copied later with the final PASS.
- **Shown in the game:** the builder wrote a replay (a button for each gap, the allowed wrist gap to compare, slow motion and pause through the page's frame clock, no game code change) and tried every button twice in a headless browser. The hub showed it to the user in their browser.
- **Ruling:** "I literally couldn't find it in slow Allow both". Gap A (the inner elbow) and gap B (the wrist in the flight) are allowed. Spec version 10: reading 20 gets place 5 and the flight for place 2; new reading 23 explains G2 (two 008b tests renamed for the address change of reading 17), for the tester to judge.
- **Next:** a short re-check of the gap lines and G2. No file under `src/` changed since round 1.

## Run 224: the short re-check passes (2026-12-15)
- **Short re-check 3** (a fresh tester, Opus, effort low, on 2fb6402, spec v10): PASS, 0 FAIL, 0 INCOMPLETE. G2 passes: the tester read both renamed tests against 008c and found only the address change of reading 17. Gaps A and B are seen again at their allowed sizes. `src/` and the built game are byte for byte those of the full round 2.
- **Evidence:** the full round 2 report and the re-check 3 report are copied into `docs/evidence/`, with round 2's five gap pictures.
- **Next:** the user plays 008d; a push and a pull request only with the user's OK.

## Run 225: 008d taken into 009, spec 009 version 3 (2026-12-15)
- **008d merged:** the user merged PR #19 (84e8626, a merge commit). `main` was merged into this branch. Two conflicts: `vite.config.ts` keeps both settings (009's `base: "./"` and 008d's `.glb` files for the tests), and in this log runs 218 and 219 now stand between 217 and 220.
- **Spec 009 version 3, wording only:** the user's OK on the tester's items W1 to W13, through the hub: "כן, לאשר את כולן" (yes, OK all of them). They are written into reading 9 as the builder listed them for that OK.
- **Checks:** 826/826 tests (008d's 818 and 009's 8), type check, build and `init.ps1` pass. Played headless from the folder `/agentic-course-project/`: the plain link, `?model=stickman`, `?model=rodin`, `?character=test` and `?debug=1` all run at 60 FPS, he moves, and no file is missing; both model files load from the folder.
- **Next:** the short code review of the merge, then the full verify round of 009.

## Run 226: spec 009 version 4, the Stickman's address (2026-12-15)
- **Code review round 2** of the merge and version 3 (c50bba6): clean, nothing to fix, nothing new for later.
- **The user's answer**, through the hub, on adding `?model=stickman` to criterion 2: "Yes, add it". Spec version 4: criterion 2 names it, and the table of what playtesters see has a line for it. It was already played from the folder in Run 225 (60 FPS, no file missing).
- **Next:** the full verify round on version 4.

## Run 227: 009 verify 1, and the user's ruling on the local jump (2026-12-15)
- **Verify 1** (a fresh tester, Opus, effort low, on 6e0991a, spec v4): no FAIL, old checks 114/114, six lines of criterion 3 open, criterion 8 owed after the merge. The report is copied into `docs/evidence/`.
- **The six lines:** the tester's local visits read the jump while a **Brute** was hitting him (0.01 to 0.02 body lengths), and the starting commit read the same. The builder played the same visits headless: the jump left the ground in all 16, up to 2.17 body lengths with the **Enemies** erased.
- **Ruling:** the user played this commit on the developer's computer instead of a re-check: "it worked". The six lines pass. Spec version 5, reading 10.

## Run 228: a draft spec for installing the game (2026-12-15)
- **Goal:** the user asked, through the hub: "can we make it a one click install for the game? like you double press the game icon and it opens a script that installs it?" Of three ways (an installable web app, a program file, an install script) the user chose the first: "1".
- **Research:** a subagent (Sonnet) read the browsers' own pages on what a site needs to be installable, which browsers install, how an installed app updates, and a site in a folder. Gemini was not reachable. The sources are linked in the spec.
- **Produced:** spec 010 version 1, a draft with three lines open for the user: the name, online only or also offline, and the icon. An entry in `feature_list.json`. This branch starts from `main`; runs 218, 219, 225 and 226 are on the 009 branch.
- **Next:** the user's OK on the spec. Building starts only after that OK and after 009 is merged.

## Run 229: 009 short re-check 2 passes (2026-12-15)
- **Short re-check 2** (a fresh tester, Opus, effort low, on c9d4855, spec v5): PASS. The six ruled lines of reading 10 pass, with the Enemies erased by the game's own keys at this commit and at 84e8626 alike; 826/826 tests, build and `init.ps1` pass; `src/` unchanged since verify 1. Criterion 8, the live link, is checked after the merge.
- **Evidence:** the report is copied into `docs/evidence/`.
- **Next:** a push and a pull request only with the user's OK. Before the merge, the user switches Pages on (Settings, Pages, Source: GitHub Actions).

## Run 230: 009 is online (2026-12-16)
- **Merged:** the user merged PR #20 (e31926a, a merge commit). The publishing run on `main` passed: `npm ci`, `npm test` and `npm run build`, then the upload and the deploy. Pages publishes from GitHub Actions.
- **Criterion 8, the live link:** https://elaiwolf11-hub.github.io/agentic-course-project/ opens and plays, checked by the builder in a headless browser: the plain link, `?model=stickman`, `?model=rodin`, `?character=test` and `?debug=1` all start at 60 FPS with no missing file, and he moves. In one visit the **Test Character** did not move (he stood against something); in two more visits he moved.

## Run 231: 009 criterion 8 passes (2026-12-16)
- **A one-check tester run** (a fresh tester, Opus, effort low) on the live link, merge commit e31926a, spec v5: PASS, 1/1. Nothing on GitHub was changed. The report is copied into `docs/evidence/009-play-online-3.md`. With it, every criterion of 009 has passed.

## Run 232: 010 built, one old test waits for the user (2026-12-16)
- **Spec:** 010 version 2, approved by the user ("OK all three, A for offline"). Main with 009 was merged in first; the log and the feature list kept both sides.
- **Write-checks:** released for a fresh tester (Opus).
- **Built, test first:** `tests/install.test.ts` (6 tests) failed 5 of 6 before the build; then `public/manifest.webmanifest`, `public/icon-192.png` and `public/icon-512.png`, the tab title **Spirit Warrior**, and a README part "Install it". Removing the large icon makes its test fail again.
- **The icon** is drawn from the model by a developer page, `scripts/icon/` (the game's own loader and look, the page's dark colour, a light from behind for his hair).
- **Found by Chromium:** a relative `id` in the manifest resolves to the site's root, not the game's folder, so the app has no `id` and is named by its start address. A test now holds this.
- **Self-check:** type check passes; 831 of 832 tests pass. The one failing test is 009's "the page asks for its code inside the folder, and the code is there": it looks for every linked file in the bundle's output, which does not list files copied from `public/`. The builder asked the user before changing it.

## Run 233: 010 self-check green after the user's rulings (2026-12-16)
- **The user's ruling:** "Yes to both, just so you know both the icon and name are temporary and I let you chose them to have something exist". 009's folder test now also finds files copied from `public/` (a link to a missing file still fails it). The icon is approved. Spec version 3, reading 8, says where to swap the name and the icon.
- **Self-check:** 832/832 tests (87 files), type check, build and `init.ps1` pass. The build goes to the code reviewer.

## Run 234: 010 code review round 1, the fixes (2026-12-16)
- **Review round 1** (a separate reviewer, on c14f171): FIX, with no bug found. All three items are fixed:
  1. **The copied test setup:** one helper, `tests/builtGame.ts`, builds the game and lists `public/` for both the folder test and the install test. Vitest runs each test file on its own, so the game is still built once per file, about 0.3 s each.
  2. **The colour copies:** a new test ties the manifest's two colours and the page background to the page's theme colour. It failed when the manifest's colour or the page's colour was changed by one step.
  3. **The icon page's two data attributes:** its comment now says a headless browser reads them.
- **LATER, left for the cleanup update:** the root check knows only `/assets` and `/models` (later.md #18; 010 adds files at the top of `public/`); the README's copy of the placeholder name is not checked.
- **Self-check:** 833/833 tests (87 files), type check, build and `init.ps1` pass.

## Run 235: 010 write-checks and the wording rulings (2026-12-17)
- **Write-checks** (a fresh tester, Opus, on spec version 2): 55 checks, and 13 lines that read two ways (W1 to W13).
- **Rulings:** the builder proposed a reading for each; the user answered "Yes, OK all 13". Spec version 4, reading 9. No criterion changed, and the build is unchanged since review round 2 (CLEAN).
- **Next:** the full verify round on this commit.

## Run 236: 010 verify 1, and the user's ruling on 009's test setup (2026-12-17)
- **Verify 1** (a fresh tester, Opus, effort low, on 38f0626, spec v4): no FAIL, old checks 105 PASS and 13 replaced by later features, one line open. The report is copied into `docs/evidence/`. Lines that need a real install in Chrome or Edge (the install itself, the app window, the icon) are for the user after the merge.
- **The open line, R4-TESTS-SAME:** the builder's wording of W7 named only the one allowed line in 009's test, and left out that the code reviewer's fix had moved that test's setup into `tests/builtGame.ts`. The user ruled: "Yes, that's fine". Spec version 5, reading 10.
- **Next:** a short re-check of that line, which also asks why the old checks counted 114 in 009's round and 105 now.

## Run 237: 010 short re-check 2 passes (2026-12-17)
- **Short re-check 2** (a fresh tester, Opus, effort low, on a89f158, spec v5): PASS. R4-TESTS-SAME passes under reading 10; 833/833 tests, the build and a smoke play pass; `src/` and `tests/` unchanged since verify 1. The report is copied into `docs/evidence/`.
- **The old-check count, corrected:** verify 1 said "105 / 105", and Run 236 repeated it. The tester compared the two runs line by line: the same 129 checks, **114 PASS**, 14 replaced by later features, 1 info, 0 FAIL, as in 009's round. No check was left out; 105 was a counting slip.
- **Not checked before the merge:** the real install in Chrome or Edge, the app window, the icon on the desktop. The user tries them on the live link after the merge.

## Run 238: 010 is online, and the user installed it (2026-12-17)
- **Merged:** the user merged PR #21 (41354d5, a merge commit). The publishing run on `main` passed (run 50141220345, 3 min 7 s).
- **The live link:** the page's title is **Spirit Warrior**, it links the app description and the theme colour, and the app description and both icons answer (192 and 512 pixels, PNG). Headless Chromium reads the live app with no errors: name Spirit Warrior, its own window, start address and app id both the game's folder.
- **The user's check:** the user installed the game from the live link: "worked". This covers the lines the headless tester could not check (the real install, the app window, the icon).

## Run 239: a draft spec for a small cleanup before flight (2026-12-17)
- **Goal:** the user picked "small cleanup" before flight: only what flight (part 5) and melee (part 6) will touch, with no change in the game.
- **Agent run:** a read-only subagent (Sonnet) mapped `src/sim/combat.ts` (758 lines): which parts are Spirit Warrior's moves, the feet beam, the Enemies and the fight as a whole; who imports it; and the six test files that copy the fight setup (four skip `Combat.beforeStep`). Gemini was not reachable, so the subagent did the reading.
- **Output:** spec `docs/specs/011-small-cleanup.md` version 1 and its `feature_list.json` entry. One line is open for the user: U1, whether the README's Controls table gets Spirit Warrior's keys now.

## Run 240: spec 011 version 2, per-move stats (2026-12-18)
- **Input:** a research report on move architecture (five agents, gathered by the hub) proposed two cheap steps with no behaviour change. The user decided, through the hub: "Add only Step 2 to `011`, and move Step 1 to `012` to keep the `011` diff small", with three rules: co-op is 1–4 player PvE with host authority; per-move stats are strictly read-only and read through `getMoveStats(moveId)`; 012's fight state is per-fighter `FighterState` records.
- **Output:** spec 011 version 2. Behaviour 4 and criterion 6 move the 52 numbers of `src/sim/spiritConfig.ts` (read by nine files) into read-only stats records with the same values. Readings 6 to 8 hold the user's rules and where the numbers that belong to no move go. 012 is named as the next feature. Still a draft: U1 is open.

## Run 241: 011 build, part 1 (2026-12-18)
- **Goal:** spec 011 v4, criteria 4 and 6 and the reviewer's items 2 and 14. Test first for each part.
- **Agent run (Sonnet subagent):** moved the 23 files that read the loose constants onto `getMoveStats` / `getSpiritStats`, from a fixed name mapping. **Accepted** after a line-by-line check: every changed line differs from the old one only by that mapping. One test title kept its old wording ("costs WAVE_COST ki") on purpose. 839/839 tests, tsc clean.
- **Built by the builder:** the read-only stats records (`tests/move-stats.test.ts`: the 52 values and a run-time throw on a change, red then green), the shared `castFigureShadow` and the shared `layRod` (each red then green).
- **Commits:** 71dc8c8, 05c2581, 04a16f9, 0dccc91, 4b2748b.

## Run 242: 011, the shared fight setup in feet-beam-combat; the user's ruling on D13 (2026-12-18)
- **Finding:** in the game's own step order, the D13 test ("held through the hit … stays stunned until it really stops") never built its scene. `beforeStep` stops the sideways speed on the press step, the run drifts 0.01 m, and Spirit Warrior pressed on the stunned Brute without shoving it. Spec 011 reading 3: stopped and asked.
- **The user's ruling, through the hub:** "A": change only that test's run-up, so the shove happens in the game's order; the stun check stays as it is.
- **Done:** a search over run-ups 12 to 24 m and releases 2 to 6 m, picking only on "does the scene happen". 29 of 35 build it, and 28 of those hold the stun. Picked 14 m (12 and 16 m work too), same 4 m release. 32/32 in the file, no assertion changed.
- **For the user, later (no change in 011):** with a 24 m run-up and a 2 m release, the stun ends at the same step as one last 0.14 m nudge, 4 steps after the beam was let go. The test reads that nudge as a shove after the stun. This is old behaviour, the same as on main.

## Run 243: 011 build, the split of combat.ts (2026-12-18)
- **Agent run (Opus subagent):** split `src/sim/combat.ts` (755 lines) into `SpiritFighter`, `FeetBeamMove`, `BruteFight`, `aimLine` and `fightHost`; `combat.ts` is now 390 lines and keeps its exports. It also moved the stats reads into the functions that use them. **Accepted** after the builder's own run: tsc clean, 843/843 tests, the fight trace recorded on 41354d5 unchanged, build and init.ps1's smoke test OK, no test file touched.
- **Beyond the brief (accepted, told to the user):** the Brute's step, pin and shockwave moved into `BruteFight`, built like the existing `NinjaFight`. Without that, `combat.ts` stayed near 494 lines. `Combat` still owns the Brute's spawns, erase, pause and defeat.
- **Odd old code kept on purpose (spec reading 1), for the user:**
  - Run-over clears the beam but not `beamHeld`, `beamBroken` or `throwsSeen`. It also leaves the hit count, so the "hits taken" count runs on across Run overs.
  - The Test Character also runs the ki keys. His unused ki starts full, so Ctrl+Space drops his move keys and stops his run for one step.
- **Commit:** f1384e7.

## Run 244: 011, code review round 1 fixes (2026-12-18)
- **Input:** reviewer report `011-small-cleanup-1.md` at 5b56d3f, verdict FIX, 2 items. Neither is a bug, so neither needs a failing test first.
- **FIX 1:** `pushOf` is no longer exported (it had no outside user).
- **FIX 2:** the fight trace steps through `gameStep`, no longer a copy of the game's step order. The trace hashes are unchanged.
- **LATER, left as the reviewer asked:** the super menu's wave cost has no test; the `FightHost` id switches; `cameraAim` in feet-beam-combat.
- **Check:** 843/843 tests, tsc, build, init.ps1 smoke OK.

## Run 245: spec 011 version 5, the wording rulings (2026-12-18)
- **Input:** the tester's wording file (W1 to W19) and the builder's picks. The user, through the hub: "OK all 19".
- **Output:** spec 011 v5 with the 19 rulings. No code change; the verify round is released at this commit.

## Run 246: 011, the ruling on verify check C3-USED (2026-12-18)
- **Input:** verify round 1 (`011-small-cleanup-1.md`): 0 FAIL, 1 INCOMPLETE (C3-USED: a 12-step loop in feet-beam-combat stepped the fight itself). The user, through the hub: "A: fix the loop".
- **Done:** the loop calls the file's own `act()`, which goes through `gameStep`; no assertion changed, 32/32 in the file. Spec v6 holds the ruling, limited to the six files of W9. Other test files that step the fight are outside criterion 3; listed here for the later full sweep: brute-head, brute-leap-world, combat, debug-hooks, figure-hand-point, ninja-world, ninja-cooldown, brute-knockback.

## Run 247: 011 verified (2026-12-18)
- **Verify round 1** at b3c58a9: 0 FAIL, 1 INCOMPLETE (C3-USED, ruled "A: fix the loop"). Old checks: 114 PASS, 0 FAIL (14 REPLACED, 1 INFO).
- **Short re-check 2** at 305f27f: **PASS**, with no `src/` change since round 1. Code review: CLEAN (round 3).
- **Evidence:** `docs/evidence/011-small-cleanup-1.md` and `011-small-cleanup-2.md`, copied from the blind tester's reports.

## Run 248: 011 pushed, PR #22 opened (2026-12-18)
- **Input:** the user, through the hub: "Push and open PR".
- **Output:** branch chore/011-small-cleanup pushed (the pre-push hook passed), PR #22 opened with the pr-evidence text. The user merges.
- **Merged** by the user ("Merged"), merge commit b5e23ba. Publishing run 50301119073 passed; the live page answers 200.

## Run 249: spec 012 version 1, per-fighter FighterState (2026-12-18)
- **Input:** the user, through the hub: "Yes, start 012"; the user's rule of 2026-12-18 for Step 1: "per-fighter `FighterState` records, not one global singleton". The hub noted that buffs are per fighter. The builder mapped every value the fight changes on main b5e23ba (Combat, SpiritFighter, FeetBeamMove, BodyHits, BruteFight, NinjaFight, the actors).
- **Output:** spec 012 v1, a draft. It has 3 behaviours, 5 criteria and a table of where each value goes. The **Enemies**' state is out of scope. Two questions are open for the user: U1 (`getMoveStats` with the fighter, now or when buffs come) and U2 (Run over per player or per fight).

## Run 250: spec 012 version 2, approved (2026-12-18)
- **Input:** the user, through the hub: "OK spec, A and A" (U1 A: `getMoveStats(moveId)` stays, with a per-fighter wrapper when buffs come; U2 A: the Run-over countdown is each player's own).
- **Output:** spec 012 v2 with the answers. The builder also fixed a slip in criterion 2's wording: `Combat` keeps changing its fight-wide spawners, as the table already said.

## Run 251: 012 tests first, then the refactor by an Opus subagent (2026-12-18)
- **Input:** spec 012 v2 (approved). The builder wrote `tests/fighter-state.test.ts` first and watched it fail (`fighterState` does not exist yet). It covers criteria 2 to 4: a plain record that stays plain through every move and a Run over; the fight's numbers read from it; no record changed once made; two fighters never share state; only Combat's record and spawner change; read-only types, checked by tsc.
- **Agent run:** a subagent (Opus) moves each Character's changing values into `FighterState`. It must keep `tests/fight-trace.test.ts` and every other test unchanged and passing. Its result and the builder's review follow in the next entry.

## Run 252: 012 built, the subagent's result reviewed (2026-12-18)
- **Subagent output (Opus):** `src/sim/fighterState.ts` (117 lines: `FighterState`, `initialFighterState`, `afterRunOver`) and `src/sim/punchSlashMoves.ts` (64, the **Test Character**'s punch and slash, out of combat.ts). Changed: combat.ts 375, spiritFighter.ts 182, feetBeamMove.ts 85, bodyHit.ts 160 (now plain functions). Combat holds the record in one field and builds a new record on each change; the move code returns new parts of it. The agent also compared a full dump of every Combat getter and event, for both kits through 15 Run overs, before and after: byte-identical.
- **Accepted, with two fixes by the builder:**
  - **My own test had two bugs, found by the agent.** It used `"spirit"`, which is not a move set, so its "Spirit Warrior" fights played the **Test Character**; it also had an unused import. Fixed: Spirit Warrior is `"combo-knock"`. The tests now check more, not less; no assertion changed.
  - **One full test run timed out the fight replay** at 5.3 s (the limit was 5 s). It was not a changed fight: alone, the replay takes 0.2-0.5 s, the same as main's code, and 3 later full runs passed. The per-test limit is now 20 s (`vite.config.ts`); the replay test is unchanged.
- **Odd old behaviour kept (reading 1):** Run over resets health, cooldowns, slashes, the combo, ki, ki blasts, the beam's on and timers, and the body hits. It keeps hits taken, the last blow's pushes, the next ki blast's id, the beam's held time, broken flag and throws seen, the move clock and flying. `Combat.ki` stays null for the **Test Character**, though its record carries a starting ki.
- **Checks:** tsc clean; 91 files, 850/850 tests (843 old plus 7 new); the fight replay passes with its traces untouched; build OK; init.ps1's smoke test passed.

## Run 253: 012 self-check, and proof the new tests can fail (2026-12-18)
- **Stronger tests (cae0b5b).** These are my own new tests, made stricter; no assertion was weakened. Criterion 4 now steps two fights in turn and checks that each fighter gets exactly the records it gets fighting alone, which catches a counter shared by every fight. Criterion 2 now also walks the **Test Character**'s moves (the new `PunchSlashMoves`).
- **Three throwaway bugs, each tried alone and then undone.** Each made exactly the expected test fail:
  - A changing field in `SpiritFighter` failed criterion 2.
  - Changing the record in place failed "no record changed once made".
  - One ki-blast counter shared by every fight failed the new criterion 4.
- **A reading to bring to the user if the tester asks.** Behaviour 2 says the move code gives back "a new one" (record). The built code gives back a new part of the record, and Combat makes the new whole record from it. Combat must do the merge because a hit dealt mid-move already changes the record's health. Every record is still new and never changed in place.
- **Self-check at cae0b5b:** tsc clean; 91 files, 852/852 tests; init.ps1 OK (install, tests, build, smoke test).

## Run 254: 012 code review round 1, the FIX item (2026-12-18)
- **Input:** reviewer report `012-fighter-state-1.md`, verdict FIX. One FIX item: five exports that nothing outside their own file uses (`initialBodyHits`, `FeetBeamState`, `BeamPart`, `SpiritPart`, `PunchSlashPart`).
- **Done:** the word `export` is removed from all five; a search of `src/` and `tests/` showed each name used in its own file only. tsc is clean, 852/852 tests pass. The three LATER items are left for later, as the workflow says: a new fighter value goes in four places; Combat merges a move's result three times; the 20 s time limit covers every test.
- **Also:** the tester's 18 wording questions (W1-W18) arrived. The builder's reading for each goes to the user through the hub; the rulings go into the spec once the user answers.

## Run 255: spec 012 version 3, the wording rulings (2026-12-18)
- **Input:** the tester's wording file (W1-W18) and the builder's picks. The user, through the hub, after the hub summarized the picks: "Approve." (all 18).
- **Output:** spec v3 with a "Wording rulings" table. The code review is clean (round 2, at d8dfd0d); no `src/` change since. The full verify round 1 is released.

## Run 256: 012 verify round 1, and the user's ruling on C4-TEST-READ (2026-12-18)
- **Verify round 1 at ae46d64:** PASS-PENDING-RULINGS, with 0 FAIL. All 63 game scenes match main on play, sound and picture. The old checks give the same results on both commits when run alone. One check was INCOMPLETE: C4-TEST-READ.
- **The ruling:** the user, through the hub: "So from what I understood the issue isn't in this version but the test is broken, so for this version pass, but in the next update fix the test". Spec v4 holds it.
- **Owed in the next update:** in `tests/fighter-state.test.ts`, the criterion-4 test's last line (`expect(one.combat.fighter).not.toEqual(before)`) must compare the stepped fighter with its own record from before the step, not with the other fighter's record.
- **Next:** a short re-check of C4-TEST-READ sets the final status. No `src/` change since round 1.

## Run 257: 012 verified (2026-12-18)
- **Short re-check 2** at 6c4c79d: **PASS**, with no `src/` change since verify round 1 (ae46d64). Code review: CLEAN (round 2).
- **Evidence:** `docs/evidence/012-fighter-state-1.md` and `012-fighter-state-2.md`, copied from the blind tester's reports.


## Run 258: 012 pushed, PR #23 opened (2026-12-18)
- **Input:** the user, through the hub: "Push and open PR".
- **Output:** branch refactor/012-fighter-state pushed (the pre-push hook passed), PR #23 opened with the pr-evidence text. The user merges.
- **Merged** by the user ("merged"), merge commit ebf7c9c. Publishing run 50328135354 passed; the live page answers 200.

## Run 259: owed in the next update, the user's rulings (2026-12-18)
- **C4 test line** (verify check C4-TEST-READ, spec 012 v4): in `tests/fighter-state.test.ts`, the criterion-4 test's last line must compare the stepped fighter with its own record from before the step.
- **Reviewer LATER item 1 of review 012-fighter-state-1** ("A new fighter value goes in four places"). Today a new value means four edits: `FighterState`, `initialFighterState`, `afterRunOver`, and the move's `*Part` type. A value left out of `afterRunOver` carries across a Run over with no comment. The user, through the hub: "Fix in next update". The reviewer's direction: each move owns its slice of the record, with its start and Run-over values, so a new value is one edit.

## Run 260: spec 013 v1, a draft for the user's OK (2026-12-18)
- **Input:** the user, through the hub: "Fix the bugs and in the mean time we plan the new spec". The two items owed from 012 (Run 259).
- **Output:** `docs/specs/013-fighter-state-fixes.md` v1 (write-spec skill) and its `feature_list.json` entry. One open choice for the user, U1: A, one place per fighter value (the builder's pick, the reviewer's direction); B, one type-checked Run-over list.
- **Next:** the user's OK on the spec and U1, then write-checks and the build.

## Run 261: spec 013 v2 approved; write-checks requested (2026-12-18)
- **Input:** the user, through the hub: "A" (spec 013 OK, U1 A: each fighter value written in one place).
- **Output:** spec 013 v2 with the ruling; U1 B dropped. Write-checks request for the blind tester (the hub starts it, Opus). The build starts in parallel, test-first.

## Run 262: 013 built test-first (2026-12-18)
- **Input:** spec 013 v2 (U1 A).
- **Tests first:** 7d37212 fixes the criterion-4 line (a throwaway with no steps made it fail, then undone). d757e71 adds `tests/fighter-values.test.ts`: every value in exactly one table; start and Run-over records deep-equal to hand copies of main ebf7c9c's functions; a `@ts-expect-error` value with no Run-over rule; `FighterState` the same type as the tables' record. Red before the build.
- **Build:** `src/sim/fighterValues.ts` (`FighterValue`, `startsAfresh`, `keptOverRunOver`, `ValuesOf`). Tables: `FIGHTER_OWN_VALUES` (fighterState.ts), `PUNCH_SLASH_VALUES`, `SPIRIT_VALUES`, `KI_SHOT_VALUES`, `BEAM_VALUES`; `BodyHitsState` moved to bodyHit.ts. The tests caught one bug on the way: Run over passed the old health into `initialHealth(maxHp)`; fixed by calling each start with no arguments.
- **Decided alone:** `flySlashes` and `flyKiBlasts` keep their one-value `Pick` return types (not move part types under reading 4; a new value never edits them). The record's key order changed (no test or trace depends on it).
- **Self-check:** tsc clean, 92 files / 857 tests pass, build OK, init.ps1 OK. A throwaway flip of hitsTaken to start afresh failed criterion 3, then undone.

## Run 263: 013 code review round 1, FIX (2026-12-18)
- **Input:** the reviewer's report 013-fighter-state-fixes-1 (via the hub): one FIX, one LATER.
- **FIX 1:** `BodyHitsState` in bodyHit.ts was exported but used only there; `export` removed (`initialBodyHits` stays exported for feetBeamMove.ts).
- **LATER 1 left for later:** three type-only import cycles through fighterState.ts (safe today; fix: move `MoveResult` to fighterValues.ts).
- **Self-check:** tsc clean, 92 files / 857 tests pass, build OK, init.ps1 OK.

## Run 264: 013 code review round 2, CLEAN (2026-12-18)
- **Input:** the reviewer's report 013-fighter-state-fixes-2 (via the hub) on 96f7062: CLEAN.
- **Next:** the write-checks tester's wording questions, then the full verify round.

## Run 265: spec 013 v3, the user's wording rulings (2026-12-18)
- **Input:** the tester's wording file (W1-W17) and the user's answers through the hub, after the hub explained the builder's picks in four groups: all 17 as picked ("Ok Group 4" for W13 and W17).
- **Output:** spec 013 v3 with a "Wording rulings" section. No `src/` change. The full verify round is released next.

## Run 266: 013 verify round 1 FAIL (C4-ONE-EDIT), fixed (2026-12-18)
- **Input:** the blind tester's report 013-fighter-state-fixes-1 (via the hub): FAIL on C4-ONE-EDIT only; everything else PASS or INFO, 0 INCOMPLETE. A value added to a move's table did not compile: the move code built its part by naming every value (spiritFighter.ts, punchSlashMoves.ts, feetBeamMove.ts). A clear spec line (behaviour 3, "A new value is one edit"), so fixed without a ruling.
- **Red first:** a throwaway probe added one value to each of the five tables: `tsc` gave 10 errors in `src/` and 2 in `tests/fighter-values.test.ts` (its hand copies of main's records).
- **Fix:** `partOf(table, record)` in fighterValues.ts; each move starts its part from the fighter's own values of its table and changes only what it changes (`{ ...part, ... }`). The test's copies of main's functions now hold main's 15 values only (`MainRecord`) and compare that part; no check on today's values got weaker. New test: a move's part holds exactly its table's values, as they were.
- **Green:** the same probe compiles, `src/` and tests; a throwaway fight test saw every probe value come through 2400 steps unchanged, then all probe code removed.
- **Self-check:** tsc clean, 92 files / 858 tests pass, build OK, init.ps1 OK.

## Run 267: 013 code review round 3, CLEAN; verify round 2 released (2026-12-18)
- **Input:** the reviewer's report 013-fighter-state-fixes-3 (via the hub) on 9d76321: CLEAN.
- **Output:** the full verify round 2 request released for the blind tester (the hub starts it).

## Run 268: 013 verified (2026-12-18)
- **Verify round 2** at 311ecd0: **PASS** (0 FAIL, 0 INCOMPLETE), C4-ONE-EDIT included: the round 1 probe now compiles and passes in the Spirit Warrior, punch/slash and beam tables. Code review: CLEAN (round 3).
- **Evidence:** `docs/evidence/013-fighter-state-fixes-1.md` (round 1, the FAIL) and `013-fighter-state-fixes-2.md` (round 2, PASS), copied from the blind tester's reports.


## Run 269: 013 pushed, PR #24 opened (2026-12-18)
- **Input:** the user, through the hub: "Yes, push it".
- **Output:** branch refactor/013-fighter-state-fixes pushed (the pre-push hook passed), PR #24 opened with the pr-evidence text. The user merges.
- **Merged** by the user ("Merged it"), merge commit 0923905, 2026-12-18 20:58 UTC.

## Run 270: spec 014 v2, normal flight, approved (2026-12-18)
- **Input:** the user's decisions through the hub (F, Space, X, Shift; free; every move in the air; a 50 m Stage ceiling; the slow and fast poses from the user's picture and video), the answers U1-U4 (all A) and "Spec 14 is oked". Versions 1 and 2 were kept in the builder's notes until 013 merged.
- **Output:** `docs/specs/014-normal-flight.md` v2, its `feature_list.json` entry, and the glossary term **Flight**.
- **Next:** write-checks (the hub starts the tester), and the build test-first.

## Run 271: code map for 014, a read-only subagent (2026-12-18)
- **Input:** a Sonnet Explore subagent (the Gemini watcher was not open), read-only, asked for file:line answers on the Simulation step, the key input, the `flying` value, the poses, the Character setup, the ki charge rule, Run over, the F3 readout and the test helpers.
- **Also:** 013's publish run 50387111015 succeeded; the live page answers 200.

## Run 272: 014 Flight in the Simulation, test-first (2026-12-18)
- **Red:** `tests/flight-sim.test.ts`, 17 tests (criteria 1 to 6, 11, readings 1 to 4, a push and a feet beam that end in Flight). One test of mine started too near the wall for 3 s of flying; it now starts at x = -45 (its own setup, not its check).
- **Green:** `src/sim/flight.ts` (FlightStats, toggle, one step of Flight), the Simulation reads it only when its options give Flight. `CharacterState` gains `inFlight` and `flightFast`; `SimInput` gains `flight`, `up`, `down`, `fast`. The Stage ceiling (`STAGE_CEILING` 50 m) clamps the top of the body in `keepInsideStage`.
- **Builder decisions (cheap to undo, logged):** the ceiling stops the top of his head, not his feet; during a hit's push in Flight gravity pulls as today, then he hovers where it ends; Spirit Warrior's Flight numbers sit in their own frozen record in his kit, not in his spec 011 stats, because two spec 011 tests pin that record to its 52 numbers (tests not edited).
- **Also:** the node_modules junction from main broke: init.ps1's `npm ci` in the 013 copy emptied main's folder. 014 now has its own install, and main's was reinstalled with `npm ci`.
- **Result:** tsc clean, 93 files / 875 tests pass; the fight trace is unchanged.

## Run 273: 014 Flight keys, ki charge in the air, F3 line (2026-12-18)
- **Red first:** `tests/flight-keys.test.ts` (F is one press; Space, X and Shift held; Ctrl + Space is not up; Ctrl + F starts nothing); `tests/flight-combat.test.ts` (ki charge while hovering failed; the moves in the air, ki unchanged by Flight and a feet beam ending in Flight already passed with Run 272); the F3 line test.
- **Green:** KeyboardInput reads F, X, held Space and Shift; Spirit Warrior counts as standing still for the charge while hovering in place (no level, rise or sink speed); main.ts gives the Simulation the kit's Flight; F3 shows `flight: off|slow|fast` after the ki lines, only for a Character that can fly, so the Test Character's panel is unchanged and the ?debug=1 lines stay last.
- **Result:** tsc clean, 95 files / 885 tests pass.

## Run 274: 014 the hover and the flat pose (2026-12-18)
- **Red first:** `tests/flight-model.test.ts` (hover and flat pose, a 0.3 s blend both ways, a feet beam that ends in Flight goes back to the hover, the lean and its rate). The stand-in moves of the tests gain a `dive` clip.
- **Green:** `scripts/still-poses.mjs` makes `dive` (legs as in `fly`, right fist raised past the head, left arm along the body, head back); `ModelMoves.inNormalFlight` blends `fly` and `dive`; the figure leans 0.15 rad in the hover and lies flat in fast Flight, turning at a quarter turn per 0.3 s.
- **Moves file:** repacked with today's packer from the rigged source (read only). Before the change the packer rebuilt today's moves file byte for byte; after it, all 9 old clips compare equal track by track and only `dive` is new. The body file is not touched.
- **Screenshots** (builder, headless, fake pointer lock, no sound): the hover from four sides and the flat pose from the side, for the user's OK (criterion 8).
- **Waits on the user:** `tests/model-files.test.ts` "keep the body and the moves apart" pins the moves file's clip names to spec 008d's nine; with `dive` it fails. Not edited: asked on the question page.
- **Result:** tsc clean; 896 tests, 895 pass, 1 fails (that test).

## Run 275: 014 wording picks; blows land in the air (2026-12-18)
- **Input:** the tester's write-checks for 014 (PENDING, 137 checks) and its wording file, 23 two-way lines (via the hub).
- **Output:** the builder's picks, with plain explanations, sent to the hub for the user (kept in the builder's notes; the rulings go into spec v3).
- **W7 check:** a new test shows a combo blow while hovering 1 m up takes the same 8 HP from a Brute in front of him as on the ground. My first try put the Brute behind him (yaw 0 faces -z); a throwaway probe with a ground control showed that, and the probe was deleted.

## Run 276: 014 Flight looks, turn 2 of the spec (2026-12-18)
- **Input:** the user played the build (1debded) and turned down both poses (P1), in their words through the hub: the hover is stiff and should use his idle animations; slow Flight shows no sign of moving; no superman punch, the casual flying pose of a game they like instead. Their two screenshots and their reference video frames were read.
- **Output:** hovering now plays his own idle moves (standing, then his stance); moving in slow Flight he leans about 37 degrees into a relaxed flying pose; fast Flight is nearly flat with the fists tucked, after the video. The moves file swaps the `dive` clip for `fly-slow` and `fly-fast`; the nine older clips compare equal to main.
- **Spec:** v3 draft written after the code of this turn (615460d), waiting for the user's OK; criterion 8, behaviour 2 and reading 2 change.
- **Order, stated plainly:** the code came before the changed tests here. The 014 pose tests were rewritten because the user changed the behaviour, not to make them pass. The spec 008d clip-list test is still untouched and still fails, waiting for the user.
- **Result:** tsc clean; 898 tests, 897 pass, 1 fails (the 008d clip list).
- **After a look at the fast pose beside the video:** head and chest raised (neck, head and spine turns, lean 80 to 75 degrees), repacked; the nine older clips still compare equal to main.

## Run 277: 014 Flight draft, a throwaway made in other sessions (2026-12-19)
- **Input:** the user played the turn 2 build: "Needs changes but improved, 1)I want the character to fly based on the direction of the camera to where I am looking 2)Theres no animation for flying up and flying lower", and the casual flight "currently looks lame"; "make it animated and alive flight rather than a stiff one". They asked for a draft without tests first, "so it doesn't get tests before we have a final version". All work on this branch was held.
- **Output (not this branch, never merged):** draft sessions made 7 local commits on top of 9f681fb (last e674fb3), with no tests. The user chose the regular look between three in the game ("2 Easy") and called it final: "Yes, final".
- **Accepted:** the draft's look, feel and steering, as played. **Rejected by the user on the way:** regular Flight flat on his front with arms spread wide, a full roll as he sets off, rolls on a timer, always lying on his side.
- **Next:** the spec's version 4 is written from the draft's hand-over, then the build is redone here test-first.

## Run 278: 014 spec version 4 approved (2026-12-19)
- **Input:** spec v4 (621c2c0), explained to the user by the hub.
- **The user's answers:** on the speeds, "For the speed for now use the ones in the draft it honestly felt good to fly there" (v4 already had them); on the rest, "Yes, all OK". The OK also rules the wording picks in readings 11 to 18.
- **Still open:** two wording questions on criterion 10 (W1, W11). The tester's fresh checks wait for them; the build does not.
- **Next:** the rebuild, test-first.

## Run 279: 014 v4 steering and speeds, test-first (2026-12-19)
- **Input:** spec v4 behaviours 1 and 3, criteria 1 to 7, 9 and 12.
- **Red first:** the Flight tests rewritten from v4; 15 of 50 failed because he still flew level only.
- **Built:** W and S along the camera's line of sight, A and D level, speeds that ease in and out (`src/sim/flight.ts`). All 50 pass.
- **Compared with the approved draft** over 2 minutes of random keys: the same speeds, except the take-off. The draft coasted to 1.8 m; the spec says about 1 m, and the build rises 1.02 m.

## Run 280: 014 v4 the living looks, test-first (2026-12-19)
- **Input:** spec v4 behaviour 2, criteria 8 and 13.
- **Red first:** `tests/flight-looks.test.ts` on his real model (all failed: there were no such looks), then the code: shapes, limbs on springs, the lean and roll of his body. Compared with the approved draft: the same numbers.
- **A bug found by the tests, also in the draft:** after Flight a few degrees of its shape stayed on him in the feet beam's pose, because three.js writes a bone only when its move changes it. Fixed.
- **Removed:** the two still clips of moving in Flight; the moves file is main's again.
- **Still red: 12 of 941 tests, all in the new file, not changed.** The builder thinks these tests are wrong, not the game: (1) the 8 degree limit also counts his fists in the fighting stance, which turn up to 24 degrees in one picture on the ground as well, and the 0.2 s passage from the hover into a look (up to 22 degrees); once he flies, no limb turns more than 5.1 degrees, and no knee or elbow ever bent the wrong way; (2) the pin is compared with another moment of his breathing (1.4 degrees, the same without Flight). Asked the user, because the tester reads the same spec line.
- **Self-check:** type check and build pass; `init.ps1` in a clean clone stops at those 12 tests, so its smoke check was run by itself and passes; pictures of every look in the running game, no page errors.
- **Enemies while he hovers about 17 m up (criterion 10):** the Ninja keeps throwing and hits him (HP 100 to 28 in about 12 s); the Brute walks under him and stays there, out of reach.

## Run 281: 014 W1 and W11 ruled, spec version 5 (2026-12-19)
- **The user's answers (through the hub):** W1 "Exactly the same"; W11 "Only when not flying". Written as readings 19 and 20.
- **Next:** the tester writes fresh checks from version 5. Still open with the user: B1 (does criterion 13's limit count while he sets off from the hover) and B2 (may the builder correct the 12 red tests).

## Run 282: 014 B1 ruled, spec version 6 (2026-12-19)
- **The user's answer (through the hub):** B1 "A: keep it quick": setting off stays about 0.2 s, and the 8 degree limit counts only once he is already flying. Written as reading 21.
- **Measured for the line:** every change from one look to another. Setting off goes over 8 degrees per picture, as asked. So do three kinds of change the question did not name: stopping back into the hover (up to 11), between only Space and only X (up to 13), and into or out of only X or a dive (up to 17). All are the draft's quick blend, none is a flip. Sent back to the user as B3, not decided here.
- **Still open:** B2 (the 12 red tests stay untouched) and B3.

## Run 283: 014 the 12 red tests corrected (2026-12-19)
- **The user's answer (through the hub):** B2 "Yes, correct them", for these 12 tests only.
- **Changed:** the 8 degree limit counts from 0.3 s after he sets off, and not while he hovers (reading 21); new: no limb turns 30 degrees in one picture at any moment, so a flip is caught there too. The pin is compared with the same moment of his breathing. The knee and elbow checks are as they were. Stopping is not held to the 8 degrees here: that is B3, still open.
- **Do they still catch the bugs?** With the leg glitch put back, 9 tests fail; with the stuck pose put back, 1 fails.
- **Result:** all 941 tests pass; `init.ps1` passes in a clean clone.

## Run 284: 014 B3 ruled, spec version 7 (2026-12-19)
- **The user's answer (through the hub):** B3 "A: keep them quick": the 8 degree limit counts only while he flies steadily one way. Written as reading 22.
- **No code or test changes:** the tests already measure it this way. Code review round 1 goes on at 83a3170.

## Run 285: 014 code review round 1, the 8 FIX items fixed (2026-12-19)
- **The review:** a separate reviewer read 83a3170 and gave FIX with 8 items. All were checked against the code and accepted. The LATER items are left.
- **Bugs, each with a failing test first:** skimming along the ground no longer stutters to near zero; the rest of the take-off rise no longer comes later by itself (after W looking down, the feet beam or a hit); the look of fast Flight no longer comes back when the next Flight starts. The F3 line now says "flight: off" on the ground (no test covers main.ts, so it was checked in the running game before and after).
- **One step beyond the review's own fix:** the springs of his limbs also kept the old Flight's shape (up to 10.8 degrees), so they now start every Flight as they start the first one. Measured: the first Flight and the feet beam look exactly as before; a later take-off differs from the last build by up to 6.7 degrees and equals the first one.
- **Tests:** F ends a Dash, and Space, X, W looking down, a hit and the feet beam end the take-off rise. Each was seen to fail with its rule removed.
- **Cleaned up:** a dead condition, four copies of the same logic, nine needless exports.
- **Result:** all 950 tests pass; `init.ps1` passes in a clean clone.

## Run 286: 014 code review round 2, 1 FIX item fixed (2026-12-19)
- **The review:** all 8 items of round 1 are confirmed fixed. One new item, from round 1's own suggested fix: with W held and the view barely below normal, F no longer lifted him off the ground (0.03 m instead of about 1 m), against criterion 1. Accepted. The LATER item is left.
- **Fixed, failing test first (4 views, all red):** the take-off ends first, and only then does W fly him down. Letting go later still lifts him no further.
- **Result:** all 955 tests pass; `init.ps1` passes in a clean clone.

## Run 287: 014 code review round 3 is CLEAN (2026-12-19)
- **The review:** CLEAN on 33720ca, nothing to fix and nothing new for later.
- **Next:** the tester's checks for spec version 7 are being written; after their wording questions, a full verify round.
- **The user played 33720ca (2026-12-19, through the hub):** asked whether the final flight feels right: "Feels right". They knew the two differences from the draft: F always lifts him about 1 m first, and every take-off looks like the first one.

## Run 288: 014 tester's wording questions ruled, spec version 8 (2026-12-19)
- **The tester (write-checks, spec version 7):** ten lines can be read two ways, V1 to V10. The builder measured what the build does for each and gave a pick.
- **The user's answers (through the hub), all as picked:** V1 "F doesn't activate mid feet beam for now"; V5 "Upright (keep)"; V7 "Keep"; the other seven "Yes, as it is now". Written as readings 23 to 32.
- **No game code or test changes:** the build already works this way; the code is still that of 33720ca.
- **Next:** full verify round 1.

## Run 289: 014 verify round 1 FAIL, one fault found and fixed (2026-12-19)
- **The verdict (blind tester, 3d05761, spec version 8):** FAIL, 573 checks pass, 2 fail, 0 INCOMPLETE. Both failures are one fault against criterion 3: in Flight with the Brute's body against his, Space or W looking up did not move him at all.
- **Cause:** where two bodies touch, rounding can tilt the contact a hair against a move that only runs along it. The physics engine then blocks the whole move, in every step, at any speed. Reproduced in the real fight. It was wider than reported: A, D and W with A or D could be held too, also beside the Ninja, and once at a box after a feet beam in Flight.
- **Fix, failing tests first (9 scenes red):** in Flight such a move is tried again along the body, 1 mm off it. At walls and boxes the retry counts only if it gets him along; a first version without that rule trembled more in the Stage's corners and was dropped.
- **Unchanged:** without Flight nothing runs differently (the fight replay test is identical); speeds and looks are the same; he still cannot get inside an Enemy (the bodies stay 2 mm or more apart).
- **Seen, not changed:** if the player presses nothing, the Brute itself can hang in its jump against him while he is in Flight (12 s in one of 4 scenes, none on foot). It is the same engine behaviour on the Enemy's side, and what Enemies do while he flies is out of scope (reading 20).
- **Result:** all 965 tests pass. Next: code review, then a fresh full verify round.
- **Correction to "Unchanged" (measured after the entry above):** pressed against walls and corners in Flight he moves a little differently. Old and new build, 384 flights each: steps backwards 12,572 before and 10,735 now; those over 2 mm 59 before and 143 now, of 114,816 steps; the largest is 9.2 mm in both. His look does not flicker between flying and hovering in either build. A narrower retry was measured too and was no better.
- **Correction (found in Run 291):** "he still cannot get inside an Enemy" was too strong. The Brute's own hop could put its body into his, in this build too.

## Run 290: 014 code review round 4, the 2 FIX items fixed (2026-12-19)
- **The review:** FIX on 21aad33, two small items. The fault of verify round 1 is confirmed fixed and no bug was found. Both items were checked and accepted; the LATER items are left.
- **Item 1, missing tests:** the two rules of the retry had no test that could fail. *Corner rule:* four new tests press him into each corner of the Stage for 5 s. With the rule he travels 41 mm at most, without it 503 mm or more. *Enemy exception:* kept, not dropped as the review also offered, because one scene needs it: after a feet beam into the Ninja, W looking up moves him 0.01 m without it. That scene is now a test. Each test was seen to fail with its rule removed.
- **Item 2, a copied function:** one `lengthOf` in `flight.ts` instead of three copies. The game does the same as before.
- **Result:** all 970 tests pass. Next: code review round 5.

## Run 291: 014 code review round 5 CLEAN, verify round 2 FAIL, one rule instead of three (2026-12-19)
- **The review:** round 5 is CLEAN on 4edbe74.
- **The verdict (blind tester, 4edbe74, spec version 8):** FAIL, 627 checks pass, 1 fails, 0 INCOMPLETE. In Flight, low at the Stage's wall with the Brute against him, Space or W looking up raised him 0.3 m and then he hung there (criterion 3).
- **Cause, the same as in round 1:** the physics engine keeps a 10 mm gap to every body. Standing right at that gap, a move that only runs along a body can count as running into it, and the whole move is blocked. The first fix stepped 1 mm off *one* body; between two bodies there is no room for that.
- **Fix, failing tests first (6 wall scenes red):** one rule replaces the old retry and its two special cases (Enemies, corners). In Flight a blocked move is made again without its part into the bodies he touches, with a gap of 5 mm, so bodies he only touches are not in the way.
- **A second cause found on the way (1 test red first):** the Brute's own hop can put its body into his (0.91 m apart where touching is 1.04 m), and then every move was blocked. A body that is already in his no longer holds him. The hop itself is the Enemy's side and is not changed. From that overlap 16 key combinations were tried: none takes him deeper (3 of them are tests).
- **Tried and dropped:** the engine's own nudge setting (never freed him, and he trembled 2 to 5 m in corners); leaving out every touching body (freed him, but random flights put him up to 9 cm into a box). A new test with random flights beside every box and Pillar guards the second one.
- **Measured, old and new build:** Space, Shift and Space, W looking up; held over half a second. Wall and Brute 20 of 432 scenes, now 0; box and Brute 7 of 240, now 0; between both Enemies 4 of 99, now 0. A, D and S at the wall still stop him in some scenes; in all 23 of A and D the Brute stands straight in the way or it is the Stage's corner, and S flies straight into the Brute. That is as specified: the Brute and he are solid for each other (spec 005, criterion 1), and a wall may stop him (reading 9). In 142,950 steps of random flights he is never inside a wall, a box or the Brute.
- **Changed at walls and corners in Flight:** 384 flights pressed against them, 114,816 steps: tiny steps backwards 13,592 before and 16,746 now, those over 2 mm 208 before and 92 now, the largest 9.2 mm in both. Without Flight the fight replay test is identical.
- **Not done:** nobody has watched this in the running game.
- **Result:** all 981 tests pass. Next: code review round 6, then a fresh full verify round.

## Run 292: 014 code review round 6, an exact rule instead of a thinner gap (2026-12-19)
- **The review:** FIX on 25b55bf, one item: the new 5 mm gap runs out. Once he stands nearer than 5 mm to a wall, he hangs again when a move should take him along it.
- **The finding is right, the suggested fix is not enough.** The review suggested half of the smallest gap he has, at least 0.5 mm. Measured with 587,000 steps of random flights per build, counting a hang only where the way was provably free: 25b55bf hung 6 times along a wall, the suggested fix once, and its own second try also pushed him into a solid 3 times (up to 12 cm). Any thinner gap keeps the same weakness: the engine still decides, and it may slide him off one body into another.
- **Fix, failing tests first:** the way is now worked out exactly, in `slideWay.ts`. Every body is a box or a capsule, without hollows, so a move that does not go past the nearest point of a body cannot enter it. In Flight a blocked move is made again along the longest such way (along one body, or along the line where two meet), straight, with the bodies against him left out. This also replaces the special rule for a body that is already in his.
- **Two faults of my own first version, found by measuring and fixed, red tests first:** held against a wall he flickered between the hover and the fly look, up to 54 times in 5 s (now a move may head at most 30 degrees into the gap that is left); and an older rule for steep contacts pushed him 2 cm off the wall for one step (in Flight only one of the two rules now handles a blocked move).
- **One of my red tests was wrong and is replaced by two others:** its scene (W, seed 125) points into the narrowing gap between the wall and the Brute, where he does not fit. Stopping there is right. The review's own example steps (seed 656) are no test either: here he is already dead when the keys start, and the frozen run-over screen looks like a hang.
- **Measured on the final code:** 582,746 steps of random flights: no hang with a free way, and the rule never put him into a solid. The proof that a way is free is the search's own and leaves out the 30 degree limit, so a hold made by that limit would show. It listed 10 scenes; each was checked and is a real block: corners of the Stage, an Enemy in the way, or only the way down left when he is already at his lowest hover. In 1,500 short fights at the walls 25b55bf hung 8 times, now 0. Once he came 4 mm into a box without this rule taking part; that is the engine's own and is in the old build too. Wall, box and two-Enemy scenes with Space, Shift and Space, W looking up: 0 of 867 held. A and D beside the wall stop him in 36 of 288, each with a body in the way. Nothing takes him deeper into the Brute (16 key combinations).
- **Calm at walls, 114,816 steps, 25b55bf and now:** steps backwards 13,295 and 11,956, over 2 mm 81 and 56, the largest 9.2 and 9.3 mm, changes of look 45 and 53. (Run 291 gave 16,746 and 92 for 25b55bf; measured again on that commit it is 13,295 and 81.)
- **Also changed:** holding X on top of a Brute's head, he now stands on it up to 0.31 m from its middle; before, up to 0.25 m, and with Shift 0.05 m, because the 2 cm push threw him off. Without Flight the fight replay test is identical.
- **Checked that the tests can fail:** each part of the rule was taken out in turn, and at least one test went red each time.
- **Not done:** nobody has watched this in the running game.
- **Result:** all 1004 tests pass. Next: code review round 7, then a fresh full verify round.

## Run 293: 014 code review round 7, one unused export removed (2026-12-19)
- **The review:** FIX on f3a3480, one item without effect in the game: `plus` in `slideWay.ts` was exported but used only there. The round 6 item is confirmed fixed. Accepted; the word `export` is removed and nothing else under `src/` changed. The LATER items are left.
- **The replaced test of Run 292 (W, seed 125):** the reviewer ran the old scene and judges it a correct stop: the opening was never wider than 0.69 m and he is 0.80 m wide. It stays replaced. The builder should have asked before replacing it.
- **Correction to Run 292, seed 656:** the review's report had rounded start spots, and with those he is dead before the keys start. With the exact spots the reviewer gave in round 7 he is alive and hangs for 90 steps on 25b55bf, so the example was real.
- **Result:** all 1004 tests pass. Next: code review round 8, then a fresh full verify round.

## Run 294: 014 code review round 8 CLEAN, verify round 3, the user's ruling, spec v9 (2026-12-19)
- **The review:** round 8 is CLEAN on d91036d.
- **The verdict (blind tester, d91036d, spec version 8, full round):** 0 FAIL, 853 checks pass, 4 INCOMPLETE that are one question; no old check fails on this commit. The hang of rounds 1 and 2 is gone: 144 scenes between two solid things with Space or W looking up, never held.
- **The question (C3-S-INTO-THE-BRUTE):** low in Flight at a wall or a box, a Brute exactly behind him hanging still in its jump; S held for 2 s moves him 0 m. With the camera 2 degrees to the side S gets him out, and Space, W up, A and D do too.
- **The ruling (the user, through the hub):** "A", the Brute stops him. Written into spec v9 as reading 33. No change under `src/` or `tests/`.
- **Left for the later update of the Enemies:** the Brute that hangs in its jump against him in Flight.
- **Next:** a short re-check of the ruled checks by the blind tester.

## Run 295: 014 verify round 4 PASS, evidence, the Flight keys in the README (2026-12-19)
- **The verdict (blind tester, 93f072d, spec version 9, short re-check):** PASS (0 FAIL, 30 checks pass, 0 INCOMPLETE). The 4 ruled scenes pass under reading 33. No full round is owed: the last one (round 3) ran on d91036d, and only this log and the spec changed after it.
- **Evidence:** `docs/evidence/014-normal-flight-1.md` and `-2.md` (the FAILs), `-3.md` (4 INCOMPLETE, then ruled) and `-4.md` (PASS), copied unchanged from the blind tester's reports.
- **README:** the key table now has the **Flight** keys (F, W A S D, Space, X, Shift). The user, through the hub: "Add them". Documents only. The game's own screen still has no hint for these keys; that is a later item.
- **Old commits:** early versions of the 014 spec and log quote the user naming another game and a move from an anime; later versions do not. The builder prepared a script to take both names out of the unpushed commits and tested it on a made-up repo. The user decided against it, through the hub: "Keep them as is". It was never run here, so the commit trail is as it was made.
- **Next:** the push and the PR wait for the user's OK.

## Run 296: 014 pushed, PR #25 opened (2026-12-19)
- **Input:** the user, through the hub: "Push it".
- **Output:** branch feat/014-normal-flight pushed at b92eb48 (the pre-push hook passed), PR #25 opened with the pr-evidence text. The user merges.
- **Merged** by the user ("Merged it"), merge commit 788f7d9, 2026-12-19 21:25 UTC. The publish run passed, and the files online match a build of b92eb48.

## Run 297: 015 punches and wind-up, planning starts (2026-12-22)
- **Input:** the user picked part 6 of the model split, punches and wind-up, also in **Flight**, as the next feature, and wants it planned together before any building ("for the melee animations I want us to plan before we add", Run 217). A fresh builder on a newer model, as a trial the user asked for.
- **Read, no game code written:** branch `feat/015-punches` from `main` (788f7d9); `init.ps1` passed, 1004/1004 tests.
- **Found:**
  - **Spirit Warrior** never had a wind-up. In the code only the **Brute** winds up; for him the word stands only in the lists of poses of 008b and 008d. So the first question is what it means;
  - his blows hurt on the click's own step, and the model's arms do not move. A wind-up the player can see makes the strike land later than the click;
  - in **Flight** a blow goes level, the way the camera faces: an **Enemy** clearly below or above him is out of reach, also when he looks straight at it;
  - the model service's list (a free read) has boxing, several kicks, a leg sweep and an uppercut into a flying kick. No separate left and right punches.
- **Plan:** one question at a time: the wind-up; what the blows look like; blows while running; where blows go in **Flight**; a playable draft first, or not. Then the spec, split if it holds more than 3 behaviours.
- **Next:** question 1 waits for the user.

## Run 298: 015, the combo starts from zero (2026-12-22)
- **Input:** the user, through the hub: "I am confused how does he know what to build in the punches and windup if we didn't decide on a combo yet".
- **Rejected:** question 1 of Run 297 (what the wind-up is). It took today's chain of 5 blows and the right click for granted. It is withdrawn, and its plan of questions with it.
- **Produced:** a new question 1: what happens when the player keeps clicking (one set combo, two buttons mixed, no combo, or the user's own idea). Today's blows count only as a stand-in: nothing of them stays unless the user says so.
- **Then, one at a time:** how many strikes, which ones and in what order, how the wind-up works, and after that the blows while running and in **Flight**.
- **Next:** the new question 1 waits for the user. No game code is written.

## Run 299: 015, strikes 1 and 2 of the combo (2026-12-22)
- **Input:** the user's answer to question 1, through the hub, with a link to a short clip (left out here): "I would like the first punch to be what he does at the start of the video, and the second one to be his liver punch from 0:05".
- **Read as:** one set combo in a fixed order (option A). The number of strikes is still open.
- **Seen in the clip, picture by picture:**
  - strike 1: he ducks low, springs up out of it and swings the left fist round to the head. About 0.75 s from the start of the duck to the hit;
  - strike 2: the left arm drops back and swings in under the guard to the side of the body. About 0.25 s from the start to the hit, and his body ends turned to his right.
- **To settle later, with the wind-up:** the duck of strike 1 is a wind-up of its own. Today a blow lands on the click's own step.
- **Produced:** question 2: what strike 3 is. The builder's pick is a spinning elbow, because it turns the same way round as the liver punch ends.
- **Next:** question 2 waits for the user. No game code is written.

## Run 300: 015, strike 3 of the combo (2026-12-22)
- **Input:** the user's answer to question 2, through the hub: "For strike 3 do A".
- **Decided:** strike 3 is the spinning elbow: he spins round, the same way the liver punch ends, and hits with the elbow.
- **Produced:** question 3: does the combo end there (3 strikes, the builder's pick), or does a 4th strike follow.
- **Next:** question 3 waits for the user. No game code is written.

## Run 301: 015, a throwaway draft of the three strikes (2026-12-22)
- **Input:** the user's answer to question 3, through the hub: "I want to see 3 in the game before deciding further".
- **Read as:** question 3 (the combo's length) and the wind-up stay open until the user has played the three strikes in the game.
- **Goal:** a draft to play: the duck into a left swing to the head, the liver punch, the spinning elbow. As with the flight draft of 014: no spec, no tests, on a local branch of its own (`trial/015-three-strikes`) that is never merged or pushed.
- **Produced:** the draft plays in the game (commit `7f8fc8f` on the draft branch). Hand-made poses, no new animation files.
- **Checked in the browser:** three clicks take the Brute from 300 to 286, 272 and 248 HP, each at the moment the fist or elbow lands; a pause starts over at strike 1; right click, running and Flight still work; no console errors. In one run, the first after a page load, no hit counted; it did not come back in 3 more tries, one of them after a fresh load. No unit tests were run on the draft.
- **Changed while checking:** the draft remembered only one click, so 3 quick clicks gave 2 strikes. It now remembers clicks up to the end of the combo.
- **Draft choices, not decided:** his feet stay planted until the hit lands; T switches between the clip's speed and 1.5 times faster; strikes go level in Flight.
- **Next:** the user plays it, then decides the combo's length and the wind-up.

## Run 302: 015, the knockaway stays in the combo (2026-12-22)
- **Input:** the user's added rule, through the hub: "But the knockaway should exist still and be activated in 5th hit or right click".
- **Read as:** today's knock-away stays as it is on right click, and it is also what the 5th click of the combo throws.
- **Open:** what the 4th click is. The draft gets the simplest stand-in, so the user can judge it while playing.
- **Goal:** the draft plays five clicks: strikes 1 to 3, a stand-in 4th, the knock-away 5th.
- **Produced:** five clicks in the draft (commit `bf830a4` on the draft branch): the three strikes, the liver punch again as a stand-in, then the knock-away. Right click is unchanged.
- **Checked in the browser:** 300 to 286, 272, 248, 234 and 214 HP, and the Brute thrown about 12 m, the same in 8 runs out of 8; 5 quick clicks, the faster pace, and right click alone or after a strike also work.
- **Solved:** the missed hits noted in Run 301. In a missed run the camera had turned away from the Brute, so he struck past it. Most likely real mouse movement over the test page; not a fault in the combo.
- **Draft choices, not decided:** click 4; the elbow no longer pushes (else clicks 4 and 5 miss); the knock-away on click 5 is the stronger one that already ends a combo today (20 damage, 12 m).
- **Next:** the user plays it, then decides click 4 and the wind-up.

## Run 303: 015, the draft combo is too slow (2026-12-22)
- **Input:** the user, after playing the draft: "It feels too slow".
- **Goal:** a faster combo, with the opening duck cut the most (its hit took 0.77 s after the click), and four speeds on T, so the user can pick one by feel.
- **Produced:** four speeds in the draft (commit `3ae880d` on the draft branch): 1.25, 1.6 (the start value), 2 and 2.5 times the clip. The duck runs 1.4 times faster on top, and the wait after the elbow is shorter.
- **Checked in the browser:** five quick clicks at each speed, twice: all five hits land every time. The first hit now takes about 0.5, 0.4, 0.3 or 0.25 s, and all five about 1.9, 1.5, 1.15 or 1.0 s (before: 0.8 and 2.7 s).
- **Next:** the user picks a speed by feel.

## Run 304: 015, a kick ends the combo on the 4th hit (2026-12-22)
- **Input:** the user: "I want this kick to be the forth hit and to end the combo in a forth hit instead of fifth", with a new clip of the kick.
- **Decided:** the combo has 4 hits. The 4th is the kick from the clip and it ends the combo; the 5th hit is gone.
- **Goal:** the kick in the draft, with hand-made poses that follow the clip.
- **The kick in the clip:** a high side kick. From left foot forward he turns to his left until his right side faces the enemy, the right knee comes up, and the foot drives out to head height while his body leans away; about 0.3 s to the hit.
- **Produced:** the kick as the 4th hit in the draft (commit `b2b211e` on the draft branch). It can start right out of the elbow, which already leaves his right side to the Enemy.
- **Checked in the browser:** 300 to 286, 272, 258 and 234 HP, and the Brute thrown about 12 m, at all four speeds, with quick clicks, 12 fast clicks and one click at a time. Right click alone and after a strike is unchanged. In Flight the strikes pass over a Brute on the ground, as before.
- **Changed while checking:** his back hid the leg from the game camera, so the kick now goes about 30 degrees to the right.
- **Read as (the user can overrule):** the kick takes over what the 5th hit did, so it sends the Enemy flying; the knock-away itself stays on right click. The kick is the hardest hit (24), the first three do 14 each.
- **Next:** the user plays it and picks a speed.

## Run 305: 015, the elbow's spin goes through a switch into the kick (2026-12-22)
- **Input:** the user: "The idea in the kick is to use the movement from the spinning elbow into the switch he showcases in the video and the kick".
- **Missed in Run 304:** the clip shows a switch of stance before the kick; the draft went straight from the elbow into the kick.
- **Goal:** one flow in the draft: the elbow's spin, the switch, the kick.
- **The switch in the clip:** one spin to his right. His feet stay down while his body turns past them and the right arm lands, so his legs end up crossed, the right foot still behind him. His weight goes onto the left foot and the spin pulls the right leg round: knee up, across, out into the kick, about 0.2 s after the arm lands.
- **Produced:** the elbow and the kick as that one spin (commit `6f39619` on the draft branch). The elbow no longer steps round with the feet; it holds the wound-up stance for a moment, so the 4th click still flows out of it.
- **Checked in the browser:** the four hits land at all four speeds, with 12 fast clicks, and with a late 4th click. After a late 4th click he is already back in his stance, so he goes into the kick without the spin.
- **Next:** the user plays it, judges the flow and picks a speed.

## Run 306: 015, a speed for each half of the combo (2026-12-22)
- **Input:** the user, after playing: "I am thinking first 2 punches are in speed 3, then the elbow and kick in speed 2".
- **Goal:** that mix as the draft's start setting: strikes 1 and 2 at 2 times the clip, the elbow and the kick at 1.6 times.
- **Produced:** the mix is the draft's start setting (commit `f970e29` on the draft branch); T still goes through the four plain speeds to compare.
- **Checked in the browser:** the hits land at about 0.35, 0.5, 0.9 and 1.27 s after the first click, the same in 3 runs. Right click after two punches still works.
- **Seen once:** in one run at speed 1 a fresh Brute stood at a far, random spot, so no strike hit; 7 more runs at speed 1 all hit four times. Probably a respawn in the test scene; the cause was not confirmed.
- **Next:** the user confirms the mix; then the open points for the spec (blows while running, where they go in Flight).

## Run 307: 015, the feet beam mid combo (2026-12-22)
- **Input:** the user, after playing: "Keep it but I found a visual bug, feet beam gets weird now if done mid combo have it reset the combo animation when I press it".
- **Decided:** the speed mix stays (punches 2 times the clip, elbow and kick 1.6 times). Pressing the feet beam ends the combo and its animation at once. Both go into the spec.
- **Goal:** the same in the draft.
- **Cause:** the feet beam did not stop the combo, so the strikes went on playing on top of the beam's pose, and remembered clicks went on throwing the next ones.
- **Produced:** the press clears the combo and the remembered clicks and drops the strike's pose at once (commit `03a75b8` on the draft branch).
- **Checked in the browser:** the bug shown first in all four strikes; after the fix the beam pressed in the middle of each strike looks the same as a beam without a combo, nothing is thrown after it, and a full combo right after still lands four hits.
- **Next:** the two open questions for the spec: blows while running, and where they go in Flight.

## Run 308: 015, punching while running (2026-12-22)
- **Input:** the user, asked whether he stops for each hit or keeps running: "Yes so people don't just mesh punch button".
- **Decided:** he stops for each hit, as in the draft: his feet stay planted until the hit lands, then he can run again. The reason goes into the spec: punching has to cost something, so mashing the button is not the best way to play.
- **Next:** the last question before the spec: where the hits go in Flight.

## Run 309: 015, the first punch in Flight is a dash (2026-12-22)
- **Input:** the user, asked where the hits go in Flight: "In flight the first punch should be a dash so that it lands more cleanly".
- **Goal:** the draft gets it, so the user can feel it: in Flight strike 1 carries him to the Enemy he aims at.
- **Read as (the user can overrule):** the dash goes where he aims, up or down too, and so do the hits in Flight; level ones would miss at the end of a dash from above.
- **Produced:** in Flight, strike 1 takes him to the Enemy nearest his aim (up to 10 m away and 30 degrees off), to arm's length and to its height; the later hits then land level. He hangs still for each hit, as on the ground. With nobody there he dashes 4 m along his aim (commit `aeb8a71` on the draft branch).
- **Rejected on the way:** a reach of 8 m; from above, a Brute 8 m away was just out of reach and all four hits missed.
- **Checked in the browser:** all four hits land from 5 and 8 m, level, from above, from straight overhead, 20 degrees off the aim and out of fast Flight. Aimed 60 degrees off, he misses. The feet beam breaks off the dash. On the ground there is no dash.
- **Not checked:** the Ninja, and an Enemy that moves during the dash (the Brute was held still).
- **Next:** the user plays it; then the spec.

## Run 310: 015, a weaker dash and aim assist mid combo in Flight (2026-12-22)
- **Input:** the user, after playing the dash punch: "Its a bit too OP and the combo mid flight drops would like if there was aim assist mid combo".
- **Goal:** the dash reaches less far and needs a better aim; in Flight, strikes 2 to 4 keep to the Enemy he is hitting.
- **First:** make the combo drop in the test scene, to fix the cause and not a guess.
- **Cause of the drop:** a held move key flew him off between hits, the hits followed the camera and not the Enemy, and an Enemy that moved was left behind. With D held, the camera turned or a free Brute, 1 or 2 of the 4 hits landed.
- **Produced (commit `e6cc1cf` on the draft branch):**
  - A weaker dash: 6 m (was 10), at most 15 degrees off his aim (was 30), 3 m with nobody there (was 4). The kick throws an Enemy about 12 m, so he can no longer dash straight back to it.
  - Aim assist for strikes 2 to 4 in Flight: he turns to the Enemy he is hitting and closes up to 4 m to it. Looking more than 100 degrees away turns it off.
  - After a hit he stays by the Enemy until he is back in his guard, so the keys do not fly him past it.
- **Checked in the browser:** all four hits land with W, W and Shift, or D held, with the camera turned 70 degrees either way, and on a free Brute and a free Ninja. A Brute 8 m away is out of reach. The ground combo is as before.
- **Seen:** when the other Enemy attacks him mid combo the combo can still break. That also explains the odd misses in earlier test runs: he had been killed while the test page loaded.
- **Next:** the user plays it; then the spec.

## Run 311: 015, the spec (2026-12-22)
- **Input:** the user, after playing the weaker dash and the aim assist: "Yes, write the spec".
- **Goal:** the spec for the four-hit combo, on the ground and in Flight, from the draft the user played and the decisions in Runs 296 to 310.
- **Produced:** two specs, version 1, from the draft: 015a, the four-hit combo, and 015b, the combo in Flight, built after it. Split because together they hold five behaviours.
- **Checked in the draft for the readings:** a jump or a Dash during a strike does nothing; Q and the energy wave fire mid combo and the combo goes on; in a plain jump the strikes come out and he goes on through the air.
- **Closed in the spec, wrong in the draft:** a right click before any strike has landed gave the strong knock-away; holding C charged ki while he was still striking; the dash could take an Enemy still flying from the kick.
- **Changed after a review by a second model:** a click pace for the checks in Flight, no band around a Tuning time, and the kick's throw checked on the Brute, since a whole combo (66) defeats a Ninja (60 HP).
- **Asked on the spec page:** early clicks, the damage, the right click, the camera with the aim assist, and the OK for each spec.
- **Next:** the user's answers. No write-checks and no game code before the OK.

## Run 312: 015a, a full combo defeats a Ninja (2026-12-22)
- **Input:** the user, on the spec page's damage question: "A full combo should take out ninja he is an assassin that was caught".
- **Decided:** the damage stays as in the draft (14, 14, 14, 24), and a full combo on a Ninja at full HP defeats it. The builder's pick, weaker hits so that it survives, is rejected.
- **Produced:** 015a version 2: the rule is a User line, with a criterion of its own.
- **Next:** the user's answers on the other cards, and the OK for 015a and 015b.

## Run 313: 015a and 015b approved, 015a is built (2026-12-22)
- **Input:** the user, asked to take the builder's picks on the open cards of the spec page: "Yes, take them".
- **Decided:** early clicks are remembered; the strong knock-away only after a strike has landed; the camera never turns by itself; 015a and 015b are OK to build, 015a first.
- **Goal:** 015a on `feat/015-punches`, built anew and test-first. The draft branch is the picture to match; it is not merged.
- **Produced:**
  - The combo as plain logic (`spiritMoves.ts`, numbers in `spiritConfig.ts`): four strikes that hurt when they land, early clicks remembered, the kick ends it.
  - The fight (`spiritFighter.ts`, `simulation.ts`): a strike plants him on the ground until it lands; the feet beam, a pin and Run over end the combo; C charges only once he is back in his guard.
  - The motion (`strikePoses.ts`, `strikeMotion.ts`): the four strikes over his other moves, driven by the progress the game reports, so sight and damage cannot drift apart.
  - F3 `move:` reads the strike's name; the plain figure shows each strike as it lands; README.
- **Better than the draft:** out of a run or a Dash he stops at once (the draft slid on about 1 m); his feet no longer turn under him while the swing and the liver punch land; a late 4th click never turns him back to the left.
- **Tests that counted 5 blows or hits at the click, changed to the spec and to nothing else:**
  - `spirit-moves` (rewritten) and `move-stats` (the numbers).
  - `spirit-combat`: the blows part, and "straight after a landed strike it is the finisher".
  - `spirit-stun`: every blow now waits for its landing; blow 5's small push is replaced by the kick's throw. `stun`: only the name of the stun number.
  - `spirit-ki-combat`: "a blow that hits a Brute gives ki" and "while charging, clicks do nothing" wait for the landing.
  - `debug-hooks`: "stops all motion but keeps the combo count" and "a held Brute still takes blows" wait for the landing.
  - `character-move`, `move-report`, `stickman-figure`: strike names instead of alternating punches.
  - The recorded Spirit Warrior fight. The Test Character's recording is unchanged.
- **New tests:** `four-hit-combo` (the fight) and `strike-looks` (the motion on the real skeleton: what leads at each hit, one spin, joints, the standing foot, the ways out).
- **Checked:** `init.ps1` passes: 1058 tests in 103 files, build, smoke test. A recorded fight without left clicks is the same on every step as before the change, so the knock-away, ki, beam and wave are untouched. In the built game, headless and muted: the combo picture by picture, in a jump, in Flight, running off, the feet beam in the middle of each strike, `?model=stickman` and `?character=test`; no page errors.
- **Found by a review from a second model, after the first commit of the motion, and fixed test-first:** a strike he had run off from came back into his pose when he then jumped or stopped; and a short run late in the elbow made the kick turn him up to 91 degrees back to the left. The builder's own tests and films had missed both, because they held his speed the same until the end.
- **Seen once:** the test of random flights went over its 20 s limit while the build ran beside both halves of the suite; alone it passes.
- **Open, for the user:** F in the middle of a strike starts Flight at once, as 014 reading 13 has it; reading 7 of 015a can also be read as "F does nothing then".
- **Next:** the code review, then a full verify round by the blind tester.

## Run 314: 015a, F in the middle of a strike (2026-12-22)
- **Input:** the user, asked whether F in the middle of a strike should start Flight at once: "Take off at once".
- **Decided:** as built. Reading 7 of 015a could also be read as "F does nothing then"; that reading is out.
- **Produced:** 015a version 4, reading 7 only. No code changed: the test "F starts Flight at once, also in the middle of a strike" was already there.
- **Next:** the code review, the tester's wording questions, then the full verify round.

## Run 315: 015a version 5, right click is the kick (2026-12-22)
- **Input:** the tester's wording questions for 015a. On the first one (the strong or the plain knock-away after a missed strike) the user answered: "Right click is chosing to do the kick earlier". Asked whether that also holds with no combo going: "Always the kick".
- **Decided:** a right click starts the combo's kick at once, from his guard or from the middle of any strike; the same damage and throw as the 4th click. The knock-away and its stronger form are gone, and with them wording questions 1 and 2. The 1 s wait between two right clicks stays (told to the user before the answer), so right clicks alone do not hurt as much as the full combo. The builder's own readings, in the spec: a right click during its wait or during a kick does nothing and is not remembered; while the feet beam fires it does nothing, as a left click.
- **Produced:** 015a version 5 (behaviour 4, criteria 6, 8 and 15, readings 5, 6, 16 and 18), 015b version 3 (reading 8, the wording only), the README row, then the code, test-first (21 tests failed before it). The figure needed no change: the motion already goes into the kick from any pose.
- **Changed tests,** all because the spec now says kick where it said knock-away: `spirit-moves`, `spirit-combat`, `four-hit-combo`, `move-stats` (67 numbers instead of 71), `spirit-stun`, `debug-hooks`, `flight-combat`, `character-move`, `fighter-values` (a renamed value), and Spirit Warrior's recorded fight, which has right clicks in it. In `strike-looks` the check of the joints moved into a helper with the same limits.
- **New tests:** the kick out of every moment of the first three strikes, in the rules, in the fight and in the look of it.
- **Checked:** `init.ps1` passes: 1068 tests in 103 files, build, smoke test; then two more tests, 1070, with no change to the game. The recorded fights with the right clicks taken out are the same before and after the change, for both characters; the Test Character's own recorded fight is unchanged. Filmed in the built game, headless and muted: a right click while standing, in the middle of each of the three strikes, out of a run, and pressed again and again; no page errors.
- **After a review from a second model:** three doubts checked, none was a bug: he turns to the camera's way from the start of the right click's kick; clicks do not disturb a feet beam that skims the ground (new test); the kick never turns him back to the left, from the elbow's very start (the old test now begins there).
- **Open, for the user:** the other 10 wording questions, and the right click while the feet beam fires: it threw the knock-away before, now it does nothing.
- **Next:** new write-checks for version 5, the code review, then the full verify round.

## Run 316: 015a version 6, the rest of the wording questions (2026-12-22)
- **Input:** the user on the tester's wording questions: "You can dash mid combo as well as activate fly, you can continue your combo if you get hit unless you get stunned, you can jump mid combo", then "picks for the rest for now".
- **Decided:** the builder's picks for questions 4 to 6 and 8 to 12, and for the right click while the feet beam fires (it does nothing). A hit does not end the combo; a pin does, the only stun an Enemy has for him.
- **Produced:** 015a version 6. No code changed.
- **Open, for the user:** Dash and jump in the middle of a strike. Today they work between two strikes and the combo goes on after them, but before a strike lands they do nothing, while F works at once.

## Run 317: 015a version 7, jump and Dash in the middle of a strike (2026-12-22)
- **Input:** the user, asked whether Dash and jump should work at once in the middle of a strike, as F does: "Yes, at once".
- **Decided:** the strike under way still lands and the combo goes on; W, A, S and D still do not move him before it lands. The builder's own readings, in the spec: a Dash pressed in the middle of the combo runs to its end, also when a remembered click starts the next strike in it; a click in a Dash from before the combo still stops him; with no charge left Shift does nothing.
- **Produced:** 015a version 7 (behaviour 3, criteria 9, 11 and 16, reading 7), the README row, and the code in `spiritFighter`, test-first (10 tests failed before it). His record has one new value: whether the Dash he is in began in the combo.
- **Changed tests,** in `four-hit-combo` only, because the rule turned round: Dash and jump left the list of keys that do not move him, and "a jump pressed while a strike holds him does not come later" is replaced by the new tests.
- **Checked:** `init.ps1` passes: 1080 tests in 103 files, build, smoke test. Filmed in the built game, headless and muted: a jump in the swing and in the elbow with the kick after it, a Dash in the swing into a Brute out of reach (the swing hits it), in the elbow and in the kick; no page errors.
- **Next:** write-checks for version 7, the code review, then the full verify round.

## Run 318: 015a, the code review's first round (2026-12-22)
- **Input:** the review of 064fdca: FIX, one item. Three rules of the combo had no test that could fail: a click with C held in a run, a right click while the feet beam fires, and Run over in the middle of a strike.
- **Produced:** tests only, in `four-hit-combo`; no file under `src/` changed. A click with C held in a run starts the swing and the kick; right clicks during the beam do not make the first kick after it wait; the Ninja takes him to 0 HP three steps into a swing, and `combo:` and `move:` are clear through the whole Run over.
- **Changed test:** "Run over ends the combo at once" is replaced by the last of these. In the old one the combo was already over when he died, so it could not fail.
- **Checked:** with each rule taken out of the code in turn, its new test fails. 1083 tests in 103 files pass, and the build and the smoke test.
- **Left for later,** as the review marks them: a test for a flat hit along the ground, one place for a strike's landing moment, one shared test helper, and the old names in some tests.
- **Next:** the review of the new commit, write-checks for version 7, then the full verify round.

## Run 319: 015a, the blind tester's checks for version 7 (2026-12-22)
- **Input:** the write-checks request for 015a version 7, to a new tester session.
- **Produced:** 114 checks, kept out of the builder's sight, and five new lines that can be read two ways (W13 to W17): a right click in a Dash pressed in the combo, a right click in the middle of the elbow, a right click with C held in the middle of a strike, the way a Dash goes with no move key, and a move key held since before the click.
- **Measured, for the questions:** what the game does today. The Dash runs to its end; the kick goes on to his right out of the elbow; C held in a strike does not stop the right click; with no move key the Dash goes the way the camera faces; a held move key gives the direction.
- **Next:** the user rules the five lines; they go into the spec as version 8.

## Run 320: 015a version 8, the tester's five new wording questions (2026-12-22)
- **Input:** the user on W13 to W17: "Take the picks". The code review's second round on c61fb74: clean.
- **Decided:** a Dash pressed in the combo also runs to its end under a right click; a right click in the middle of the elbow kicks in the same spin to his right; C held in the middle of a strike does not stop a right click; a Dash with no move key goes the way the camera faces; a move key held since before the click counts.
- **Produced:** 015a version 8 (criterion 2, readings 5, 7 and 18) and 8 new test cases in `four-hit-combo` for four of the five rules; the spin out of the elbow had its test already. No file under `src/` changed, and no old test.
- **Rejected:** the first wording of the held-key rule said a jump takes its direction from the press. Measured, the move keys steer him in the air, as in any jump, so the spec says that. The first test for it could not fail and was made stricter.
- **Checked:** with each of the four rules broken in the code in turn, its new test fails. 1091 tests in 103 files pass, and the build and the smoke test.
- **Next:** the full verify round by a new blind tester.

## Run 321: 015a, the blind tester's first full verify round (2026-12-23)
- **Input:** the verify request for 39111b2, spec version 8, to a new tester session.
- **Produced:** 467 checks pass, 0 fail, 4 are INCOMPLETE and wait for the user: how far his legs are wound up in the elbow (17 degrees), how different the swing and the liver punch look as they land, whether a foot slides at the landing of strikes 1 to 3, and the plain figure's poses, which the tester's camera could not see.
- **Measured, for the questions:** the heel of his left foot does not move at all from 2 pictures before each landing to 2 after; the 5 to 8 cm the tester measured lie just outside that. His right foot does move: about 16 cm in the 2 pictures after the elbow lands. From the side, the plain figure punches for strikes 1 to 3 and pushes for the kick, also after a right click.
- **How:** filmed headless and muted from the side, in a scratch copy with one extra camera; nothing of it is in the repo.
- **Seen by the tester, outside the checks:** the key hints on the screen still say "Right click slash" for Spirit Warrior.
- **Next:** the user's rulings go into the spec, then a short re-check.

## Run 322: 015a version 9, the user's ruling on the four open checks (2026-12-23)
- **Input:** the user on W18 to W21, the four INCOMPLETE checks of the first full round: "for now let it pass its not real issues and I want to focus on more urgent stuff".
- **Decided:** all four pass for 015a (C1-ELBOW-FEET-DOWN, C1-OWN-MOTION, C11-FOOT-STAYS and R15-STICK-POSES).
- **Open, for later:** the user may come back to these looks: the wind-up of the legs in the elbow, how alike the swing and the liver punch are as they land, the feet around the landing of strikes 1 to 3 (his right foot moves about 16 cm just after the elbow), and the plain figure's poses. Also open: the key hints still say "Right click slash".
- **Produced:** 015a version 9 (reading 20). No code and no test changed.
- **Next:** a short re-check of the four checks, then the pull request.

## Run 323: 015a verify round 2 PASS, evidence (2026-12-23)
- **The verdict (blind tester, 3b54176, spec version 9, short re-check):** PASS. The four ruled checks measure as in round 1 and pass under reading 20; install, 1091 tests, build and smoke test pass. No full round is owed: the last one ran on 39111b2, and only this log and the spec changed after it.
- **Evidence:** `docs/evidence/015a-four-hit-combo-1.md` (467 checks pass, 0 fail, 4 INCOMPLETE, then ruled) and `-2.md` (PASS), copied unchanged from the blind tester's reports.
- **The user's OK for the push and the pull request,** through the hub: "15a is fine then push and send me the link to merge". 015a gets its own pull request; 015b comes after it, by another builder session.
- **Next:** push, open the pull request; the user merges.

## Run 324: 015a pushed, PR #26 opened, hand-over of 015b (2026-12-23)
- **Output:** branch feat/015-punches pushed at 9f72f29 (the pre-push hook passed), PR #26 opened with the pr-evidence text. The user merges.
- **Hand-over:** another builder session takes 015b (the combo in Flight), on the user's word. It branches from `main` after the merge. This session starts nothing new.
- **Open, for later:** the four looks of 015a reading 20, the key hints that still say "Right click slash", and the review's items left for later (Run 318). For 015b: its spec is older than the user's rulings on 015a, so its line that Space does nothing until a strike lands needs the user's word.
