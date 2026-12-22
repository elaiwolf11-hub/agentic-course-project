# 015a four-hit combo: verify 2 (SHORT RE-CHECK)

**Verdict: PASS.** 0 FAIL, 0 INCOMPLETE. Short re-check: only the four lines left INCOMPLETE in round 1, reading 20, and install, tests, build and smoke. No old checks.

- Commit: 3b541765c296504a3c2705ec8f680e16064f405e (feat/015-punches), spec version 9. Last full run: 39111b2 (report `015a-four-hit-combo-1.md`).
- Since 39111b2 only `docs/log.md` and the spec changed; no file under `src/` and no test changed (`git diff --stat`). So PASS is allowed.
- Built and run in an archive copy under `agents/tester/work`; REPO was only read.

| Check | Result | Evidence | Note |
|---|---|---|---|
| C0 install, tests, build, smoke (init.sh) | PASS | `init.sh OK`; 1091 tests passed; type check exit 0 | Port 4173 was held by a leftover `vite preview` from an older tester copy (not stopped: not started by this session). The copy's init script was run with its port set to 4893; nothing else in it changed. |
| Kit controls (self-test, X-FILM-BONES, X-FILM-SEEN, X-SPIN-SIGN) | PASS | `.ev-2/selftest.log`, `moves.log` | |
| C1-ELBOW-FEET-DOWN | PASS (reading 20) | Feet lift 4.4 cm, hips 16.8° past feet, guard 6.1°: the same numbers as round 1 | The kit's band reads it as under 20°; reading 20 passes it as it is. |
| C1-OWN-MOTION | PASS (reading 20) | Swing–liver landing gap 0.084 m, other pairs 0.29–0.42 m: same as round 1 | |
| C11-FOOT-STAYS | PASS (reading 20) | Strikes 1–3 heel 5.5–7.9 cm, kick heel 1.4–1.8 cm: same range as round 1 | |
| R15-STICK-POSES | PASS (reading 20) | `.ev-2/d/stick-landing-1..6.png`, `stick-rightkick.png`: camera behind him, the same view as round 1 | |
| Stickman / Run over replays (same as main) | PASS | play-stickman 27, play-runover 15, play-tcrunover 9 PASS, 0 FAIL | Ran with the R15 films; not required. |

Not run (short re-check): combo parts a–c, e–f, judge, g1/g2/g4, same, code, mutants, old checks.
