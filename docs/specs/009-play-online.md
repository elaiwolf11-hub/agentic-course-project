# 009: The game has a public link
Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).
Version 5 (2026-12-15): the user's ruling on verify round 1. Six lines of criterion 3 were open: the tester read his jump in the local game while a **Brute** was hitting him, and the starting commit read the same. The user said "let me play that would answer that question", played this commit on the developer's computer at the plain local address, and said "it worked". The six lines pass (reading 10). No game code changes.
Version 4 (2026-12-15): criterion 2 also names `?model=stickman`, the address 008d added for the **Stickman**. The user, through the hub, on adding it: "Yes, add it". Changed: criterion 2 and the table of what playtesters see.
Version 3 (2026-12-15, wording only): the tester's items W1 to W13 are settled (reading 9). The user, through the hub, asked "OK the 13 readings of 009?": "כן, לאשר את כולן" (yes, OK all of them). No behaviour and no code changes.
Version 2 (2026-12-15): approved by the user, for building only. No behaviour, criterion or number changed. New: when it goes online, and how to start a failed run again (reading 6). The user approved the hub's short summary in chat: "Yes, after 008" and "את מה שקראתי אישרת" (what I read, I approved). At that moment the user had not read this file; the hub sent it to them afterwards.
Version 1 (2026-12-14): first version, a draft for the user's OK. The user's choice of the method, through the hub (2026-12-14): "GitHub Pages". Their reason, from spec 008d: "I want to fix the link earlier so other people can playtest as soon as possible".

## Why
Today the game runs only on the computer it was built on. With a public link, a playtester opens it in a desktop browser and plays, with nothing to install. This is also check 1 of the definition of done in [docs/framing.md](../framing.md).

## Behaviour
1. **A playtester opens the link and plays.** The playtester opens `https://elaiwolf11-hub.github.io/agentic-course-project/` in Chrome. The game loads and **Spirit Warrior** stands on the **Stage**. They click, and play as on the developer's computer.
2. **A merge updates the game by itself.** The user merges a pull request into `main`. GitHub runs the tests and builds the game. Only if both pass, the new game takes the place of the old one at the same link. If one fails, playtesters keep the old game.

## Acceptance criteria
1. The built game, served from a folder called `/agentic-course-project/` instead of the root of a site, starts and plays. No file it asks for is missing.
2. At that address `?model=stickman`, `?model=rodin`, `?character=test` and `?debug=1` do what they do on the developer's computer.
3. `npm run dev`, `npm run preview`, `init.ps1` and `init.sh` work as before, at the same local addresses.
4. The publishing file runs the tests and the build first, and publishes only if both passed.
5. Only `main` is published. A push to another branch, and a pull request that is not merged, publish nothing.
6. Only the built game is published: no tests, no docs, no scripts.
7. The README gives the link, says that Chrome or Edge on a computer is needed, and says how to take the game offline again.
8. After the user's steps below, the public link opens the game. This one can be checked only after the merge (reading 5).

## Numbers
| What | Value | Whose |
|---|---|---|
| Where the game is put online | GitHub Pages | User (2026-12-14) |
| The address | `https://elaiwolf11-hub.github.io/agentic-course-project/` | set by GitHub: the account's name and the repo's name |
| Time from a merge to the new game online | a few minutes | Tuning, not measured yet |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## What playtesters see, before and after 008d
| | If it goes online before 008d is merged | After 008d is merged |
|---|---|---|
| The plain link | the red **Stickman**, with all his poses | **Spirit Warrior's** model: he stands, runs, jumps and flips, and flies on the feet beam |
| With `?model=rodin` | the model as a still figure that slides over the **Stage** | the same as the plain link |
| With `?model=stickman` | the same as the plain link | the red **Stickman** (spec 008d, reading 17) |
| What looks unfinished | no model on the plain link | his arms do not move in a punch, a wave, a wind-up or a flinch. They hit and hurt as always (parts 5 to 7) |

**When (User, 2026-12-15):** it is built now, and goes online right after 008d is merged. Then the first thing playtesters see is the model. 008d also changes `vite.config.ts` and the README, so this branch takes the new `main` in before its pull request.

In both cases they also see the text with the test keys ("Del erase Brute" and so on), the frame rate, and "Stage movement" as the name of the browser tab. They stay as they are (out of scope).

## The user's own steps
The builder cannot do these, and does not try to.
1. **OK this spec.** Done on 2026-12-15.
2. **Give a push OK** when the tester has passed it. The builder then opens the pull request.
3. **Switch Pages on, before the merge:** on GitHub open the repo, then **Settings**, then **Pages** in the side bar. Under "Build and deployment", at "Source", choose **GitHub Actions**. GitHub then offers templates; skip them, the repo brings its own file.
4. **Merge** the pull request.
5. **Open the link** after a few minutes. The tab **Actions** shows whether the run passed.

**To take the game offline:** **Settings**, then **Pages**, then the menu next to "Your site is live at", then **Unpublish site**. The next run that passes puts it online again.

## Readings (settled now, so the checks and the build agree)
1. **Why it does not work today.** The built page asks for its code at the root of the site (`/assets/...`). Under `/agentic-course-project/` that file is not there, and the screen stays dark. The builder tried it on 2026-12-14 with throwaway copies: with one setting in `vite.config.ts` that makes the addresses relative, `main` and 008d both play at 60 pictures a second, with no file missing.
2. **What becomes public.** The built game is about 7 MB, with the model file in it. The repo is already public, so nothing new gets out. Anyone who has the link can play, and there is no password.
3. **GitHub keeps the IP address of every visitor** for security reasons, as its own help page says. The game itself sends nothing anywhere. The best time stays in the player's browser.
4. **The publishing file** uses only GitHub's own actions, each fixed to an exact version. It gets the rights to read the repo and to publish the page, and no others.
5. **What can be checked before the merge:** criteria 1 to 7. The tests have never run on GitHub's computers, which use Linux. The builder found no file name that would break there, but the first real run is after the merge. If it fails, nothing goes online and the game on the user's computer is not touched.
6. **If the user merges before step 3,** that run fails at the publishing step. The user switches Pages on and starts the run again in the tab **Actions**, with "Re-run all jobs".
7. **Browsers.** Chrome and Edge lock the keyboard in fullscreen, so Ctrl+W does not close the tab (007a-0). Firefox and Safari have no such lock. There Ctrl and W together, which the player presses when he runs and starts a Ctrl move, can close the tab. So the README names Chrome and Edge.
8. **Limits.** GitHub asks to stay under about 100 GB of traffic a month. At 7 MB for each first visit that is more than 10,000 visits.
9. **The tester's wording items W1 to W13** (the user's OK, 2026-12-15):
   - **W1:** every file the game can ask for, also later or rarely, has to be there, not only what the first moments ask for.
   - **W2:** "on the developer's computer" means the same build served at the root of a site (`npm run preview`).
   - **W3:** only the files the game asks for count. The browser's own request for a tab icon does not; the game has none, at the root too.
   - **W4:** each local script starts, does its job and ends as before, at the same addresses. (On Windows `init.sh` leaves its preview server running after it ends; it has done so since its first commit, and is left for the cleanup update.)
   - **W5:** no way of starting a run publishes anything but `main`: no manual start, no schedule, no tag.
   - **W6:** the link also works without its last slash and with `index.html` at its end.
   - **W7:** "no scripts" means no code that is not the game itself, maps from the built code back to the source included.
   - **W8:** an exact version is one exact commit of the action.
   - **W9:** the right to prove who publishes (`id-token: write`) is part of the right to publish the page.
   - **W10:** "the tests" are every check the repo has, the type check included.
   - **W11:** "play as on the developer's computer" also means as smooth, on the same computer.
   - **W12:** the README names the browsers and the computer next to the link.
   - **W13:** **Spirit Warrior** is the character the player plays, whatever body he is drawn with.
10. **Verify round 1, the local jump (the user's ruling, 2026-12-15).** The lines C3-DEV-PLAYS, C3-DEV-character-test, C3-DEV-debug-1, C3-DEV-model-rodin, C3-PREVIEW-debug-1 and C3-PREVIEW-model-rodin pass. The tester's local visits pressed jump while a **Brute** was hitting him, so his feet rose only 0.01 to 0.02 body lengths, and the starting commit 84e8626 read the same. The builder played the same visits in a headless browser: the jump left the ground in all 16, up to 2.17 body lengths with the **Enemies** erased. The user played the game on the developer's computer: "it worked". Criterion 3 asks that the local game works as before; how the **Enemies** move is not part of it.

## Sources
GitHub's own help pages, read on 2026-12-14: [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [unpublishing](https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site), [what is GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Vite's own page: [deploying a static site](https://vite.dev/guide/static-deploy.html).

## Out of scope
- A new name for the browser tab, a start screen, or hiding the test keys and the frame rate.
- Phones and touch controls (framing).
- A way for playtesters to send feedback, and counting visitors.
- An address of our own.
- Running the tests on pull requests before the merge.
