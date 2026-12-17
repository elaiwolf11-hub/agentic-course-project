# 010: Install the game as an app
Version 5 (2026-12-17): the user's ruling on verify round 1, R4-TESTS-SAME: "Yes, that's fine" (reading 10). No criterion changes.
Version 4 (2026-12-17): the user's answer on the tester's wording questions W1 to W13: "Yes, OK all 13" (reading 9). No criterion changes.
Version 3 (2026-12-16): the user's ruling on the build: "Yes to both, just so you know both the icon and name are temporary and I let you chose them to have something exist". The icon is approved as drawn, and both the name and the icon are placeholders (reading 8). Also approved: 009's folder test accepts files copied from `public/`.
Version 2 (2026-12-16): approved by the user, through the hub: "OK all three, A for offline". U1 the name **Spirit Warrior**, U2 A online only, U3 his head on a dark background, shown to the user on a picture before the pull request. New: reading 7, how soon a new version shows.
Version 1 (2026-12-15): first version, a draft for the user's OK.

## Why
A playtester clicks Install once on the game's link. After that, an icon on the desktop or in the Start menu opens the game in a window of its own, like any other game, with no browser tabs and no address to type. The user chose this way (an installable web app) over a program file or an install script: "1".

## Behaviour
1. **Installing.** A playtester opens the public link from 009 in Chrome or Edge on a computer. An Install icon shows in the address bar (the browser also has it in its menu). One click and a confirm, and the game is installed: an icon with Spirit Warrior on it appears on the desktop or in the Start menu (Applications or Launchpad on a Mac), named **Spirit Warrior** (U1).
2. **Playing from the icon.** A double-click on the icon opens the game in its own window, with no tabs and no address bar. It starts as the plain link does: the loading sign, then **Spirit Warrior's** model on the **Stage**. Everything plays as in a tab: the keys, the mouse look after a click, full screen with F11, the sound, and the F3 panel.
3. **Updates.** When a new version is published, the installed game shows it the next time it is opened. Nothing has to be installed again, and the player is never asked anything. It needs the internet, like the link (U2).

## Acceptance criteria
1. Opened from a folder called `/agentic-course-project/` in Chrome or Edge, the game can be installed from the browser: the browser's install choice is there, and the installed app is called **Spirit Warrior** and shows the icon.
2. The installed app opens in its own window at the plain link, and the game plays there as in a tab: the moves, the mouse look and the pointer lock, full screen, the sound, and the switches in the address (`?model=stickman`, `?character=test`, `?debug=1`) when the window's address is changed by hand.
3. After a new build is published, the installed app shows the new build at its next start, with no new install and no question.
4. Opened in a normal tab, the public link from 009 plays exactly as before: the same address, the same game, the same start. A browser that cannot install the game simply plays it in the tab.
5. The browser tab shows the same name as the app, **Spirit Warrior**, instead of "Stage movement" (U1).

## Numbers
| What | Value | Whose |
|---|---|---|
| The app's name, under the icon, on its window and on the browser tab | **Spirit Warrior** | User (U1, 2026-12-16) |
| Online only, or also offline | online only | User (U2 A, 2026-12-16) |
| The icon's picture | Spirit Warrior's head from the model, on a dark background | User (U3, 2026-12-16; the picture is shown to the user before the pull request) |
| The icon's sizes | 192 x 192 and 512 x 512 points, as Chrome and Edge ask | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice, never a band around the number.

## The user's answers (2026-12-16: "OK all three, A for offline")
- **U1, the name.** Under the icon, on the window and on the tab: **Spirit Warrior** (the builder's pick), or another name.
- **U2, offline.**
  - **A (the builder's pick): online only.** Every start loads the newest version from the link, as a tab does. Nothing old is kept on the computer, and there is no "a new version is ready" step. Without internet, it does not start.
  - **B: also offline.** The game keeps its files (about 3 MB) on the computer and starts without internet. A new version arrives in the background and shows at the start after that, or after a "reload" button. It is one more part to build and to test.
- **U3, the icon.** **Spirit Warrior's** head from the model, on a dark background (the builder's pick), or something else. The finished icon is shown to the user on a picture before the pull request.

## Readings (settled now, so the checks and the build agree)
1. **Browsers.** Chrome and Edge on Windows, Mac and Linux install the game this way, and the criteria are checked there. Safari 17 on a Mac (Add to Dock) and Firefox on Windows (its web apps button, Firefox 143 or later) install any site in their own way; they are named in the README and not checked. Firefox on Mac and Linux has no install: the game plays in the tab.
2. **Phones and tablets** are not part of this feature: the game needs a keyboard and a mouse.
3. **Where the install choice is:** the browser's own Install icon and menu item. The game adds no Install button of its own and no question when it opens.
4. **The link stays as it is.** 009's address, its publishing file and its tests do not change. The install needs only a few small files next to the game (a description of the app and the icon), published the same way. If Chrome or Edge show the Install icon in the address bar only for a site with a service worker, the game gets a small one that only passes every request on to the network, so that U2 A still loads the newest version every time. That is checked while building, not guessed: in 2023 Chrome still asked for it for its automatic install offer.
5. **The README** gets a short "Install it" part next to "Play online": which browser, where to click, and how to remove it again (from the app's own window menu, or the operating system's app list).
6. **Taking it off** is the browser's and the operating system's own way; the game adds nothing for it.
7. **How soon a new version shows (U2 A).** The installed game loads the page from the link at every start, as a tab does. GitHub's own servers may keep giving the page they gave before for up to about 10 minutes after a publish; after that, every start shows the new version. "At its next start" in criterion 3 means a start after that time.
8. **The name and the icon are placeholders (the user, 2026-12-16).** To swap the name, change `name` and `short_name` in `public/manifest.webmanifest`, the `<title>` in `index.html`, `NAME` in `tests/install.test.ts` and the README. To swap the icon, replace `public/icon-192.png` and `public/icon-512.png` with square PNGs of those sizes, or redraw them from the model with `scripts/icon/`. The checks hold the name and the icon sizes, never the picture itself.
9. **The tester's wording questions (the user, 2026-12-17: "Yes, OK all 13").**
   - W1: every name the app carries is **Spirit Warrior**, the short one too.
   - W2: a plain app window with only its own title bar: no full screen at the start, no bar with back and reload buttons.
   - W3: the app opens at exactly the public link: the folder, ending in its last slash.
   - W4: the dark background fills the icon picture.
   - W5: the app window has no address bar. Criterion 2 means that an address with the switches works inside the app window; how the player gets there is not checked.
   - W6: the tab always says **Spirit Warrior**, also when the **Test Character** plays.
   - W7: 009's tests stay as they are, except the one line the user allowed on 2026-12-16 (its folder test also finds files copied from `public/`).
   - W8: "Install it" sits right after "Play online" in the README.
   - W9: the game asks the player nothing. When the name or the icon itself changes (they are placeholders, reading 8), the browser's own notice about the changed app is allowed.
   - W10: "Nothing old is kept" and "without internet it does not start" describe choice A. The checks: the game keeps no files of its own (no service worker), and every start shows the newest version. A start without internet is not checked: the browser's own cache can show the page for a few minutes.
   - W11: the icon files are checked for their kind and sizes, never the picture (reading 8).
   - W12: the README names Safari and Firefox and says how each installs.
   - W13: whatever sound the game makes in a tab, it makes in the app window too; checked through logs, never played aloud.
10. **009's test setup in a shared file (the user, 2026-12-17: "Yes, that's fine").** On the code reviewer's request, the setup of 009's folder test (the build in memory, the code-file filter, the online address and the build timeout) moved into `tests/builtGame.ts`, which the install test uses too. What 009's tests check is unchanged, apart from the one line of reading 9 (W7). Reading 9's W7 named only that line; this move is allowed as well.

## Out of scope
- A program file (.exe) or an install script (options 2 and 3 the user did not pick).
- Phones and tablets.
- An Install button inside the game.
- Starting without internet (the user picked U2 A).
- Any change to how the game plays.

## Sources
- web.dev, what a site needs to be installable (a name, icons of 192 and 512 points, a start address, its own window): https://web.dev/articles/install-criteria
- Chrome: since Chrome 112 on computers a site installs from the menu without a service worker: https://developer.chrome.com/blog/update-install-criteria
- MDN, which browsers install, and Safari's Add to Dock: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- MDN, the app's scope for a site in a folder: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/scope
- Mozilla, Firefox web apps on Windows: https://support.mozilla.org/en-US/kb/web-apps-firefox-windows
- web.dev, how an installed app updates: https://web.dev/learn/pwa/update
