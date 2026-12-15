# 009-play-online — run 3 (one-check run of criterion 8)

**PASS**

One-check run: only criterion 8 (the public link, owed after the merge, reading 5). Merge commit e31926a (PR #20), spec version 5. src/ is the same as in verify 1 and re-check 2. This closes the last open line of the 009 rounds.

Publishing run (read only): `Publish the game`, run 49660722010, push to main, build ✓ 44 s, deploy ✓ 11 s, success, 2026-12-15 22:13 UTC.

| Check | Result | Evidence |
|---|---|---|
| C8-PUBLIC | PASS | https://elaiwolf11-hub.github.io/agentic-course-project/ answered 200; character "Spirit Warrior"; moved 3.81 (limit ≥1); jumped 2.16 (limit ≥0.3); missing/outside files 0; page errors 0; lit share 0.972 (limit ≥0.15). Headless Chromium, fake pointer lock confirmed. |
| C8-PUBLIC-model-rodin | INFO | Spirit Warrior, model file asked, 0 page errors. Moved 0.00. |
| C8-PUBLIC-character-test | INFO | "Test Character", 0 page errors. Moved 0.00. |
| C8-PUBLIC-debug-1 | INFO | Spirit Warrior, debug hooks on, moved 3.81, 0 page errors. |

Note on INFO lines: the movement reading of 0.00 with `?model=rodin` and `?character=test` is info only (not a criterion-8 line); the options are read and the game starts without errors in both.

Not covered: the Pages setting and the `github-pages` environment rules are GitHub's.

Evidence: `checks/agentic-course-project/009-play-online/.ev-c8/public.log`.
